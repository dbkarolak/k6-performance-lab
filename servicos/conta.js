import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/variaveis.js';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export function cadastrar(cliente) {
  const res = http.post(`${BASE_URL}/auth/register`, JSON.stringify(cliente), {
    headers: JSON_HEADERS,
    tags: { rota: 'POST /auth/register' },
  });
    return check(res, { 'cadastro: status 201': (r) => r.status === 201 });
}

export function entrar(email, password) {
  const res = http.post(`${BASE_URL}/auth/login`, JSON.stringify({ email, password }), {
    headers: JSON_HEADERS,
    tags: { rota: 'POST /auth/login' },
  });
  check(res, { 'login: status 200': (r) => r.status === 200 });
    return res.status === 200 ? res.json('token') : null;
}