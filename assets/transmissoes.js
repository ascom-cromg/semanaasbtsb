(() => {
  'use strict';
  const broadcasts = JSON.parse(document.getElementById('broadcast-data').textContent);
  const dateFormat = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
  function todayKey(now = new Date()) {
    const parts = Object.fromEntries(dateFormat.formatToParts(now).map(p => [p.type,p.value]));
    return `${parts.year}-${parts.month}-${parts.day}`;
  }
  function featuredIndex(day) {
    const today = broadcasts.findIndex(b => b.date === day);
    if (today >= 0) return today;
    const next = broadcasts.findIndex(b => b.date > day);
    return next >= 0 ? next : broadcasts.length - 1;
  }
  let currentDay;
  function updateFeature() {
    const day = todayKey();
    if (day === currentDay) return;
    currentDay = day;
    const i = featuredIndex(day), b = broadcasts[i];
    document.getElementById('feature-status').textContent = b.date === day ? 'TRANSMISSÃO DE HOJE' : b.date > day ? 'PRÓXIMO ENCONTRO' : 'REVEJA OS ENCONTROS';
    document.getElementById('feature-date').textContent = `${b.day} de dezembro · 20h · Horário de Brasília`;
    document.getElementById('feature-title').textContent = b.title;
    document.getElementById('feature-description').textContent = b.description;
    document.getElementById('feature-speaker').textContent = `Com ${b.name}`;
    const link = document.getElementById('feature-watch');
    link.dataset.watch = String(i);
    link.href = `https://www.youtube.com/watch?v=${b.id}`;
    const portrait = document.getElementById('feature-portrait');
    portrait.className = `feature-portrait portrait-${i}`;
    portrait.setAttribute('aria-label',b.name);
    document.querySelectorAll('.broadcast-card').forEach((card,index) => {
      const item = broadcasts[index];
      card.classList.toggle('is-today',item.date === day);
      card.querySelector('.broadcast-status').textContent = item.date === day ? 'HOJE' : item.date > day ? item.weekday : 'Ver no YouTube';
    });
  }
  const room = document.getElementById('sala');
  let lastTrigger, selected;
  // YouTube does not support embedded live chat on mobile web.
  function canEmbedPair() {
    return window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches && !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) && location.protocol === 'https:';
  }
  function createFrame(url,title) {
    const frame = document.createElement('iframe');
    frame.src = url; frame.title = title;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    return frame;
  }
  function closeRoom(restoreFocus = true) {
    room.hidden = true;
    document.getElementById('video-slot').replaceChildren();
    document.getElementById('chat-slot').replaceChildren();
    selected = undefined;
    if (restoreFocus && lastTrigger) lastTrigger.focus();
  }
  document.querySelectorAll('[data-watch]').forEach(link => link.addEventListener('click',event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || !canEmbedPair()) return;
    event.preventDefault();
    lastTrigger = link;
    const b = broadcasts[Number(link.dataset.watch)];
    selected = b.id;
    document.getElementById('room-title').textContent = b.title;
    document.getElementById('room-meta').textContent = `${b.name} · ${b.day}/12 · 20h (Brasília)`;
    document.getElementById('room-youtube').href = `https://www.youtube.com/watch?v=${b.id}`;
    const video = createFrame(`https://www.youtube.com/embed/${b.id}?rel=0&autoplay=1&origin=${encodeURIComponent(location.origin)}`,`Transmissão: ${b.title}`);
    video.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    video.allowFullscreen = true;
    const chat = createFrame(`https://www.youtube.com/live_chat?v=${b.id}&embed_domain=${encodeURIComponent(location.hostname)}&dark_theme=1`,`Chat ao vivo: ${b.name}`);
    document.getElementById('video-slot').replaceChildren(video);
    document.getElementById('chat-slot').replaceChildren(chat);
    room.hidden = false;
    room.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    document.getElementById('room-title').focus({preventScroll:true});
  }));
  document.getElementById('close-room').addEventListener('click',() => closeRoom());
  document.addEventListener('keydown',e => {if(e.key === 'Escape' && !room.hidden) closeRoom();});
  window.addEventListener('resize',() => {if(selected && !canEmbedPair()) closeRoom(false);});
  window.addEventListener('focus',updateFeature);
  document.addEventListener('visibilitychange',() => {if(!document.hidden) updateFeature();});
  updateFeature();
  setInterval(updateFeature,60000);
})();
