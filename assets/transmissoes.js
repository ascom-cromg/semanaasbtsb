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
  let currentDay, selectedIndex = 0, embeddedKey;
  const room = document.getElementById('sala');
  function canEmbedPair() {
    return window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches && !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) && location.protocol === 'https:';
  }
  function createFrame(url,title) {
    const frame = document.createElement('iframe');
    frame.src = url; frame.title = title;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    return frame;
  }
  function renderRoom(autoplay = false) {
    const b = broadcasts[selectedIndex], day = todayKey(), paired = canEmbedPair();
    const replay = b.date < day;
    const url = `https://www.youtube.com/watch?v=${b.id}`;
    document.getElementById('room-status').textContent = b.date === day ? 'TRANSMISSÃO DE HOJE' : b.date > day ? 'PRÓXIMO ENCONTRO' : 'REVEJA ESTE ENCONTRO';
    document.getElementById('room-title').textContent = b.title;
    document.getElementById('room-meta').textContent = `${b.name} · ${b.day}/12 · 20h (Brasília)`;
    document.getElementById('room-youtube').href = url;
    document.getElementById('room-youtube').textContent = replay ? 'Ver gravação no YouTube' : 'Abrir no YouTube';
    document.querySelector('#daily-video-link span').textContent = replay ? 'Assistir à gravação no YouTube' : 'Assistir e participar do chat no YouTube';
    document.querySelector('.chat-panel').hidden = replay;
    document.getElementById('embedded-room').classList.toggle('replay-layout', replay);
    document.getElementById('replay-note').hidden = !replay;
    document.getElementById('replay-youtube').href = url;
    document.getElementById('daily-video-link').href = url;
    const image = document.getElementById('daily-thumbnail');
    image.src = `https://i.ytimg.com/vi/${b.id}/maxresdefault.jpg`;
    image.alt = `Transmissão de ${b.name}: ${b.title}`;
    document.getElementById('embedded-room').hidden = !paired;
    document.getElementById('mobile-room').hidden = paired;
    const key = b.id + ':' + paired + ':' + replay;
    if (key === embeddedKey) return;
    embeddedKey = key;
    const videoSlot = document.getElementById('video-slot'), chatSlot = document.getElementById('chat-slot');
    videoSlot.replaceChildren(); chatSlot.replaceChildren();
    if (!paired) return;
    const video = createFrame(`https://www.youtube.com/embed/${b.id}?rel=0&autoplay=${autoplay ? 1 : 0}&origin=${encodeURIComponent(location.origin)}`,`Transmissão: ${b.title}`);
    video.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    video.allowFullscreen = true;
    const chat = createFrame(`https://www.youtube.com/live_chat?v=${b.id}&embed_domain=${encodeURIComponent(location.hostname)}&dark_theme=1`,`Chat ao vivo: ${b.name}`);
    videoSlot.replaceChildren(video);
    if (!replay) chatSlot.replaceChildren(chat);
  }
  function updateDay() {
    const day = todayKey();
    if (day === currentDay) return;
    currentDay = day;
    selectedIndex = featuredIndex(day);
    document.querySelectorAll('.broadcast-card').forEach((card,index) => {
      const item = broadcasts[index];
      card.classList.toggle('is-today',item.date === day);
      card.querySelector('.broadcast-status').textContent = item.date === day ? 'HOJE' : item.date > day ? item.weekday : 'GRAVAÇÃO';
    });
    renderRoom();
  }
  document.querySelectorAll('[data-watch]').forEach(link => link.addEventListener('click',event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || !canEmbedPair()) return;
    event.preventDefault();
    selectedIndex = Number(link.dataset.watch);
    renderRoom(true);
    room.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    document.getElementById('room-title').focus({preventScroll:true});
  }));
  window.addEventListener('resize',() => renderRoom());
  window.addEventListener('focus',updateDay);
  document.addEventListener('visibilitychange',() => {if(!document.hidden) updateDay();});
  updateDay();
  // Re-evaluate the Brasília calendar every minute, including while the page stays open.
  setInterval(updateDay,60000);
})();
