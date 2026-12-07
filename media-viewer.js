(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'photo-lightbox';
  dialog.setAttribute('aria-label', 'Expanded photo');
  dialog.innerHTML = `<div class="photo-lightbox__inner"><button type="button" class="photo-lightbox__close" aria-label="Close photo">×</button><figure><img class="photo-lightbox__image" alt=""><figcaption class="photo-lightbox__caption"></figcaption></figure><p class="photo-lightbox__hint">PRESS ESC OR CLICK OUTSIDE TO CLOSE</p></div>`;
  document.body.append(dialog);

  const photo = dialog.querySelector('.photo-lightbox__image');
  const caption = dialog.querySelector('.photo-lightbox__caption');
  const close = () => dialog.close();

  function showPhoto(image, label) {
    photo.src = image.currentSrc || image.src;
    photo.alt = image.alt || label || 'Expanded school community photo';
    caption.textContent = label || image.dataset.photoCaption || image.alt || '';
    if (!dialog.open) dialog.showModal();
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-photo-viewer]');
    const image = event.target.closest('img[data-viewable-photo]');
    if (trigger) {
      event.preventDefault();
      event.stopPropagation();
      const source = trigger.querySelector('img') || {src: trigger.dataset.photoSrc, currentSrc: trigger.dataset.photoSrc, alt: trigger.dataset.photoAlt};
      showPhoto(source, trigger.dataset.photoCaption);
    } else if (image) {
      event.preventDefault();
      event.stopPropagation();
      showPhoto(image, image.dataset.photoCaption);
    }
  });

  document.addEventListener('keydown', event => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('img[data-viewable-photo]')) {
      event.preventDefault();
      showPhoto(event.target, event.target.dataset.photoCaption);
    }
  });
  dialog.querySelector('.photo-lightbox__close').addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
})();
