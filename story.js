(() => {
  const stories = window.STORIES || [];
  const id = new URLSearchParams(location.search).get('story');
  const story = stories.find(item => item.id === id);
  const root = document.querySelector('#story-content');
  const esc = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const audioBars = Array.from({length:54}, (_, i) => {
    const height = 8 + ((i * 19 + (i % 7) * 13) % 27);
    const delay = ((i % 11) * .07).toFixed(2) + 's';
    return `<i style="--h:${height}px;--d:${delay}"></i>`;
  }).join('');

  function illustration() {
    return `<svg viewBox="0 0 420 320" fill="none" aria-hidden="true" class="story-drawing">
      <path d="M40 241c49-42 64-137 131-150 63-12 88 80 146 79 27 0 45-18 66-39" stroke="#e7c576" stroke-width="2" stroke-dasharray="5 9" stroke-linecap="round" class="drawing-path"/>
      <circle cx="77" cy="120" r="50" stroke="#f3efe7" stroke-width="1.5"/><circle cx="77" cy="103" r="15" fill="#d96f4c"/><path d="M49 157c2-22 11-34 28-34 18 0 27 12 29 34" fill="#d9c99f"/>
      <circle cx="212" cy="85" r="43" stroke="#e7c576" stroke-width="1.5"/><circle cx="212" cy="69" r="13" fill="#e7c576"/><path d="M187 119c1-20 10-31 25-31 16 0 24 11 26 31" fill="#768a75"/>
      <circle cx="328" cy="168" r="50" stroke="#f3efe7" stroke-width="1.5"/><circle cx="328" cy="151" r="15" fill="#e7c576"/><path d="M300 205c2-23 11-35 28-35 18 0 27 12 29 35" fill="#d96f4c"/>
      <circle cx="40" cy="241" r="5" fill="#e7c576"/><circle cx="383" cy="131" r="5" fill="#d96f4c"/>
    </svg>`;
  }

  if (!story) {
    root.innerHTML = `<section class="not-found"><div><p class="eyebrow">A STORY IS WAITING</p><h1>We couldn't find that page.</h1><a class="button button-dark" href="index.html#all-stories">Browse all stories <span>↗</span></a></div></section>`;
    return;
  }

  const order = stories.indexOf(story);
  const previous = stories[(order - 1 + stories.length) % stories.length];
  const next = stories[(order + 1) % stories.length];
  const media = story.features || [];
  const formatTranscriptLine = (paragraph, index) => {
    const match = paragraph.match(/^(\[[^\]]{2,55}\]\s*[–-]?|[^:]{2,54}:)\s*(.*)$/);
    if (match) return `<p class="transcript-line" data-line="${index}"><strong>${esc(match[1].replace(/[:–-]+$/, ''))}</strong> ${esc(match[2])}</p>`;
    return `<p class="transcript-line" data-line="${index}">${esc(paragraph)}</p>`;
  };
  const transcriptMarkup = story.transcript?.length
    ? story.transcript.map((paragraph, index) => {
        if (/^\d{1,2}\.$/.test(paragraph)) return '';
        if (/^\d{1,2}\.\s+.{3,90}$/.test(paragraph)) return `<h3 class="transcript-section-heading">${esc(paragraph)}</h3>`;
        if (/^Conclusion\b/i.test(paragraph)) return `<h3 class="transcript-section-heading">Conclusion</h3>${formatTranscriptLine(paragraph.replace(/^Conclusion\s*/i, ''), index)}`;
        return formatTranscriptLine(paragraph, index);
      }).join('')
    : `<div class="transcript-note">${story.audio || story.video ? 'A transcript hasn’t been added for this team yet. The conversation can still be heard or watched above.' : 'This team’s interview materials haven’t been added yet.'} Once they are ready, they will appear here.</div>`;
  const mediaSections = [];
  if (story.audio) mediaSections.push(`<article class="media-panel media-panel--audio"><div class="media-panel__head"><h3>Listen to the conversation</h3><span>Audio story</span></div>
    <div class="audio-stage" id="audio-stage"><audio id="story-audio" preload="metadata" src="${esc(story.audio)}"></audio><button class="audio-button" id="audio-toggle" type="button" aria-label="Play interview">▶</button><div class="audio-information"><p class="audio-title">A voice from our school community</p><p class="audio-subtitle" id="audio-status">PRESS PLAY TO LISTEN</p><div class="waveform" aria-hidden="true">${audioBars}</div></div></div>
    <div class="live-caption ${story.cues?.length ? 'live-caption--timed' : 'live-caption--note'}" id="live-caption" aria-live="polite"><span>${story.cues?.length ? 'CAPTION · LIVE' : 'TRANSCRIPT · AVAILABLE BELOW'}</span><p id="live-caption-text">${story.cues?.length ? 'Press play to follow the conversation.' : 'The full transcript is below. This recording does not have timing cues yet, so captions will not follow the audio line by line.'}</p></div></article>`);
  if (story.video) mediaSections.push(`<article class="media-panel media-panel--video"><div class="media-panel__head"><h3>Watch the conversation</h3><span>Video story · ${esc(story.team)}</span></div><div class="video-player" data-video-player><div class="video-screen"><video controls preload="metadata" playsinline src="${esc(story.video)}" aria-label="Interview video for ${esc(story.team)}"></video><button type="button" class="video-center-toggle" aria-label="Play interview video">▶</button><span class="video-screen__label">A COMMUNITY RECORD</span></div><div class="video-controls"><button type="button" class="video-toggle" aria-label="Play video">▶</button><span class="video-current">00:00</span><input class="video-seek" type="range" min="0" max="1000" value="0" aria-label="Seek through video"><span class="video-duration">--:--</span><button type="button" class="video-mute" aria-label="Mute video">◖</button><button type="button" class="video-fullscreen" aria-label="View video fullscreen">⛶</button></div></div><a class="video-open-link" href="${esc(story.video)}" target="_blank" rel="noopener">Open the original video ↗</a></article>`);
  if (!mediaSections.length) mediaSections.push(story.transcript?.length ? `<article class="media-panel media-panel--full"><div class="media-panel__head"><h3>Read the conversation</h3><span>Transcript story</span></div><p class="story-main">This team’s contribution is shared through the transcript below.</p></article>` : `<article class="media-panel media-panel--full"><div class="media-panel__head"><h3>Story materials needed</h3><span>Interview pending</span></div><p class="story-main">The interview recording, photographs, and transcript for this team have not been added yet.</p></article>`);

  const featurePhotoMap = {
    'evaan-dhruv-hridyansh': ['assets/photos/lunch-service.jpg', 'A moment from the school meal service'],
    'samridhi-and-anya': ['assets/photos/teacher-conversation.jpg', 'Students listening during an interview'],
    'vishista-yana-and-siya': ['assets/photos/conversation.jpg', 'Vishista, Yana, and Siya speaking with Ms. Nikitha'],
  };
  const photo = featurePhotoMap[story.id];
  const extraPhotos = (story.photos || []).map(item => `<figure class="story-gallery__item"><button type="button" data-photo-viewer data-photo-caption="${esc(item.caption || item.alt)}" aria-label="View photo larger: ${esc(item.alt)}"><img src="${esc(item.src)}" alt="${esc(item.alt)}" loading="lazy"></button><figcaption>${esc(item.caption || item.alt)}</figcaption></figure>`).join('');
  const storyGallery = extraPhotos ? `<section class="story-gallery"><p class="eyebrow">PHOTOGRAPHS FROM THE FOLDER</p><div>${extraPhotos}</div></section>` : '';
  const featureVisual = photo
    ? `<div class="story-feature__visual"><button type="button" class="photo-viewer-trigger ${story.id === 'abhiram-and-nakshatra' ? 'photo-viewer-trigger--portrait' : ''}" data-photo-viewer data-photo-caption="${esc(photo[2] || photo[1])}" aria-label="View photo larger: ${esc(photo[1])}"><img src="${photo[0]}" alt="${esc(photo[1])}"></button><span class="story-feature__caption">${esc(photo[2] || photo[1])}</span></div>`
    : `<div class="story-feature__visual story-feature__visual--illustration">${illustration()}</div>`;
  const lead = story.quote ? `“${story.quote}”` : story.summary;
  const reflection = story.reflections?.length ? `<section class="reflection-block story-reflections"><p class="eyebrow">STUDENT REFLECTIONS</p><div class="story-reflections__list">${story.reflections.map(item => `<article class="story-reflections__item"><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p></article>`).join('')}</div></section>` : story.reflectionExcerpt ? `<section class="reflection-block"><p class="eyebrow">A NOTE FROM THE TEAM</p><p>${esc(story.reflectionExcerpt)}</p></section>` : '';

  root.innerHTML = `<a class="story-back" href="index.html#all-stories"><span aria-hidden="true">←</span> Back to all stories</a>
    <header class="story-head">
      <div><p class="eyebrow">A STORY OF RESPONSIBILITY & TRUST</p><h1>${esc(story.title.split(' ').slice(0, -2).join(' '))}<br><em>${esc(story.title.split(' ').slice(-2).join(' '))}.</em></h1><p class="story-head__deck">${esc(story.summary)}</p><div class="story-meta"><span class="meta-pill">${esc(story.role)}</span>${media.map(item => `<span class="meta-pill">${esc(item)}</span>`).join('')}</div></div>
      <div class="story-credits"><span>STUDENT TEAM</span><strong>${esc(story.team)}</strong><span>INTERVIEW FORMAT</span><strong>${media.length ? media.join(' · ') : (story.transcript?.length ? 'Written story' : 'Materials needed')}</strong></div>
    </header>
    <section class="story-feature">${featureVisual}<div class="story-feature__copy"><p class="eyebrow">${story.quote ? 'A THREAD FROM THE CONVERSATION' : 'THE STORY AT A GLANCE'}</p><blockquote>${esc(lead)}</blockquote><p class="story-feature__byline">${story.quote ? `From the interview · ${esc(story.role)}` : `A story by ${esc(story.team)}`}</p></div></section>
    <div class="story-layout"><article class="story-main"><p class="eyebrow">WHY THIS WORK MATTERS</p><h2>One role. A whole community.</h2><p class="lead">${esc(story.summary)}</p><p>This conversation asks us to notice the people behind familiar parts of school life, and the care, attention, and trust that their work asks of them.</p></article><aside class="story-side"><span class="side-mark">✳</span><h3>Read with this question</h3><p>What might change if we noticed this work a little more?</p><a href="#full-transcript" class="text-link">Go to the transcript <span>↓</span></a></aside></div>
    ${storyGallery}
    <section class="media-section"><p class="eyebrow">HEAR IT. WATCH IT. READ IT.</p><h2>Meet the story in its own way.</h2><div class="media-grid ${mediaSections.length === 1 ? 'media-grid--single' : ''}">${mediaSections.join('')}</div></section>
    <section class="transcript-wrap" id="full-transcript"><div class="transcript-head"><div><p class="eyebrow">TRANSCRIPT · FILE ${String(order + 1).padStart(2, '0')}</p><h2 class="story-main">The interview transcript</h2></div><p>${story.transcript?.length ? 'Read the complete conversation at your own pace. This transcript stays open below the story.' : 'The transcript will appear here once it is available.'}</p></div><div class="transcript-text transcript-visible">${transcriptMarkup}</div></section>
    ${reflection}
    <nav class="story-pagination" aria-label="More stories"><a href="story.html?story=${encodeURIComponent(previous.id)}"><span>← PREVIOUS STORY</span>${esc(previous.role)}</a><a href="story.html?story=${encodeURIComponent(next.id)}"><span>NEXT STORY →</span>${esc(next.role)}</a></nav>`;

  document.title = `${story.title} — What We Owe Each Other`;
  const audio = document.querySelector('#story-audio');
  if (audio) {
    const button = document.querySelector('#audio-toggle');
    const stage = document.querySelector('#audio-stage');
    const status = document.querySelector('#audio-status');
    const clock = seconds => {
      if (!Number.isFinite(seconds)) return '';
      const min = Math.floor(seconds / 60).toString().padStart(2, '0');
      const sec = Math.floor(seconds % 60).toString().padStart(2, '0');
      return `${min}:${sec}`;
    };
    button.addEventListener('click', async () => {
      if (audio.paused) { try { await audio.play(); } catch { status.textContent = 'Audio could not be played in this browser'; } }
      else audio.pause();
    });
    audio.addEventListener('play', () => { stage.classList.add('is-playing'); button.textContent = 'Ⅱ'; button.setAttribute('aria-label', 'Pause interview'); status.textContent = `NOW PLAYING · 00:00 / ${clock(audio.duration)}`; });
    audio.addEventListener('pause', () => { stage.classList.remove('is-playing'); button.textContent = '▶'; button.setAttribute('aria-label', 'Play interview'); if (!audio.ended) status.textContent = 'PAUSED · ' + clock(audio.currentTime); });
    audio.addEventListener('timeupdate', () => { if (!audio.paused) status.textContent = `NOW PLAYING · ${clock(audio.currentTime)} / ${clock(audio.duration)}`; });
    audio.addEventListener('ended', () => { stage.classList.remove('is-playing'); status.textContent = 'INTERVIEW COMPLETE'; });
    audio.addEventListener('error', () => { status.textContent = 'Audio file unavailable'; });
    if (story.cues?.length) {
      const liveCaption = document.querySelector('#live-caption-text');
      let currentLine = -1;
      audio.addEventListener('timeupdate', () => {
        const cue = story.cues.find(item => audio.currentTime >= item.start && audio.currentTime < item.end);
        if (!cue || cue.line === currentLine) return;
        currentLine = cue.line;
        liveCaption.textContent = cue.text;
        document.querySelectorAll('.transcript-line.is-current').forEach(line => line.classList.remove('is-current'));
        const line = document.querySelector(`.transcript-line[data-line="${cue.line}"]`);
        line?.classList.add('is-current');
        line?.scrollIntoView({behavior:'smooth', block:'nearest'});
      });
    }
  }
  document.querySelectorAll('[data-video-player]').forEach(player => {
    const video = player.querySelector('video');
    const playButtons = player.querySelectorAll('.video-toggle, .video-center-toggle');
    const seek = player.querySelector('.video-seek');
    const current = player.querySelector('.video-current');
    const duration = player.querySelector('.video-duration');
    const mute = player.querySelector('.video-mute');
    const formatTime = seconds => {
      if (!Number.isFinite(seconds)) return '--:--';
      return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    };
    const syncPlayer = () => {
      const playing = !video.paused && !video.ended;
      player.classList.toggle('is-playing', playing);
      player.querySelector('.video-toggle').textContent = playing ? 'Ⅱ' : '▶';
      player.querySelector('.video-toggle').setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
      player.querySelector('.video-center-toggle').setAttribute('aria-label', playing ? 'Pause interview video' : 'Play interview video');
      current.textContent = formatTime(video.currentTime);
      duration.textContent = formatTime(video.duration);
      seek.value = video.duration ? String(Math.round(video.currentTime / video.duration * 1000)) : '0';
      mute.textContent = video.muted ? '◖̸' : '◖';
      mute.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
    };
    playButtons.forEach(button => button.addEventListener('click', () => video.paused ? video.play().catch(() => {}) : video.pause()));
    video.addEventListener('click', () => video.paused ? video.play().catch(() => {}) : video.pause());
    video.addEventListener('loadedmetadata', syncPlayer);
    video.addEventListener('timeupdate', syncPlayer);
    video.addEventListener('play', syncPlayer);
    video.addEventListener('pause', syncPlayer);
    video.addEventListener('ended', syncPlayer);
    seek.addEventListener('input', () => { if (video.duration) video.currentTime = Number(seek.value) / 1000 * video.duration; });
    mute.addEventListener('click', () => { video.muted = !video.muted; syncPlayer(); });
    player.querySelector('.video-fullscreen').addEventListener('click', () => {
      if (player.requestFullscreen) player.requestFullscreen();
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });
    video.controls = false;
    syncPlayer();
  });
  document.querySelector('.menu-toggle').addEventListener('click', event => {
    const nav = document.querySelector('.main-nav');
    const open = nav.classList.toggle('is-open');
    event.currentTarget.setAttribute('aria-expanded', String(open));
    event.currentTarget.textContent = open ? '×' : '☰';
  });
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: .08 });
  document.querySelectorAll('.reveal').forEach(node => observer.observe(node));
})();

