const rotas = [
  'GET /products',
  'GET /search/products',
  'POST /auth/register',
  'POST /auth/login',
  'POST /cart/items',
  'POST /orders',
  'GET /orders',
];

export const limites = {
  http_req_duration: ['avg<400'],
  http_req_failed: ['rate<0.01'],
  checks: ['rate>0.99'],
  tempo_pesquisa: ['avg<400'],
  sucesso_checkout: ['rate>0.99'],
};

for (const rota of rotas) {
  limites[`http_req_duration{rota:${rota}}`] = ['avg<400'];
  limites[`http_req_failed{rota:${rota}}`] = ['rate<0.01'];
}