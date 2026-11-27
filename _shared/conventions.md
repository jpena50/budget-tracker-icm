# Conventions (Layer 3 — shared)

## Code
- File names: lowercase-with-dashes (`add-transaction.js`)
- JavaScript: `const`/`let`, no `var`. Small functions with clear names.
- One responsibility per file: `storage.js` (data), `ui-*.js` (screens), `charts.js`, `app.js` (wires it together)
- Comment the *why*, not the *what*
- Never add a library or dependency without asking the human
- Keep shell commands short. Write test scripts and harness files with the file-writing tool first, then run them with a brief command. Long chained commands get blocked by the permission software.

## Money
- Store amounts as **integer cents** (1250 = $12.50) to avoid floating-point errors
- Display with `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`
- Dates stored as ISO strings `YYYY-MM-DD`

## Data safety
- Every write to localStorage goes through one function in `storage.js`
- Include an export-to-JSON / import-from-JSON feature so data can be backed up
- Bump a `schemaVersion` number if the data shape changes

## Writing outputs
- Markdown outputs start with a one-line summary, then details
- Keep each output file focused; split if it passes ~300 lines
