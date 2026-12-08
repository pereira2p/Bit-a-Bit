// Registra o service worker (modo offline) e mostra o botão de instalar
{
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () =>
      navigator.serviceWorker.register('sw.js').catch(() => {}),
    );
  }
  const tip = document.getElementById('installTip');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    if (standalone) return;
    tip.hidden = false;
    tip.innerHTML = '';
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = 'Instalar no celular';
    b.onclick = async () => {
      e.prompt();
      await e.userChoice;
      tip.hidden = true;
    };
    tip.append(b);
  });
  if (!standalone && /iphone|ipad|ipod/i.test(navigator.userAgent)) {
    tip.hidden = false;
    tip.textContent =
      'Para instalar no iPhone, toque em Compartilhar e depois em Adicionar à Tela de Início.';
  }
}
