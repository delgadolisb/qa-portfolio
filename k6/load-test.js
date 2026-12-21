import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Prueba de carga de demostración con k6 contra JSONPlaceholder,
 * una API demo pública.
 *
 * Contexto: mi experiencia laboral de carga y estrés en banca
 * (Qualis Lab/COELSA) incluyó alta/procesamiento de
 * 10.000-20.000 cuentas validando tiempos y comportamiento.
 * Este script es solo demostración de herramienta en demo.
 *
 * Uso responsable: ejecutar únicamente contra sistemas demo
 * públicos o sistemas propios/autorizados, nunca contra
 * servicios de terceros sin autorización.
 */
export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 10 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

export default function () {
  const response = http.get('https://jsonplaceholder.typicode.com/users');

  check(response, {
    'estado 200': (res) => res.status === 200,
    'respuesta JSON': (res) =>
      String(res.headers['Content-Type'] || '').includes('application/json'),
    'devuelve usuarios': (res) => {
      try {
        const users = res.json();
        return Array.isArray(users) && users.length > 0;
      } catch (error) {
        return false;
      }
    },
  });

  sleep(1);
}
