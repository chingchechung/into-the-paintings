const unitFields = ['schemaVersion', 'unitId', 'title', 'googleFormUrl', 'questions'];
const requiredQuestionFields = ['id', 'questionVideoUrl', 'explanationVideoUrl', 'options'];
const optionalQuestionFields = ['title', 'prompt', 'explanationText'];
const labels = ['A', 'B', 'C', 'D'];

function matches(expression, value) {
  return expression.exec(value)?.[0] === value;
}

function splitPublicUrl(value) {
  // Parse the published spelling before browser URL normalization can hide differences.
  const hash = value.indexOf('#');
  const prefix = hash === -1 ? value : value.slice(0, hash);
  if (hash !== -1 && !matches(/[A-Za-z0-9_=.-]+/, value.slice(hash + 1))) return null;
  const query = prefix.indexOf('?');
  if (query === -1) return { path: prefix, parameters: [] };
  const parameters = [];
  for (const part of prefix.slice(query + 1).split('&')) {
    const equals = part.indexOf('=');
    const name = part.slice(0, equals);
    const data = part.slice(equals + 1);
    if (equals === -1 || !matches(/[A-Za-z0-9_.~-]+/, name)
        || !matches(/(?:[A-Za-z0-9_.~+/-]|%[\dA-Fa-f]{2})*/, data)) return null;
    parameters.push([name, data]);
  }
  return { path: prefix.slice(0, query), parameters };
}

function isVideoUrl(value) {
  const parts = splitPublicUrl(value);
  if (!parts) return false;
  const { path, parameters } = parts;
  const videoParameters = parameters.filter(([name]) => name === 'v');
  const shortPrefix = 'https://youtu.be/';
  let id;
  if (path.startsWith(shortPrefix) && videoParameters.length === 0) id = path.slice(shortPrefix.length);
  if (['https://youtube.com/watch', 'https://www.youtube.com/watch'].includes(path) && videoParameters.length === 1) {
    id = videoParameters[0][1];
  }
  return typeof id === 'string' && matches(/[A-Za-z0-9_-]{11}/, id)
    && !matches(/(?:[xX]+|[yY]+|[zZ]+|0+|_+|-+)/, id);
}

function isFormUrl(value) {
  const parts = splitPublicUrl(value);
  if (!parts) return false;
  const { path } = parts;
  const shortPrefix = 'https://forms.gle/';
  const long = /^https:\/\/docs\.google\.com\/forms\/(?:u\/[0-9]+\/)?d\/(?:e\/)?([A-Za-z0-9_-]+)\/(?:viewform|edit)$/.exec(path);
  const id = path.startsWith(shortPrefix) ? path.slice(shortPrefix.length) : long?.[0] === path ? long[1] : null;
  return id !== null && matches(/[A-Za-z0-9_-]+/, id)
    && !matches(/(?:[xX]+|[yY]+|[zZ]+|0+|_+|-+)/, id)
    && !['placeholder', 'example'].includes(id.toLowerCase()) && !['YOUR_FORM_ID', 'FORM_ID'].includes(id);
}

export class ContractError extends Error {
  constructor(path, detail) {
    super(`${path} · ${detail}`);
    this.name = 'ContractError';
    this.path = path;
  }
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function checkFields(value, path, required, optional = []) {
  if (!isObject(value)) throw new ContractError(path, 'Expected a JSON object.');
  for (const key of Object.keys(value)) {
    if (!required.includes(key) && !optional.includes(key)) throw new ContractError(`${path}.${key}`, 'Unknown field.');
  }
  for (const key of required) {
    if (!Object.hasOwn(value, key)) throw new ContractError(`${path}.${key}`, 'Required field is missing.');
  }
}

function trimmed(value, path, blankAllowed = false) {
  if (typeof value !== 'string') throw new ContractError(path, 'Expected a text value.');
  const text = value.trim();
  if (!blankAllowed && text === '') throw new ContractError(path, 'Enter a nonblank value.');
  return text;
}

function checkId(value, path) {
  if (typeof value !== 'string' || !matches(/S(?:0[1-9]|1[0-2])/, value)) throw new ContractError(path, 'Use S01 through S12.');
}

function checkedUrl(value, path, accepts, provider) {
  const url = trimmed(value, path);
  if (!accepts(url)) throw new ContractError(path, `Enter a supported HTTPS ${provider} URL without a placeholder ID.`);
  return url;
}

function checkAcceptedLabels(options, accepted) {
  return Array.isArray(accepted) && accepted.length > 0 && new Set(accepted).size === accepted.length
    && Array.from(accepted).every((label) => labels.slice(0, options.length).includes(label));
}

function normalizedQuestion(raw, index, version) {
  const path = `questions[${index}]`;
  const answerField = version === 1 ? 'correctOption' : 'correctOptions';
  checkFields(raw, path, [...requiredQuestionFields, answerField], optionalQuestionFields);
  const expected = `Q0${index + 1}`;
  if (raw.id !== expected) throw new ContractError(`${path}.id`, `Use ${expected} in this position.`);
  const count = raw.options?.length;
  if (!Array.isArray(raw.options) || !(version === 1 ? count === 4 : count === 3 || count === 4)) {
    throw new ContractError(`${path}.options`, version === 1 ? 'Provide four options in A–D order.' : 'Provide three or four options in A–D order.');
  }
  const question = {
    ...raw,
    questionVideoUrl: checkedUrl(raw.questionVideoUrl, `${path}.questionVideoUrl`, isVideoUrl, 'YouTube'),
    explanationVideoUrl: checkedUrl(raw.explanationVideoUrl, `${path}.explanationVideoUrl`, isVideoUrl, 'YouTube'),
    options: Array.from(raw.options, (item, position) => trimmed(item, `${path}.options[${position}]`)),
  };
  for (const key of optionalQuestionFields) {
    if (Object.hasOwn(raw, key)) question[key] = trimmed(raw[key], `${path}.${key}`, true);
  }
  if (version === 1 ? !labels.includes(raw.correctOption) : !checkAcceptedLabels(question.options, raw.correctOptions)) {
    throw new ContractError(`${path}.${answerField}`, version === 1 ? 'Choose one exact label from A through D.' : 'List one or more distinct existing option labels.');
  }
  if (version === 2) question.correctOptions = [...raw.correctOptions];
  return question;
}

export function validateUnit(raw, expectedId) {
  checkFields(raw, 'Assignment', unitFields);
  if (raw.schemaVersion !== 1 && raw.schemaVersion !== 2) throw new ContractError('schemaVersion', 'Use numeric version 1 or 2.');
  checkId(raw.unitId, 'unitId');
  if (expectedId != null && raw.unitId !== expectedId) throw new ContractError('unitId', 'The unit ID must match its Sxx.json filename.');
  if (!Array.isArray(raw.questions) || ![4, 5].includes(raw.questions.length)) {
    throw new ContractError('questions', 'Provide four or five questions in order.');
  }
  return {
    ...raw,
    title: trimmed(raw.title, 'title'),
    googleFormUrl: checkedUrl(raw.googleFormUrl, 'googleFormUrl', isFormUrl, 'Google Forms'),
    questions: Array.from(raw.questions, (question, index) => normalizedQuestion(question, index, raw.schemaVersion)),
  };
}

export function validateManifest(raw) {
  checkFields(raw, 'Manifest', ['schemaVersion', 'units']);
  if (raw.schemaVersion !== 1) throw new ContractError('schemaVersion', 'Use numeric version 1.');
  if (!Array.isArray(raw.units) || raw.units.length > 12) throw new ContractError('units', 'Provide an array of up to 12 entries.');
  const seen = new Set();
  const units = Array.from(raw.units, (item, index) => {
    const path = `units[${index}]`;
    checkFields(item, path, ['unitId', 'title', 'file']);
    checkId(item.unitId, `${path}.unitId`);
    if (seen.has(item.unitId)) throw new ContractError(`${path}.unitId`, 'The unit is already listed.');
    if (item.file !== `${item.unitId}.json`) throw new ContractError(`${path}.file`, `Use ${item.unitId}.json without a directory or URL.`);
    seen.add(item.unitId);
    return { ...item, title: trimmed(item.title, `${path}.title`) };
  });
  return { ...raw, units };
}

export function acceptsAnswer(question, selected) {
  if (!isObject(question) || !Array.isArray(question.options) || !labels.slice(0, question.options.length).includes(selected)) return false;
  if (Object.hasOwn(question, 'correctOptions')) {
    return !Object.hasOwn(question, 'correctOption') && [3, 4].includes(question.options.length)
      && checkAcceptedLabels(question.options, question.correctOptions) && question.correctOptions.includes(selected);
  }
  return question.options.length === 4 && question.correctOption === selected;
}
