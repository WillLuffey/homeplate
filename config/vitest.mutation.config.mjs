/* The unit tests that cover the modules mutation testing changes (config/stryker.config.json). Only these run against
   each change: with the whole unit suite the run takes hours. Add a module's tests here when you add the module there. */
import base from './vitest.config.mjs';

export default { ...base, test: { ...base.test, include: ['tests/unit/{weather,mlb,f1,news-and-labels}.test.mjs'] } };
