// @use ui video
const v = mainVideo();
if (!v || !v.videoWidth) { noVideo(); return; }
const canvas = document.createElement('canvas');
canvas.width = v.videoWidth;
canvas.height = v.videoHeight;
const blocked = () => say(t('This site protects its videos, so the image cannot be saved.', 'Este site protege os vídeos, então não dá para salvar a imagem.', 'Este sitio protege sus videos, así que no se puede guardar la imagen.'));
try {
  canvas.getContext('2d').drawImage(v, 0, 0);
  canvas.toBlob((blob) => {
    if (!blob) { blocked(); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (document.title.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80) || 'video') + ' ' + Math.floor(v.currentTime) + 's.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    say(t('Image saved: ', 'Imagem salva: ', 'Imagen guardada: ') + canvas.width + ' x ' + canvas.height);
  }, 'image/png');
} catch { blocked(); }
