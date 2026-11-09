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

# Fase 2: Lembretes e experiência de tomas

Mesmo design system (`css/design-system.css`), sem cores ou tipos novos. Não foram alterados `js/v2-core.js`, `js/v2-store.js`, o formato dos dados, as regras de stock nem os registos. Tudo usa as operações já existentes: `saveReminder` (v1 e v2), `record_dose`, `snooze`, `change_status` e `void_record`.

## Página de Lembretes (v2)
- Título grande, contagem ("2 lembretes ativos · 1 desativado") e botão "Criar lembrete".
- Ativos ordenados pela hora da primeira toma. Cada cartão mostra:
  - fotografia ou marcador neutro, nome e dosagem;
  - estado escrito (Ativo, Agendado, Terminado ou Desativado);
  - horários em pílulas e o período ("Todos os dias, desde 2 nov 2026 · sem data de fim", "Começa a…", "Terminou a…");
  - as tomas de hoje, num nível interior;
  - Editar e Desativar, com ícone e texto.
- **Desativados** numa secção recolhível, com **Reativar**. Só muda `isActive` (com a mesma operação de sempre) e os registos antigos ficam guardados.
- Estado vazio com explicação simples. Sem medicamentos, leva primeiro a "Adicionar medicamento".
- Em v1 a página de Lembretes antiga não muda (como a Home v1).

## Novo e editar lembrete (v1 e v2)
- Quatro passos numerados: **Medicamento**, **Datas** (começa a / termina a, opcional), **Horários** (parte do dia, depois a hora; até 3) e **Confirma** (resumo que se atualiza).
- Os medicamentos aparecem como cartões com fotografia, nome e dosagem. Com um só medicamento ativo, fica logo escolhido.
- As horas são botões grandes (48 px), de 30 em 30 minutos dentro de cada parte do dia, como antes. Os horários escolhidos aparecem sempre numa lista com botão para tirar, e cada parte do dia mostra quantos tem.
- As validações deixam de usar janelas do browser e passam a aparecer no topo e na secção com o problema:
  - falta o medicamento;
  - falta a data de início;
  - a data de fim é antes do início (verificação nova);
  - falta um horário;
  - foi escolhido um 4.º horário.
- Na edição aparecem os valores existentes, incluindo um medicamento entretanto desativado (identificado), e há o botão "Cancelar". Depois de guardar, o cartão do lembrete mostra "Lembrete guardado." e um contorno verde.

## Registo de tomas (Home e Lembretes)
- "Tomei" (sálvia, maior), "Não tomei" e "Adiar 15 min", com ícone e texto.
- O motivo tem uma legenda visível: "Se não tomaste, porquê? (opcional)".
- "Corrigir" e "Anular registo" (com confirmação, como antes) também com ícone e texto.
- Depois de cada ação aparece a mensagem de sempre e o cartão da toma recebe por instantes um contorno verde. O foco passa para o primeiro botão do cartão, para quem usa teclado não perder o sítio. Sem animações (respeita "reduzir movimento").

## Testes
`tests/browser/sprint4-lembretes.e2e.js` (incluído em `npm run test:browser`) cobre:
- criar, editar, cancelar, desativar e reativar;
- validações e limite de 3 horários;
- Tomei, Não tomei com motivo, Adiar, Corrigir e Anular a partir dos Lembretes;
- persistência depois de atualizar;
- nenhuma toma criada automaticamente e registos e stock inalterados ao editar;
- dados v1 (página antiga e formulário novo a gravar em v1, sem migrar);
- 320 px, iPhone SE, Pixel 7 e desktop nos dois temas (scroll, nada tapado, alvos ≥ 44 px, contraste AA);
- foco e teclado.

No teste da fase 1, `#lembretes` deixou de constar da lista "páginas ainda não redesenhadas", e a ordem esperada dos controlos da toma passou a incluir a legenda do motivo.

## Limitações
- Lembretes v1: a página antiga mantém-se até à atualização para v2 (o formulário novo já serve as duas versões).
- O campo de data usa o seletor do sistema; o formato mostrado (dd/mm/aaaa ou mm/dd/aaaa) depende da língua do telemóvel ou do browser.
- Um lembrete antigo sem data de início pede uma data ao guardar (antes o browser também a exigia).
- Os lembretes não têm dias da semana; o período mostrado é sempre "todos os dias" entre as datas.

# Fase 3: Calendário e Histórico

As duas páginas continuam só de leitura: abrir, navegar e filtrar não altera dados (há testes para isso). Não foram alterados `v2-core.js`, `v2-store.js`, `insights.js`, `storage.js`, o formato dos dados nem a migração. Usam as mesmas funções de antes (`recordsByDate`, `countRecords`, `weekSummary`, `historyEntries`, `slotsForDay`).

## Calendário (v2)
- Título grande, filtro "Medicamento" e cartão do mês com ‹ › (44 px), o nome do mês e a grelha a começar à segunda-feira.
- Cada estado tem uma forma própria, além da cor, e uma legenda com texto:
  - ● tomada (sálvia);
  - ▬ não tomada (cinzento);
  - □ importada, não confirmada;
  - ○ sem registo, só no dia de hoje.
- Cada dia tem uma descrição completa para leitores de ecrã.
- O dia escolhido aparece com um círculo lavanda e o dia de hoje com um contorno. Há a opção "Voltar a hoje".
- No dia escolhido, os cartões mostram a hora prevista, o medicamento, a dosagem, o estado, "registada às…" e o motivo. Num dia passado sem registos aparece "Não ter registo não quer dizer que não tomaste: só mostra o que foi registado na app."
- A semana mostra só contagens (tomadas, não tomadas, importadas), mais a frase de sempre e "Não é uma avaliação". Não há percentagens.
- Teclado: só um dia está na ordem do Tab, as setas mudam de dia, Início e Fim vão ao início e ao fim da semana, e Enter escolhe o dia. Depois de escolher, o foco volta ao dia ou ao botão do mês.
- Em v1 ou durante a recuperação aparece uma mensagem clara, com "Saber mais" ou "Ver recuperação", e nada é migrado.

## Histórico (v2)
- Linha temporal agrupada em Hoje, Ontem e dias anteriores com a data, do mais recente para o mais antigo. Dentro de cada dia, os registos estão por hora.
- Cada registo mostra o medicamento, a dosagem, a hora prevista, a hora do registo (e o dia, se foi registado noutro dia), o estado, o motivo e quantas vezes foi corrigido.
- Os importados ficam no próprio dia, com o badge "Importada" e a frase "Registo importado da versão anterior — estado não confirmado". Nunca contam como tomadas.
- Filtros: por medicamento e por estado (Todos, Tomadas, Não tomadas, Importados). Podem combinar-se, não criam entradas no histórico do browser e só escondem registos.
- Com muitos registos aparecem 30 dias de cada vez, com o botão "Mostrar dias anteriores".
- Estados vazios: sem registos, explica onde se registam as tomas; com um filtro sem resultados, há "Ver todos os registos".
- Em v1 o histórico antigo não muda.

## Testes
`tests/browser/sprint4-calendario.e2e.js` (64 verificações, incluído em `npm run test:browser`) cobre:
- meses, seleção de dias com rato e teclado, foco, filtros e estados;
- importados e 121 registos ao longo de 60 dias;
- estados vazios, v1 e só leitura;
- 320 px, iPhone SE, Pixel 7 e desktop nos dois temas (contraste AA, toque, sem scroll horizontal).

No teste da fase 1, `#calendario` e `#medicacao-historico` saíram da lista "páginas ainda não redesenhadas".

## Limitações
- No Histórico, a barra inferior marca o separador "Armário", porque a página pertence à secção Medicação (como antes).
- O histórico e o calendário da versão 1 mantêm o aspeto antigo até à atualização para a versão 2.

## Revisão final da fase 3

**Dias do calendário a 320 px.** A causa não era só a largura. Uma regra antiga e global (`a { min-width: 48px }` em `custom.css`) obrigava cada dia a ter 48 px, mas a 320 px cada coluna só tinha cerca de 39 px. Os dias saíam da célula e sobrepunham-se ao vizinho, por isso a área que se tocava sem ambiguidade era de cerca de 39 px.

Solução, só no calendário:
- cada dia ocupa exatamente a sua célula (`width: 100%`, `min-width: 0`);
- a grelha deixa de ter espaço entre colunas (a separação vem do círculo do número);
- abaixo de 360 px, o cartão do mês ocupa quase toda a largura (4 px de margem de cada lado), sem margem interior na grelha. O título, as setas, a legenda e a nota continuam com a margem normal.

Resultado: 44,3 × 54 px a 320 e a 360 px, 47,1 px a 340 px e 46,4 px a 375 px, sem sobreposição e sem scroll horizontal. Os números continuam a 14 px.

**Margem do `body`.** As páginas novas passaram a pôr `margin: 0` no `body`. Sem o Tailwind (por exemplo sem rede) ficava a margem de 8 px do browser, que tirava 16 px de largura. Com o Tailwind carregado não muda nada.

**Outras melhorias:**
- nota permanente no cartão do mês: "Dias sem marcas não têm registos na app. Isso não quer dizer que não tomaste.";
- depois de "Mostrar dias anteriores", o foco passa para o primeiro dia novo;
- no filtro do Histórico, a opção "Todos os medicamentos" passou a "Todos", porque a 320 px ficava cortada (é o mesmo texto do Calendário).

**Testes:**
- todas as áreas de toque do calendário e do histórico têm de ter pelo menos 44 × 44 px em todos os tamanhos, sem a exceção que havia para os dias;
- nenhum dia sai da sua célula;
- a 320, 340 e 360 px: sem sobreposição, números a 14 px, legenda e nota visíveis, e tocar na borda de um dia escolhe esse dia;
- a nota está sempre visível;
- o foco passa para o primeiro dia novo depois de "Mostrar dias anteriores".

# Fase 4: Relatório de Medicação

O relatório do Sprint 3 foi melhorado, sem criar outro. A rota continua a ser `#relatorio` e os dados continuam a vir só de `DMInsights.reportData`. Acrescentei a essa função, sem mudar o que já devolvia:
- `manufacturer`, `category` e `indication`;
- `schedules` (os horários de cada lembrete ativo com as datas de início e de fim);
- `amountPerDose` (da configuração de stock da v2).

Não foram alterados `v2-core.js`, `v2-store.js`, o formato dos dados, a migração nem o stock. Nada é gravado, enviado ou deduzido.

## Página
- Título "Relatório de Medicação" e uma explicação curta.
- Um cartão com o número de medicamentos incluídos (ativos e inativos), a data e hora da geração e a indicação de que nada sai do dispositivo.
- Escolha opcional "Todos" ou "Só ativos", explicada. Não grava nada e o endereço só leva `?incluir=ativos`.
- Botão "Imprimir / Guardar como PDF" (só imprime quando se carrega) e a dica "escolhe Guardar como PDF".
- **Pré-visualização:** o documento numa folha branca, também no tema escuro, porque é assim no papel. No ecrã cada medicamento aparece como uma ficha com rótulos.

## Documento
- **Cabeçalho:** logótipo, "Relatório Pessoal de Medicação", data e hora, versão do relatório (2) e versão dos dados da app.
- **Finalidade e nome:** uma frase sobre a finalidade e um campo "Nome" em branco, para escrever à mão (a app não guarda nomes).
- **Notas:** a nota curta de sempre no início e a nota completa no rodapé.
- **Resumo:** só contagens (ativos, inativos, com stock configurado ou, em v1, com quantidade registada).
- **Ficha de cada medicamento:**
  - nome, dosagem, estado, substância ativa, fabricante e categoria;
  - utilização: posologia, indicação e notas;
  - horários com datas;
  - stock com unidade e quantidade por toma, ou "Não configurado";
  - validade com "Expira em breve" ou "Expirado".
  - Campos sem informação não aparecem. Quando não há nada, aparece "Sem informação registada", "Sem lembretes ativos" ou "Sem data".

## Impressão e PDF
- `@media print`:
  - A4 com margens de 14/13/16 mm;
  - mostra só o documento: sem barra, topo, botões, "+" nem avisos;
  - fundo branco também no tema escuro e sem sombras;
  - tabela de 5 colunas com o cabeçalho repetido em cada página;
  - linhas com `break-inside: avoid`, para nenhuma ficha ficar partida.
- Rodapé em cada página com "DailyMed · Relatório Pessoal de Medicação · não é uma prescrição" e "Página X de Y".
- Verificado com o PDF real do Chromium:
  - 3 medicamentos cabem em 1 página A4 (595 × 842 pt);
  - 12 medicamentos ocupam 2 páginas, com o cabeçalho da tabela em ambas e as fichas inteiras (conferido com `pdftotext` página a página).

## Testes
- `tests/sprint4-report.test.js` (Vitest, 3 testes): os campos novos e que a função não altera os dados recebidos.
- `tests/browser/sprint4-relatorio.e2e.js` (47 verificações) cobre:
  - a página, o conteúdo e os campos em falta;
  - os medicamentos ativos e inativos, o stock configurado e não configurado, as datas, os horários e as notas;
  - a seleção, a pré-visualização e o botão de imprimir (incluindo com teclado);
  - a impressão no tema escuro e o PDF A4 com 3 e com 12 medicamentos;
  - v1, sem medicamentos e um só medicamento;
  - que não há pedidos externos e que nada é alterado;
  - 320 px, iPhone SE, Pixel 7 e desktop nos dois temas.
- O teste da fase 1 deixou de ter `#relatorio` na lista de páginas por redesenhar.
- Correção num teste do Sprint 3: antes de chamar `p.pdf()`, o teste voltava ao modo de ecrã, por isso o PDF era gerado com os estilos do ecrã e não com os de impressão. Com o ecrã redesenhado isso dava 3 páginas, que nenhum utilizador vê ao imprimir. Agora o PDF é gerado em modo de impressão, como no browser, e a verificação é a mesma: A4 e 1 página para 3 medicamentos.

## Limitações
- O "Página X de Y" no rodapé usa as margens de página do CSS. Funciona no Chrome e no Edge; noutros browsers o rodapé pode não aparecer, mas o documento imprime igual.
- A pré-visualização no telemóvel mostra fichas e não a tabela A4, porque a tabela não caberia no ecrã. A tabela só aparece na impressão e no PDF.
- O relatório não inclui fotografias dos medicamentos, para ser leve e não gastar tinta.

# Fase 5A: Dicas de Saúde

O texto dos artigos não mudou. Só mudaram a apresentação e os metadados de organização em `DICAS_ARTIGOS` (`js/app.js`):
- a categoria passou a "Uso seguro de medicamentos" (Paracetamol) e "Saúde do dia a dia" (Constipação, Hálito e Lactose);
- foi acrescentado `imageAlt`, com o texto alternativo de cada imagem;
- foram acrescentadas `keywords`, palavras tiradas do próprio texto para ajudar a pesquisa.

A chave `dailymed_last_dica` continua a guardar o último artigo lido. Não foram alterados os dados, a migração, o stock, `v2-core.js` nem `v2-store.js`.

## Inventário
| Artigo | Data de publicação | Imagem | Palavras | Leitura (calculada) | Fontes |
|---|---|---|---|---|---|
| Paracetamol: quando o excesso vira risco | 2024-01-15 | 1160×500 | 232 | 2 min | não indicadas |
| Constipação comum… | 2024-01-14 | 314×161 | 225 | 2 min | não indicadas |
| O segredo do hálito fresco… | 2024-01-13 | 1200×630 | 189 | 1 min | não indicadas |
| Intolerância à Lactose… | 2024-01-12 | 1600×800 | 198 | 1 min | não indicadas |

Os tempos que estavam guardados (3, 5, 4 e 3 min) não batiam com o texto. Agora o tempo é calculado a 200 palavras por minuto. Os ficheiros `dicas/*.txt` são versões anteriores e diferentes dos textos e a app não os usa.

## Biblioteca (`#dicas`)
- Título, finalidade ("Não substitui o conselho de um médico ou farmacêutico") e pesquisa pelo título, pela categoria, pelas palavras-chave e pelo texto. A pesquisa ignora acentos e maiúsculas, aceita várias palavras, não perde o foco e não cria entradas no histórico do browser.
- Categorias com contagem, só as que têm artigos. A categoria e a pesquisa combinam-se.
- "Continuar a ler" aparece só quando há um último artigo lido.
- Cartões em colunas, ao estilo do Pinterest: imagem na proporção real, categoria, título, a primeira frase do texto e o tempo de leitura. Sem imagem aparece uma ilustração DailyMed com o ícone da categoria.
- Estado vazio com "Ver todas as dicas". A ferramenta "Checklist de viagem" ficou numa secção própria.

## Artigo (`#dicas-artigo?id=…`)
- Imagem com texto alternativo, categoria, título, "Publicado a …" (só quando existe a data) e o tempo de leitura.
- O primeiro parágrafo aparece como introdução e os restantes são os parágrafos originais. Não foram criados subtítulos.
- Fontes: se existirem são listadas; se não, aparece "Fontes: não indicadas neste artigo."
- Nota: "Conteúdo educativo e geral. Não substitui a consulta de um médico ou farmacêutico, nem é um conselho para o teu caso."
- Sugestões só da mesma categoria.
- "Voltar" (no topo e no fim) regressa à biblioteca com a pesquisa e a categoria que estavam escolhidas.

## Revisão editorial pedida (nada foi alterado)
1. Nenhum artigo tem fontes nem autor.
2. Paracetamol: indica uma dose máxima ("4 gramas (4000 mg)" por dia em adultos). É informação sobre doses e deve ser confirmada com uma fonte oficial (por exemplo o INFARMED ou o folheto informativo) e com um farmacêutico.
3. Lactose: a estatística "cerca de 65% da população mundial" não tem fonte.
4. Constipação: cita "especialistas" sem os identificar e diz que o álcool-gel reduz "drasticamente" o contágio, sem fonte.
5. Hálito: as frases sobre probióticos ("novas abordagens") e a causa "fisiológica ou até emocional" não têm fonte.
6. Imagens: a origem e a licença são desconhecidas. A do paracetamol tem um logótipo de terceiros e a da constipação tem baixa resolução (314×161), por isso fica desfocada no artigo.
7. `dicas/*.txt`: a versão antiga da constipação recomenda paracetamol ou ibuprofeno e dá prazos para descongestionantes. Não é usada pela app, mas convém não a reaproveitar sem revisão.

## Testes
`tests/browser/sprint4-dicas.e2e.js` (54 verificações) cobre:
- biblioteca, categorias, pesquisa (foco, histórico, acentos, várias palavras, sem resultados) e combinação de categoria e pesquisa;
- abrir um artigo, voltar com o contexto e o "voltar" do browser;
- "último lido";
- texto preservado parágrafo a parágrafo, fontes não indicadas e fontes registadas, artigo sem imagem (estes dois com artigos fictícios criados só no teste);
- artigo inexistente, sugestões, v1, nenhum pedido externo e só o "último lido" a mudar;
- 320 px, iPhone SE, Pixel 7 e desktop nos dois temas (contraste AA, toque ≥ 44 px, imagens sem deformar), foco e teclado.

## Limitações
- No modo em colunas, a ordem de leitura com o teclado vai coluna a coluna (é a ordem do código, que é a mesma da lista).
- A imagem da constipação fica desfocada no artigo por ter baixa resolução. É preciso uma imagem melhor, com licença conhecida.
