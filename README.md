<div align="center">

# 📡 Radar de Cupons

**Os cupons de Mercado Livre, Amazon, Shopee, Growth, iFood, Magazine Luiza e Americanas em um só lugar — código, desconto, regra e validade. Sem grupo de WhatsApp, sem enrolação.**

![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-green)
![Sem build](https://img.shields.io/badge/build-nenhum-blue)
![HTML CSS JS](https://img.shields.io/badge/stack-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-orange)
![PRs bem-vindos](https://img.shields.io/badge/PRs-bem--vindos-brightgreen)

<img src="assets/favicon.svg" alt="Logo do Radar de Cupons" width="120">

</div>

> 🎟️ **Cupons públicos coletados em 30/12/2026** de fontes públicas (Pelando, Promobit e canais públicos), com o link oficial da loja em cada cartão. Cupom pode esgotar ou ser segmentado: confira desconto, regra e validade na loja antes de pagar.

## Por que existe

Cupom bom costuma estar espalhado em grupo de WhatsApp, canal de ofertas e print perdido na galeria. Quando você acha, já venceu — ou ninguém sabe a regra. O Radar junta tudo em uma página só, organizada por loja, com a validade contada em dias e o código a um toque de distância.

## O que ele faz

- **Sete lojas**: Mercado Livre, Amazon, Shopee, Growth (suplementos), iFood (delivery), Magazine Luiza e Americanas, cada uma com sua cor no vidro
- **Cartão de cupom de verdade**: desconto gigante primeiro, regra logo abaixo, picote e código destacável
- **Copiar com um toque**: botão Copiar com confirmação visual
- **Filtro por loja e busca** por loja, desconto, título ou código
- **Validade inteligente**: "vence hoje", "vence amanhã", "válido até 05/01 (7 dias)", com alerta quando está acabando
- **Janela de 7 dias**: a ideia é manter no radar só cupons vistos na última semana (veja `scripts/README-coleta.md`)
- **Fundo claro e colorido, sem preto**: as cores das lojas brilham atrás do vidro; depois das 19h o fundo vira um entardecer pastel, nunca preto
- **Funciona no celular** e pode ser instalado como app (PWA)
- **Sem cadastro, sem rastreio, sem anúncio, sem chave de API**

## Usar agora

- **Página (celular, iPhone e computador):** https://pauloo9918.github.io/radar-de-cupons/
- **APK Android:** baixe `RadarDeCupons.apk` na [release mais recente](https://github.com/pauloo9918/radar-de-cupons/releases/latest) e instale (o Android pode pedir permissão para instalar de fora da Play Store).
- No iPhone: abra a página no Safari → Compartilhar → **Adicionar à Tela de Início**.

Ao abrir, o app mostra uma intro curta com a logo e o nome **Radar de Cupons**, depois entra suave na lista. Todo dia por volta das 8h, ele avisa no celular com o resumo dos melhores cupons (só quando entra cupom novo).

## Como rodar

Não precisa instalar nada nem fazer build. Só precisa de um servidor local simples, porque o navegador não deixa ler o JSON abrindo o arquivo direto do disco:

```bash
git clone https://github.com/pauloo9918/radar-de-cupons.git
cd radar-de-cupons
python3 -m http.server 8000
# abra http://localhost:8000
```

Qualquer hospedagem de site estático serve (GitHub Pages, Netlify, Cloudflare Pages): é só publicar a pasta.

## Como contribuir com um cupom

1. Confira o cupom em uma **fonte pública** (página da loja, Pelando, Promobit etc.): código, desconto, regra e validade.
2. Adicione um item em `data/coupons.json`:

```json
{
  "id": "ml-2026-12-30-exemplo",
  "loja": "mercado-livre",
  "desconto": "R$ 30 OFF",
  "titulo": "Desconto em compras selecionadas",
  "codigo": "CODIGO",
  "regra": "Compra mínima de R$ 199 em produtos participantes.",
  "validade": "2026-12-31",
  "fonte": "Nome da fonte pública onde foi conferido"
}
```

3. Atualize o campo `atualizado_em` e abra um pull request.

Regras da casa: cupom sem fonte conferida não entra; nada de código inventado; venceu, sai do radar.

## Como os cupons novos chegam em quem baixou

Ninguém precisa baixar APK novo para receber cupom novo:

1. Ao abrir, o app/página mostra na hora o **último cache salvo** no aparelho (ou os dados embutidos no APK, na primeira vez) — funciona offline.
2. Em seguida, busca `data/coupons.json` da **página pública no GitHub Pages** (`https://pauloo9918.github.io/radar-de-cupons/data/coupons.json`). Se vier uma versão válida, troca os cupons na tela e salva no cache para a próxima abertura sem internet.
3. Sem internet ou com a página fora do ar, nada quebra: ficam os cupons do cache/embutidos.

Ou seja: **atualizar `data/coupons.json` no repositório atualiza todos os aparelhos** na próxima abertura. APK novo só é preciso se mudar o visual ou o funcionamento do app.

## Notificação: resumo da manhã

O app Android avisa **de manhã, por volta das 8h**, os melhores cupons do dia (os 3 maiores descontos, com código), sem a pessoa precisar abrir o app:

- Ao abrir o app pela primeira vez, ele pede a **permissão de notificação** (Android 13 ou mais novo). Se a pessoa negar, o app funciona normal, só não avisa.
- Todo dia ~8h o app busca a lista nova no GitHub Pages (sem internet, usa os cupons embutidos no APK) e manda **um** resumo curto. Tocou na notificação, abre o app.
- **Sem cupom novo, sem aviso**: se a lista não mudou desde o último resumo, o app fica quieto para não incomodar.
- Reiniciou o celular ou atualizou o app, o aviso das 8h é remarcado sozinho. Não usa alarme exato nem serviço rodando o tempo todo — é um agendamento leve do próprio Android.

## Atualizar os cupons

1. Edite `data/coupons.json` só com cupons conferidos em fonte pública (código, desconto, regra, validade e `fonte_url`).
2. Rode `sh scripts/gerar-dados.sh` para embutir os dados em `assets/cupons-dados.js` — é isso que faz os cupons aparecerem **offline no APK**, sem depender de fetch em `file://`.
3. Rode `sh scripts/preparar-android.sh` antes de compilar o APK.

## Como adicionar uma loja nova

Hoje são 7 lojas, mas a estrutura foi feita para crescer. Para entrar uma loja nova são poucos passos — use um **slug** curto, sem acento e com hífen (ex.: `loja-nova`), igualzinho nos 4 lugares:

1. **Cor no vidro** — em `assets/style.css`, no `:root`, adicione a cor da marca (uma versão escura o bastante para ler no vidro claro, e a viva para o risquinho do filtro):
   ```css
   --loja-nova:#7a1fa2; --loja-nova-vivo:#ab47bc;
   ```
   E, junto dos outros filtros:
   ```css
   .filtro[data-loja="loja-nova"]{box-shadow:inset 0 -3px 0 var(--loja-nova-vivo)}
   ```
2. **Nome e cor** — em `assets/app.js`, no mapa `LOJAS`:
   ```js
   "loja-nova": { nome: "Loja Nova", cor: "var(--loja-nova)" }
   ```
3. **Botão de filtro e contador** — em `index.html`, adicione o botão junto dos outros e suba o número de lojas no hero (o contador de cupons é automático):
   ```html
   <button type="button" class="filtro" data-loja="loja-nova">Loja Nova</button>
   ```
   Aproveite e inclua a loja no `<title>` e no texto do hero.
4. **Cupons** — em `data/coupons.json`, adicione os cupons com `"loja": "loja-nova"`, sempre conferidos em fonte pública (exemplo só com `"exemplo": true` e selo visível).
5. **Textos** — atualize a lista de lojas neste README e a `description` do `manifest.webmanifest`.
6. **Confira como cliente** — rode o servidor local, clique no filtro novo, veja se só aparecem os cupons da loja, se o contador bate e refaça os screenshots em `docs/`.

## Estrutura do projeto

```
radar-de-cupons/
├── index.html              # página única
├── manifest.webmanifest    # PWA (instalar como app)
├── assets/
│   ├── style.css           # visual (grade de 8pt, 4 tamanhos de fonte)
│   ├── app.js              # busca, filtro, copiar, validade, luz ambiente
│   └── favicon.svg         # logo do radar
├── data/
│   └── coupons.json        # os cupons (edite aqui)
├── android/                # app Android (WebView) que gera o APK
├── docs/                   # screenshots e ícone
└── scripts/
    └── README-coleta.md    # ideia de coleta pública, sem scraping agressivo
```

## Design

O visual segue 6 regras para não ter cara de app genérico: hierarquia com o desconto gigante primeiro, grade de espaçamento de 8 pontos, só 4 tamanhos de fonte na tela toda, hero de ponta a ponta, painéis de vidro colorido sobre fundo claro e vivo, e luz ambiente que vira entardecer pastel à noite (nunca preto). Nada de degradê roxo, nada de emoji como enfeite, nada de "bem-vindo de volta".

## Licença

[MIT](LICENSE) — use, copie e melhore à vontade, mantendo o aviso de copyright.

---

<div align="center">

Feito por **Paulo Brito**

Se o Radar te economizou uns reais, deixa uma ⭐ no repositório.

</div>
