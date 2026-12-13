import { TAXA } from '../config/variaveis.js';
import { limites } from '../config/limites.js';
import { percorrerLoja, prepararLoja } from '../suporte/cliente.js';

export const options = {
  scenarios: {
    vazao: {
      executor: 'ramping-arrival-rate',
      startRate: 0,
      timeUnit: '1s',
      preAllocatedVUs: 100,
      maxVUs: 200,
      stages: [
        { duration: '30s', target: TAXA }, // Aumento gradual da carga / ramp-up
        { duration: '1m', target: TAXA }, // Manutenção da carga / plato
        { duration: '30s', target: 0 }, // Redução gradual da carga / ramp-down
      ],
    },
  },
  thresholds: limites,
};

export function setup() {
  return prepararLoja();
}

export default function (dados) {
  percorrerLoja(dados);
}