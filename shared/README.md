# Reusable email editor

`email-editor.html` owns the common toolbar, insert sections, rich text pane, header/footer placeholders, color palettes, and table controls. `email-editor.js` creates an independent editor, selection history, validation target, and safe XSL message compiler for each letter. Shared styles are in `styles.css`.

The message compiler inserts metadata and patron names as direct `xsl:value-of` instructions. It chooses a configured XML location by the field's presence in the supplied XML, never by whether its value is blank. Variables do not add blank-value checks, fallback branches, helper variables, or conditional spacing. Paragraphs and formatting remain as authored. Add an explicit condition in the editor to hide a field and its surrounding content. Original source fragments retain their XSL logic.

Ordinary wording and Alma label markers compile as literal text. `xsl:text` is reserved for intentionally whitespace-only text where XSLT would otherwise discard it. Generated XPath attributes use plain apostrophes within double quotes. Imported HTML elements retain their original attributes, untouched subtrees, and layout styles; inherited editor styles and single paragraph editing hosts are not duplicated in the export. Intentional new paragraphs and formatting still compile normally.

Unchanged imported messages export the original XSL byte for byte, including after restoring the Alma default or syncing the editor without edits. `getUnchangedTemplate` bypasses rebuilding, setup substitutions, and formatting in this case. Actual edits use `EmailEditor.cleanNamespaces` to remove redundant inherited namespace declarations, followed by `formatXsl` for readable two-space indentation. Displayed, copied, and downloaded code use the same output. Literal mixed text, `xsl:text`, CDATA, and `xml:space="preserve"` regions remain intact.

Document Delivery offers separate Local/LDAP, SAML, and CAS download link inserts. Each uses its own XML URL, and its display text stays editable. `legacyLinkTokens` keeps older saved generic download-link inserts readable without showing the old button.

Document Delivery uses this component now. Its link inserts, XML mappings, and XSL replacements stay in its own folder. General email letters do not inherit those settings or the download insert.

Its starting `document-delivery-notification-letter.xsl` is the user-authored message supplied on December 11, 2026: separate patron names, three conditional metadata lines, all three editable login links, the campus-selection note, availability/accessibility text, and editable Email placeholders. The separate `alma-default.xsl` remains the original Alma version used by the replacement button. Imported generated name/link inserts retain their familiar editor bubbles; normalized blank-field conditions remain editable.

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

`composeQuestions` fills the placeholder during bootstrap, builds that letter's insert buttons from its XML leaf fields, including blank fields, and namespaces accessibility IDs. Each editor finds only its own letter's pane. The Email insert stores its typed address in the message token; metadata and miscellaneous inserts use the configured XML paths. Direct variable output and safe styles remain shared.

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

The metadata section keeps the letter's curated `metadataTokens` as buttons under **Insert Variables**, including when replacement XML is applied. All discovered XML fields go in the **All metadata** dropdown instead of expanding into buttons. **Filter full list** searches field labels and XML paths; **Insert selected field** inserts at the saved editor selection. If a letter has no curated list, common bibliographic fields are recommended automatically. The full dropdown includes blank XML fields and refreshes with session XML; the recommendations remain stable.

## Alma label bubbles

Alma markers such as `@@title@@` and `@@your_request@@` appear in the editing pane as green **Title Label** and **Your Request Label** bubbles. Each word is capitalized and underscores become spaces. Literal text and punctuation around a marker remain editable. This works when importing XSL, pasting text, or typing a completed marker; labels inside protected template sections are shown within that section. The label wording is maintained in Alma's label table. Export preserves the exact original `@@key@@` marker and does not include the green styling or display caption.

## Value-only metadata

Metadata buttons and bubbles show the field name, such as **Title**. Compiling a metadata insert emits only the XML value, with the existing blank-field guards and fallback paths. It adds no caption or colon. Authors can add ordinary text or a separate Alma label bubble (for example `@@title@@`) wherever a label is needed. This applies to Insert Variables buttons and the full metadata dropdown, including replacement XML.

## Document Delivery editing

The source choice is required and defaults to No. The editor stays hidden until **Submit** is clicked. Choosing No opens the default sources; choosing Yes validates and applies the pasted sources before revealing the editor. There are no login-method, download-link-text, or department-email questions. Apply optional pasted sources with **Apply sources**, edit the message, then use the regular **Submit** button to generate XSL and preview. All authentication sections remain available. Download captions are edited in their link bubbles. The Email insert has an editable address field with `(Add Email Here)` as its placeholder. The typed address supplies both its visible text and mailto destination; it does not read the XML email.

Lightly shaded editable sections use descriptive captions beginning with **Condition:**. Each section separates a protected heading and plain-language explanation from its editable message. **Condition details** discloses the original rule. Nested choices show their separate options; repeated sections show one editable template for all matching items. Orange metadata bubbles show sample values on hover. The clean preview evaluates the original rules and omits all editor headings and controls. Document Delivery provides names such as **Condition: Terms of Use**, **Condition: Borrowing Terms**, **Condition: Maximum Views**, and method-specific download links. Other letters can supply `describeSource(node)` to name their own sections; the shared editor derives a fallback from a section's Alma label or XML field. These captions are editor-only and never replace the source XSL.


Condition bubbles in the shared editor offer **is not empty**, **is empty**, **equals**, **does not equal**, **contains**, **is greater than**, and **is less than**. Empty includes missing and whitespace-only values; text comparisons are case sensitive, and greater/less compare numbers. Only known fields and rule types compile. Comparison text is encoded as an XPath literal, including strings with both quote types. Custom sections participate in undo/redo and compile to XSL conditions; their headings stay out of the email.

Common conditions inserted by the user show **IF [Variable] is [Rule]**, using editable bubbles. Click the orange variable or gray rule bubble to choose a different field or rule; comparison rules also show a blue editable value bubble. Changes preserve the message and participate in undo/redo. Incomplete values prevent generation with a clear error. Imported simple field comparisons use the same bubble controls; their original XSL stays intact until a bubble is changed. Compound imported rules display editable clauses with AND/OR connectors and visible nesting. Choice branches retain first-match behavior; their IF bubbles edit the branch test while preserving xsl:when. Repeated content uses an editable FOR EACH field bubble. Presence tests distinguish an existing XML node from a nonempty value, and numeric source comparisons remain numeric. Unrecognized XPath expressions remain protected.

The Insert condition panel provides **Insert IF condition** and **Insert Choose / Otherwise** buttons. A choice inserts a blank editable IF rule and message plus an OTHERWISE fallback. **Add IF branch** adds further choices before the fallback. The first matching IF wins; OTHERWISE appears only if no IF matches. Export preserves `xsl:choose`, `xsl:when`, and `xsl:otherwise`.

The sidebar now provides two immediate actions: **Insert IF condition** and **Insert Choose / Otherwise**. Both insert blank Variable and Rule bubbles; authors configure them in the editor. Additional IF branches also begin blank. Draft conditions survive editing and undo/redo; generation requires each draft variable, rule, and any comparison value to be completed.

**Clear message** in the formatting toolbar removes the entire editable body, including imported layout tables, metadata, labels, conditions, and choices. The header, footer, and setup answers are preserved. The empty document stays editable; Undo restores the whole previous message in one step, and Redo clears it again.

Condition variable bubbles group the letter’s recommended metadata under **Frequently Used**, in the same order as the Insert Variables buttons. **All Variables** lists the remaining fields alphabetically. Field keys appear only once, and grouping does not change their paths or saved selection.

Each conditional section has a visible **Remove condition**, **Remove choice**, **Remove IF branch**, **Remove OTHERWISE**, or **Remove repeat** action. Removal deletes that section and its message, leaving surrounding content and the header/footer intact. Undo restores the whole removed section. Removing OTHERWISE makes Add OTHERWISE available again. A choice with no remaining IF branches must receive another IF branch or be removed before generation.

Download link bubbles contain a green editable display-text bubble. Email bubbles contain a green editable email-address field. Imported dynamic links retain their original href instructions. Their original Alma label or dynamic caption is preserved until the display text is edited; edits compile as escaped literal XSL text. Inserted download/email tokens support the same text override. Undo/redo includes link caption edits.

Conditional cards, rule/value bubbles, connectors, and insert controls use a blue theme; metadata and link colors retain their own meaning. Header and footer bubbles each have a remove button. Region omissions are stored alongside the body tree, affect generated XSL and previews, and participate in Undo/Redo. Clear message preserves region choices; Reset or new default XSL restores original regions.

**Clear** and **Replace With Alma Default XSL** share a second row below the formatting controls and stay with the sticky toolbar. The replacement restores the letter’s original Alma message and template regions while preserving setup answers and the current XML sample. It can be undone/redone together with the previous source fragments and source form values. Letters can configure `almaDefaultTemplateFile` separately from the library starting message. Document Delivery uses `alma-default.xsl`, a byte-for-byte copy of the Alma XSL supplied on December 10, 2026.

Bubbles and conditional sections can be selected and removed with Backspace/Delete. Clicking a bubble selects it; clicking a conditional heading selects the section. Tab can focus either. Backspace/Delete beside a bubble or section removes it as one item, and text selections can include bubbles. Header/footer bubbles are selectable and deletable too; Backspace at the start of the message removes its header, and Delete at the end removes its footer. Input fields retain ordinary character deletion. All removals participate in Undo/Redo and update exported XSL.
