import { acceptsAnswer } from './contract.js';

const answerLabels = ['A', 'B', 'C', 'D'];

export function createLearningSession() {
  let assignment = null;
  let demo = false;
  let question = null;
  const passed = new Set();

  function activate(unit, options = {}) {
    assignment = unit;
    demo = options.demo === true;
    question = null;
    passed.clear();
  }

  function open(id) {
    const found = assignment?.questions.find((item) => item.id === id);
    if (!found) return false;
    question = found;
    return true;
  }

  function close() {
    question = null;
  }

  function submit(label) {
    if (!question) return 'unavailable';
    const optionIndex = answerLabels.indexOf(label);
    if (optionIndex < 0 || optionIndex >= question.options.length) return 'invalid';

    if (!acceptsAnswer(question, label)) return 'incorrect';
    passed.add(question.id);
    return 'correct';
  }

  function snapshot() {
    const activeIds = assignment?.questions.map(({ id }) => id) ?? [];
    const total = activeIds.length;
    const passedIds = activeIds.filter((id) => passed.has(id));
    const passedCount = passedIds.length;
    return {
      assignment, demo, activeIds, passedIds, questionId: question?.id ?? null, passedCount, total,
      formEligible: !demo && Boolean(assignment?.googleFormUrl) && total > 0 && passedCount === total,
    };
  }

  return { activate, open, close, submit, snapshot };
}
