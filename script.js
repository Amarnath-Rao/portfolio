let data;
try {
  const response = await fetch('./data.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load portfolio data.json');
  data = await response.json();
} catch (error) {
  document.body.innerHTML = `<main style="max-width:600px;margin:12vh auto;padding:32px;color:#f3f5ef;font:16px/1.7 Manrope,sans-serif"><h1>Start the flight deck</h1><p>This portfolio loads its profile from a JSON file, so open it through a local web server.</p><p>In the portfolio folder, run <code>python3 -m http.server 8000</code> and visit <code>http://localhost:8000</code>.</p></main>`;
  throw error;
}

const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const name = data.name ?? '';
const resumeUrl = escapeHTML(data.resumeUrl ?? 'https://google.com');
$('#heroName').textContent = name;
$('#footerName').textContent = name;
$('#roleLabel').textContent = data.role;
$('#callsign').textContent = `CALLSIGN: ${data.callsign}`;
$('#headerCallsign').textContent = data.callsign;
$('#heroIntro').textContent = data.headline;
$('#year').textContent = new Date().getFullYear();

$('#missionCards').innerHTML = data.missions.map((mission) => `
  <button class="mission-card" data-panel="${escapeHTML(mission.id)}">
    <span class="card-top"><span>${escapeHTML(mission.eyebrow)}</span><span>${escapeHTML(mission.number)} / 04</span></span>
    <span class="card-icon">${escapeHTML(mission.icon)}</span>
    <h3>${escapeHTML(mission.title)}</h3><p>${escapeHTML(mission.description)}</p><span class="card-arrow">↗</span>
  </button>`).join('');

const panel = $('#missionPanel');
const panelContent = $('#panelContent');
const panelBackdrop = $('#panelBackdrop');
const panelViews = {
  about: () => `<span class="panel-kicker">01 / PILOT PROFILE · ${escapeHTML(data.location)}</span><h2>THE PILOT<br /><em>BEHIND THE CODE.</em></h2><p>${escapeHTML(data.about)}</p><div class="panel-links"><a href="${resumeUrl}" target="_blank" rel="noopener noreferrer">VIEW RESUME ↗</a></div><div class="panel-list">${data.skills.map((skill) => `<div class="panel-list-item"><span class="panel-meta">CAPABILITY</span><h3>${escapeHTML(skill)}</h3></div>`).join('')}</div>`,
  work: () => `<span class="panel-kicker">02 / ACTIVE TARGETS · PROJECT ARCHIVE</span><h2>BUILT FOR<br /><em>THE MISSION.</em></h2><div class="panel-list">${data.projects.map((project) => `<article class="panel-list-item"><span class="panel-meta">${escapeHTML(project.type)}</span><h3>${escapeHTML(project.name)}</h3><p>${escapeHTML(project.description)}</p><div class="tag-row">${project.stack.map((tag) => `<span class="tag">${escapeHTML(tag)}</span>`).join('')}</div><div class="panel-links"><a href="${escapeHTML(project.url)}" target="_blank" rel="noreferrer">VIEW PROJECT ↗</a></div></article>`).join('')}</div>`,
  experience: () => `<span class="panel-kicker">03 / FLIGHT LOG · CAREER HISTORY</span><h2>HOURS IN<br /><em>THE AIR.</em></h2><div class="panel-list">${data.experience.map((entry) => `<article class="panel-list-item"><span class="panel-meta">${escapeHTML(entry.period)}</span><h3>${escapeHTML(entry.role)}</h3><span class="panel-meta">${escapeHTML(entry.company)}</span><p>${escapeHTML(entry.description)}</p></article>`).join('')}</div>`,
  contact: () => `<span class="panel-kicker">04 / OPEN FREQUENCY · ${escapeHTML(data.location)}</span><h2>LET'S TALK<br /><em>ABOUT WHAT'S NEXT.</em></h2><p>Have an idea, a role, or a mission you think we should take on together? Send a signal.</p><a class="contact-link" href="mailto:${escapeHTML(data.email)}">${escapeHTML(data.email)} ↗</a><div class="panel-links"><a href="${resumeUrl}" target="_blank" rel="noopener noreferrer">VIEW RESUME ↗</a>${data.socials.map((social) => `<a href="${escapeHTML(social.url)}" target="_blank" rel="noreferrer">${escapeHTML(social.label)} ↗</a>`).join('')}</div>`
};

function openPanel(id) {
  if (!panelViews[id]) return;
  panelContent.innerHTML = panelViews[id]();
  document.body.classList.add('panel-open');
  panel.setAttribute('aria-hidden', 'false');
  $('#flightMode').textContent = 'MISSION BRIEF';
}
function closePanel() {
  document.body.classList.remove('panel-open');
  panel.setAttribute('aria-hidden', 'true');
  $('#flightMode').textContent = 'ENGAGED';
}
document.addEventListener('click', (event) => {
  const marker = event.target.closest('[data-panel]');
  if (marker) openPanel(marker.dataset.panel);
});
$('#panelClose').addEventListener('click', closePanel);
panelBackdrop.addEventListener('click', closePanel);
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closePanel(); });

const canvas = $('#sky');
const context = canvas.getContext('2d');
document.body.classList.add('game-active');
const jet = $('#jet');
const keys = new Set();
let stars = [];
let snowflakes = [];
let flightX = 0;
let flightY = 0;
let distance = 0;
const speed = 1.35;
let lastFrame = 0;
let frame = 0;
const farRidge = [.1, .26, .14, .62, .22, .38, .12, .72, .2, .46, .15, .6, .18, .34, .1];
const nearRidge = [.16, .42, .21, .78, .28, .56, .18, .66, .24, .48, .12, .82, .3, .55, .14];
document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['a', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) {
    event.preventDefault(); keys.add(key);
  }
});
document.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());

function resizeSky() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(canvas.clientWidth * ratio);
  canvas.height = Math.floor(canvas.clientHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  stars = Array.from({ length: Math.floor(canvas.clientWidth / 8) }, () => ({ x: Math.random() * canvas.clientWidth, y: Math.random() * canvas.clientHeight * .72, size: Math.random() * 1.2 + .25, alpha: Math.random() * .42 + .08, phase: Math.random() * 6.28 }));
  snowflakes = Array.from({ length: Math.floor(canvas.clientWidth / 1.8) }, () => ({ x: Math.random() * canvas.clientWidth, y: Math.random() * canvas.clientHeight, size: Math.random() * 1.8 + .7, fall: Math.random() * 1.3 + .8, drift: Math.random() * .5 - .25, alpha: Math.random() * .38 + .18 }));
}
function drawMountainRange(profile, base, height, amplitude, color) {
  const width = canvas.clientWidth;
  const gradient = context.createLinearGradient(0, base - height * amplitude, 0, height);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, '#101d2b');
  context.beginPath();
  context.moveTo(0, height);
  profile.forEach((peak, index) => context.lineTo(index / (profile.length - 1) * width, base - peak * height * amplitude));
  context.lineTo(width, height);
  context.closePath();
  context.fillStyle = gradient;
  context.fill();
}
function drawSea(width, height) {
  const top = height * .64;
  const surfaceY = (x) => top + Math.sin(x * .012 + frame * .035) * 4 + Math.sin(x * .021 - frame * .022) * 2;
  context.beginPath();
  context.moveTo(0, surfaceY(0));
  for (let x = 24; x <= width; x += 24) context.lineTo(x, surfaceY(x));
  context.lineTo(width, height); context.lineTo(0, height); context.closePath();
  context.save(); context.clip();
  const sea = context.createLinearGradient(0, top - 8, 0, height);
  sea.addColorStop(0, 'rgba(24,42,48,0)'); sea.addColorStop(.01, 'rgba(24,42,48,.96)'); sea.addColorStop(.16, '#203741'); sea.addColorStop(1, '#071822');
  context.fillStyle = sea; context.fillRect(0, top - 8, width, height - top + 8);

  for (let row = 0; row < 12; row++) {
    const depth = (row + 1) / 12;
    const y = top + depth * depth * (height - top);
    const amplitude = 2 + depth * 8;
    context.beginPath();
    for (let x = 0; x <= width; x += 20) {
      const wave = Math.sin(x * (.01 + depth * .012) - frame * (.05 + depth * .025) + row * 1.3) * amplitude;
      if (x === 0) context.moveTo(x, y + wave); else context.lineTo(x, y + wave);
    }
    context.strokeStyle = `rgba(164,210,211,${.06 + depth * .12})`;
    context.lineWidth = .8 + depth * .6;
    context.stroke();
  }

  context.lineWidth = 1;
  for (let glint = 0; glint < 40; glint++) {
    const depth = ((glint * 23) % 40) / 40;
    const x = (glint * 173 + frame * (1 + depth * 1.5)) % (width + 50) - 25;
    const y = top + depth * depth * (height - top);
    const length = 8 + depth * 36;
    context.strokeStyle = `rgba(190,223,218,${.1 + depth * .19})`;
    context.beginPath(); context.moveTo(x, y); context.quadraticCurveTo(x + length / 2, y - 2 - depth * 3, x + length, y + Math.sin(frame * .02 + glint) * 1.5); context.stroke();
  }
  context.restore();
}
function drawSky() {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const now = performance.now();
  const delta = Math.min((now - (lastFrame || now)) / 16.67, 2.5);
  lastFrame = now;
  context.clearRect(0, 0, width, height);

  const left = keys.has('arrowleft') || keys.has('a');
  const right = keys.has('arrowright') || keys.has('d');
  const up = keys.has('arrowup');
  const down = keys.has('arrowdown');
  flightX += ((right ? 1 : 0) - (left ? 1 : 0)) * .024 * delta;
  flightY += ((down ? 1 : 0) - (up ? 1 : 0)) * .018 * delta;
  flightX = Math.max(-1, Math.min(1, flightX));
  flightY = Math.max(-.48, Math.min(.48, flightY));
  distance += speed * delta;
  $('#altitude').textContent = `${Math.round(12000 - flightY * 9000).toLocaleString()} FT`;

  const horizon = height * .43;
  for (const star of stars) {
    star.y += speed * delta * 1.8;
    if (star.y > horizon) { star.y = Math.random() * horizon * .2; star.x = Math.random() * width; }
  }

  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#081422'); sky.addColorStop(.4, '#294655'); sky.addColorStop(.48, '#c18467'); sky.addColorStop(1, '#17262c');
  context.fillStyle = sky; context.fillRect(0, 0, width, height);
  const sunset = context.createRadialGradient(width * .52, horizon * .9, 2, width * .52, horizon * .9, width * .26);
  sunset.addColorStop(0, 'rgba(255,196,148,.34)');
  sunset.addColorStop(1, 'rgba(255,196,148,0)');
  context.fillStyle = sunset; context.fillRect(0, 0, width, height);
  drawMountainRange(farRidge, horizon + height * .035, height, .37, '#58717b');
  drawMountainRange(nearRidge, horizon + height * .12, height, .34, '#263d49');
  drawSea(width, height);
  for (const star of stars) {
    const twinkle = .72 + Math.sin(frame * .018 + star.phase) * .28;
    context.fillStyle = `rgba(224,244,239,${star.alpha * twinkle})`;
    context.fillRect(star.x, star.y, star.size, star.size);
  }
  for (const flake of snowflakes) {
    flake.x += (flake.drift + Math.sin(frame * .012 + flake.y) * .18) * delta;
    flake.y += flake.fall * delta;
    if (flake.y > height) { flake.y = -2; flake.x = Math.random() * width; }
    context.fillStyle = `rgba(239,249,250,${flake.alpha})`;
    context.fillRect(flake.x, flake.y, flake.size, flake.size);
    if (flake.size > 1.6) {
      context.fillStyle = `rgba(239,249,250,${flake.alpha * .55})`;
      context.fillRect(flake.x - flake.drift, flake.y - flake.fall, .6, flake.fall);
    }
  }

  context.strokeStyle = 'rgba(173,232,237,.22)';
  context.lineWidth = 1;
  for (let index = 0; index < 18; index++) {
    const x = (index * 173 + frame * speed * 2.8) % (width + 40) - 20;
    const y = (index * 97 + frame * speed * 1.7) % (height * .76);
    const length = 5 + y / height * 25;
    context.beginPath(); context.moveTo(x, y); context.lineTo(x - flightX * 12, y + length); context.stroke();
  }
  const planeOffsetX = flightX * width * .12 + Math.sin(distance * .018) * 9;
  const planeOffsetY = flightY * height * .16 + Math.sin(distance * .013) * 7;
  jet.style.transform = `translate3d(calc(-50% + ${planeOffsetX}px), calc(-50% + ${planeOffsetY}px), 0) rotate(${flightX * 10}deg)`;
  frame++;
  requestAnimationFrame(drawSky);
}
window.addEventListener('resize', resizeSky);
resizeSky(); drawSky();
