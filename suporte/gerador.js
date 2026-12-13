import exec from 'k6/execution';

// Gera um cliente que nunca se repete, seguindo o formato horário + número do VU + número da iteração
export function novoCliente() {
  const marca = `${Date.now()}-${exec.vu.idInTest}-${exec.scenario.iterationInTest}`;
  return {
    name: `Cliente ${marca}`,
    email: `cliente.${marca}@k6.dev`,
    password: 'Senha@123',
  };
}