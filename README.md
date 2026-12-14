# Manual del Estoicismo Para Una Vida Moderna — Página de Ventas (Español)

Página de vendas editorial, ultraleve e *mobile-first* do e-book **Manual del Estoicismo Para Una Vida Moderna** (El Señor Estoico), versão em espanhol baseada exatamente no layout da página em português e pronta para hospedagem **100% gratuita no GitHub + Vercel**.

## Como editar configurações rápidas
Abra o arquivo `config.js` para alterar em segundos (sem precisar compilar nada):
- `checkoutUrl`: link de pagamento na Hotmart (`https://pay.hotmart.com/M96069435G`)
- `priceCash` e `priceOriginal`: valores exibidos na página (`US$ 5.99` e `US$ 19.90`)
- `youtubeUrl`: link do canal exibido no rodapé
- `supportEmail`: seu e-mail profissional quando criar (aparece automaticamente no rodapé e na Política de Privacidade)
- `clarityProjectId`: ID gratuito do [Microsoft Clarity](https://clarity.microsoft.com/) para mapas de calor e gravações
- `metaPixelId`: ID do Meta Pixel (já dispara `InitiateCheckout` em `USD` com valor `5.99`)

## Rastreamento gratuito por rede social
A página repassa automaticamente o parâmetro `?src=` (e `utm_*`) para o link da Hotmart:
- **Instagram Direct:** `https://SEU-DOMINIO.vercel.app/?src=instagram`
- **Facebook Messenger:** `https://SEU-DOMINIO.vercel.app/?src=facebook`
- **YouTube:** `https://SEU-DOMINIO.vercel.app/?src=youtube`

## Como publicar gratuitamente (GitHub + Vercel)
1. Crie um repositório no GitHub (ex: `manual-estoicismo-es`).
2. Suba os arquivos desta pasta para o repositório.
3. Acesse [vercel.com](https://vercel.com/), clique em **Add New → Project** e importe o repositório `manual-estoicismo-es`.
4. Clique em **Deploy** (não precisa configurar comando de build). Em segundos sua página em espanhol estará no ar com HTTPS grátis.
