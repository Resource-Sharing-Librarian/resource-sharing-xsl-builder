# Letter folders

Each supported letter keeps its letter-specific files inside its own folder. `registry.js` lists the seven implemented folders loaded by `bootstrap.js`.

Keep letter-specific behavior separate. A form question, metadata chooser, preview option, template replacement, or module behavior that belongs to a letter must be scoped to that one letter only. Do not put multiple letter IDs in one `data-letter-question` attribute. Questions and XML mappings remain local to each letter. Email letters share the configurable editor in `shared/`, as described in [the email editor guide](../shared/README.md); the editor does not supply login questions.

Folder layout:

```text
letters/
  letter-folder-name/
    questions.html
    letter-module.js
    letter-template.xsl
    sample-letter.xml
```

`questions.html` contains two templates:

```html
<template data-letter-questions>
  <!-- Question blocks with data-letter-question="letter-folder-name". -->
</template>
<template data-letter-preview-samples>
  <!-- This letter's preview buttons, or an empty template if it has none. -->
</template>
```

`bootstrap.js` loads the shared editor and letter modules, composes any email-editor placeholders, mounts all question and preview templates, and then starts `app.js`. Keep question ordering, field names, defaults, and dependency attributes local to the letter.

`letter-module.js` registers `window.letterModules['letter-folder-name']`. Each module owns its definition, preview samples, metadata choices, validation, and XSL replacements. Do not import another letter's module or templates, or pass a different letter ID to reuse its transformations. Duplicate letter-specific helpers when necessary to keep future edits independent. Reuse the shared email editor for generic editing and safe message compilation; configure it separately for each letter. Shared `app.js` provides form handling, asset loading, rendering, and output controls and calls the selected letter's module.

When editing questions, update that module's `stateFields` to collect its answers. `dependentFields` refresh conditional questions; `refreshFields` regenerate output on selection changes; `liveFields` regenerate it while typing; `sampleChangeFields` refresh sample choices. `trimFields`, `normalizeState`, `syncQuestions`, and `validateState` keep answer handling and validation local. Optional preview hooks control alternate templates, sample labels, fallback rendering, split layouts, and landscape book wraps. Preserve the existing XSL replacement markers.

To enable a future letter, implement these files, add its ID to `registry.js`, and add its selector option to `index.html`. Reserved letter folders contain `.gitkeep` files because Git cannot preserve truly empty directories. Keep those folders for future letters; a placeholder can remain when the letter is implemented.

Every Item Condition Report must place the checkbox and wording together in two side-by-side columns (three rows for the six standard conditions). Apply this to regular slips, split layouts, book wraps, and fallback previews. Keep the implementation inside each letter's own module so later edits remain independent. The behavior tests check this layout for every module that offers a condition report, including future letters.

This keeps new letter work from changing older letters by accident.
