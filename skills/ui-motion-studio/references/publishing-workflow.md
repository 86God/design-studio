# Publishing workflow

Publish only the self-contained Skill, public catalogs, scripts, Motion Lab, tests, examples, and references. Exclude private sources, locators, connector identifiers, credentials, temporary evidence, review exports, and user product profiles.

1. Run `node scripts/validate.mjs`.
2. Stage to a new directory with `node scripts/package.mjs --output /absolute/path`.
3. Inspect `manifest.json`, rerun the private-data gate in the staged copy, and run the official quick validator there.
4. Test a connector-free request in the staged copy. Optional adapters must degrade to local files, manual input, screenshots, or supplied text.
5. Archive or publish only after all staged checks pass.
