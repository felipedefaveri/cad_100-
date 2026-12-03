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

## Versão só do Estudo 4 (clientes ativos, implantação em janeiro)

Arquivos novos, independentes dos principais acima (que continuam como estavam). Trazem apenas o Estudo 4, já com o mês de implantação em **janeiro**, o pior cenário (12 meses de efeito em 2027). O mês pode ser alterado.

| Arquivo | Para que serve |
|---|---|
| `simulador_estudo4_clientes_ativos_2027.html` | Simulador interativo só com o Estudo 4 (abre no navegador, sem instalar). Premissas à esquerda, resultado mês a mês, comparativo por mês de implantação, impacto anualizado, sensibilidade da inadimplência, lista de ligações e validação. |
| `ANALITICO_ESTUDO4_CLIENTES_ATIVOS_2027.xlsx` | Analítico só do Estudo 4: uma linha por ligação selecionada, com a conta normal, a conta social e o faturamento e a arrecadação de cada mês. O mês de implantação está na aba Premissas (padrão 1 = janeiro) e as abas recalculam. Inclui resumo mensal, impacto anualizado e comparativo dos 12 meses. |

Resultado padrão (janeiro): 9.010 ligações, 10.128 novas economias, base de 20.001; impacto de −R$ 5.905.143 no faturamento e −R$ 5.508.425 na arrecadação em 2027, igual ao anualizado.

`versoes_anteriores/` guarda versões antigas dos arquivos.
