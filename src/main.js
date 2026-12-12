import { createDocumentLifecycle } from './document-lifecycle.js';
import { paintings, paintingUrl, resolvePainting } from './painting-registry.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const lifecycle = createDocumentLifecycle(window, stage);
const params = new URLSearchParams(location.search);
const painting = resolvePainting(params);
document.documentElement.dataset.painting = painting.id;

function setStatus(message, error = false) {
  const status = $('status');
  status.textContent = message;
  status.classList.toggle('error', error);
  status.hidden = !message;
}

const menu = $('painting-menu');
const selection = $('painting-selection');
let navigating = false;
selection.addEventListener('click', () => {
  $('settings').open = false;
  $('learning').open = false;
  menu.showModal();
  menu.querySelector('[aria-current="true"]').focus();
});
menu.addEventListener('close', () => {
  if (lifecycle.active && !navigating) selection.focus({ preventScroll: true });
});
lifecycle.onStop(() => { if (menu.open) menu.close(); });

for (const entry of Object.values(paintings)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.paintingId = entry.id;
  const label = document.createElement('strong');
  label.textContent = entry.title;
  const details = document.createElement('span');
  details.textContent = [entry.titleZh, entry.artist, entry.year, entry.developmentLabel]
    .filter(Boolean).join(' · ');
  button.append(label, details);
  if (entry === painting) {
    button.setAttribute('aria-current', 'true');
    const current = document.createElement('span');
    current.className = 'current-painting';
    current.textContent = 'Current painting';
    button.append(current);
  }
  button.addEventListener('click', () => {
    if (entry === painting || navigating || !lifecycle.active) return;
    navigating = true;
    location.assign(paintingUrl(location.href, entry.id));
  });
  $('painting-options').append(button);
}

const museum = $('museum-link');
museum.href = painting.museumUrl;
$('museum-name').textContent = 'Original at ' + painting.museum;
selection.setAttribute('aria-description', 'Current painting: ' + painting.title);
if (painting.developmentLabel) {
  document.title = painting.titleZh + ' · ' + painting.developmentLabel;
  $('world-title').textContent = painting.titleZh;
  $('world-subtitle').textContent = painting.developmentLabel;
  $('world-description').textContent = painting.title + ' · ' + painting.year;
  $('world-description').hidden = false;
  stage.setAttribute('aria-label', painting.title + ' development visual prototype');
  $('world').setAttribute('aria-label', 'Rainbow Bridge and riverbank. Drag to look around. WASD or arrow keys to walk. Hold Shift to speed up.');
  setStatus('Loading the Qingming Riverside visual prototype…');
}

try {
  const world = await painting.load();
  if (lifecycle.active) await world.mountWorld({ lifecycle, params, setStatus });
} catch (error) {
  if (lifecycle.active) {
    console.error(error);
    setStatus('Unable to start the world. ' + (error.message || 'Check the local build and reload.'), true);
  }
}
