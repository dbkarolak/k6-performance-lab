import { sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { ADMIN_EMAIL, ADMIN_SENHA } from '../config/variaveis.js';
import { cadastrar, entrar } from '../servicos/conta.js';
import { criarProduto, listarProdutos, pesquisar } from '../servicos/vitrine.js';
import { colocarNoCarrinho, fecharPedido, meusPedidos } from '../servicos/checkout.js';
import { novoCliente } from './gerador.js';

const termos = new SharedArray('termos', () => JSON.parse(open('../massa/termos.json')));

function pausa() {
  sleep(1 + Math.random());
}

export function prepararLoja() {
  const tokenAdmin = entrar(ADMIN_EMAIL, ADMIN_SENHA);
  const produtoId = criarProduto(tokenAdmin, {
    name: `Produto K6 ${Date.now()}`,
    categoryId: 1,
    price: 99.9,
    stock: 1000000,
  });
  return { produtoId };
}

export function percorrerLoja(dados) {
  const busca = termos[Math.floor(Math.random() * termos.length)];

  listarProdutos(busca.categoria);
  pausa();
  pesquisar(busca.termo);
  pausa();

  const cliente = novoCliente();
  cadastrar(cliente);
  const token = entrar(cliente.email, cliente.password);
  pausa();

  colocarNoCarrinho(token, dados.produtoId);
  fecharPedido(token);
  pausa();

  meusPedidos(token);
}