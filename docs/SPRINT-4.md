# DailyMed — Sprint 4, fase 1: identidade visual, Home e Armário

Branch: `dailymed-sprint4-visual-redesign` (a partir de `dailymed-sprint3-ux` @ `e12a0b6`). Commits só locais.

Não foram alterados `js/v2-core.js`, `js/v2-store.js`, o formato dos dados, as regras de stock nem o registo das tomas. As páginas novas só mudam a apresentação e usam as mesmas funções de antes (`slotsForDay`, `daySummary`, `nextDose`, `stockInfoFor`, `applyV2` através dos botões existentes).

## 1. Identidade: "Ritmo do dia"

O dia de quem toma medicação tem uma cadência: manhã, almoço, noite. A identidade parte daí. O elemento próprio do DailyMed é a **linha do dia**, uma régua de 24 h na Home com cada toma na sua hora, colorida pelo estado, e uma marca de "agora". O resto da interface fica calmo para essa linha e para os botões das tomas se destacarem.

- Do Spotify: títulos grandes, organização por secções, um cartão de destaque por ecrã e um tema escuro com níveis de superfície.
- Do Duolingo: estados vazios com ilustração e frase simpática, e progresso visual. Não há pontos, sequências nem culpa: "não tomada" é cinzento neutro, não vermelho.
- Do Pinterest: o Armário como biblioteca de cartões com imagem.
- Do SNS 24: cores só com função, linguagem simples, contraste AA, alertas só quando há motivo.

## 2. Paleta (`css/design-system.css`)

| Papel | Claro | Escuro |
|---|---|---|
| Marca e ações (lavanda) | `#6b55a8` (texto forte `#4f3d8c`) | `#b8a7ee` |
| Tomada e stock em ordem (sálvia) | `#2f7d5b` | `#86d4ae` |
| Texto / secundário / metadados | `#1f1b2d` / `#57536a` / `#615d74` | `#f2f0f7` / `#c4bfd2` / `#a9a3b9` |
| Fundo / cartão / interior / nível 3 | `#f6f5fa` / `#ffffff` / `#efedf5` / `#e6e3ef` | `#121016` / `#1c1922` / `#25212d` / `#302b3a` |
| Destaque do dia | `#eeeaf8` | `#2a2340` |
| Atenção (âmbar) | `#8a5000` sobre `#fdf1dc` | `#f2c46b` sobre `#33270f` |
| Alerta (vermelho) | `#a8201a` sobre `#fcebea` | `#f4a7a1` sobre `#3a1c1c` |
| Não tomada (neutro) | `#9b97ab` | `#8a8499` |

O tema escuro não inverte cores. Usa grafite com um toque violeta, a elevação faz-se pela superfície (sem sombras) e as cores de marca ficam mais claras para manter o contraste.

## 3. Tipografia

A Manrope mantém-se como família única. Já estava carregada, é legível em tamanhos pequenos, tem números claros e o peso 800 dá títulos expressivos. A única alteração é carregar também o peso 800 (o mesmo pedido às Google Fonts).

Escala: 36 (saudação e título da página), 28, 22 (secções), 18 (nomes), 16 (corpo), 14, 12,5 (metadados). Sem rótulos em maiúsculas espaçadas. Os números são tabulares.

## 4. Design system

Variáveis `--ds-*` para cor, espaço (base de 4 px), tipografia, raios (destaque 28, cartão 20, interior 14, pílula), sombras e estados (pressão, duração, curva).

Componentes:
- topbar, botão de ícone e cabeçalho de página;
- secção com ligação;
- cartões nos níveis destaque, normal e interior;
- botões principal, tomada, secundário, discreto e perigo;
- chips de filtro, badges, campo de pesquisa e seletor;
- estado vazio, mensagens de sucesso e erro, barra de progresso;
- alertas, atalhos e cartão de medicamento;
- barra inferior.

Especificação visual: `docs/design-system.html`.

O âmbito fica limitado às páginas redesenhadas. O `render()` põe `body.ds-screen` quando a página contém `.ds-page`, por isso o resto da app fica exatamente como no Sprint 3. A barra inferior foi a única peça global restilizada.

## 5. Home (v2)

Por ordem de importância:
1. **Saudação** pela hora ("Bom dia", "Boa tarde", "Boa noite"; a app não guarda nomes) e data. Ao lado, o logótipo e o botão das Definições.
2. **Cartão do dia:**
   - "**1** de 3 tomas registadas" com o número grande;
   - uma frase factual, por exemplo "Nada por registar até agora. 2 tomas previstas para mais logo.";
   - a barra com tomadas, não tomadas, por registar e, às riscas lavanda, o que está previsto para mais logo (ainda não aconteceu, não é falta);
   - a linha do dia: cheia até "Agora" e tracejada depois;
   - as contagens em dois grupos, "Até agora" (tomadas, não tomadas, por registar) e "Mais logo" (adiadas, previstas), com um ponto da mesma cor da barra e da linha;
   - a próxima toma.
3. **Tomas de hoje:** cartões com a hora grande e um badge de estado (Tomada, Não tomada, Por registar, Adiada, Prevista). Por baixo, o nome, a dosagem e os botões **Tomei** (sálvia), **Não tomei** e **Adiar 15 min**, seguidos do motivo opcional. Os registos feitos mostram "Corrigir" e "Anular registo", como antes.
4. **Atenção** (só quando há alertas): stock baixo, stock por confirmar e validade próxima, cada um com ligação para o filtro do Armário.
5. **Atalhos:**
   - principais: Adicionar medicamento e Criar lembrete;
   - secundários: Armário, Histórico, Calendário e Relatório.

A linha do dia usa o estado calculado pela app e não recalcula nada. Os horários inexistentes por causa da mudança de hora ficam de fora, tal como no total.

O estado "pendente" de uma toma futura passa a chamar-se "Prevista", a palavra já usada nas contagens desde o Sprint 3.

## 6. Armário

- Título grande (ou o nome da categoria) com a contagem.
- Pesquisa em pílula, por nome, substância ou fabricante.
- **Filtros rápidos:** Todos, Ativos, Stock baixo, Validade próxima e Expirados, em várias linhas quando não cabem (todos visíveis, sem deslizar). São ligações reais que substituem a entrada do histórico e mantêm a pesquisa.
- Seletor "Mostrar" com os oito filtros de sempre.
- **Biblioteca:** no telemóvel, uma coluna com cartões horizontais (fotografia à esquerda); a partir de 600 px, grelha de duas colunas. Cada cartão mostra:
  - a fotografia do utilizador; sem ela, um marcador neutro (fundo claro com um ícone discreto), igual em todos os cartões; a app nunca gera nem inventa fotografias;
  - o estado (Ativo ou Inativo);
  - o nome, a dosagem e a substância;
  - o stock com um ponto de cor;
  - a validade;
  - os alertas;
  - as ações Editar, Stock e Remover (com confirmação), sempre com o nome escrito ao lado do ícone (por baixo, na grelha larga).
- Tocar no cartão abre a ficha. A ficha não foi alterada: detalhes, stock, movimentos, histórico, horários e edição continuam iguais.

## 7. Testes (`tests/browser/sprint4.e2e.js`, incluído em `npm run test:browser`)

Cobrem:
- tokens e âmbito;
- dados v1 (Home antiga e nenhuma migração);
- saudação, Definições e hierarquia;
- a linha do dia igual às tomas e na posição certa;
- Tomei, Adiar e Não tomei com motivo, refletidos no cartão, no resumo e na linha;
- todos os atalhos e alertas a abrir a página certa;
- nenhum pedido a serviços novos;
- só ver as páginas não altera os dados;
- mudança de hora;
- estados vazios;
- frase do dia, grupos "Até agora" / "Mais logo", segmentos da barra e linha do dia antes/depois de "agora";
- marcador neutro sem fotografia, filtros rápidos (sem entradas no histórico, todos visíveis em 320 px), pesquisa por fabricante e ações com nome visível;
- em 320 px, iPhone SE, Pixel 7 e desktop, nos temas claro e escuro: sem scroll horizontal, nada tapado, alvos de toque ≥ 44 × 44 px e contraste AA de todo o texto da Home e do Armário;
- foco visível e teclado.

## 8. Limitações conhecidas

- No telemóvel o Armário mostra um medicamento por linha (para caberem as ações com nome); a grelha de duas colunas só aparece em ecrãs largos.
- O botão "+" flutuante (de antes) pode cobrir o canto inferior direito de um cartão enquanto se faz scroll. Há espaço extra no fim da página e, no desktop, o botão passou a ficar alinhado com a coluna da app.
- As restantes páginas (Lembretes, Calendário, Histórico, Relatório, Dicas, Reciclagem, Definições, ficha e formulários) ainda têm o aspeto do Sprint 3. Ao passar delas para a Home, a mudança de estilo é visível.
- O Tailwind e as fontes continuam a vir dos CDNs. As páginas novas não precisam do Tailwind, e sem a fonte de ícones os ícones ficam com a largura certa.

## 9. Ajustes depois da primeira revisão

1. Filtros em várias linhas (nenhum fica escondido a 320 px).
2. Nome das ações sempre visível; no telemóvel os cartões passam a horizontais, numa coluna.
3. Marcador neutro quando não há fotografia (substitui os monogramas coloridos). O bloco vermelho das capturas anteriores era a imagem de teste de 1 píxel usada nos dados fictícios, não um marcador da app; as capturas novas usam uma imagem de teste neutra.
4. Progresso: frase factual, barra com o que está previsto "para mais logo" às riscas, linha do dia cheia/tracejada com "Agora" e contagens em "Até agora" / "Mais logo".
