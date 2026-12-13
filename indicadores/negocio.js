import { Counter, Rate, Trend } from 'k6/metrics';

export const tempoPesquisa = new Trend('tempo_pesquisa', true);
export const sucessoCheckout = new Rate('sucesso_checkout');
export const pedidosGerados = new Counter('pedidos_gerados');