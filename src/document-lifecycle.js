export function createDocumentLifecycle(window, stage) {
  const stops = new Set();
  let active = true;
  let reloading = false;

  function stop() {
    if (!active) return;
    active = false;
    stage.inert = true;
    stage.hidden = true;
    for (const callback of stops) callback();
    stops.clear();
  }

  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted || reloading) return;
    reloading = true;
    stop();
    window.location.reload();
  });

  return {
    get active() { return active; },
    onStop(callback) {
      if (active) stops.add(callback);
      else callback();
    },
  };
}
