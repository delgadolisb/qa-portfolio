import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * Prueba de estrés de demostración con k6 contra JSONPlaceholder,
 * una API demo pública. Sube por etapas hasta 100 usuarios
 * virtuales para observar degradación y recuperación.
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
    { duration: '30s', target: 20 },
    { duration: '1m', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
  },
};

export default function () {
  const response = http.get('https://jsonplaceholder.typicode.com/posts');

  check(response, {
    'estado 200': (res) => res.status === 200,
  });

  sleep(1);
}
