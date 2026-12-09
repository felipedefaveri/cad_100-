# Revisão visual e editorial — Estudo de Tarifa Social 2027

Novas versões (os originais não foram alterados):

- `estudo_tarifa_social_2027_v2.html` — HTML local (offline, logo embutida em base64, sem dependências externas).
- `estudo_tarifa_social_2027_v2.pptx` — 5 slides 16:9, gráficos e tabelas nativos e editáveis, notas do apresentador com o método.
- `revisao_visual_v2/fonte/` — código-fonte (UI, CSS, motor de cenários `cen_lib2.js`, geração do PPTX).

O motor de cálculo (`core3`/`core4`) e a base embutida são os mesmos dos arquivos originais. `cen_lib2.js` apenas devolve, além dos totais, a série mensal, o acumulado por mês de implantação e os limites matemáticos. Os números do HTML e do PPTX saem da mesma função.

## O que mudou

HTML: menu lateral recolhível (Visão geral, Cenários 1 a 3, Comparativo financeiro, Cronograma, Premissas); logo discreta e identificação "Inteligência Comercial / Planejamento Tarifário 2027"; paleta azul-marinho da logo, tipografia serifada nos títulos; meta de 20.000 como equação única (9.873 + 1.200 + 8.927) com barra proporcional; cada cenário com a mesma estrutura (composição da carteira, resultado mensal, período de impacto separando dez/2026, 2027, acumulado e anual recorrente); comparativo com barras horizontais, limites matemáticos em tracejado e em seção própria; cronograma com seletor de mês (dez/2026 ou qualquer mês de 2027) que atualiza gráficos e quadro mensal; premissas com coluna "Natureza" (dado, premissa, estimativa, resultado). Cards, sombras, gradientes, ícones e emojis foram retirados. Rótulos de cenário agora são "maior impacto financeiro", "impacto intermediário", "menor impacto financeiro".

PPTX: capa institucional, composição da meta e dos cenários, impacto financeiro, explicação da diferença, momento de implantação e decisão.

## Ajustes da segunda rodada

- **Água cortada com esgoto ativo:** não entra mais no faturamento nem na arrecadação (só conta como economia). Ligações com água desligada a pedido, potencial ou factível e esgoto ativo (43 ligações, 50 economias, residenciais, sem tarifa social, vindas da base geral) passaram a ser consideradas, com a conta de esgoto estimada pela tarifa e 50% de desconto. Aparecem como grupo próprio no cenário 3.
- **Inadimplência:** 5,23% para todas as ligações e para o orçamento 2027, antes e depois da tarifa social (sugestão do corporativo). O histórico de cada ligação deixou de entrar no cálculo e consta nas abas do analítico apenas como informação.
- **Analítico** (`ANALITICO_CENARIOS_TARIFA_SOCIAL_2027.xlsx`): aba Base geral (16.343 ligações da base original, com as colunas Cenário 1, 2 e 3 e a situação de cada ligação no estudo), uma aba por cenário com as ligações utilizadas (ordem de entrada, grupo, faturamento e arrecadação mensais, acumulado dez/26 a dez/27 e anual recorrente) e a aba Resumo e premissas, que fecha com os valores do HTML.
- **Mapa:** nova seção "Mapa das ligações" no HTML, com seletor de cenário, camadas (áreas de comunidade, ligações do cenário, ativas fora da seleção, tarifa social de hoje) e tabelas por grupo, bairro, comunidade e ruas fora. Leaflet e dados geográficos estão embutidos; só o fundo de ruas/satélite precisa de internet.

## Registro de pontos metodológicos (nada foi alterado em silêncio)

1. **Logo.** `AGUAS.webp` e o `.pptx` original citados no pedido não estavam disponíveis no ambiente; foi usada a logo da imagem enviada (`images/6.jpg`), sem alteração. O PPTX foi montado do zero com o conteúdo dos cenários.
2. **Orçamento 2027** (1.200 economias): é valorizado pela conta média por economia ativa da carteira do Estudo 4, igual nos três cenários, e contado uma única vez. Não corresponde a ligações definidas e por isso não aparece nas abas por ligação do analítico.
3. **Água cortada:** sem faturamento e sem arrecadação, e portanto sem recuperação financeira. Isso reduz o impacto do cenário 3 (os 1.224 do grupo cortadas com esgoto ativo deixaram de ter perda).
4. **Desligadas:** a base geral tem 288 ligações com água desligada a pedido, 249 delas fora do escopo anterior. Entram agora só as com esgoto ativo; as sem esgoto ativo permanecem fora. (A versão anterior deste registro dizia que a base não tinha desligadas; isso valia só para o escopo elegível.)
5. **Inadimplência única de 5,23%:** não há mais diferença entre inadimplência histórica e projetada. Em dez/2026, a perda de arrecadação do cenário 1 é de R$ 5,93 mi (antes, com o histórico, R$ 5,82 mi); a de faturamento não muda.
6. **Limites matemáticos** (maior e menor impacto possível): fracionam economias de uma mesma ligação e usam seleções distintas para faturamento e arrecadação. Aparecem em seção própria e em barras tracejadas e não são carteiras operacionais.
7. **Anual recorrente** (mensal × 12) é independente do mês de implantação e não é somado ao acumulado dez/2026 a dez/2027. O acumulado do motor coincide com o cálculo analítico por mês (diferença máxima ≈ 2e-9) e com a soma das ligações do analítico.
8. **Diferenças entre cenários** são calculadas sobre valores sem arredondamento.
9. **Meta e base:** 9.873 + 1.200 + 8.927 = 20.000 em todos os meses de implantação testados (dez/26, jan, jun, dez/27).
10. **Mapa:** só as ativas têm coordenada no cadastro (cerca de 62 cortadas); cortadas e desligadas selecionadas aparecem na contagem "sem coordenada", não no mapa.
11. **Pontos a confirmar com a área:** origem da meta de 20.000; adesão de 100% dos selecionados; critério de inclusão das desligadas com esgoto ativo.
