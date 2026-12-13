import { VUS } from '../config/variaveis.js';
import { limites } from '../config/limites.js';
import { percorrerLoja, prepararLoja } from '../suporte/jornada.js';

export const options = {
  scenarios: {
    usuarios: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: VUS }, // Aumento gradual da carga / ramp-up
        { duration: '1m', target: VUS }, // Manutenção da carga / plato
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