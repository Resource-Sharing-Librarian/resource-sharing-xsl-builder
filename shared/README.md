# Reusable email editor

`email-editor.html` owns the common toolbar, insert sections, rich text pane, header/footer placeholders, color palettes, and table controls. `email-editor.js` creates an independent editor, selection history, validation target, and safe XSL message compiler for each letter. Shared styles are in `styles.css`.

Document Delivery uses this component now. Its login question, download-link question, authentication validation, download URL selection, XML mappings and XSL replacements stay in its own folder. General email letters do not inherit those settings or the download insert.

## Adding another email letter

Keep the letter's XSL and example XML in its own folder. Add its ID and selector entry as usual. In its `questions.html`, include its own questions followed by the editor placeholder:

```html
<template data-letter-questions>
  <label class="field" data-letter-question="your-email-letter">
    <span>Department Email</span>
    <input type="email" name="departmentEmail">
  </label>
  <div data-email-editor></div>
</template>
<template data-letter-preview-samples></template>
```

Create the component in that letter's module (the shared script loads first):

```js
const editor = window.EmailEditor.create({
  letterId: 'your-email-letter',
  defaultTemplateFile: './letters/your-email-letter/letter.xsl'
});
```

Spread `...editor` into the module registration and set `previewFormat: 'email'`. Declare `stateFields: ['departmentEmail', 'emailBody']` (and any extra questions), with `trimFields: ['departmentEmail']`. Use `editor.validateMessage(state)` in the letter's `validateState`; add department-email validation if that letter requires it. The module owns its definition and preview samples. Bootstrap loads that definition's XSL and first sample XML before mounting the editor. The shared `applyTemplateReplacements` hook replaces the message area while preserving the surrounding source XSL; a letter can override it for additional rules.

`composeQuestions` fills the placeholder during bootstrap, builds that letter's insert buttons from its XML leaf fields, including blank fields, and namespaces accessibility IDs. Each editor finds only its own letter's pane. The department-email insert uses `state.departmentEmail`; metadata and miscellaneous inserts use the configured XML paths. Empty metadata handling and safe styles remain shared.

Optional `linkTokens` and `renderLinkToken(token, state)` enable letter-specific links. The renderer returns `{ markup, condition, dynamic }`, using escaped XSL text and safe URLs. Omit both for a regular notification. No login method is required by the shared component.

For the preview, pass the letter's `previewIncludeTemplates` if using the shared fallback renderer, and preserve the module's corresponding `buildPreviewSafeXsl` hook. `defaultTemplateFile` lets header/footer placeholders reflect calls in that letter's original XSL.

Run `npm test` after adding a letter. Tests read the composed form, so save its composed form signature. Preserve all other letters' output baselines when adding or changing one letter.

## Defaults and available fields

If `defaultEmailBody` is omitted, `prepareEditorAssets` imports the message from the selected letter's original XSL. Literal paragraphs and tables become editable content. Conditions and loops become editable message sections with protected rules; Alma labels remain green bubbles. Other XSL instructions remain protected template blocks and compile back to the original source; sample values are never substituted into the exported XSL. Conditions, variables, and loops are preserved. Dynamic links and attribute templates remain protected too.

The sample XML determines the available metadata by default. A search box filters by field name or full XML path. Hovering an insert shows its path to distinguish similarly named fields. Blank fields remain available for other real requests. An explicit `metadataTokens` map can curate the buttons and provide alternate labels or fallback paths for a particular letter. `miscTokens` can supply greeting inserts. An explicit `defaultEmailBody` can supply an approved custom message. Document Delivery uses the base XSL file directly.

The preview receives the actual generated XSL and selected sample XML. The browser fallback evaluates common conditions, loops, variables, and named templates; unsupported instructions or missing includes produce an explicit preview notice while the original logic stays in the generated XSL. Shared header/footer previews are placeholders for Alma's included library templates, not imported institutional branding.

Open `tests/email-editor-assets.html` through the local server to run browser integration checks for two independent letters, source import, metadata discovery, blank values, preservation of template logic, and preview evaluation. `npm test` also checks the original letters' generated outputs.

## Existing sources for a session

Every email form composed by this component includes **Do you want to use existing XSL and XML?** with No selected initially. Yes reveals separate optional XSL and XML text areas. **Apply sources** validates the pair before activation; a blank area uses that letter's original default for that document. XML-only changes retain message edits and rebuild metadata choices. Applying XSL imports its body into the editor. The generated XSL and preview read the active sources from that letter's component, without altering default files or shared caches.

Overrides live only in memory for the browser session. Switching letters keeps each letter's active source pair separate. Choosing No restores that letter's defaults. The main Reset button clears overrides and pasted text for all letters. Invalid XML or XSL leaves the previously applied pair intact. This question is part of the common form for future email letters; no duplication in each letter is needed.

## Recommended and full metadata

The metadata section keeps the letter's curated `metadataTokens` as Recommended buttons, including when replacement XML is applied. All discovered XML fields go in the **All metadata** dropdown instead of expanding into buttons. **Filter full list** searches field labels and XML paths; **Insert selected field** inserts at the saved editor selection. If a letter has no curated list, common bibliographic fields are recommended automatically. The full dropdown includes blank XML fields and refreshes with session XML; the recommendations remain stable.

## Alma label bubbles

Alma markers such as `@@title@@` and `@@your_request@@` appear in the editing pane as green **Title Label** and **Your Request Label** bubbles. Each word is capitalized and underscores become spaces. Literal text and punctuation around a marker remain editable. This works when importing XSL, pasting text, or typing a completed marker; labels inside protected template sections are shown within that section. The label wording is maintained in Alma's label table. Export preserves the exact original `@@key@@` marker and does not include the green styling or display caption.

## Value-only metadata

Metadata buttons and bubbles show the field name, such as **Title**. Compiling a metadata insert emits only the XML value, with the existing blank-field guards and fallback paths. It adds no caption or colon. Authors can add ordinary text or a separate Alma label bubble (for example `@@title@@`) wherever a label is needed. This applies to Recommended buttons and the full metadata dropdown, including replacement XML.

## Document Delivery setup gate

Document Delivery uses two submit steps. Its login method, download-link text, and department email must validate when **Submit questions** is pressed before the editor is revealed. The editor has a separate **Submit email** button that generates the XSL and preview. If existing sources were pasted but not yet applied, setup submission validates and applies them first. Changing a setup answer or applying different sources hides the editor and clears generated output until the questions are resubmitted. This step is owned by the Document Delivery module; other letters retain their existing submit flow.

Document Delivery also supplies a source-visibility rule for the Local/LDAP, SAML, and CAS sections. After setup submission only the chosen method is shown in the editor and compiled into the email. The other sections stay in the editor document internally so changing the setup method can reveal the corresponding section without losing it. Unrelated conditions and the original source files remain intact.

Lightly shaded editable sections use descriptive captions beginning with **Condition:**. Each section separates a protected heading and plain-language explanation from its editable message. **Condition details** discloses the original rule. Nested choices show their separate options; repeated sections show one editable template for all matching items. Orange metadata bubbles show sample values on hover. The clean preview evaluates the original rules and omits all editor headings and controls. Document Delivery provides names such as **Condition: Terms of Use**, **Condition: Borrowing Terms**, **Condition: Maximum Views**, and method-specific download links. Other letters can supply `describeSource(node)` to name their own sections; the shared editor derives a fallback from a section's Alma label or XML field. These captions are editor-only and never replace the source XSL.


The shared **Insert condition** area searches the active letter’s XML fields and adds editable sections for **is not empty**, **is empty**, **equals**, **does not equal**, **contains**, **is greater than**, and **is less than**. Empty includes missing and whitespace-only values; text comparisons are case sensitive, and greater/less compare numbers. Only known fields and rule types compile. Comparison text is encoded as an XPath literal, including strings with both quote types. Custom sections participate in undo/redo and compile to XSL conditions; their headings stay out of the email.
