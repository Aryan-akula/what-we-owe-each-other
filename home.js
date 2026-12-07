(() => {
  const stories = [...new Map((window.STORIES || []).filter(story => story?.id).map(story => [story.id, story])).values()];
  const byId = id => stories.find(story => story.id === id);
  const featuredIds = ['evaan-dhruv-hridyansh', 'abhiram-and-nakshatra', 'prateek-akshith-akshaj'];
  const featured = featuredIds.map(byId).filter(Boolean);
  const featuredGrid = document.querySelector('#featured-grid');
  const storyGrid = document.querySelector('#story-grid');
  const searchInput = document.querySelector('#story-search');
  const filtersEl = document.querySelector('#role-filters');
  const emptyState = document.querySelector('#empty-state');
  const countEl = document.querySelector('#story-count');
  const archiveTrack = document.querySelector('#archive-track');
  const archiveStatus = document.querySelector('#archive-status');
  const archiveCount = document.querySelector('#archive-page-count');
  const archivePause = document.querySelector('#archive-pause');
  let archivePaused = false;
  let archiveInView = false;
  let archiveTimer = 0;
  let activeFilter = 'All stories';
  let query = '';

  const formatLine = story => story.features.length ? story.features.join(' · ') : (story.audio || story.video || story.transcript?.length ? 'Transcript in progress' : 'Materials needed');
  const cardHref = story => `story.html?story=${encodeURIComponent(story.id)}`;

  function featureCard(story, index) {
    const main = index === 0;
    const image = index === 0 ? 'assets/photos/lunch-service.jpg' : index === 1 ? 'assets/photos/everyday-work.jpg' : '';
    const alt = index === 0 ? 'School staff preparing and serving lunch' : 'A housekeeping worker carrying cleaning supplies';
    const photoCredit = story.id === 'abhiram-and-nakshatra' ? 'PHOTO BY VISHISTA, YANA & SIYA' : '';
    const imageCaption = story.id === 'abhiram-and-nakshatra'
      ? 'Housekeeping worker photographed by Vishista, Yana, and Siya'
      : 'School staff preparing and serving lunch';
    const cardByline = story.id === 'abhiram-and-nakshatra'
      ? `Photo by Vishista, Yana & Siya · ${formatLine(story)}`
      : `${story.team} · ${formatLine(story)}`;
    const quote = story.quote ? `<blockquote>“${story.quote}”</blockquote>` : `<blockquote>${story.summary}</blockquote>`;
    return `<article class="feature-card ${main ? 'feature-card--main' : 'feature-card--small'} ${story.id === 'abhiram-and-nakshatra' ? 'feature-card--face-focus' : ''} ${image ? '' : 'feature-card--plain'} reveal">
      ${image ? `<img class="feature-card__image" src="${image}" alt="" loading="lazy"><button type="button" class="feature-card__zoom" data-photo-viewer data-photo-src="${image}" data-photo-alt="${alt}" data-photo-caption="${imageCaption}" aria-label="View photo larger: ${alt}">↗</button>` : ''}<span class="feature-card__wash"></span>${photoCredit ? `<span class="feature-card__photo-credit">${photoCredit}</span>` : ''}
      <a class="feature-card__story" href="${cardHref(story)}"><div class="feature-card__content"><div class="feature-card__meta"><i></i> ${main ? 'A featured conversation' : 'From the collection'} <span>·</span> ${story.role}</div>
      <h3>${story.title}</h3>${quote}<div class="feature-card__bottom"><span>${cardByline}</span><span class="feature-card__arrow" aria-hidden="true">↗</span></div></div></a>
    </article>`;
  }

  featuredGrid.innerHTML = featured.map(featureCard).join('');
  document.querySelector('.hero-index').textContent = `01 / ${String(stories.length).padStart(2, '0')}`;

  function archiveFile(story, index) {
    const labels = story.features.length ? story.features : (story.audio || story.video || story.transcript?.length ? ['Written account'] : ['Materials needed']);
    const docket = labels.map(label => `<span>${label}</span>`).join('');
    const n = String(index + 1).padStart(2, '0');
    return `<a class="archive-file" draggable="false" href="${cardHref(story)}" aria-label="Open ${story.role} story by ${story.team}">
      <div class="archive-file__head"><span>COMMUNITY RECORD <b>№ ${n}</b></span><span class="archive-file__seal" aria-hidden="true">✳</span></div>
      <div class="archive-file__tab" aria-hidden="true"></div>
      <div class="archive-file__body"><span class="archive-file__role">${story.role}</span><span class="archive-file__chapter">FILE ${n} <i>·</i> ORAL HISTORY</span><h3>${story.title}</h3><p>${story.team}</p></div>
      <div class="archive-file__foot"><div>${docket}</div><span class="archive-file__open">OPEN FILE <b>↗</b></span></div>
      <span class="archive-file__corner" aria-hidden="true"></span>
    </a>`;
  }
  archiveTrack.innerHTML = stories.map(archiveFile).join('');

  function visibleArchiveIndex() {
    const files = [...archiveTrack.querySelectorAll('.archive-file')];
    if (!files.length) return 0;
    const scrollPosition = archiveTrack.scrollLeft;
    return files.reduce((best, file, index) => Math.abs(file.offsetLeft - scrollPosition) < Math.abs(files[best].offsetLeft - scrollPosition) ? index : best, 0);
  }
  function updateArchiveCount() {
    const n = Math.min(stories.length, visibleArchiveIndex() + 1);
    archiveCount.textContent = `FILE ${String(n).padStart(2, '0')} / ${String(stories.length).padStart(2, '0')}`;
  }
  function moveArchive(direction) {
    const files = archiveTrack.querySelectorAll('.archive-file');
    const current = visibleArchiveIndex();
    const next = current + direction;
    const target = direction > 0 && next >= files.length ? 0 : direction < 0 && next < 0 ? files.length - 1 : Math.max(0, Math.min(files.length - 1, next));
    archiveTrack.scrollTo({left: files[target]?.offsetLeft || 0, behavior: 'smooth'});
  }
  function stopArchiveMotion() {
    window.clearInterval(archiveTimer);
    archiveTimer = 0;
  }
  function startArchiveMotion() {
    stopArchiveMotion();
    if (archivePaused || !archiveInView || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    archiveTimer = window.setInterval(() => moveArchive(1), 5300);
  }
  archiveTrack.addEventListener('scroll', () => { window.requestAnimationFrame(updateArchiveCount); }, {passive: true});
  archiveTrack.addEventListener('mouseenter', stopArchiveMotion);
  archiveTrack.addEventListener('mouseleave', startArchiveMotion);
  archiveTrack.addEventListener('focusin', stopArchiveMotion);
  archiveTrack.addEventListener('focusout', startArchiveMotion);
  document.querySelector('#archive-next').addEventListener('click', () => { moveArchive(1); startArchiveMotion(); });
  document.querySelector('#archive-prev').addEventListener('click', () => { moveArchive(-1); startArchiveMotion(); });
  archivePause.addEventListener('click', () => {
    archivePaused = !archivePaused;
    archivePause.setAttribute('aria-pressed', String(archivePaused));
    archivePause.setAttribute('aria-label', archivePaused ? 'Resume moving archive' : 'Pause moving archive');
    archivePause.textContent = archivePaused ? '▶' : 'Ⅱ';
    archiveStatus.textContent = archivePaused ? 'ARCHIVE PAUSED' : 'THE FILES ARE MOVING';
    archivePaused ? stopArchiveMotion() : startArchiveMotion();
  });
  const archiveObserver = new IntersectionObserver(entries => {
    archiveInView = entries.some(entry => entry.isIntersecting);
    archiveInView ? startArchiveMotion() : stopArchiveMotion();
  }, {threshold: .15});
  archiveObserver.observe(document.querySelector('.archive-roll'));
  let pointerDown = null;
  let dragged = false;
  archiveTrack.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    // A card is a real link; don't start a rail drag on top of it.
    if (event.target.closest('.archive-file')) return;
    pointerDown = {x:event.clientX, scroll:archiveTrack.scrollLeft}; dragged = false;
    archiveTrack.classList.add('is-dragging'); stopArchiveMotion();
  });
  archiveTrack.addEventListener('pointermove', event => {
    if (!pointerDown) return;
    const delta = event.clientX - pointerDown.x;
    if (Math.abs(delta) > 4) dragged = true;
    archiveTrack.scrollLeft = pointerDown.scroll - delta;
  });
  const endDrag = () => {
    pointerDown = null;
    archiveTrack.classList.remove('is-dragging');
    if (!dragged) startArchiveMotion();
    else window.setTimeout(() => { dragged = false; }, 250);
  };
  archiveTrack.addEventListener('pointerup', endDrag);
  archiveTrack.addEventListener('pointercancel', endDrag);
  archiveTrack.addEventListener('click', event => {
    const file = event.target.closest('a.archive-file');
    if (dragged) {
      event.preventDefault(); event.stopPropagation(); dragged = false;
      return;
    }
    if (file) {
      event.preventDefault();
      window.location.assign(file.href);
    }
  }, true);
  archiveTrack.addEventListener('keydown', event => { if (event.key === 'ArrowRight') moveArchive(1); if (event.key === 'ArrowLeft') moveArchive(-1); });

  const categoryFor = role => {
    if (/counsel|care|nurse|doctor|health/i.test(role)) return 'Care & guidance';
    if (/teacher|education|science|art/i.test(role)) return 'Learning';
    if (/security|transport|bus/i.test(role)) return 'Safety & movement';
    return 'Everyday essentials';
  };
  const categories = ['All stories', 'Care & guidance', 'Learning', 'Everyday essentials', 'Safety & movement'];
  filtersEl.innerHTML = categories.map((category, index) => `<button class="filter-chip" type="button" aria-pressed="${index === 0}" data-filter="${category}">${category}</button>`).join('');

  function storyCard(story, index) {
    const number = String(index + 1).padStart(2, '0');
    return `<a class="story-card reveal" href="${cardHref(story)}" data-category="${categoryFor(story.role)}" data-search="${`${story.team} ${story.role} ${story.title} ${story.summary}`.toLowerCase()}">
      <div class="story-card__top"><span class="story-card__number">${number}</span><span class="story-card__role">${story.role}</span></div>
      <div><h3>${story.title}</h3><p class="story-card__team">A conversation by ${story.team}</p></div>
      <div class="story-card__bottom"><span class="story-card__formats">${formatLine(story)}</span><span class="story-card__link" aria-hidden="true">↗</span></div>
    </a>`;
  }
  storyGrid.innerHTML = stories.map(storyCard).join('');

  function filterStories() {
    let shown = 0;
    document.querySelectorAll('.story-card').forEach(card => {
      const categoryMatch = activeFilter === 'All stories' || card.dataset.category === activeFilter;
      const textMatch = !query || card.dataset.search.includes(query);
      const visible = categoryMatch && textMatch;
      card.hidden = !visible;
      if (visible) shown++;
    });
    countEl.textContent = `${shown} ${shown === 1 ? 'story' : 'stories'}`;
    emptyState.hidden = shown !== 0;
  }
  filtersEl.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    activeFilter = button.dataset.filter;
    filtersEl.querySelectorAll('button').forEach(chip => chip.setAttribute('aria-pressed', String(chip === button)));
    filterStories();
  });
  searchInput.addEventListener('input', () => { query = searchInput.value.trim().toLowerCase(); filterStories(); });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchInput.focus(); }
    if (event.key === 'Escape' && document.activeElement === searchInput) { searchInput.value = ''; query = ''; filterStories(); searchInput.blur(); }
  });
  document.querySelector('.menu-toggle').addEventListener('click', event => {
    const nav = document.querySelector('.main-nav');
    const open = nav.classList.toggle('is-open');
    event.currentTarget.setAttribute('aria-expanded', String(open));
    event.currentTarget.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    event.currentTarget.textContent = open ? '×' : '☰';
  });
  document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => document.querySelector('.main-nav').classList.remove('is-open')));
  filterStories();

  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(node => revealObserver.observe(node));
})();
