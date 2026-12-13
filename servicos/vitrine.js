import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/variaveis.js';
import { tempoPesquisa } from '../indicadores/negocio.js';

export function listarProdutos(categoria) {
  const res = http.get(`${BASE_URL}/products?category=${encodeURIComponent(categoria)}&limit=10`, {
    tags: { rota: 'GET /products' },
  });
  check(res, { 'vitrine: status 200': (r) => r.status === 200 });
}

export function pesquisar(termo) {
  const res = http.get(`${BASE_URL}/search/products?q=${encodeURIComponent(termo)}`, {
    tags: { rota: 'GET /search/products' },
  });
  check(res, {
    'pesquisa: status 200': (r) => r.status === 200,
    'pesquisa: encontrou produtos': (r) => r.status === 200 && r.json('total') > 0,
  });
  tempoPesquisa.add(res.timings.duration);
}

export function criarProduto(token, produto) {
  const res = http.post(`${BASE_URL}/products`, JSON.stringify(produto), {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    tags: { rota: 'POST /products' },
  });
  check(res, { 'produto: status 201': (r) => r.status === 201 });
  return res.json('id');
}