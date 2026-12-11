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
  let nearest;
  let requestKind = null;
  let generation = 0;
  let listStatus = 'idle';
  let loadedAt = null;
  let returnFocus;
  let confirmationResult;
  let displayedQuestion;
  let stopped = false;

  const modalOpen = () => questionDialog.open || confirmation.open;

  function setLink(link, url) {
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute('href');
  }

  function renderQuestionCompletion(snapshot) {
    const eligible = snapshot?.formEligible && mode === 'practice' && questionDialog.open && displayedQuestion
      && displayedQuestion.assignment === snapshot.assignment && displayedQuestion.question.id === snapshot.questionId;
    const url = eligible ? snapshot.assignment.googleFormUrl : null;
    $('question-completion').hidden = !url;
    $('question-completion-count').textContent = url ? `${snapshot.passedCount}/${snapshot.total}` : '';
    setLink($('question-form'), url);
  }

  function message(text, error = false) {
    $('assignment-status').textContent = text;
    $('assignment-status').toggleAttribute('data-error', error);
  }

  function updateRequestControls() {
    selector.disabled = requestKind !== null || !loader.manifest?.units.length;
    $('assignment-start').disabled = selector.disabled;
    $('assignment-cancel').hidden = requestKind === null;
    updatePrompt();
  }

  function populateList() {
    const choice = selector.value;
    selector.replaceChildren(...(loader.manifest?.units ?? []).map(({ unitId, title }) => new Option(`${unitId} · ${title}`, unitId)));
    if ([...selector.options].some(({ value }) => value === choice)) selector.value = choice;
  }

  function renderProgress() {
    const snapshot = session.snapshot();
    const { assignment, demo, activeIds, passedIds, passedCount, total, formEligible } = snapshot;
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
    renderQuestionCompletion(snapshot);
    onMarkers(practicing ? activeIds : [], practicing ? passedIds : []);
    updatePrompt();
  }

  function renderMode() {
    $('learning-mode').value = mode;
    $('learning-published').hidden = mode === 'art';
    $('learning-demo').hidden = mode !== 'practice';
    updateRequestControls();
    renderProgress();
  }

  async function refresh() {
    if (stopped) return;
    const token = ++generation;
    requestKind = 'manifest';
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
        requestKind = null;
        populateList();
        updateRequestControls();
      }
    }
  }

  function cancelRequest() {
    if (!requestKind) return;
    generation += 1;
    loader.cancel();
    requestKind = null;
    if (listStatus === 'loading') listStatus = 'cancelled';
    message('Request cancelled.');
    populateList();
    updateRequestControls();
  }

  function askReplacement(assignment) {
    if (stopped || modalOpen()) return Promise.resolve(false);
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
    if (!entry || requestKind || mode !== 'practice' || !await askReplacement(entry.title) || stopped) return;
    const token = ++generation;
    requestKind = 'practice';
    message(`Loading ${unitId}…`);
    updateRequestControls();
    canvas.focus({ preventScroll: true });
    try {
      const unit = await loader.load(unitId);
      if (!unit || token !== generation) return;
      activate(unit);
      message('Practice ready. Walk toward a floating question marker.');
    } catch (error) {
      if (token === generation) message(error.message, true);
    } finally {
      if (token === generation) {
        requestKind = null;
        updateRequestControls();
      }
    }
  }

  function updatePrompt() {
    const available = mode === 'practice' && requestKind !== 'practice' && nearest && !modalOpen();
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

  function clearQuestion() {
    displayedQuestion = undefined;
    setLink($('question-video'), null);
    explain({}, false);
    renderQuestionCompletion();
    $('question-options').replaceChildren();
    $('question-feedback').hidden = true;
    $('question-submit').disabled = true;
  }

  function activate(assignment, demo = false) {
    if (questionDialog.open) questionDialog.close();
    clearQuestion();
    session.activate(assignment, { demo });
    nearest = null;
    renderProgress();
  }

  function openQuestion() {
    if (stopped || mode !== 'practice' || requestKind === 'practice' || !nearest || modalOpen() || !session.open(nearest)) return false;
    const snapshot = session.snapshot();
    const { assignment, demo, questionId, passedIds } = snapshot;
    const question = assignment.questions.find(({ id }) => questionId === id);
    displayedQuestion = { assignment, question };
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
    renderQuestionCompletion(snapshot);
    $('question-close').focus({ preventScroll: true });
    updatePrompt();
    return true;
  }

  $('question-answer').addEventListener('change', () => { $('question-submit').disabled = false; });
  $('question-answer').addEventListener('submit', (event) => {
    event.preventDefault();
    const current = session.snapshot();
    if (!questionDialog.open || requestKind === 'practice' || !displayedQuestion
      || displayedQuestion.assignment !== current.assignment || displayedQuestion.question.id !== current.questionId) return;
    const selected = new FormData(event.currentTarget).get('answer');
    const result = session.submit(selected);
    if (result !== 'correct' && result !== 'incorrect') return;
    const correct = result === 'correct';
    $('question-feedback').textContent = correct ? 'Correct. This question is passed.' : 'Incorrect. Choose an answer and try again.';
    $('question-feedback').toggleAttribute('data-incorrect', !correct);
    $('question-feedback').hidden = false;
    explain(displayedQuestion.question, correct || current.passedIds.includes(current.questionId));
    renderProgress();
  });

  $('question-close').addEventListener('click', () => questionDialog.close());
  questionDialog.addEventListener('close', () => {
    if (stopped || questionDialog.open) return;
    session.close();
    clearQuestion();
    setInputEnabled(!modalOpen());
    updatePrompt();
    (returnFocus?.hidden ? canvas : returnFocus)?.focus({ preventScroll: true });
  });
  confirmation.addEventListener('close', () => {
    if (stopped) return;
    setInputEnabled(!modalOpen());
    confirmationResult?.(confirmation.returnValue === 'replace');
    confirmationResult = undefined;
  });
  $('learning-mode').addEventListener('change', (event) => {
    cancelRequest();
    mode = event.target.value;
    nearest = null;
    renderMode();
  });
  $('assignment-refresh').addEventListener('click', refresh);
  $('assignment-start').addEventListener('click', loadSelected);
  $('assignment-cancel').addEventListener('click', cancelRequest);
  prompt.addEventListener('click', openQuestion);
  for (const button of panel.querySelectorAll('[data-demo]')) {
    button.addEventListener('click', async () => {
      const assignment = demoAssignments[button.dataset.demo];
      if (!await askReplacement(assignment.title) || stopped) return;
      cancelRequest();
      activate(assignment, true);
      canvas.focus({ preventScroll: true });
    });
  }
  renderMode();

  return {
    start: refresh,
    stop() {
      if (stopped) return;
      stopped = true;
      generation += 1;
      loader.cancel();
      requestKind = null;
      confirmationResult?.(false);
      confirmationResult = undefined;
      if (confirmation.open) confirmation.close();
      if (questionDialog.open) questionDialog.close();
      panel.open = false;
      nearest = null;
      returnFocus = null;
      session.activate(null);
      selector.replaceChildren();
      clearQuestion();
      renderProgress();
      setInputEnabled(false);
    },
    get walkingMarkers() { return mode === 'practice'; },
    get modalOpen() { return modalOpen(); },
    setNearest(id) { if (id !== nearest) { nearest = id; updatePrompt(); } },
    shortcut(event) {
      if (event.code !== 'KeyX' || (event.target !== canvas && event.target !== document.body && event.target !== prompt)) return;
      if (openQuestion()) event.preventDefault();
    },
    state() {
      const { assignment, demo, activeIds, passedIds, questionId, passedCount, total, formEligible } = session.snapshot();
      return { mode, listStatus, availableUnits: loader.manifest?.units.length ?? 0, loadedAt,
        busy: requestKind !== null, pendingPractice: requestKind === 'practice',
        unitId: assignment?.unitId ?? null, demo, activeIds, passedIds, questionId, passedCount, total, formEligible,
        modalOpen: modalOpen() };
    },
  };
}
