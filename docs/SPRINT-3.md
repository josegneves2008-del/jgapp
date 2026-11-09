# DailyMed — Sprint 3: experiência, navegação e utilidade diária

Branch: `dailymed-sprint3-ux` (a partir de `dailymed-sprint2-integration` @ `ef63ebe`). A arquitetura de armazenamento v2 não foi alterada: `js/v2-core.js` e `js/v2-store.js` ficaram intactos, e as vistas novas só leem dados.

## 1. Navegação (`js/nav.js`)

| Situação | Comportamento |
|---|---|
| Há uma página anterior dentro da app (neste separador) | "Voltar" regressa a essa página, com os parâmetros (`?id=`, `?cat=`, `?q=`…) |
| URL aberto diretamente, separador novo ou chegada de outro site | "Voltar" vai para o destino `data-back` **substituindo** a entrada atual; nunca sai da app |
| Página recarregada | A posição é recuperada a partir de `history.state` e do `sessionStorage` |
| Pesquisa e filtro do Armário, filtro do histórico, dia, mês e medicamento no calendário | Substituem a entrada (não acumulam histórico); a pesquisa mantém o foco |
| Depois de guardar um formulário | Volta à página anterior se ela for o destino, ou substitui o formulário; o "voltar" do browser já não reabre o formulário |
| Botões voltar/avançar do browser | Funcionam; o índice de cada entrada fica guardado no próprio histórico do browser |

Um único listener delegado trata todos os botões `.back-btn`, por isso não há listeners duplicados a cada render. A lógica de decisão é pura (`reduce`, `backAction`, `afterSaveAction`) e tem testes unitários.

## 2. Funcionalidades

- **Home (v2):**
  - data legível e "X de Y tomas registadas", em que só contam as tomadas e as não tomadas;
  - barra dividida entre tomadas e não tomadas, e contagens separadas: tomadas, não tomadas, por registar, adiadas e previstas;
  - os horários inexistentes por causa da mudança de hora ficam fora do total, com explicação;
  - uma toma futura é "prevista", nunca "em falta";
  - próxima toma destacada;
  - alertas separados para stock baixo, stock por confirmar e validade próxima, cada um com ligação para o filtro;
  - três estados vazios diferentes (sem medicamentos, sem lembretes, sem tomas hoje);
  - atalhos para adicionar medicamento, criar lembrete, abrir o calendário e abrir o relatório.
- **Armário:**
  - pesquisa por nome, substância ativa ou fabricante, sem distinguir acentos nem maiúsculas;
  - filtros: ativos, inativos, stock baixo ou por confirmar, validade próxima, expirados, em stock e ativos sem lembretes;
  - cartões com fotografia validada, nome, dosagem, substância, validade, stock com unidade e plural, e etiquetas de estado;
  - contagem dos resultados e estados vazios com a próxima ação;
  - identificadores escapados, para que dados importados não partam o HTML.
- **Ficha do medicamento:** ações rápidas (Editar, Stock, Histórico, Calendário) e horários configurados. Todos os campos anteriores foram mantidos.
- **Calendário (`#calendario`, v2):**
  - vista mensal começada à segunda-feira, com marcas para tomada, não tomada, importada e "sem registo hoje";
  - dia selecionável, filtro por medicamento e resumo semanal (só contagens, sem percentagens nem avaliações);
  - "sem registo" só aparece para hoje; dias passados sem registos ficam vazios e não se inventa nada;
  - ligação para o histórico completo.
- **Relatório de Medicação (`#relatorio`, v1 e v2):**
  - inclui nome, dosagem, substância, posologia e notas escritas pelo utilizador, horários, estado, stock, validade, e a data e hora de geração;
  - nota obrigatória: "Informação introduzida pelo utilizador. Deve ser confirmada com um profissional de saúde.";
  - botão "Imprimir / Guardar como PDF" (usa `window.print()`), com estilos de impressão em A4 que escondem a navegação, os botões e os avisos;
  - nenhum pedido a servidores.

## 3. Bugs corrigidos

1. "Voltar" com `history.length > 1` podia mandar o utilizador para fora da app e ignorava o `data-back`.
2. Cada letra escrita na pesquisa do Armário criava uma entrada no histórico, e o campo perdia o foco.
3. O total de tomas da Home incluía horários que não existem por causa da mudança de hora.
4. Ao abrir a app aparecia "Este separador não pode gravar agora". A causa era uma gravação automática dos alertas feita antes de o separador ter a escrita; agora espera por ela.
5. A reciclagem, a lista de viagem e as Definições diziam "guardado" mesmo quando a gravação era recusada num separador só de leitura.
6. No tema escuro, as linhas das tomas e os botões tinham texto escuro sobre fundo escuro, os alertas eram claros e havia uma faixa branca no fim da página.
7. Fora dos cinco separadores (calendário, relatório…), a barra inferior continuava a marcar o separador anterior; passou a usar `aria-current`.
8. No Armário havia dois botões "+" sobrepostos.
9. A barra inferior dependia do Tailwind do CDN: sem rede, os botões ficavam com 20 px de altura.

### Encontrados na auditoria final (corrigidos, com testes)

10. "Voltar" saía da app quando o utilizador ia a outro site no mesmo separador e depois voltava a abrir a DailyMed.
11. O calendário aberto com dados em recuperação sugeria "atualizar".
12. A Home sem tomas no dia mostrava "0 de 0" e cinco contagens a zero.
13. A 320 px, as etiquetas das contagens partiam palavras a meio.
14. Faltava contraste em vários textos (medido pela regra WCAG AA de 4,5:1): no tema escuro, os cartões da ficha e do calendário (o resumo semanal ficava invisível), os rótulos, os títulos de secção e o stock nos cartões; no tema claro, as etiquetas das contagens (4,39:1).

## 4. Acessibilidade e responsividade

- Contraste: `--primary-strong` (`#5f4a99`) para texto e foco, porque o lilás `#9482bd` sobre branco não tem contraste suficiente para texto pequeno.
- Foco visível em todos os controlos.
- Alvos de toque de pelo menos 44 × 44 px (barra inferior, voltar, ações das tomas, atalhos, calendário, ligações), verificados em iPhone SE, 320 px e Pixel 7.
- Nenhum scroll horizontal. O conteúdo não fica tapado pela barra inferior (`#app` com espaço igual à altura da barra mais a área segura).
- Labels nos campos novos e nas Definições.
- Calendário com `aria-label` por dia e `aria-current="date"`.
- `prefers-reduced-motion` respeitado.
- Confirmação antes de remover (já existia, agora com teste). Feedback ("Tema guardado", "Notificações ativadas", erros de gravação) depois de guardar.

## 5. Avaliação de funcionalidades futuras (não implementadas)

| Ideia | Viabilidade | Riscos e condições |
|---|---|---|
| **Importar/restaurar cópia JSON** | Alta. A exportação já tem SHA-256 e a v2 tem um diário de propriedade e uma recuperação testados. | Substituir dados é a operação mais perigosa da app. Condições mínimas: pré-visualização do que muda; validação do checksum, do formato e de `validateState`; cópia de segurança automática dos dados atuais antes de substituir; confirmação explícita; escrita com o mesmo diário pre/intent da migração; separador de escrita e Web Locks obrigatórios; testes de falha a meio. Sugiro um sprint próprio. |
| **Notificações com a app fechada** | Baixa sem servidor. Uma página web só notifica com a página aberta. | Implica Service Worker com Push API (um servidor que envia as notificações, com dados de horários a sair do dispositivo) ou Notification Triggers (experimental, não disponível em geral). Até haver uma solução real e testada, a app deve continuar a dizer que os lembretes precisam da página aberta. |
| **Instalação como app (PWA)** | Alta: manifest e Service Worker. | O Service Worker guarda versões antigas em cache. Com dados v2 isto exige versionamento e atualização controlada, porque um separador antigo é exatamente o risco tratado no Sprint 2. Testar a atualização da cache antes de publicar. |
| **Funcionamento offline** | Média. Os dados já são locais. | Hoje a app depende de CDNs (Tailwind, fontes, Leaflet). Seria preciso compilar o Tailwind (como já recomenda o comentário no `index.html`) e servir as fontes localmente; os mapas da reciclagem continuariam a precisar de rede. |
| **Previsão de fim do stock** | Alta. Dados disponíveis: saldo, quantidade por toma e horários ativos. | Tem de ser apresentada como estimativa ("ao ritmo dos horários configurados, cerca de N dias"), sem considerar tomas não registadas nem alterações futuras, e nunca como instrução clínica. Cuidado com o stock por confirmar (insuficiente): nesse caso não se mostra previsão. |
| **Lembretes de reposição** | Média. Pode basear-se no limiar de stock baixo (5 tomas). | Partilha a limitação das notificações (só com a página aberta). É um lembrete pessoal, não uma recomendação para comprar ou tomar. |

## 6. Limitações que continuam

- As notificações só funcionam com a página aberta, sem alterações neste sprint.
- O calendário e a Home nova usam os dados v2. Em v1 o calendário mostra uma ligação para atualizar; o relatório funciona nas duas versões.
- Os registos importados da versão anterior não têm medicamento associado e só aparecem no calendário com o filtro "Todos".
- O Tailwind continua a vir de um CDN, e as classes do Tailwind usadas nas vistas antigas precisam dele. As vistas novas e a barra inferior já não precisam.
- No desktop, o botão "+" global (de antes deste sprint) fica encostado à direita da janela, fora da coluna da app. É só estético e não foi alterado.
- O campo de pesquisa e outros campos das vistas antigas continuam com fundo claro no tema escuro.
