// @use ui video
if (document.pictureInPictureElement) { document.exitPictureInPicture(); return; }
const v = mainVideo();
if (!v) { noVideo(); return; }
if (!v.requestPictureInPicture) {
  say(t('This browser has its own button for this: look for the small window icon over the video.', 'Este navegador tem um botão próprio para isso: procure o ícone de janelinha sobre o vídeo.', 'Este navegador tiene su propio botón: busca el icono de ventana sobre el video.'));
  return;
}
const fail = () => say(t('This site does not allow the floating window.', 'Este site não permite a janela flutuante.', 'Este sitio no permite la ventana flotante.'));
v.requestPictureInPicture().catch((e) => {
  if (e.name !== 'NotAllowedError') { fail(); return; }
  say(t('Click anywhere on the page to open the floating window.', 'Clique em qualquer lugar da página para abrir a janela flutuante.', 'Haz clic en cualquier parte de la página para abrir la ventana flotante.'));
  document.addEventListener('click', (c) => { c.preventDefault(); c.stopPropagation(); closeBox(); v.requestPictureInPicture().catch(fail); }, { capture: true, once: true });
});
