# Revisão visual e editorial — Estudo de Tarifa Social 2027

Novas versões (os originais não foram alterados):

- `estudo_tarifa_social_2027_v2.html` — HTML local (offline, logo embutida em base64, sem dependências externas).
- `estudo_tarifa_social_2027_v2.pptx` — 5 slides 16:9, gráficos e tabelas nativos e editáveis, notas do apresentador com o método.
- `revisao_visual_v2/fonte/` — código-fonte (UI, CSS, motor de cenários `cen_lib2.js`, geração do PPTX).

O motor de cálculo (`core3`/`core4`) e a base embutida são os mesmos dos arquivos originais. `cen_lib2.js` apenas devolve, além dos totais, a série mensal, o acumulado por mês de implantação e os limites matemáticos. Os números do HTML e do PPTX saem da mesma função.

## O que mudou

HTML: menu lateral recolhível (Visão geral, Cenários 1 a 3, Comparativo financeiro, Cronograma, Premissas); logo discreta e identificação "Inteligência Comercial / Planejamento Tarifário 2027"; paleta azul-marinho da logo, tipografia serifada nos títulos; meta de 20.000 como equação única (9.873 + 1.200 + 8.927) com barra proporcional; cada cenário com a mesma estrutura (composição da carteira, resultado mensal, período de impacto separando dez/2026, 2027, acumulado e anual recorrente); comparativo com barras horizontais, limites matemáticos em tracejado e em seção própria; cronograma com seletor de mês (dez/2026 ou qualquer mês de 2027) que atualiza gráficos e quadro mensal; premissas com coluna "Natureza" (dado, premissa, estimativa, resultado). Cards, sombras, gradientes, ícones e emojis foram retirados. Rótulos de cenário agora são "maior impacto financeiro", "impacto intermediário", "menor impacto financeiro".

PPTX: capa institucional, composição da meta e dos cenários, impacto financeiro, explicação da diferença, momento de implantação e decisão.

## Registro de pontos metodológicos (nada foi alterado em silêncio)

1. **Logo.** `AGUAS.webp` e o `.pptx` original citados no pedido não estavam disponíveis no ambiente; foi usada a logo da imagem enviada (`images/6.jpg`), sem alteração. O PPTX foi montado do zero com o conteúdo dos cenários.
2. **Orçamento 2027** (1.200 economias): é valorizado pela conta média por economia ativa da carteira do Estudo 4, igual nos três cenários, e contado uma única vez. Não é a conta das ligações selecionadas em cada cenário.
3. **Cortadas com esgoto ativo:** a cobrança só do esgoto é uma estimativa pela tarifa (56,2% ou 93,8%); a base não traz o valor efetivamente faturado dessas ligações. Demais cortadas entram só como número; não há recuperação de faturamento.
4. **Inadimplência:** só existe a histórica (nov/2025 a out/2026), por ligação; ligação sem histórico recebe a média da carteira (ativas ou cortadas). Não há inadimplência projetada distinta, portanto o HTML não apresenta duas séries.
5. **Limites matemáticos** (maior e menor impacto possível): fracionam economias de uma mesma ligação e usam seleções distintas para faturamento e arrecadação. Aparecem em seção própria e em barras tracejadas e não são carteiras operacionais. Em faturamento, os cenários 1 e 3 coincidem exatamente com os extremos em todos os meses de implantação; em arrecadação ficam a cerca de 3% deles (dez/2026).
6. **Ligações desligadas:** não existem na base; o termo "cortadas e desligadas" não é usado.
7. **Anual recorrente** (monthly × 12) é independente do mês de implantação e não é somado ao acumulado dez/2026 a dez/2027. Verificado: o acumulado do motor coincide com o cálculo analítico por mês (diferença máxima ≈ 2e-9).
8. **Diferenças entre cenários** são calculadas sobre valores sem arredondamento (ex.: arrecadação −R$ 1.658.023,57; faturamento −R$ 1.685.411,14, dez/2026), exibidas em R$ mi.
9. **Meta e base:** 9.873 + 1.200 + 8.927 = 20.000 em todos os meses de implantação testados (dez/26, jan, jun, dez/27).
10. **Pontos que dependem de confirmação da área:** origem da meta de 20.000 (apenas citada como "definida pela empresa"); adesão de 100% dos selecionados (premissa do motor); lista de prioridade usada na ordenação dentro de cada grupo (herdada do Estudo 3).
11. **Cálculo por economia no slide 4:** valor médio do grupo quando usado por inteiro; o grupo usado em parte (ativas sem esgoto no cenário 1, ativas 56,2% no cenário 3) tem média ligeiramente diferente, o que explica diferenças de centavos entre cenários.
