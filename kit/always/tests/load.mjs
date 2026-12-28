// Lets the unit tests open the app's own files, so rules can be tested without a screen.
// It finds "@/..." and "./..." imports the way the app does. A picture becomes a number, like in the app.
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';

const src = new URL('../src/', import.meta.url);
globalThis.require = () => 1;

registerHooks({
  resolve(name, context, next) {
    const base = name.startsWith('@/')
      ? new URL(name.slice(2), src)
      : name.startsWith('.') && context.parentURL?.startsWith(src.href) && new URL(name, context.parentURL);
    const file = base && ['.ts', '.tsx'].map((end) => new URL(base.href + end)).find((url) => existsSync(url));
    return next(file ? file.href : name, context);
  },
});
