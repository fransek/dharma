---
"dharma-core": patch
"dharma-react": patch
---

Fix module format detection and ESM type declarations. The packages now declare `"type": "module"` and mark `dist/cjs` as CommonJS, so Node no longer has to guess the format of the ESM build. ESM declarations use explicit `.js` extensions, so they resolve under `moduleResolution: node16`/`nodenext`.
