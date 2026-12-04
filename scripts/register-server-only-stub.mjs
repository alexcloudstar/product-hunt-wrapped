import { registerHooks } from 'node:module';

const SERVER_ONLY_SPECIFIER = 'server-only';
const STUB_URL = 'data:text/javascript,';
const STUB_FORMAT = 'commonjs';
const STUB_SOURCE = '';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === SERVER_ONLY_SPECIFIER) {
      return { url: STUB_URL, format: STUB_FORMAT, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === STUB_URL) {
      return { format: STUB_FORMAT, source: STUB_SOURCE, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
