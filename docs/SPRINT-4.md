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

# Fase 5B: Reciclagem

Mantêm-se as mesmas rotas (`#reciclagem`, `-registar`, `-guia`, `-pontos`, `-ponto`, `-historico`), a mesma chave `dailymed_recycling_deliveries` e o mesmo formato de cada entrega: `{id, date, boxes, blisters, bottles, totalPackages, greenUnits, points, pharmacyName}`. Os registos antigos `{id, volume, date}` continuam a ser lidos. A gravação continua a passar por `addRecyclingDelivery`, através do `DMStore`, e por isso mantém a proteção entre separadores. Não foram alterados `v2-core.js`, `v2-store.js`, a migração, o stock nem o histórico de medicação.

## Inventário do que existia
- **Página principal:** embalagens, "unidades verdes", pontos, níveis e frases de impacto ambiental. Estes números eram estimativas fixas pelo tamanho do saco (Pequeno 2/3/1, Médio 5/8/2, Grande 10/15/5). Com registos antigos `{volume}` mostrava o estado vazio, o que era um erro.
- **Registo:** tamanho do saco e farmácia (opcional). A data era sempre a de hoje.
- **Guia:** 3 passos e 4 cartões, sem fontes.
- **Localizador:** Leaflet (unpkg), mosaicos do OpenStreetMap e o Nominatim para as moradas. Havia 5 farmácias do Porto escritas no código, sem fonte e sem coordenadas. O mapa abria em Lisboa e os pontos só apareciam depois de partilhar a localização.
- **Detalhe:** mostrava "Ponto de recolha Valormed" sem confirmação e uma distância sempre "—".
- **Histórico:** lista simples.

## Decisões do José (Etapa A)
1. Pontos e nível ficam numa secção discreta, marcada como jogo e estimativa. Deixam de ser mostradas as "unidades verdes" e as frases de impacto ambiental. Os valores continuam guardados.
2. As 5 farmácias mantêm-se, com o aviso "Confirma na farmácia se tem contentor Valormed". Sai a frase "Ponto de recolha Valormed".
3. As moradas só são enviadas ao Nominatim depois de "Mostrar pontos no mapa" ou de "Usar a minha localização".
4. O guia passa a dizer o que não vai para o contentor, com a fonte DECO PROteste.

## Páginas
- **Reciclagem:**
  - Resumo real: número de entregas e data e farmácia da última.
  - Estado vazio simpático.
  - 4 atalhos grandes com texto.
  - Pontos DailyMed, rotulados como jogo e estimativa.
  - Depois de guardar aparece "Entrega registada com sucesso.".
- **Guia:**
  - "Porque é importante", os 3 passos (texto anterior), "O que entregar e o que não", "Tens dúvidas?" e "Fontes".
  - Diz que os outros conselhos não têm fonte.
- **Registar:**
  - 4 passos: data (hoje ou antes, nunca futura), farmácia (sugestões da lista ou texto livre), quantidade (estimativa) e confirmação ("Confirmo que já entreguei…").
  - Mostra os erros todos juntos e põe o foco no primeiro.
  - Num separador só de leitura explica porque não grava.
- **Localizador:**
  - Explicação antes de pedir a localização.
  - Mapa centrado no Porto, com marcadores numerados de 44 px.
  - Lista equivalente: selecionar na lista ou no mapa destaca o mesmo ponto nos dois, com o texto "Selecionado" e não só com cor. Também funciona com o teclado.
  - Mensagens próprias para estes estados:

    | Estado | Situação |
    |---|---|
    | `ok` | localização obtida |
    | `denied` | permissão recusada |
    | `unavailable` | localização indisponível |
    | `timeout` | tempo de espera esgotado |
    | `tiles-failed` | as imagens do mapa não carregaram |
    | `unavailable` (mapa) | o Leaflet não carregou |
    | `geocode-failed` | a procura das moradas falhou |
    | `no-distances` | há localização mas nenhuma farmácia tem coordenadas |
    | lista vazia com "Ver todas" | nenhum ponto a menos de 5 km |

  - Distâncias em linha reta, só quando são calculadas.
- **Detalhe:**
  - Mostra a morada, a distância (ou "Por calcular") e o aviso sobre a recolha.
  - "Ver no mapa" volta à lista com o ponto destacado.
  - "Direções no OpenStreetMap" leva só o destino.
- **Histórico:**
  - Agrupado por mês, do mais recente para o mais antigo. As entregas sem data ficam no fim.
  - Mostra o tamanho do saco e "cerca de N embalagens (estimativa)" só quando existem.
  - Ignora entradas inválidas.

## Privacidade e pedidos externos
| Pedido | Quando | O que leva |
|---|---|---|
| `unpkg.com/leaflet@1.9.4` | em todas as páginas (já era assim) | nada do utilizador |
| `tile.openstreetmap.org` | ao abrir o localizador | a zona visível do mapa: o Porto ou, depois de "Usar a minha localização", a tua zona (isto é dito no ecrã) |
| `nominatim.openstreetmap.org` | só depois de "Mostrar pontos no mapa" ou "Usar a minha localização" | apenas as moradas das 5 farmácias, 1 pedido por segundo, uma vez (ficam em `dailymed_geo_*`) |
| `openstreetmap.org/directions` | só ao tocar em "Direções", noutro separador | as coordenadas da farmácia |

A localização do utilizador só é pedida depois de um clique. Fica em memória enquanto o ecrã está aberto e nunca é enviada nem guardada. Os dados de medicação nunca são enviados.

## Para revisão
1. As 5 farmácias não têm fonte. Convém substituí-las por dados oficiais ou remover a lista.
2. O guia diz "medicamentos veterinários" e "remove dados pessoais / apaga etiquetas" sem fonte.
3. Os pontos e níveis são uma estimativa pelo tamanho do saco. Se forem para continuar, convém explicar no próprio jogo como são calculados.

## Testes
`tests/browser/sprint4-reciclagem.e2e.js` (151 verificações) cobre:
- atalhos, estado vazio, contadores reais e registos antigos;
- registo: validações, data futura, revisão, confirmação, formato dos dados, persistência, histórico do browser, teclado, v2 e separador só de leitura;
- guia e fonte;
- localizador: nenhum pedido ao abrir, pedidos só com as moradas, correspondência entre mapa e lista, teclado, localização autorizada, recusada, indisponível, tempo esgotado e inexistente, sem resultados, falha de rede e mapa indisponível;
- detalhe e histórico (ordem, registos incompletos, formato inesperado);
- 320 px, iPhone SE, Pixel 7 e desktop nos dois temas (contraste AA, toque ≥ 44 px, nada tapado) e foco visível.

Como o ambiente de testes não tem internet, o Leaflet 1.9.4 vem de `node_modules`. Foi acrescentado como dependência só de desenvolvimento e é a mesma versão que a app carrega. As imagens do mapa são um mosaico neutro (`tests/browser/fixtures-tile.png`) e as coordenadas das moradas são fictícias.

## Limitações
- A lista de farmácias é de exemplo e só cobre o Porto. Não há pesquisa por localidade.
- Não há campo de observações, porque acrescentá-lo mudaria o formato dos registos (é preciso autorização).
- No tema escuro as imagens do mapa são só escurecidas, porque o OpenStreetMap não tem um estilo escuro próprio.
- O Leaflet continua a vir do unpkg em todas as páginas, como antes.

# Fase 5C: Definições

Mantêm-se a chave `dailymed_settings` e o formato `{notifications, theme}`, sem valores nem propriedades novas. Mantêm-se a exportação (`DMStore.downloadExport`, o mesmo ficheiro), os ecrãs de atualização e recuperação e os ids usados pelos testes antigos (`#data-section`, `#data-mode`, `#data-writer`, `#data-shared-ref`, `#link-migrate`, `#link-recovery-settings`, `#tools-section`, `#link-report`, `#link-calendar`, `#setting-notifications`). Não foram alterados `v2-core.js`, `v2-store.js`, a migração, o stock nem os registos.

## Inventário do que existia
| Opção | Comportamento real |
|---|---|
| Dados | Modo (v1, v2 ou recuperação), separador que pode gravar, referência dos dados partilhados (v2), "Descarregar cópia" (ficheiro local com SHA-256) e ligação para atualizar ou recuperar |
| Consultar | Relatório e Calendário (v2) |
| Notificações | Caixa de seleção que grava `notifications`. Ligava os avisos dentro da app e as notificações do sistema |
| Tema | Lista Claro/Escuro. Aplica-se logo e persiste. Num separador só de leitura volta atrás e avisa |
| Importar / apagar dados | Não existem e continuam a não existir |

## Problemas corrigidos
1. "Notificações ativadas" aparecia mesmo com a permissão recusada ou sem suporte. Agora a mensagem diz o resultado real.
2. A permissão de notificações era pedida sozinha ao abrir a app (no arranque e na verificação de alertas). Por decisão do José, essas duas chamadas foram removidas de `js/app.js` e o pedido só acontece depois de um clique nas Definições.
3. Não havia nenhuma explicação de que as notificações só funcionam com a app aberta.
4. A exportação tinha só um aviso rápido. Agora a página mostra o resultado (a preparar, transferência iniciada com o nome do ficheiro, ou falha) e explica o que leva o ficheiro, que é pessoal e que ainda não se pode importar.
5. "Não foi possível guardar" distingue agora o separador só de leitura do armazenamento recusado.

## Página
- **Aparência:** botões Claro e Escuro com pré-visualização. O tema em uso tem "Em uso" escrito (não só cor). A mudança é imediata, fica guardada e funciona com as setas do teclado.
- **Notificações e lembretes:** um interruptor (`role="switch"`) com o estado escrito, "Ligados" ou "Desligados". Cada permissão do browser tem a sua explicação:

  | Permissão | O que a página mostra |
  |---|---|
  | Por autorizar | botão "Pedir permissão" |
  | Concedida | estado de permitidas |
  | Recusada | como mudar nas definições do browser |
  | Sem suporte | que os avisos aparecem só dentro da app |

  A página diz também "com a app fechada não recebes avisos".
- **Os meus dados:** onde estão os dados, formato, este separador, aviso de risco de perda, exportação com explicação e estado, e atualização ou recuperação como antes.
- **Consultar:** Relatório e Calendário.
- **Privacidade e segurança:** dados locais, sem envio dos dados de saúde, localização só a pedido, ficheiro à tua guarda, um separador grava de cada vez. Não há promessas absolutas nem certificações.
- **Sobre:** DailyMed, versão `2.0.0` (a constante `APP_VERSION`, a mesma gravada nas cópias), finalidade e "não substitui o médico, o farmacêutico nem o SNS 24". Não há contacto configurado, por isso não aparece nenhum.

## Propostas não implementadas (decisão do José: não nesta fase)
- **Tema do sistema:** exigiria o valor novo `theme: 'system'` em `dailymed_settings`. As versões antigas leriam esse valor como claro.
- **Tamanho do texto:** exigiria a propriedade nova `textSize` e aumentaria o texto em todas as páginas, incluindo as já aprovadas. Teria de ser testado página a página por causa de cortes.

## Testes
`tests/browser/sprint4-definicoes.e2e.js` (109 verificações) cobre:
- organização e textos;
- tema: mudança, formato, persistência, todas as páginas e teclado;
- notificações:
  - nenhum pedido automático ao abrir e navegar;
  - pedido só depois de um clique;
  - permissão por pedir, concedida, recusada (antes e no pedido) e sem suporte;
  - desligar e voltar a ligar;
- exportação: ficheiro, mensagem, sem alterar dados e falha;
- separador só de leitura, armazenamento recusado, sem Web Locks em v1 e em v2, marcador danificado e migração interrompida;
- v1 sem migração automática e v2 sem alterar `dailymed_v2`;
- 320 px, iPhone SE, Pixel 7 e desktop em v1 e v2, nos dois temas (contraste AA, toque ≥ 44 px), foco, labels e `role="status"`.

Testes antigos ajustados sem perder cobertura:
- `sprint3.e2e.js`: o tema passou de lista a botões de opção. A asserção mantém-se: no separador só de leitura volta atrás e avisa; no separador de escrita grava e confirma.
- `sprint4.e2e.js`: `#definicoes` saiu da lista de páginas ainda não redesenhadas.

## Limitações
- As notificações dependem da app aberta. Não há notificações em segundo plano.
- Importar uma cópia continua por fazer. Precisa de uma especificação própria (validação, pré-visualização, cópia da versão atual e confirmação).
- A versão mostrada é a dos dados e das cópias (`2.0.0`). O `package.json` tem `0.1.0` só para o projeto de desenvolvimento.

# Fase 5D: Medicamentos (categorias) e ficha do medicamento

Mantêm-se as mesmas rotas (`#medicacao`, `#medicacao-detalhes?id=`) e os mesmos destinos (Armário com `cat=` e `filter=ativos`, editar, stock, histórico, calendário, a minha ficha, interações, lembretes). Mantêm-se `DailyMedImages.safeImageSrc` e os cálculos de `V2UI.stockSummary`, de que só mudou a apresentação (os ids `#stock-card` e `#stock-balance` ficam). Não foram alterados `v2-core.js`, `v2-store.js`, `storage.js`, os dados nem as regras de stock.

## O que existia
- **Categorias:**
  - Botão "Adicionar", "Ver todos" e "Medicação Diária" (`filter=ativos`).
  - As 13 categorias fixas, todas mostradas e sem contagens.
- **Ficha:**
  - Fotografia ou marcador e etiquetas.
  - 4 ações (2 na v1).
  - Horários de todos os lembretes juntos e sem datas.
  - Grelha de campos com "-" nos vazios.
  - Stock e as ligações para a ficha e as interações.

## Problemas corrigidos
1. Sem data de validade, a ficha dizia "Válido". Agora diz "Sem data de validade".
2. Os campos vazios ou "---" apareciam como "-". Agora ficam escondidos.
3. Os horários não diziam de que lembrete eram nem em que datas se aplicavam. Agora cada lembrete tem o seu cartão, com datas e "Editar lembrete".
4. A posologia não tinha aviso. Agora diz "Informação introduzida por ti. Não é uma prescrição validada".
5. As categorias não tinham contagens e mostravam as vazias ao mesmo nível das outras.

## Páginas
- **Medicamentos:**
  - "Ver todos" (n.º real), "Em uso" (ativos), "Adicionar" (a mesma janela de sempre) e "Pesquisar" (`#medicacao-pesquisar`).
  - Cartões só para as categorias com medicamentos, com ícone e contagem real. Os inativos são indicados à parte e os removidos da v2 não contam.
  - Também aparecem as categorias guardadas que não estão na lista fixa.
  - As categorias vazias ficam numa lista recolhida.
  - Se houver medicamentos sem categoria, isso é indicado.
  - Estado vazio com "Adicionar medicamento".
- **Ficha:**
  - Cabeçalho com fotografia proporcional (`object-fit: contain`) ou marcador neutro (`data-image-placeholder` `none` ou `invalid`), nome (h1), dosagem e estados em texto.
  - As mesmas ações rápidas.
  - Horários, Stock (v2: o resumo de sempre; v1: a quantidade guardada, com a regra de sempre de ≤ 10 unidades), Validade (com nota factual e o guia de reciclagem quando expirado), Identificação e Utilização (só os campos preenchidos), e Mais (Ver a minha ficha, Ver interações).

## Testes
`tests/browser/sprint4-medicamentos.e2e.js` (78 verificações) cobre:
- contagens (inativos, removidos, categorias fora da lista, sem categoria), filtros, acessos, adicionar e estado vazio;
- ficha:
  - campos, fotografia válida, ausente e adulterada;
  - validade nos 4 casos;
  - stock v1 e v2 (configurado, baixo, por configurar);
  - vários lembretes e nenhum lembrete;
  - ações, regresso, nome com HTML e medicamento inexistente;
- dados preservados e v1 sem migrar;
- 320 px, iPhone SE, Pixel 7 e desktop nos dois temas (contraste AA, toque ≥ 44 px, fotografia sem esticar), foco, teclado e cabeçalhos.

Corrigido durante os testes:
- As categorias vazias estavam dentro de um `<details>` fechado e o Chromium continuava a dar-lhes tamanho, por isso o teste "nada tapado pela barra inferior" do Sprint 3 falhava. Passaram a um botão com `aria-expanded` e uma lista com `hidden`.
- O teste "campos existentes mantidos" do Sprint 3 procura "Data de validade" e "Notas". A data passou a ter o rótulo "Data de validade" e, quando há outros dados de utilização mas nenhuma nota, aparece "Sem notas. Podes acrescentá-las em Editar".

`sprint4.e2e.js`: as duas páginas saíram da lista de páginas antigas e passaram a ter uma verificação de que usam o design system (o número de verificações mantém-se em 80).

`sprint3.e2e.js`: o contraste da ficha passou a medir `.ds-md-card dd, .ds-md-card p` em vez de `.med-detail-card …`, porque os cartões mudaram de classe. A verificação é a mesma.

## Limitações
- Os ícones das categorias são genéricos e escolhidos pela app; não representam medicamentos.
- A pesquisa "Pesquisar" é a de sempre (lista Infomed, para adicionar). Para procurar no armário usa-se a pesquisa do Armário.
