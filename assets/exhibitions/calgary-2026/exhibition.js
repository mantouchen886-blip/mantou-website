(() => {
  const elements = [...document.querySelectorAll('[data-zh]')].map(el => ({el, en: el.innerHTML, zh: el.dataset.zh}));
  const aria = [...document.querySelectorAll('[data-aria-zh]')].map(el => ({el, en: el.getAttribute('aria-label'), zh: el.dataset.ariaZh}));
  const enButton = document.getElementById('en');
  const zhButton = document.getElementById('zh');
  const dialog = document.getElementById('lightbox');
  const photos = [...document.querySelectorAll('[data-photo]')];
  const largePhoto = document.getElementById('large-photo');
  const largeCaption = document.getElementById('large-caption');
  const count = document.getElementById('photo-count');
  const status = document.getElementById('share-status');
  let language = 'en', index = 0, lastTrigger = null;
  function showPhoto(next) {
    index = (next + photos.length) % photos.length;
    const photo = photos[index].querySelector('img');
    largePhoto.src = photo.src;
    largePhoto.alt = photo.alt;
    largeCaption.textContent = photos[index].closest('figure').querySelector('figcaption').textContent;
    count.textContent = (index + 1) + ' / ' + photos.length;
  }
  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
    for (const {el, en, zh} of elements) {
      if (next === 'zh') el.textContent = zh; else el.innerHTML = en;
    }
    for (const {el, en, zh} of aria) el.setAttribute('aria-label', next === 'zh' ? zh : en);
    enButton.setAttribute('aria-pressed', String(next === 'en'));
    zhButton.setAttribute('aria-pressed', String(next === 'zh'));
    status.textContent = '';
    document.title = next === 'zh' ? '双城童眼：卡尔加里与厦门国际儿童艺术展 | 馒头酱工作室' : "Two Cities Through Children's Eyes: Calgary & Xiamen | Mantou Art Studio";
    if (dialog.open) showPhoto(index);
  }
  enButton.addEventListener('click', () => setLanguage('en'));
  zhButton.addEventListener('click', () => setLanguage('zh'));
  photos.forEach((button, i) => button.addEventListener('click', () => {
    lastTrigger = button;
    showPhoto(i);
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    document.getElementById('close-photo').focus();
  }));
  document.getElementById('close-photo').addEventListener('click', () => dialog.close());
  document.getElementById('prev-photo').addEventListener('click', () => showPhoto(index - 1));
  document.getElementById('next-photo').addEventListener('click', () => showPhoto(index + 1));
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    lastTrigger?.focus();
  });
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target.classList.contains('lightbox-content')) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(index - 1); }
  });
  document.getElementById('share').addEventListener('click', async () => {
    const url = new URL(location.href); url.hash = ''; url.search = '';
    const link = url.protocol === 'http:' || url.protocol === 'https:' ? url.href : document.querySelector('link[rel=canonical]').href;
    if (navigator.share) {
      try { await navigator.share({title: document.title, url: link}); return; }
      catch (error) { if(error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(link);
      status.textContent = language === 'zh' ? '已复制展览链接。' : 'Exhibition link copied.';
    } catch {
      window.prompt(language === 'zh' ? '复制展览链接：' : 'Copy this exhibition link:', link);
    }
  });
})();
