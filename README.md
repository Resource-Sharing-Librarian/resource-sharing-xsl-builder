# Resource Sharing XSL Builder

A lightweight web app for building Resource Sharing letter XSL from survey responses.

Instead of editing raw XSL by hand, staff can answer a short form, preview the generated output, and produce a customized template based on the selected letter and configuration choices.

## What it does

- Asks users a short series of questions.
- Applies survey answers to letter-specific XSL templates.
- Shows a live preview.
- Replaces placeholders like `@@LOGO_URL@@` with survey answers.
- Supports letter-specific follow-up questions that appear only when needed.
- Only shows letter choices that currently have implemented XSL behind them.
- Runs a minimal GitHub Actions validation workflow on pushes and pull requests.

## Project files

- `index.html`: shared page layout and letter selector
- `bootstrap.js`: loads each letter's questions and module before starting the app
- `styles.css`: shared presentation
- `app.js`: shared form, loading, rendering, and output controls; dispatches letter behavior to the selected module
- `letters/registry.js`: the list of implemented letter folders
- `letters/<letter-id>/questions.html`: that letter's form questions and preview sample buttons
- `letters/<letter-id>/letter-module.js`: that letter's definition, sample choices, XSL transformations, and preview rules
- `letters/<letter-id>/*.xsl` and `*.xml`: that letter's templates and preview samples

The seven implemented letters are Ful Incoming Slip, Ful Resource Request, Resource Sharing Receive Slip, Resource Sharing Return Slip, Resource Sharing Shipping Slip, Ful Hold Shelf Request Slip, and Document Delivery Notification. Other letter folders are reserved for future work and contain only a `.gitkeep` placeholder so Git retains them.

Document Delivery Notification uses the supplied default XSL as its starting point. Its email message editor supports undo/redo, bold, italic, underline, strikethrough, font sizes, text and highlight colors, paragraph alignment, lists, and links. After choosing the login method, the download-link text question sets the clickable wording in the email (default: View Digital Item). Insert buttons add bibliographic metadata (title, author, journal, year, volume, issue, pages, chapter details, publisher, publication place, edition, ISBN, ISSN, DOI, OCLC number, and material type), the download URL for the selected Local/LDAP, SAML, or CAS login method, and the Department Email answer. Metadata buttons and bubbles use the field name, such as Title, and insert only its XML value. Alma labels can be added separately. Values come from the request's `flat_d` fields with item-display fallbacks where available. When a value is missing, its empty paragraph or list item and surrounding separators are omitted. The Insert misc. group adds Patron First Name and Patron Last Name as values for greetings; missing names are omitted. The edited message replaces the body between the library header and footer. The email preview also works in browsers without XSLT support. The local preview uses the supplied XML sample; the original source files remain in the letter folder for reference and are ignored by Git.

## How to run

Serve the folder from a local or web server, then open `index.html` in a browser.

If you open the file directly with a `file://` URL, browsers may block loading the question fragments and `.xsl` template files.

## Testing

Run the local validation checks with:

```bash
npm test
```

GitHub Actions will also run the same lightweight validation automatically on pushes, pull requests, and manual workflow runs.

The checks compare the current form controls and generated and preview XSL against saved baselines for 128 configurations, both directly and through form answers. They also verify that changing another letter's configuration cannot affect the selected letter. Output comparisons ignore only Windows/Linux line-ending differences.

## Embedding

The simplest option is to host this folder and embed it in your site with an `iframe`.

Example:

```html
<iframe
  src="/xsl-builder-prototype/index.html"
  title="XSL Builder"
  width="100%"
  height="1200"
  style="border:0;">
</iframe>
```

If you want the app to live directly inside an existing page instead of an `iframe`, the next step would be to refactor `app.js` into an embeddable widget that mounts into a container like:

```html
<div id="xsl-builder-root"></div>
```

## Extending the project

Edit a letter's questions, module, templates, and samples in its own folder. Letter modules register themselves in `window.letterModules` and own their configuration and transformation behavior. They do not import or call another letter's module. Similar letter behavior is kept locally so an edit to one letter does not change another.

To implement a future letter, add `questions.html`, `letter-module.js`, its XSL, and its sample XML to the reserved folder. Add its folder ID to `letters/registry.js` and its menu option to `index.html`. Keep its questions and sample buttons in the two templates described in [letters/README.md](letters/README.md). Empty future folders should remain in place.
