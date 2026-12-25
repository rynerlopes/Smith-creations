'use strict';

const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const header = $('#header');
const links = [...document.querySelectorAll('#navigation a')];

function setMenu(open) {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener('focusout', e => {
  if (!header.contains(e.relatedTarget)) setMenu(false);
});
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 12);
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  let current = links[0];
  for (const link of links) {
    if (atEnd || $(link.hash).getBoundingClientRect().top <= window.innerHeight * .32) current = link;
  }
  for (const link of links) {
    if (current === link) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('resize', () => {
  if (window.innerWidth > 880) setMenu(false);
  updateHeader();
});
$('#year').textContent = new Date().getFullYear();

// The underlying photo stays visible if autoplay or decoding is unavailable.
const intro = $('#intro');
const replay = $('#again');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function stopIntro() {
  intro.classList.add('ready');
  intro.pause();
  intro.classList.remove('running');
  replay.querySelector('span').textContent = 'Replay intro';
}
function playIntro() {
  intro.muted = true;
  intro.currentTime = 0;
  intro.play().catch(stopIntro);
}
intro.addEventListener('playing', () => {
  intro.classList.add('running');
  replay.querySelector('span').textContent = 'Skip intro';
});
intro.addEventListener('ended', stopIntro);
intro.addEventListener('error', () => {stopIntro(); replay.hidden = true;});
replay.addEventListener('click', () => intro.paused ? playIntro() : stopIntro());
motion.addEventListener('change', () => { if (motion.matches) stopIntro(); });
if (!motion.matches && (!location.hash || location.hash === '#home')) {
  playIntro();
  setTimeout(() => { if (!intro.classList.contains('running')) stopIntro(); }, 3500);
} else stopIntro();

const work = [
  {
    "id": "film7",
    "title": "Wedding Celebrations",
    "type": "Wedding film",
    "category": "film",
    "alt": "Wedding film — Wedding Celebrations",
    "video": "assets/video/film7.mp4"
  },
  {
    "id": "film6",
    "title": "Delivery Day",
    "type": "Automotive reel",
    "category": "film",
    "alt": "Automotive reel — Delivery Day",
    "video": "assets/video/film6.mp4"
  },
  {
    "id": "film8",
    "title": "At the Falls",
    "type": "Travel reel",
    "category": "film",
    "alt": "Travel reel — At the Falls",
    "video": "assets/video/film8.mp4"
  },
  {
    "id": "film9",
    "title": "Everything Cinematic",
    "type": "Travel reel",
    "category": "film",
    "alt": "Travel reel — Everything Cinematic",
    "video": "assets/video/film9.mp4"
  },
  {
    "id": "film10",
    "title": "Konkan Kada",
    "type": "Travel reel",
    "category": "film",
    "alt": "Travel reel — Konkan Kada",
    "video": "assets/video/film10.mp4"
  },
  {
    "id": "poster3",
    "title": "Royal & Pearl",
    "type": "Wedding welcome poster",
    "category": "design",
    "alt": "Wedding welcome poster — Royal & Pearl"
  },
  {
    "id": "poster2",
    "title": "Pearl’s Trousseau",
    "type": "Ceremony poster",
    "category": "design",
    "alt": "Ceremony poster — Pearl’s Trousseau"
  },
  {
    "id": "poster0",
    "title": "Pearl’s Umbracha Pani",
    "type": "Ceremony poster",
    "category": "design",
    "alt": "Ceremony poster — Pearl’s Umbracha Pani"
  },
  {
    "id": "poster1",
    "title": "Royal & Pearl’s Poss",
    "type": "Ceremony poster",
    "category": "design",
    "alt": "Ceremony poster — Royal & Pearl’s Poss"
  }
];
const viewer = $('#viewer');
const screenArea = $('.screen');
function openViewer(project) {
  stopIntro();
  $('#viewer-title').textContent = project.title;
  $('#viewer-type').textContent = project.type;
  $('#description').hidden = !project.text;
  $('#description').textContent = project.text || '';
  const media = document.createElement(project.video ? 'video' : 'img');
  if (project.video) {
    media.controls = true;
    media.playsInline = true;
    media.poster = 'assets/images/' + project.id + '.webp';
    media.src = project.video;
  } else {
    media.src = 'assets/images/' + project.id + '.webp';
    media.alt = project.alt;
  }
  screenArea.replaceChildren(media);
  viewer.showModal();
  if (project.video) media.play().catch(() => {});
}
$('.dismiss').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => {
  screenArea.querySelector('video')?.pause();
  screenArea.replaceChildren();
});
$('#showreel').addEventListener('click', () => openViewer({
  id:'film9', title:'Showreel', type:'Smith Lopes', video:'assets/video/reel.mp4',
  text:'A silent edit from five films. Open each reel in Selected Work for the full video with sound.'
}));

const gallery = $('#projects');
const filters = [...document.querySelectorAll('[data-filter]')];
for (const project of work) {
  const card = document.createElement('button');
  card.className = 'project ' + project.category;
  card.dataset.category = project.category;
  card.setAttribute('aria-haspopup','dialog');
  card.innerHTML = '<span class="frame"><img loading="lazy" alt=""></span><span class="project-title"></span><span class="project-type"></span>';
  if (project.video) card.querySelector('.frame').insertAdjacentHTML('beforeend', '<span class="playbadge"><svg aria-hidden="true"><use href="#play"/></svg></span>');
  card.querySelector('img').src = 'assets/images/' + project.id + '.webp';
  card.querySelector('.project-title').textContent = project.title;
  card.querySelector('.project-type').textContent = project.type;
  card.addEventListener('click', () => openViewer(project));
  gallery.append(card);
}
filters.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  for (const option of filters) option.setAttribute('aria-pressed', String(option === button));
  for (const card of gallery.children) card.hidden = filter !== 'all' && card.dataset.category !== filter;
  updateHeader();
}));
updateHeader();
