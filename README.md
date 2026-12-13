# finance-app

**Versão 0.5**

Aplicativo pessoal de finanças construído com Next.js (App Router) + React 19 + Turbopack.

## Funcionalidades

### 1. Saldos (`/saldos`)
- Tabela mensal de saldos com lançamento detalhado por dia e tipo (entrada, saída, diário, economia, cartão).
- Ao abrir a aba, o período inicia e termina no **mês corrente**.
- Pílula de seleção (`RangePicker`) permite escolher qualquer faixa de meses (início e fim).
- Janela máxima de 36 meses, contada a partir do fim.
- Clique em um valor para ver, editar ou excluir os lançamentos do dia (drawer lateral).

### 2. Horizonte de Saldos (`/horizonte`)
- Projeção diária dos saldos mês a mês, a partir de hoje.
- **Slider de 1 a 600 meses** no cabeçalho, ao lado do título, para ajustar quantos meses à frente visualizar.
- **Mensagens de apoio** abaixo da tabela, conforme a situação futura:
  - ⚠️ Alerta se houver saldo negativo projetado a partir de algum mês.
  - ✅ Confirmação se o saldo está saudável (acima do limite amarelo).
  - ℹ️ Aviso se o saldo está positivo, mas próximo do limite.
- Valores em milhares (K). Verde = acima do limite, amarelo = até o limite, vermelho = negativo, cinza = zero.

### 3. Sidebar
- Navegação principal (saldos, totais, tags, menu) e acessos rápidos (adicionar, ir pra hoje, horizonte).

### 4. Configurações (`/configuracoes`)
- Tamanho da fonte (slider 11–24 px, com preview imediato).
- Limite amarelo para classificação dos saldos positivos.
- Saldo inicial e data de referência.

### 5. Totais (`/totais`)
Resumo financeiro do mês selecionado, organizado em blocos verticais. O mês fica na URL (`?mes=YYYY-MM`), então o link é compartilhável e a navegação `‹ mês ›` no topo atualiza tudo.

**Cálculos do mês** — quatro cartões:
- **performance** — resultado líquido previsto: `entradas − saídas − diários − economias − cartão − previsão de diário`. Legenda "sobrou/faltou dinheiro" conforme o sinal.
- **economizado** — percentual das entradas destinado a economias (`economias ÷ entradas`), com barra de progresso e meta de **20%** ("dentro/abaixo do ideal").
- **custo de vida** — `saídas + diários + cartão + previsão de diário`. Legenda "dentro/acima da renda" comparando com as entradas.
- **diário médio** — média dos diários lançados até agora (`diários ÷ dias corridos`), com a meta diária de referência (gasto variável mensal ÷ 30).

**Movimentações do mês** — linha por categoria (entradas, saídas, diários, economias, gastos com cartão) com o total do mês. O botão **"ver todas"** abre o drawer lateral com **cada lançamento individual** do período (ícone, descrição, data, valor, recorrência/parcelas e tags), além de:
- filtro por categoria no topo;
- botão **+** para adicionar um lançamento no mês;
- menu `⋮` por lançamento com **editar**, **excluir só este** e **este e os próximos** (para recorrências).

**Previsão de diários do mês** — projeta o restante do mês multiplicando a meta diária pelos dias restantes:
- mês futuro → mês inteiro (ex.: janeiro = ×31);
- mês atual → dias que faltam até o fim do mês;
- mês passado → ×0.
Esse valor alimenta automaticamente performance e custo de vida.

Ícones das categorias vêm de `/public/icons` (entrada, saída, diário, economia, cartão); o **diário projetado** aparece com um círculo tracejado fúcsia em volta.

### 6. Outros
- `/hoje` — resumo do dia corrente com saldo acumulado e movimentos.
- `/tags` — agrupamento por tags.
- `/adicionar` — formulário para novo lançamento (entrada, saída, diário, economia, cartão) com recorrência.

## Tecnologias

- **Next.js 16** (App Router, Turbopack)
- **React 19**
- **TypeScript**
- Banco local em JSON (`data/financas.json`) lido via API route do servidor.

## Como rodar localmente

```bash
# 1. Instale as dependências
npm install

# 2. Inicie o servidor de desenvolvimento
npm run dev

# 3. Abra no navegador
http://localhost:3000
```

O app roda na porta 3000 por padrão.

## Estrutura de pastas

```
app/
  saldos/          -> página de saldos mensais
  horizonte/       -> página de projeção futura (slider 1-600 meses)
  hoje/            -> resumo do dia
  totais/          -> resumo do mês (indicadores, movimentações e previsão)
  tags/            -> lançamentos por tag
  menu/            -> menu de categorias
  adicionar/       -> novo lançamento
  configuracoes/   -> ajustes do app (fonte, limite, saldo inicial)
  api/horizonte/   -> API route que serve dados da projeção
components/
  Sidebar.tsx      -> navegação lateral retrátil
  RangePicker.tsx  -> seletor de faixa de meses
  SaldosTable.tsx  -> tabela de saldos em blocos mensais (drawer de lançamentos)
  TotaisView.tsx   -> indicadores do mês, movimentações e drawer detalhado
  SettingsPane.tsx -> painel de configurações
  ...
lib/
  calc.ts          -> motor de cálculo (recorrências, ledger, projeção)
  db.ts            -> leitura/escrita do banco JSON
  data.ts          -> constantes e helpers (MESES, brl, k, etc.)
  types.ts         -> tipos TypeScript
data/
  financas.json    -> banco de dados local
```

## Licença

Projeto pessoal — livre para uso e adaptação.
