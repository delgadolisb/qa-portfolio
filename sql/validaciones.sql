-- Validaciones SQL genéricas de calidad de datos (ejemplos de portafolio).
-- Esquema ilustrativo: clientes, pedidos, pagos, archivo_entrada.
-- Adaptar nombres de tablas/columnas y estados a cada sistema.
-- Sin datos reales: consultas de ejemplo para controles QA.

-- 1) Duplicados: clientes con el mismo email registrado más de una vez.
SELECT
    LOWER(TRIM(email)) AS email,
    COUNT(*) AS cantidad_registros
FROM clientes
WHERE email IS NOT NULL
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1
ORDER BY cantidad_registros DESC, email;

-- 2) Huérfanos: pedidos cuyo cliente no existe en la tabla de clientes.
SELECT
    p.id AS pedido_id,
    p.cliente_id,
    p.fecha,
    p.importe_total,
    p.estado
FROM pedidos p
LEFT JOIN clientes c
    ON c.id = p.cliente_id
WHERE c.id IS NULL
ORDER BY p.fecha, p.id;

-- 3) Conciliación de totales: importe del pedido vs suma de sus pagos.
SELECT
    p.id AS pedido_id,
    p.importe_total,
    COALESCE(SUM(pa.importe), 0) AS total_pagado,
    p.importe_total - COALESCE(SUM(pa.importe), 0) AS diferencia
FROM pedidos p
LEFT JOIN pagos pa
    ON pa.pedido_id = p.id
GROUP BY p.id, p.importe_total
HAVING ABS(p.importe_total - COALESCE(SUM(pa.importe), 0)) > 0.01
ORDER BY ABS(p.importe_total - COALESCE(SUM(pa.importe), 0)) DESC;

-- 4) Nulos en campos obligatorios de clientes y pedidos.
SELECT 'clientes' AS tabla, id, 'email' AS campo_nulo
FROM clientes
WHERE email IS NULL OR TRIM(email) = ''
UNION ALL
SELECT 'clientes' AS tabla, id, 'nombre' AS campo_nulo
FROM clientes
WHERE nombre IS NULL OR TRIM(nombre) = ''
UNION ALL
SELECT 'pedidos' AS tabla, id, 'cliente_id' AS campo_nulo
FROM pedidos
WHERE cliente_id IS NULL
UNION ALL
SELECT 'pedidos' AS tabla, id, 'fecha' AS campo_nulo
FROM pedidos
WHERE fecha IS NULL;

-- 5) Estados inválidos fuera del catálogo permitido.
SELECT
    id AS pedido_id,
    estado,
    fecha
FROM pedidos
WHERE estado IS NULL
   OR estado NOT IN ('PENDIENTE', 'CONFIRMADO', 'PAGADO', 'ENVIADO', 'CANCELADO')
ORDER BY fecha, id;

-- 6) Montos no positivos en pedidos y pagos (deben ser mayores que 0).
SELECT 'pedidos' AS tabla, id, importe_total AS importe
FROM pedidos
WHERE importe_total <= 0
UNION ALL
SELECT 'pagos' AS tabla, id, importe
FROM pagos
WHERE importe <= 0
ORDER BY tabla, id;

-- 7) Resumen diario para control de proceso batch: pedidos por día y estado.
SELECT
    CAST(fecha AS DATE) AS dia,
    estado,
    COUNT(*) AS cantidad_pedidos,
    SUM(importe_total) AS importe_total_dia
FROM pedidos
GROUP BY CAST(fecha AS DATE), estado
ORDER BY dia DESC, estado;

-- 8) Archivo de entrada vs pagos: registros del archivo sin pago asociado
--    y diferencias de importe entre lo recibido y lo pagado.
SELECT
    a.id AS archivo_entrada_id,
    a.referencia_externa,
    a.importe AS importe_archivo,
    pa.id AS pago_id,
    pa.importe AS importe_pago,
    a.importe - COALESCE(pa.importe, 0) AS diferencia
FROM archivo_entrada a
LEFT JOIN pagos pa
    ON pa.referencia_externa = a.referencia_externa
WHERE pa.id IS NULL
   OR ABS(a.importe - pa.importe) > 0.01
ORDER BY a.id;
