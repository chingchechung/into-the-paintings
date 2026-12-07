import { demoAssignments } from './demo.js';
import { createAssignmentLoader } from './loader.js';
import { createLearningSession } from './session.js';

export function createLearning({ canvas, setInputEnabled, onMarkers }) {
  const $ = (id) => document.getElementById(id);
  const loader = createAssignmentLoader();
  const session = createLearningSession();
  const panel = $('learning');
  const selector = $('assignment-select');
  const questionDialog = $('question-dialog');
  const confirmation = $('assignment-confirm');
  const prompt = $('question-prompt');
  let mode = 'practice';
  let videoUnit;
  let nearest;
  let busy = false;
  let generation = 0;
  let listStatus = 'idle';
  let loadedAt = null;
  let returnFocus;
  let confirmationResult;

  const modalOpen = () => questionDialog.open || confirmation.open;

  function setLink(link, url) {
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute('href');
  }

  function message(text, error = false) {
    $('assignment-status').textContent = text;
    $('assignment-status').toggleAttribute('data-error', error);
  }

  function updateRequestControls() {
    selector.disabled = busy || !loader.manifest?.units.length;
    $('assignment-start').disabled = selector.disabled;
    $('assignment-start').textContent = mode === 'video' ? 'Show question videos' : 'Start assignment';
    $('assignment-cancel').hidden = !busy;
  }

  function populateList() {
    const choice = selector.value;
    selector.replaceChildren(...(loader.manifest?.units ?? []).map(({ unitId, title }) => new Option(`${unitId} · ${title}`, unitId)));
    if ([...selector.options].some(({ value }) => value === choice)) selector.value = choice;
  }

  function renderVideos() {
    $('video-unit-title').textContent = videoUnit?.title ?? '';
    const videos = (videoUnit?.questions ?? []).map((question) => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.className = 'learning-link';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.referrerPolicy = 'no-referrer';
      link.textContent = `${question.id}${question.title ? ` · ${question.title}` : ' · Watch Question Video'}`;
      setLink(link, question.questionVideoUrl);
      row.append(link);
      return row;
    });
    $('assignment-videos').replaceChildren(...videos);
  }

  function reconcileVideoPreview() {
    if (videoUnit && !loader.manifest?.units.some(({ unitId, title }) => unitId === videoUnit.unitId && title === videoUnit.title)) {
      videoUnit = undefined;
      renderVideos();
    }
  }

  function renderProgress() {
    const { assignment, demo, activeIds, passedIds, passedCount, total, formEligible } = session.snapshot();
    const practicing = mode === 'practice' && Boolean(assignment);
    const count = `${passedCount}/${total}`;
    $('learning-chip').hidden = !practicing;
    $('learning-chip').textContent = practicing ? count : '';
    $('learning-attempt').hidden = !practicing;
    $('assignment-title').textContent = assignment?.title ?? '';
    $('assignment-progress').textContent = practicing ? `${count} passed` : '';
    $('assignment-questions').replaceChildren(...activeIds.map((id) => {
      const item = document.createElement('li');
      const passed = passedIds.includes(id);
      item.textContent = `${id}${passed ? ' ✓' : ''}`;
      item.classList.toggle('passed', passed);
      item.setAttribute('aria-label', `${id} ${passed ? 'passed' : 'pending'}`);
      return item;
    }));
    const complete = practicing && passedCount === total;
    $('assignment-complete').hidden = !complete;
    $('assignment-complete').textContent = demo ? 'Demo complete.' : 'All questions passed.';
    setLink($('assignment-form'), practicing && formEligible ? assignment.googleFormUrl : null);
    onMarkers(practicing ? activeIds : [], practicing ? passedIds : []);
    updatePrompt();
  }

  function renderMode() {
    $('learning-mode').value = mode;
    $('learning-published').hidden = mode === 'art';
    $('learning-videos').hidden = mode !== 'video';
    $('learning-demo').hidden = mode !== 'practice';
    if (mode === 'video') renderVideos();
    updateRequestControls();
    renderProgress();
  }

  async function refresh() {
    const token = ++generation;
    busy = true;
    listStatus = 'loading';
    message('Loading the assignment list…');
    updateRequestControls();
    try {
      const list = await loader.refresh();
      if (!list || token !== generation) return;
      listStatus = list.units.length ? 'ready' : 'empty';
      loadedAt = performance.now();
      message(list.units.length ? `${list.units.length} published ${list.units.length === 1 ? 'assignment' : 'assignments'}.`
        : 'No published assignments. Explore the world or try the synthetic practice demo.');
    } catch (error) {
      if (token !== generation) return;
      listStatus = 'error';
      message(`${error.message} Refresh list to retry.`, true);
    } finally {
      if (token === generation) {
        busy = false;
        reconcileVideoPreview();
        populateList();
        updateRequestControls();
      }
    }
  }

  function cancelRequest() {
    if (!busy) return;
    generation += 1;
    loader.cancel();
    busy = false;
    if (listStatus === 'loading') listStatus = 'cancelled';
    message('Request cancelled.');
    reconcileVideoPreview();
    populateList();
    updateRequestControls();
  }

  function askReplacement(assignment) {
    if (!session.snapshot().assignment) return Promise.resolve(true);
    $('assignment-confirm-text').textContent = `Start ${assignment} and reset the current practice progress?`;
    confirmation.returnValue = 'cancel';
    setInputEnabled(false);
    confirmation.showModal();
    return new Promise((resolve) => { confirmationResult = resolve; });
  }

  async function loadSelected() {
    const unitId = selector.value;
    const entry = loader.manifest?.units.find((unit) => unit.unitId === unitId);
    if (!entry || busy) return;
    const video = mode === 'video';
    if (!video && !await askReplacement(entry.title)) return;
    const token = ++generation;
    busy = true;
    message(`Loading ${unitId}…`);
    updateRequestControls();
    try {
      const unit = await loader.load(unitId, (assignment) => {
        if (token !== generation) return;
        if (video) videoUnit = assignment;
        else session.activate(assignment);
      });
      if (!unit || token !== generation) return;
      message(video ? 'Question videos loaded.' : 'Practice ready. Walk toward a floating question marker.');
      renderMode();
      if (!video) canvas.focus({ preventScroll: true });
    } catch (error) {
      if (token === generation) message(error.message, true);
    } finally {
      if (token === generation) {
        busy = false;
        updateRequestControls();
      }
    }
  }

  function updatePrompt() {
    const available = mode === 'practice' && nearest && !modalOpen();
    prompt.hidden = !available;
    if (available) {
      const verb = session.snapshot().passedIds.includes(nearest) ? 'Review' : 'Open';
      prompt.textContent = `${verb} ${nearest} · X`;
    }
  }

  function explain(question, passed) {
    $('question-explanation').hidden = !passed;
    $('question-explanation-text').hidden = !question.explanationText;
    $('question-explanation-text').textContent = question.explanationText ?? '';
    setLink($('question-explanation-video'), passed ? question.explanationVideoUrl : null);
  }

  function openQuestion() {
    if (mode !== 'practice' || !nearest || modalOpen() || !session.open(nearest)) return false;
    const { assignment, demo, questionId, passedIds } = session.snapshot();
    const question = assignment.questions.find(({ id }) => questionId === id);
    returnFocus = document.activeElement === prompt ? prompt : canvas;
    $('question-course').textContent = assignment.title;
    $('question-heading').textContent = `${questionId}${question.title ? ` · ${question.title}` : ''}`;
    $('question-prompt-text').textContent = question.prompt ?? '';
    $('question-prompt-text').hidden = !question.prompt;
    $('question-demo-note').hidden = !demo;
    setLink($('question-video'), question.questionVideoUrl);
    $('question-options').replaceChildren(...question.options.map((text, index) => {
      const label = 'ABCD'[index];
      const choice = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'answer';
      radio.value = label;
      const name = document.createElement('strong');
      name.textContent = label;
      const answer = document.createElement('span');
      answer.textContent = text;
      choice.append(radio, name, answer);
      return choice;
    }));
    $('question-submit').disabled = true;
    $('question-feedback').hidden = true;
    explain(question, passedIds.includes(questionId));
    setInputEnabled(false);
    questionDialog.showModal();
    $('question-close').focus({ preventScroll: true });
    updatePrompt();
    return true;
  }

  $('question-answer').addEventListener('change', () => { $('question-submit').disabled = false; });
  $('question-answer').addEventListener('submit', (event) => {
    event.preventDefault();
    const current = session.snapshot();
    const selected = new FormData(event.currentTarget).get('answer');
    const result = session.submit(selected);
    if (result !== 'correct' && result !== 'incorrect') return;
    const correct = result === 'correct';
    $('question-feedback').textContent = correct ? 'Correct. This question is passed.' : 'Incorrect. Choose an answer and try again.';
    $('question-feedback').toggleAttribute('data-incorrect', !correct);
    $('question-feedback').hidden = false;
    const question = current.assignment.questions.find(({ id }) => id === current.questionId);
    explain(question, correct || current.passedIds.includes(current.questionId));
    renderProgress();
  });

  $('question-close').addEventListener('click', () => questionDialog.close());
  questionDialog.addEventListener('close', () => {
    session.close();
    setInputEnabled(!modalOpen());
    updatePrompt();
    (returnFocus?.hidden ? canvas : returnFocus)?.focus({ preventScroll: true });
  });
  confirmation.addEventListener('close', () => {
    setInputEnabled(!modalOpen());
    confirmationResult?.(confirmation.returnValue === 'replace');
    confirmationResult = undefined;
  });
  $('learning-mode').addEventListener('change', (event) => {
    cancelRequest();
    mode = event.target.value;
    renderMode();
  });
  $('assignment-refresh').addEventListener('click', refresh);
  $('assignment-start').addEventListener('click', loadSelected);
  $('assignment-cancel').addEventListener('click', cancelRequest);
  prompt.addEventListener('click', openQuestion);
  for (const button of panel.querySelectorAll('[data-demo]')) {
    button.addEventListener('click', async () => {
      const assignment = demoAssignments[button.dataset.demo];
      if (!await askReplacement(assignment.title)) return;
      cancelRequest();
      session.activate(assignment, { demo: true });
      renderMode();
      canvas.focus({ preventScroll: true });
    });
  }
  renderMode();

  return {
    start: refresh,
    get walkingMarkers() { return mode === 'practice'; },
    get modalOpen() { return modalOpen(); },
    setNearest(id) { if (id !== nearest) { nearest = id; updatePrompt(); } },
    shortcut(event) {
      if (event.code !== 'KeyX' || (event.target !== canvas && event.target !== document.body && event.target !== prompt)) return;
      if (openQuestion()) event.preventDefault();
    },
    state() {
      const { assignment, demo, activeIds, passedIds, questionId, passedCount, total, formEligible } = session.snapshot();
      return { mode, listStatus, availableUnits: loader.manifest?.units.length ?? 0, loadedAt, busy,
        unitId: assignment?.unitId ?? null, demo, activeIds, passedIds, questionId, passedCount, total, formEligible,
        videoUnitId: videoUnit?.unitId ?? null, modalOpen: modalOpen() };
    },
  };
}
