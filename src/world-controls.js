export function createWorldControls({ stage, canvas, sizeFrame, learning, restore, setStatus }) {
  const $ = (id) => document.getElementById(id);
  const interfaceElements = [...document.querySelectorAll('[data-interface]')];
  let clean = false;
  let capture = false;
  let diagnostics = false;

  function showInterface() {
    $('diagnostics').hidden = !diagnostics;
    for (const element of interfaceElements) {
      element.classList.toggle('concealed', clean || capture);
      element.inert = clean || capture;
    }
    $('show-controls').hidden = !clean || capture;
  }

  function setClean(value) {
    clean = value;
    if (clean) {
      $('settings').open = false;
      $('learning').open = false;
    }
    showInterface();
    (clean ? $('show-controls') : $('clean')).focus({ preventScroll: true });
  }

  $('restore').addEventListener('click', () => {
    restore();
    canvas.focus({ preventScroll: true });
  });
  $('diagnostics-toggle').addEventListener('change', (event) => {
    diagnostics = event.target.checked;
    showInterface();
  });
  $('clean').addEventListener('click', () => setClean(true));
  $('show-controls').addEventListener('click', () => setClean(false));
  $('fullscreen').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.requestFullscreen();
    } catch { setStatus('Fullscreen is unavailable in this browser session.'); }
  });
  document.addEventListener('fullscreenchange', () => {
    $('fullscreen').textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
    sizeFrame();
  });
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || learning.modalOpen || $('painting-menu').open) return;
    if (!clean && !capture) learning.shortcut(event);
    if (event.code === 'KeyV' && (event.target === canvas || event.target === document.body || clean)) setClean(!clean);
  });

  return {
    get clean() { return clean; },
    get showDiagnostics() { return diagnostics && !clean && !capture; },
    setCapture(value) { capture = value; showInterface(); },
  };
}
