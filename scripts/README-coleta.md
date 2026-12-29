# Coleta de cupons — ideia documentada, sem scraping agressivo

Este projeto **não** faz scraping das lojas. A ideia de coleta, quando o dono
aprovar, é simples e respeitosa:

1. **Fontes públicas e permitidas**: páginas públicas de cupons e canais
   públicos de ofertas (ex.: Pelando, Promobit), lidos com calma, poucas
   vezes ao dia — nunca em massa, nunca contornando login, captcha ou
   bloqueio, e sempre respeitando os termos de uso e o `robots.txt` de
   cada site.
2. **Conferência humana antes de publicar**: todo cupom candidato passa por
   revisão — código, desconto, regra, validade e fonte — antes de entrar em
   `data/coupons.json`. Cupom sem fonte conferida não entra.
3. **Janela de 7 dias**: só ficam no radar cupons vistos nos últimos 7 dias;
   vencidos saem na atualização seguinte.
4. **Sem chaves, sem conta, sem compra**: a coleta não usa credencial de
   ninguém, não entra em grupo fechado, não aplica cupom e não compra nada.
   Ela só organiza informação pública.

Enquanto isso não é automatizado, a atualização é manual: editar
`data/coupons.json` (veja o README principal) e commitar.
