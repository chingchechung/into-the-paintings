import assert from 'node:assert/strict';
import test from 'node:test';
import { demoAssignments } from '../src/education/demo.js';
import { createLearningSession } from '../src/education/session.js';

function pass(session, question) {
  assert.equal(session.open(question.id), true);
  assert.equal(session.submit(question.correctOption ?? question.correctOptions[0]), 'correct');
}

test('v1 wrong answers permit retry and never remove an existing pass', () => {
  const session = createLearningSession();
  assert.equal(session.open('Q01'), false);
  assert.equal(session.submit('B'), 'unavailable');
  session.activate(demoAssignments.four, { demo: true });
  assert.equal(session.open('Q05'), false);
  assert.equal(session.open('Q01'), true);
  assert.equal(session.submit('A'), 'incorrect');
  assert.equal(session.snapshot().passedCount, 0);
  assert.equal(session.submit('B'), 'correct');
  assert.equal(session.submit('B'), 'correct');
  session.close();
  assert.equal(session.snapshot().questionId, null);
  assert.equal(session.open('Q01'), true);
  assert.equal(session.submit('A'), 'incorrect');
  assert.deepEqual(session.snapshot().passedIds, ['Q01']);
});

test('v2 accepts either allowed label individually using the actual option count', () => {
  const session = createLearningSession();
  const assignment = demoAssignments.five;
  for (const accepted of ['A', 'C']) {
    session.activate(assignment, { demo: true });
    assert.equal(session.open('Q01'), true);
    for (const invalid of ['', 'D', 'a', 'A ', 'A,C', ['A', 'C'], null]) {
      assert.equal(session.submit(invalid), 'invalid');
    }
    assert.equal(session.submit('B'), 'incorrect');
    assert.equal(session.submit(accepted), 'correct');
    assert.equal(session.snapshot().passedCount, 1);
    assert.equal(session.open('Q02'), true);
    assert.equal(session.submit('D'), 'correct');
    assert.equal(session.snapshot().passedCount, 2);
  }
});

for (const key of ['four', 'five']) {
  test(`Form eligibility for a ${key}-question unit follows all active answers in any order`, () => {
    const assignment = { ...demoAssignments[key], unitId: 'S01', googleFormUrl: 'https://forms.gle/7zQKj6mW8x' };
    const session = createLearningSession();
    for (const last of assignment.questions.slice(0, 3)) {
      session.activate(assignment);
      if (key === 'four') assert.equal(session.open('Q05'), false);
      const earlier = assignment.questions.filter((question) => question !== last).reverse();
      for (const [index, question] of earlier.entries()) {
        assert.equal(session.snapshot().formEligible, false);
        assert.equal(session.open(question.id), true);
        assert.equal(session.snapshot().passedCount, index, 'Opening a question earns no credit');
        pass(session, question);
      }
      for (const { id } of assignment.questions) {
        assert.equal(session.open(id), true);
        const partial = session.snapshot();
        assert.equal(partial.passedCount, partial.total - 1);
        assert.equal(partial.formEligible, false);
      }
      pass(session, last);
      const full = session.snapshot();
      assert.equal(full.questionId, last.id);
      assert.equal(full.passedCount, full.total);
      assert.equal(full.formEligible, true);
      assert.deepEqual(full.activeIds, full.passedIds);
      pass(session, last);
      assert.deepEqual(session.snapshot(), full);
      for (const { id } of assignment.questions) {
        session.close();
        assert.equal(session.open(id), true);
        assert.equal(session.snapshot().formEligible, true);
      }
    }
  });
}

test('a different published assignment clears the completed attempt and open question', () => {
  const first = { ...demoAssignments.four, unitId: 'S01', googleFormUrl: 'https://forms.gle/7zQKj6mW8x' };
  const replacement = { ...demoAssignments.five, unitId: 'S02', googleFormUrl: 'https://forms.gle/8cVy3jDw4m' };
  const session = createLearningSession();
  session.activate(first);
  first.questions.forEach((question) => pass(session, question));
  assert.equal(session.snapshot().formEligible, true);
  session.activate(replacement);
  const fresh = session.snapshot();
  assert.equal(fresh.assignment, replacement);
  assert.equal(fresh.questionId, null);
  assert.equal(fresh.passedCount, 0);
  assert.equal(fresh.formEligible, false);
  replacement.questions.forEach((question) => pass(session, question));
  assert.equal(session.snapshot().formEligible, true);
  assert.equal(session.snapshot().assignment.googleFormUrl, replacement.googleFormUrl);
});

test('new assignment activation clears the attempt, while demo links stay unavailable at completion', () => {
  const session = createLearningSession();
  for (const assignment of Object.values(demoAssignments)) {
    session.activate(assignment, { demo: true });
    assert.equal(session.snapshot().questionId, null);
    assert.equal(session.snapshot().passedCount, 0);
    assert.equal(assignment.googleFormUrl, null);
    for (const question of assignment.questions) {
      assert.equal(question.questionVideoUrl, null);
      assert.equal(question.explanationVideoUrl, null);
      assert(question.explanationText);
      pass(session, question);
    }
    const complete = session.snapshot();
    assert.equal(complete.demo, true);
    assert.equal(complete.passedCount, complete.total);
    assert.equal(complete.formEligible, false);
  }
});
