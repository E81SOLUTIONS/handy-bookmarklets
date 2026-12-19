# Handy bookmarklets

Small free tools that live in your browser's bookmarks bar. One click speeds up a video, darkens a page, cleans a link or
saves a table as a spreadsheet. No extension to install and no account.

**[Open the install page](https://e81solutions.github.io/handy-bookmarklets/)** and drag the buttons you want to your bookmarks bar.

## Tools

<!-- tools:en -->
| Tool | What it does |
|---|---|
| [Video speed](tools/video-speed/code.js) | Plays any video from 0.5x to 4x, on YouTube and most other sites, and keeps the speed for the next one. |
| [Floating video](tools/video-pip/code.js) | Keeps the video in a small window on top while you do something else. |
| [Repeat a part](tools/video-loop/code.js) | Marks a start and an end and repeats that part. Good for music, dance and languages. |
| [Save video image](tools/video-frame/code.js) | Saves the current frame as a PNG at full quality, without player buttons. |
| [Dark page](tools/dark-page/code.js) | Turns a bright page dark and keeps photos and videos in their normal colours. |
| [Read aloud](tools/read-aloud/code.js) | Reads the selected text, or the whole article, with your browser's voice. |
| [Count words](tools/word-count/code.js) | Shows words, characters and reading time for the selected text or the page. |
| [Clean link](tools/clean-link/code.js) | Copies the page address without the tracking codes added by ads and social networks. |
| [WhatsApp without saving](tools/whatsapp-chat/code.js) | Opens a WhatsApp chat with any number, without adding it to your contacts. |
| [Table to spreadsheet](tools/table-to-csv/code.js) | Saves a table from any page as a CSV file that opens in Excel or Google Sheets. |
<!-- /tools -->

## Install

1. Show the bookmarks bar: `Ctrl+Shift+B` on Windows and Linux, `Cmd+Shift+B` on Mac.
2. Open the [install page](https://e81solutions.github.io/handy-bookmarklets/).
3. Drag a button to the bar. To use it, open any site and click it.

If you would rather not drag, create a bookmark by hand and paste the text from the [dist](dist) folder as its address.

## Good to know

- The tools run only when you click them, on the page you are viewing. They send nothing to us.
- *Read aloud* uses your browser's voices. Some browsers process certain voices online.
- *WhatsApp without saving* opens `wa.me`, WhatsApp's official link, with the number you typed.
- Some sites block bookmarklets or protect their videos. In those cases the tool may not work.
- Messages appear in English, Portuguese or Spanish, following your browser.

## Contribute

Ideas and fixes are welcome: open an issue or a pull request. Each tool is a readable file in `tools/<name>/code.js`. After a
change, run `node build.js` (no dependencies) to update the page, the `dist` folder and the tables in this file.

## Português

Ferramentas pequenas e gratuitas que ficam na barra de favoritos do navegador, sem instalar extensão e sem criar conta.

1. Mostre a barra de favoritos com `Ctrl+Shift+B`.
2. Abra a [página de instalação](https://e81solutions.github.io/handy-bookmarklets/).
3. Arraste os botões que quiser para a barra. Para usar, abra um site e clique.

<!-- tools:pt -->
| Ferramenta | O que faz |
|---|---|
| [Velocidade do vídeo](tools/video-speed/code.js) | Toca qualquer vídeo de 0,5x a 4x, no YouTube e na maioria dos sites, e mantém a velocidade no próximo. |
| [Vídeo flutuante](tools/video-pip/code.js) | Deixa o vídeo numa janelinha por cima enquanto você faz outra coisa. |
| [Repetir trecho](tools/video-loop/code.js) | Marca início e fim e repete o trecho. Bom para música, dança e idiomas. |
| [Salvar imagem do vídeo](tools/video-frame/code.js) | Salva a cena atual em PNG na qualidade original, sem os botões do player. |
| [Página escura](tools/dark-page/code.js) | Escurece uma página clara e mantém fotos e vídeos nas cores normais. |
| [Ler em voz alta](tools/read-aloud/code.js) | Lê o texto selecionado, ou o artigo inteiro, com a voz do navegador. |
| [Contar palavras](tools/word-count/code.js) | Mostra palavras, caracteres e tempo de leitura do texto selecionado ou da página. |
| [Link limpo](tools/clean-link/code.js) | Copia o endereço da página sem os códigos de rastreio de anúncios e redes sociais. |
| [WhatsApp sem salvar](tools/whatsapp-chat/code.js) | Abre uma conversa no WhatsApp com qualquer número, sem salvar nos contatos. |
| [Tabela para planilha](tools/table-to-csv/code.js) | Salva a tabela de qualquer página em CSV, que abre no Excel ou no Google Planilhas. |
<!-- /tools -->

## Licence

[MIT](LICENSE). Made by [E81 Solutions](https://e81.uk).
