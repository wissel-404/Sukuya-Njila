# Sukuya Njila Express

Website construído com HTML, CSS e JavaScript, publicado como site estático na Netlify. A pasta `netlify/functions` contém a função que recebe pedidos e disponibiliza a gestão autenticada.

## Desenvolvimento

```sh
npm install
npm test
npx netlify-cli dev
```

O Netlify Dev serve as páginas estáticas e as funções no mesmo endereço local. A variável `ADMIN_PASSWORD` é necessária para aceder à gestão; defina-a no ambiente local ou nas variáveis do site Netlify, com pelo menos 16 caracteres. Não a inclua no código nem a publique.

## Publicação na Netlify

Ligue o repositório ao Netlify e configure a pasta `Sukuya Njila` como base. Deixe o comando de build vazio e use `.` como pasta de publicação. O `netlify.toml` define a pasta de funções.

Os pedidos são guardados no Netlify Blobs. A configuração de produção exige uma variável `ADMIN_PASSWORD` com pelo menos 16 caracteres nas definições do site Netlify. Sem essa configuração, as operações administrativas são recusadas. O painel mantém o token apenas na sessão da página.

## Páginas

- `Main.dc.html` — página inicial
- `sobre.html` — empresa
- `sistema.html` — modelo EPRS
- `frota.html` — viaturas
- `recrutamento.html` — recrutamento
- `solicitar.html` — pedidos de transporte ou aluguer
- `painel.html` — gestão de pedidos e custos
