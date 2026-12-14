# k6-performance-lab

Teste de performance com [k6](https://grafana.com/docs/k6/latest/) da
[API de eCommerce](https://github.com/tiagotaq/ecommerce_performance_lab_api).

A jornada simulada é a de um cliente na loja: listar produtos, pesquisar, se cadastrar, fazer login,
adicionar um produto ao carrinho, fechar o pedido e consultar os pedidos. A mesma jornada é executada
em dois modelos de carga: **fechado** (por usuários virtuais) e **aberto** (por vazão).

SLO avaliado, para cada endpoint: **latência média de até 400 ms** e **até 1% de erros**.

---

## Pré-requisitos

**Ambiente usado nos testes:** Windows 11, PowerShell, Node.js 18+ e k6 v2.x.

| Ferramenta | Para quê | Como verificar |
|---|---|---|
| Node.js 18 ou superior | Rodar a API de eCommerce | `node -v` |
| Git | Clonar a API e este repositório | `git --version` |
| k6 v0.49 ou superior | Executar os testes (o web dashboard vem embutido a partir dessa versão) | `k6 version` |

O Node.js pode ser instalado pelo site oficial (versão LTS em https://nodejs.org) ou com
`winget install OpenJS.NodeJS.LTS`.

### Instalando o k6 no Windows

Escolha uma das opções abaixo. As duas constam na
[documentação oficial do k6](https://grafana.com/docs/k6/latest/set-up/install-k6/).

#### Opção 1 - Binário oficial do GitHub (recomendada)

1. Acesse https://github.com/grafana/k6/releases/latest
2. Na seção **Assets**, baixe o arquivo do Windows 64 bits: `k6-vX.X.X-windows-amd64.zip`
3. Extraia o arquivo e coloque o `k6.exe` em `C:\Tools\k6\`
4. Adicione a pasta ao `PATH` do seu usuário, no PowerShell:

```powershell
$k6Path = "C:\Tools\k6"
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")

[Environment]::SetEnvironmentVariable(
    "Path",
    "$userPath;$k6Path",
    "User"
)

# Atualiza também o terminal atual
$env:Path += ";$k6Path"
```

5. Valide a instalação:

```powershell
k6 version
```

#### Opção 2 - Winget (gerenciador de pacotes do Windows)

O winget já vem no Windows 11, como parte do App Installer.

1. Abra o PowerShell e confira se o winget está disponível:

```powershell
winget --version
```

2. Instale o k6:

```powershell
winget install k6 --source winget
```

Se o winget pedir para aceitar os termos da fonte ou do pacote, responda `Y`. Para aceitar direto
no comando, use: `winget install k6 --source winget --accept-source-agreements --accept-package-agreements`

3. **Feche e abra o PowerShell de novo**, para que o `PATH` atualizado seja carregado.
4. Valide a instalação:

```powershell
k6 version
```

Para atualizar o k6 no futuro: `winget upgrade k6 --source winget`.

### Validando o ambiente

Com a API rodando (veja abaixo), execute o smoke test na pasta deste projeto:

```powershell
git clone https://github.com/dbkarolak/k6-performance-lab.git
cd k6-performance-lab
k6 run --vus 1 --iterations 2 simulacoes/porUsuarios.js
```

Todos os checks devem passar (`checks_succeeded: 100.00%`).

## Como executar

### 1. Terminal 1: subir a API

```bash
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api.git
cd ecommerce_performance_lab_api
npm install
npm start
```

A API fica em `http://localhost:3000` e guarda os dados em memória. Reinicie a API antes de cada execução.

### 2. Terminal 2: rodar os testes (na pasta deste projeto)

```powershell
# Confere se a API está no ar (deve responder status: ok)
Invoke-RestMethod http://localhost:3000/status

# Smoke test (1 VU, 2 iterações) para validar o script
k6 run --vus 1 --iterations 2 simulacoes/porUsuarios.js

# Modelo fechado (usuários virtuais)
k6 run simulacoes/porUsuarios.js

# Modelo aberto (vazão)
k6 run simulacoes/porVazao.js

# Com o web dashboard exportado em HTML
k6 run --out web-dashboard=export=relatorios/porVazao.html simulacoes/porVazao.js
```

Durante a execução, o dashboard ao vivo fica em `http://127.0.0.1:5665`.

No PowerShell, para salvar a saída do terminal em arquivo com os símbolos corretos:

```powershell
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
k6 run --out web-dashboard=export=relatorios/porVazao.html simulacoes/porVazao.js | Tee-Object -FilePath relatorios/porVazao.txt
```

> O código de saída 99 (`thresholds ... have been crossed`) significa que algum threshold foi
> reprovado. É o teste apontando os endpoints da API que não cumprem o SLO.

### 3. Variáveis de ambiente (opcionais)

Passadas com `k6 run -e NOME=valor`. Exemplo: `k6 run -e VUS=5 simulacoes/porUsuarios.js`

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | Endereço da API |
| `ADMIN_EMAIL` | `admin@ecommerce.local` | Usuário usado no `setup()` |
| `ADMIN_SENHA` | `123456` | Senha do usuário do `setup()` |
| `VUS` | `20` | Pico de usuários virtuais do modelo fechado |
| `TAXA` | `10` | Pico de jornadas por segundo do modelo aberto |

---

## Estrutura do projeto

```text
k6-performance-lab/
├── config/
│   ├── variaveis.js        variáveis de ambiente
│   └── limites.js          thresholds do SLO (globais, por rota e de negócio)
├── indicadores/
│   └── negocio.js          métricas customizadas
├── massa/
│   └── termos.json         massa de dados: termos de busca e categorias
├── servicos/
│   ├── conta.js            cadastro e login
│   ├── vitrine.js          listagem, pesquisa e criação de produto
│   └── checkout.js         carrinho e pedidos
├── suporte/
│   ├── gerador.js          gera clientes com dados únicos
│   └── cliente.js          jornada do cliente, think time e preparação da loja (setup)
├── simulacoes/
│   ├── porUsuarios.js      modelo fechado (VUs)
│   └── porVazao.js         modelo aberto (throughput)
├── relatorios/             web dashboards (.html) e saídas do terminal (.txt)
├── .gitignore
└── README.md
```

---

## Onde cada conceito foi aplicado

| Conceito | Onde | Como |
|---|---|---|
| **Ramp-up e ramp-down (stages)** | `simulacoes/porUsuarios.js` e `simulacoes/porVazao.js` | Os `stages` sobem a carga de 0 até o pico em 30 s (ramp-up), mantêm o pico por 1 min (platô) e descem a 0 em 30 s (ramp-down). No modelo fechado a rampa é de VUs; no aberto, de jornadas por segundo. |
| **Think time (sleep)** | `suporte/cliente.js`, função `pausa()` | `sleep(1 + Math.random())`: pausa aleatória de 1 a 2 s entre as ações do cliente, simulando o tempo de leitura e decisão de uma pessoa. |
| **Checks** | `servicos/conta.js`, `servicos/vitrine.js`, `servicos/checkout.js` | Cada request valida o status HTTP esperado (200 ou 201). A pesquisa também valida se encontrou produtos (`r.status === 200 && r.json('total') > 0`). |
| **Thresholds** | `config/limites.js` | SLO global (`http_req_duration: avg<400`, `http_req_failed: rate<0.01`), `checks: rate>0.99`, os mesmos limites para cada rota (tag `rota`, ex.: `http_req_duration{rota:GET /search/products}`) e limites nas métricas customizadas (`tempo_pesquisa: avg<400`, `sucesso_checkout: rate>0.99`). |
| **Geração dinâmica de dados únicos** | `suporte/gerador.js`, função `novoCliente()` | O e-mail do cadastro é montado com horário + ID do VU + número da iteração (`Date.now()`, `exec.vu.idInTest`, `exec.scenario.iterationInTest`). A API recusa e-mail repetido (409), então cada cadastro é sempre único. |
| **Reaproveitamento de dados de outra request** | `suporte/cliente.js`, função `percorrerLoja()` | O token devolvido pelo login (`entrar()`) é reaproveitado no header `Authorization: Bearer` do carrinho e dos pedidos. O `produtoId` criado no `setup()` é reaproveitado no carrinho. |
| **Variáveis de ambiente** | `config/variaveis.js` | `BASE_URL`, `ADMIN_EMAIL`, `ADMIN_SENHA`, `VUS` e `TAXA` são lidos de `__ENV`, com valor padrão, e importados pelos demais módulos. |
| **Massa de dados externa com SharedArray (Data Driven Test)** | `massa/termos.json`, lido em `suporte/cliente.js` | O arquivo é carregado uma única vez com `new SharedArray(...)` e compartilhado entre os VUs. A cada jornada é sorteado um termo de busca e uma categoria. |
| **Função setup** | `setup()` em `simulacoes/porUsuarios.js` e `simulacoes/porVazao.js`, que chama `prepararLoja()` em `suporte/cliente.js` | Roda uma vez antes da carga: faz login e cria um produto com estoque de 1.000.000 (evita erros 409 de estoque causados pelo próprio teste). O retorno `{ produtoId }` chega a cada iteração. Se o login do admin ou a criação do produto falharem, o setup interrompe o teste com uma mensagem clara. |
| **Métricas customizadas** | `indicadores/negocio.js` | Trend `tempo_pesquisa` (duração das pesquisas, alimentada em `vitrine.js`), Rate `sucesso_checkout` (% de pedidos fechados) e Counter `pedidos_gerados` (total de pedidos), alimentadas em `checkout.js`. |
| **Modelo fechado (usuários virtuais)** | `simulacoes/porUsuarios.js` | Executor `ramping-vus`, com até 20 VUs simultâneos. Cada VU só inicia uma nova jornada quando termina a anterior. |
| **Modelo aberto (throughput)** | `simulacoes/porVazao.js` | Executor `ramping-arrival-rate`, com até 10 jornadas iniciadas por segundo (`timeUnit: '1s'`), 100 VUs pré-alocados e máximo de 200. A taxa é mantida mesmo que a API fique lenta. |
| **Modularização** | Todas as pastas | `config` (configuração), `servicos` (uma função por endpoint), `suporte` (jornada e dados), `indicadores` (métricas), `massa` (dados) e `simulacoes` (modelos de carga). As duas simulações reaproveitam a mesma jornada de `suporte/cliente.js`. |

> Os thresholds usam `<400` e `<0.01`, um pouco mais rígidos que o SLO (até 400 ms e até 1%).
> A diferença só mudaria o resultado se uma média ficasse exatamente em 400 ms ou uma taxa
> exatamente em 1%, o que não aconteceu em nenhuma execução.
---

## Resultados: endpoints fora do SLO

Os relatórios completos estão em `relatorios/` (`porVazao.html`, `porUsuarios.html` e as saídas do
terminal em `.txt`). Os prints dos dashboards estão em `evidencias/prints/`. O documento com as evidências do bônus está em [`evidencias/Evidencias endpoints fora do SLO.pdf`](evidencias/Evidencias%20endpoints%20fora%20do%20SLO.pdf).

**Modelo aberto (`porVazao`, 50,9 req/s de média e ~60 req/s no platô):** 4 endpoints violaram o SLO.

| Endpoint | Problema | Valor medido | SLO |
|---|---|---|---|
| `GET /search/products` | Latência | média de 1,39 s (mediana 2,01 s) | média até 400 ms |
| `GET /products` | Latência | média de 622,92 ms (mediana 804,49 ms) | média até 400 ms |
| `POST /orders` | Taxa de erros | 87,87% (790 de 899) | até 1% |
| `GET /orders` | Taxa de erros | 23,13% (208 de 899) | até 1% |

**Modelo fechado (`porUsuarios`, 16,9 req/s):** só o `POST /orders` violou o SLO (86,39% de erros,
254 de 294). A pesquisa (62,71 ms) e a listagem (63,78 ms) ficaram dentro do SLO, e o `GET /orders`
teve 0,34% de erros.

As falhas aconteceram apenas nos endpoints de pedidos: cadastro, login e carrinho tiveram 0% de falhas
nas duas execuções, então o token e o carrinho enviados eram válidos. O código da API
(`src/utils/performance.js`) responde HTTP 503 ("Falha temporária ao processar a solicitação") de
acordo com a vazão recebida, o que explica por que erros e latência aumentam com a carga.

---
