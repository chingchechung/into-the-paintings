import { validateManifest, validateUnit } from './contract.js';

const defaultDirectory = new URL('../../assignments/', import.meta.url);

async function readJson(url, file, fetchImpl, signal) {
  let response;
  try {
    response = await fetchImpl(url, { signal, cache: 'no-store', redirect: 'manual' });
  } catch (cause) {
    throw new Error(`Could not fetch ${file}. Check the connection and try again.`, { cause });
  }
  signal.throwIfAborted();
  if (response.type === 'opaqueredirect' || response.redirected || (response.status >= 300 && response.status < 400)) {
    throw new Error(`${file} redirected. Publish it directly under assignments/.`);
  }
  if (!response.ok) {
    throw new Error(`${file} could not be loaded (HTTP ${response.status}). Check the published files.`);
  }
  try {
    return await response.json();
  } catch (cause) {
    throw new Error(`${file} is not readable JSON. Export it again as UTF-8.`, { cause });
  }
}

function validateFile(file, validate) {
  try {
    return validate();
  } catch (cause) {
    throw new Error(`${file}: ${cause.message}`, { cause });
  }
}

export function createAssignmentLoader({ baseURL = defaultDirectory, fetchImpl = globalThis.fetch } = {}) {
  const directory = new URL(baseURL, defaultDirectory);
  if (!directory.pathname.endsWith('/')) directory.pathname += '/';

  let manifest = null;
  let current = null;

  function cancel() {
    const previous = current;
    current = null;
    previous?.abort();
  }

  async function request(operation) {
    const controller = new AbortController();
    const previous = current;
    current = controller;
    previous?.abort();
    try {
      if (controller.signal.aborted) return null;
      return await operation(controller.signal);
    } catch (error) {
      if (current !== controller) return null;
      throw error;
    } finally {
      if (current === controller) current = null;
    }
  }

  function refresh() {
    manifest = null;
    return request(async (signal) => {
      const file = 'manifest.json';
      const source = await readJson(new URL(file, directory), file, fetchImpl, signal);
      if (signal.aborted) return null;

      const validated = validateFile(file, () => validateManifest(source));
      const units = validated.units.map((entry) => Object.freeze(entry));
      manifest = Object.freeze({ ...validated, units: Object.freeze(units) });
      return manifest;
    });
  }

  function load(unitId, activate) {
    return request(async (signal) => {
      const entry = manifest?.units.find((item) => item.unitId === unitId);
      if (!entry) throw new Error('Select a published assignment from the current list. Refresh the list if needed.');

      const { file, title } = entry;
      const source = await readJson(new URL(file, directory), file, fetchImpl, signal);
      if (signal.aborted) return null;

      const unit = validateFile(file, () => validateUnit(source, unitId));
      if (unit.title !== title) {
        throw new Error(`${file} has a different title from the assignment list. Publish matching unit and manifest exports.`);
      }
      // Validation and activation are synchronous once the current body is available.
      activate?.(unit);
      return unit;
    });
  }

  return { get manifest() { return manifest; }, refresh, load, cancel };
}
