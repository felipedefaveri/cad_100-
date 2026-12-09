# Estudos de tarifa social 2027 · Águas do Imperador (comunidades de Petrópolis)

Seis estudos para ampliar as economias com tarifa social (hoje 9.873; meta institucional 20.000).

## Arquivos principais

| Arquivo | Para que serve |
|---|---|
| `TARIFA_SOCIAL_2027_SIMULADOR.xlsx` | Simulador em Excel. Cada aba de estudo (09, 10, 11, 13, 14, 15) começa com as premissas do estudo: objetivo, como a base foi selecionada, como os cálculos foram feitos, premissas vigentes e limitações. Premissas editáveis na aba 02 e nos blocos A das abas 13, 14 e 15. A aba 18 traz as premissas do plano plurianual (PPA 2026). |
| `ANALITICO_ESTUDOS_2027.xlsx` | Analítico: uma linha por ligação selecionada em cada estudo, com o mês em que entra na tarifa social e como o faturamento, a arrecadação e a inadimplência são formados mês a mês. Estudos 1 a 3 (implantação gradual), 4 e 5 (mês de implantação escolhido na aba Premissas) e a projeção do estudo 6 (novas + atuais). |
| `simulador_tarifa_social_2027.html` | Simulador interativo (abre no navegador, sem instalar). Mesmas premissas e resultados do Excel. |

## Os estudos

1. **Estudo 1**: recupera todas as ligações cortadas.
2. **Estudo 2**: cortadas + ativas até 6.000 novas economias.
3. **Estudo 3**: cortadas + ativas até a meta de 20.000.
4. **Estudo 4**: ativas (as do estudo 2 e o restante) e, para completar a meta, as cortadas necessárias só como número; toda a carteira no mês de implantação escolhido.
5. **Estudo 5**: ativas + cortadas só como número (as cortadas não são religadas e não faturam).
6. **Estudo 6**: projeção de longo prazo (2027 a 2052) das 20.000 economias da meta contratual: as novas do estudo 4 (ou 5) mais as 9.873 que já têm tarifa social hoje (2.149 sem cobrança de esgoto, 4.095 com esgoto coletado, 3.629 com esgoto tratado, a partir do relatório de 9.879 economias, reduzido proporcionalmente). Reajuste, inflação, juros e inadimplência editáveis, com o plano plurianual como referência. As atuais já recebem o desconto desde janeiro de 2027; o resultado mostra em separado a parte das novas e a das atuais.

Conta por economia (todos os estudos): água R$ 66,72 (já com o reajuste de 2027); com esgoto ativo soma R$ 37,49 (coletado) ou R$ 62,58 (tratado); desconto da tarifa social de 50%. A arrecadação usa o índice histórico de recebimento de cada ligação.

## Versão só do Estudo 4 (clientes ativos, entrada em dez/26 e 2027)

Arquivos independentes dos principais acima (que continuam como estavam). Trazem apenas o Estudo 4. A meta é **incrementar 10.127 economias** (de 9.873 para 20.000). Dessas, **1.200 já estão previstas no orçamento de 2027** (100 inclusões por mês, de janeiro a dezembro; parâmetros editáveis no simulador e na aba Premissas do Excel), contadas dentro da meta: o estudo acrescenta as outras **8.927**. O orçamento é valorizado pela conta média por economia da carteira do estudo (estimativa; pode ser trocado por valor orçado) e aparece separado do estudo e somado no total. Você define quantas economias do estudo entram em dez/26 (de 0 a 8.927, por campo ou controle deslizante) e como o restante entra em 2027: tudo em um único mês ou dividido em 2 a 12 meses (partes iguais a partir do mês escolhido, com ajuste manual de quanto entra em cada mês); os resultados se ajustam.

| Arquivo | Para que serve |
|---|---|
| `simulador_estudo4_clientes_ativos_2027.html` | Simulador interativo só com o Estudo 4 (abre no navegador, sem instalar). Tem a aba **Compilado · mapa e valores** (sem o painel lateral: quadro com 4 cenários e o orçamento de 1.200 inclusões, mais o mapa) (mapa Leaflet com as ligações do estudo dentro, na borda e fora das comunidades do IBGE, tabelas por origem, bairro, comunidade e ruas fora; segue as premissas do painel; o fundo do mapa precisa de internet). Tem passo a passo na própria página, 4 cenários prontos (botões) e mostra dez/26 + 2027 mês a mês, acumulado 2026+2027, impacto anualizado, sensibilidade da inadimplência, lista de ligações e validação. |
| `ANALITICO_ESTUDO4_CLIENTES_ATIVOS_2027.xlsx` | Analítico por ligação, com a conta normal, a conta social e o faturamento e a arrecadação de dez/26 e de cada mês de 2027. Na aba Premissas: economias em dez/26 (C11) e mês do restante (C10); as abas recalculam. |
| `BAIRROS_ESTUDO4_ECONOMIAS_E_MANCHAS.xlsx` | Relação de bairros: economias residenciais sem tarifa social hoje (total do bairro), economias na meta, % e situação do bairro na malha de comunidades (IBGE e delimitação da concessionária), com a lista das comunidades por bairro. |
| `EMAIL_ESTUDO4_CENARIOS.html` | Rascunho do e-mail (abre no navegador; botão Copiar): 4 cenários (restante sempre em jan/27) com impacto em dez/26, 2027 e total dez/26 a dez/27, mapa e bairros. |
| `MAPA_COMUNIDADES_BAIRROS_ESTUDO4.png` | Mapa (imagem) com os bairros que têm economias selecionadas e as manchas de comunidade, com o total de economias residenciais por bairro. |

**Tarifa:** em 2026 não há reajuste. Dez/26 usa a tarifa atual (água R$ 61,10, que é o valor de 2027 dividido por 1,092049) e 2027 usa o valor com reajuste de 9,2049% (água R$ 66,72). O reajuste é um parâmetro do simulador e da aba Premissas do Excel.

Resultado padrão (todas em dez/26): 9.010 ligações, 10.128 novas economias, base de 20.001; arrecadação −R$ 420 mil em dez/26, −R$ 5,51 mi em 2027 e −R$ 5,93 mi no acumulado; perda anual recorrente de −R$ 5,51 mi.

Bairros (cenário padrão): mancha IBGE 6.901 economias (68,1%), só delimitação da concessionária 877 (8,7%), bairro sem mancha na malha 1.778 (17,6%), sem correspondência 572 (5,6%: Vila Constância e Q. Italiano). Limite: é a situação do bairro, não a posição exata da ligação. O PLHIS ainda não foi cruzado.

`versoes_anteriores/` guarda versões antigas dos arquivos.


### Simulações por tipo de esgoto (no mesmo simulador)

O painel do simulador tem o grupo **Simulação: quais ligações entram**, com 4 simulações sobre a mesma base (sem ligações que já têm tarifa social, com o orçamento de 1.200 inclusões contado dentro da meta), numeradas da de maior para a de menor impacto na arrecadação quando completam a meta (premissas padrão, tudo em dez/26, total dez/26 a dez/27 com orçamento):

1. **Simulação 1** (−R$ 5,64 mi): todas as ativas (Estudo 4); complemento com cortadas só como número.
2. **Simulação 2** (−R$ 5,13 mi): ativas com esgoto ativo de 93,8%; complemento com ativas de 56,2%, ainda falta 1.898.
3. **Simulação 3** (−R$ 4,70 mi): ativas sem cobrança de esgoto + 56,2%; complemento com cortadas só como número.
4. **Simulação 4** (−R$ 4,63 mi completando; −R$ 0,26 mi sozinha): só cobrança de esgoto, ou seja, ligações com água cortada (não ativa) e esgoto ativo de 56,2%/93,8% (1.224 economias, pagam só o esgoto, R$ 37,49 ou R$ 62,58, com 50% de desconto) **+ demais cortadas** (936, só número; a base não tem ligações desligadas). Sozinha traz 2.160 economias; completa com todas as ativas.

Cada simulação tem a opção *Completar com as outras ligações*: desligada, entra só o grupo principal e o total fica abaixo da meta (ex.: a Simulação 3 sozinha traz 1.985 economias). Os grupos podem ser alterados (*Personalizada*). A aba *Compilado* mostra as 4 lado a lado, com e sem complemento.


### Cenários da planilha "cenários_tarifa_social_base_comunidades" (HTML à parte)

`cenarios_tarifa_social_base_comunidades.html` calcula os 3 cenários da planilha (prioridade e complementos empilhados até 20.000 economias, com as 9.873 atuais e as 1.200 do orçamento), com faturamento, arrecadação e inadimplência por grupo, e permite escolher quando as economias entram (dez/26 a dez/27). Não altera o simulador do Estudo 4.

- **Cenário 1**: ativas esgoto 93,8% (1.985), 56,2% (5.044) e sem esgoto (1.898 de 3.026). Pior: −R$ 5,82 mi de arrecadação e −R$ 6,25 mi de faturamento de dez/26 a dez/27.
- **Cenário 2**: ativas 56,2% (5.044), sem esgoto (3.026) e cortadas (857 de 936). −R$ 4,73 mi / −R$ 5,08 mi.
- **Cenário 3**: água cortada com esgoto ativo (1.224, pagam só o esgoto), demais cortadas (936), ativas sem esgoto (3.026) e ativas com esgoto 56,2% (3.741 de 5.044). Chega a 20.000. Melhor: −R$ 4,17 mi / −R$ 4,57 mi.

## Estudo de tarifa social 2027 · versão revisada (v2)

| Arquivo | O que é |
|---|---|
| `estudo_tarifa_social_2027_v2.html` | HTML revisado (offline, logo embutida): visão geral, três cenários, comparativo, cronograma por mês de implantação, mapa das ligações e premissas. Inadimplência de 5,23%; água cortada ou desligada sem faturamento. O fundo do mapa precisa de internet. |
| `estudo_tarifa_social_2027_v2.pptx` | Apresentação de 5 slides, editável, com os mesmos números do HTML. |
| `ANALITICO_CENARIOS_TARIFA_SOCIAL_2027.xlsx` | Base geral (16.343 ligações) com as colunas Cenário 1, 2 e 3, uma aba por cenário com as ligações utilizadas e resumo com as premissas. |
| `revisao_visual_v2/` | Registro de mudanças e inconsistências, e código-fonte. |
