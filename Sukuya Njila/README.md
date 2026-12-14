# Maquete do Site – Sukuya Njila Express — entire project

This project’s pages, files, and uploads as this browser tab had them at export.
Anything left out is listed below.

## Contents

- `Main.dc.html`
- `canvas.json` — the canvas: its pages, where each artboard sits, its notes and shapes
- `assets/` — files uploaded to the design (images, fonts, media)
- `_runtime/` — what runs the pages in a browser; not part of the design

## Uploaded files

Images, fonts and media uploaded to the design are written once each under
`assets/` — 5 in this export — and the exported files refer to them there. A
reference a script puts together while the page runs (for example
`"/_blob/" + id`) is not rewritten and does not load from this folder.

A page in a subfolder may not show an upload that reaches it through a script, a data
file or an imported component, because those files link to `assets/` from a different folder.

## Viewing

To view a page, start a local web server in this folder (for example `python3 -I -m http.server`), then open an artboard’s `.dc.html` file through it. Opening the file directly may not work, because some browsers block its scripts.

## Publicar no Netlify

O ficheiro `netlify.toml` configura a pasta do projecto como conteúdo estático e encaminha a raiz do domínio para `Main.dc.html`. Ligue um repositório GitHub ao Netlify e publique a pasta do projecto sem comando de build. O `netlify.toml` já define as opções necessárias.

Após a publicação, associe o domínio personalizado nas definições do site Netlify e configure os registos DNS indicados no painel. O QR code da página usa o endereço público actualmente aberto no navegador.

## Left out of this export

The export never includes hidden files (files whose names start with a dot) or
files the editor keeps for its own use.
