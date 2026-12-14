import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/variaveis.js';
import { pedidosGerados, sucessoCheckout } from '../indicadores/negocio.js';

function cabecalhos(token) {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
}

export function colocarNoCarrinho(token, productId) {
  const res = http.post(`${BASE_URL}/cart/items`, JSON.stringify({ productId, quantity: 1 }), {
    headers: cabecalhos(token),
    tags: { rota: 'POST /cart/items' },
  });
    return check(res, { 'carrinho: status 201': (r) => r.status === 201 });
}

export function fecharPedido(token) {
  const res = http.post(`${BASE_URL}/orders`, null, {
    headers: cabecalhos(token),
    tags: { rota: 'POST /orders' },
  });
  const deuCerto = check(res, { 'pedido: status 201': (r) => r.status === 201 });
  sucessoCheckout.add(deuCerto);
  if (deuCerto) pedidosGerados.add(1);
}

export function meusPedidos(token) {
  const res = http.get(`${BASE_URL}/orders`, {
    headers: cabecalhos(token),
    tags: { rota: 'GET /orders' },
  });
  check(res, { 'meus pedidos: status 200': (r) => r.status === 200 });
}