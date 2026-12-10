const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const projectRoot = path.resolve(__dirname, '..');
const fixturePath = path.join(__dirname, 'fixtures', 'letter-output-hashes.json');
const formFixturePath = path.join(__dirname, 'fixtures', 'letter-form-signatures.json');

// Execute the real app functions without registering browser event handlers.
// Generator-only checks use an empty DOM; state checks supply the actual form controls.
function loadGenerator(sourceRoot = projectRoot, formHarness = null, configureModules = null) {
  const element = {
    value: '',
    elements: { letterType: { value: '' } },
    querySelectorAll() { return []; }
  };
  const context = vm.createContext({
    console,
    document: formHarness?.document || {
      querySelector() { return element; },
      querySelectorAll() { return []; }
    },
    window: {},
    async fetch(relativePath) {
      const filePath = path.resolve(sourceRoot, relativePath.split('?')[0]);
      assert(filePath.startsWith(sourceRoot + path.sep), 'Fixture fetch must stay inside the project');
      return { ok: true, async text() { return fs.readFileSync(filePath, 'utf8'); } };
    }
  });
  vm.runInContext(fs.readFileSync(path.join(sourceRoot, 'shared/email-editor.js'), 'utf8'), context);
  for (const entry of fs.readdirSync(path.join(sourceRoot, 'letters'), { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const modulePath = path.join(sourceRoot, 'letters', entry.name, 'letter-module.js');
    if (fs.existsSync(modulePath)) {
      vm.runInContext(fs.readFileSync(modulePath, 'utf8'), context, { filename: modulePath });
    }
  }
  configureModules?.(context.window.letterModules);
  const appPath = path.join(sourceRoot, 'app.js');
  const source = fs.readFileSync(appPath, 'utf8');
  const eventWiringStart = source.indexOf("\nform.addEventListener('submit'");
  assert(eventWiringStart > 0, 'Cannot locate the app event wiring boundary');
  vm.runInContext(source.slice(0, eventWiringStart), context, { filename: appPath });
  return context;
}


function readQuestions(letterId) {
  const markup = fs.readFileSync(path.join(projectRoot, 'letters', letterId, 'questions.html'), 'utf8');
  if (!markup.includes('data-email-editor')) return markup;
  const context = vm.createContext({window: {}});
  vm.runInContext(fs.readFileSync(path.join(projectRoot, 'shared/email-editor.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(projectRoot, 'letters', letterId, 'letter-module.js'), 'utf8'), context);
  return context.window.letterModules[letterId].composeQuestions(markup, fs.readFileSync(path.join(projectRoot, 'shared/email-editor.html'), 'utf8'));
}

function sha256(text) {
  // Git uses CRLF on Windows and LF in CI; preserve every other output byte.
  return crypto.createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
}

function attributes(text) {
  const entries = Array.from(text.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g),
    (match) => [match[1], match[2] ?? match[3] ?? match[4] ?? true]);
  return Object.fromEntries(entries.sort(([left], [right]) => left.localeCompare(right)));
}

function controls(markup) {
  const result = [];
  const tags = /<(input|select|textarea|button)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  for (const match of markup.matchAll(tags)) {
    const [, tag, attributeText] = match;
    const control = { tag, attributes: attributes(attributeText) };
    if (tag !== 'input') {
      const contentStart = match.index + match[0].length;
      const contentEnd = markup.indexOf(`</${tag}>`, contentStart);
      assert(contentEnd >= 0, `Missing closing tag for ${tag}`);
      const content = markup.slice(contentStart, contentEnd).replace(/\r\n/g, '\n');
      if (tag === 'select') {
        control.options = Array.from(content.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g),
          (option) => ({ attributes: attributes(option[1]), text: option[2] }));
      } else {
        control.text = content;
      }
    }
    result.push(control);
  }
  return result;
}

function getFormSignature(html, letterId, previewSampleIds) {
  const questions = [];
  const blocks = /<(label|div|fieldset)\b([^>]*\bdata-letter-question="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/g;
  for (const match of html.matchAll(blocks)) {
    if (match[3] !== letterId) continue;
    questions.push({
      tag: match[1],
      attributes: attributes(match[2]),
      controls: controls(match[4]),
      // Ignore indentation only; wording, content, structure and field order stay exact.
      markupHash: sha256(match[0].replace(/\r\n/g, '\n').split('\n').map((line) => line.trim()).join('\n'))
    });
  }
  const questionCount = Array.from(html.matchAll(/data-letter-question="([^"]+)"/g))
    .filter((match) => match[1] === letterId).length;
  assert.equal(questions.length, questionCount, `Unrecognized question block for ${letterId}`);
  const previewButtons = controls(html).filter((control) => control.tag === 'button'
    && previewSampleIds.includes(control.attributes['data-preview-sample']));
  return { questions, previewButtons };
}

// Model the form APIs used by the state reader from the shipped question markup.
// This intentionally leaves browser rendering/event behavior to browser checks.
function createFormHarness() {
  const fixture = JSON.parse(fs.readFileSync(formFixturePath, 'utf8'));
  const groups = [];
  const fields = [];
  const reads = [];
  const emptyElement = { value: '', querySelectorAll() { return []; } };
  const letterType = { value: '' };

  function addField(control, group, dynamic = false) {
    const attrs = control.attributes;
    const selected = control.options?.find((option) => option.attributes.selected)
      || control.options?.[0];
    let value = String(selected?.attributes.value ?? attrs.value ?? control.text ?? '');
    const field = {
      name: attrs.name || '',
      tagName: control.tag.toUpperCase(),
      type: attrs.type || '',
      dataset: {},
      required: Boolean(attrs.required),
      checked: Boolean(attrs.checked),
      dynamic,
      group,
      get value() { reads.push({ letterId: group.dataset.letterQuestion, name: this.name }); return value; },
      set value(next) { value = String(next); },
      closest() { return group; }
    };
    fields.push(field);
    return field;
  }

  for (const letterId of Object.keys(fixture.letters)) {
    const markup = readQuestions(letterId);
    for (const question of getFormSignature(markup, letterId, []).questions) {
      const dataset = Object.fromEntries(Object.entries(question.attributes)
        .filter(([name]) => name.startsWith('data-'))
        .map(([name, value]) => [name.slice(5).replace(/-([a-z])/g, (_, char) => char.toUpperCase()), value]));
      const group = { dataset, hidden: true, style: { display: 'none' }, attributes: question.attributes };
      groups.push(group);
      question.controls.filter((control) => control.tag !== 'button').forEach((control) => addField(control, group));
    }
  }

  function queryFields(selector) {
    const name = selector.match(/\[name="([^"]+)"\]/)?.[1];
    return fields.filter((field) => (!name || field.name === name)
      && (!selector.startsWith('input[') || field.tagName === 'INPUT')
      && (!selector.endsWith(':checked') || field.checked));
  }

  const form = { elements: { letterType }, querySelectorAll: queryFields };
  const questionMount = { querySelectorAll: queryFields };
  return {
    fields,
    reads,
    document: {
      querySelector(selector) {
        if (selector === '#builder-form') return form;
        if (selector === '#letter-specific-questions') return questionMount;
        return emptyElement;
      },
      querySelectorAll(selector) {
        if (selector === '[data-letter-question]') return groups;
        if (selector === '[data-dependent-question]') return groups.filter((group) => group.dataset.dependentQuestion);
        if (selector === '.additional-pod-fields') return groups.filter((group) => String(group.attributes.class).includes('additional-pod-fields'));
        return [];
      }
    },
    fill(state) {
      letterType.value = state.letterType;
      for (let index = fields.length - 1; index >= 0; index -= 1) {
        if (fields[index].dynamic) fields.splice(index, 1);
      }
      for (const group of groups) {
        const active = group.dataset.letterQuestion === state.letterType;
        group.hidden = !active;
        group.style.display = active ? '' : 'none';
      }
      for (const field of fields) {
        if (field.type === 'checkbox') {
          field.checked = field.group.dataset.letterQuestion === state.letterType
            ? (state.metadataOptions || []).includes(field.value) : true;
        } else {
          field.value = field.group.dataset.letterQuestion === state.letterType
            ? state[field.name] ?? '' : `Unrelated ${field.group.dataset.letterQuestion}`;
        }
      }
      const podGroup = groups.find((group) => group.dataset.letterQuestion === state.letterType
        && String(group.attributes.class).includes('additional-pod-fields'));
      if (podGroup) {
        for (const value of state.additionalPreventSpecificPodNames || []) {
          addField({ tag: 'input', attributes: { type: 'text', name: 'additionalPreventSpecificPodName', value } }, podGroup, true);
        }
      }
      reads.length = 0;
    }
  };
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

async function validateFormState(fixture) {
  const forms = JSON.parse(fs.readFileSync(formFixturePath, 'utf8')).letters;
  const harness = createFormHarness();
  const generator = loadGenerator(projectRoot, harness);
  const failures = [];

  for (const testCase of fixture.cases) {
    harness.fill(testCase.state);
    const state = plain(generator.readFormState());
    const ownedFields = new Set(forms[state.letterType].questions.flatMap((question) => question.controls)
      .map((control) => control.attributes.name)
      .filter((name) => name && Object.hasOwn(testCase.state, name)));
    const expected = Object.fromEntries([...ownedFields].map((name) => [name, testCase.state[name]]));
    if (ownedFields.has('logoUrl')) expected.logoUrl = expected.logoUrl.trim();
    if (ownedFields.has('preventSpecificPodName')) expected.preventSpecificPodName = expected.preventSpecificPodName.trim();
    Object.assign(expected, {
      libraryName: '', letterType: state.letterType,
      metadataOptions: testCase.state.metadataOptions,
      additionalPreventSpecificPodNames: ownedFields.has('preventSpecificPodName')
        ? testCase.state.additionalPreventSpecificPodNames.map((value) => value.trim()).filter(Boolean) : []
    });
    assert.deepEqual(state, expected, `${testCase.name}: answers must come only from this letter's actual form controls`);
    assert(harness.reads.every((read) => read.letterId === state.letterType), `${testCase.name}: read another letter's form values`);
    const actual = await measureCase(generator, { state });
    for (const kind of ['xsl', 'previewXsl']) {
      if (actual[kind] !== expectedOutput(generator, testCase)[kind]) failures.push(`${testCase.name}: form-driven ${kind} changed`);
    }
  }
  assert.equal(failures.length, 0, `Form-driven output must match the approved baseline:\n${failures.join('\n')}`);

  // Give every inactive module conflicting config, including sample IDs that
  // overlap the selected letter. None may alter that letter's collected state.
  for (const letterId of Object.keys(forms)) {
    const testCase = fixture.cases.find((entry) => entry.name === `${letterId}/customized-all-metadata`)
      || fixture.cases.find((entry) => entry.name === `${letterId}/minimal`);
    const selectedModule = generator.window.letterModules[letterId];
    harness.fill({ ...testCase.state, logoUrl: '  https://example.org/logo.png  ', customMessageText: '  Preserve message spacing.\n  ' });
    const state = plain(generator.readFormState());
    if (selectedModule.stateFields.includes('logoUrl')) {
      assert.equal(state.logoUrl, 'https://example.org/logo.png', `${letterId}: own URL trimming was lost`);
    }
    if (Object.hasOwn(state, 'customMessageText')) {
      assert.equal(state.customMessageText, '  Preserve message spacing.\n  ', `${letterId}: message whitespace changed`);
    }
    const before = await measureCase(generator, { state });
    const allowedSamples = plain(generator.getAllowedPreviewSamples(letterId));
    const sampleId = allowedSamples[0];
    const sampleText = fs.readFileSync(path.join(projectRoot, selectedModule.previewSamples[sampleId].file), 'utf8');
    // Configure before app startup too, so a cached union of module settings
    // cannot conceal cross-letter coupling.
    const isolatedGenerator = loadGenerator(projectRoot, harness, (modules) => {
      for (const otherId of Object.keys(forms).filter((id) => id !== letterId)) {
        modules[otherId] = {
          ...modules[otherId],
          stateFields: ['unrelatedField'],
          trimFields: ['customMessageText', 'unrelatedField'],
          previewSamples: { [sampleId]: { label: 'Another letter', file: './missing-other-letter.xml' } },
          normalizeState(value) { return { ...value, unrelatedField: 'Other module default' }; },
          getAllowedPreviewSamples() { throw new Error('Used an inactive letter preview configuration'); }
        };
      }
    });
    for (const otherId of Object.keys(forms).filter((id) => id !== letterId)) {
      isolatedGenerator.window.letterModules[otherId].normalizeState = () => { throw new Error('Used an inactive letter normalizer'); };
    }
    harness.reads.length = 0;
    assert.deepEqual(plain(isolatedGenerator.readFormState()), state, `${letterId}: another module changed active state`);
    assert(harness.reads.every((read) => read.letterId === letterId), `${letterId}: inactive module config caused an unrelated form read`);
    assert.deepEqual(plain(isolatedGenerator.getAllowedPreviewSamples(letterId)), allowedSamples, `${letterId}: another module changed preview choices`);
    assert.equal(await isolatedGenerator.getSampleXml(sampleId), sampleText, `${letterId}: another module changed sample selection`);
    assert.deepEqual(await measureCase(isolatedGenerator, { state: isolatedGenerator.readFormState() }), before, `${letterId}: another module changed generation`);
  }

  harness.fill(fixture.cases.find((entry) => entry.name === 'pull-slip-letter/minimal').state);
  harness.fields.find((field) => field.name === 'copyrightStatementText'
    && field.group.dataset.letterQuestion === 'pull-slip-letter').value = '';
  assert.equal(generator.readFormState().copyrightStatementText, fixture.cases[0].state.copyrightStatementText,
    'Pull Slip must retain its own default copyright statement');
  harness.fill({ letterType: '', metadataOptions: [] });
  assert.deepEqual(plain(generator.readFormState()), {
    libraryName: '', letterType: '', metadataOptions: [], additionalPreventSpecificPodNames: []
  }, 'No selected letter must not inherit the first letter\'s fields or defaults');
  assert.equal(harness.reads.length, 0, 'No selected letter must not read any letter\'s answers');
}

function validateForms() {
  const fixture = JSON.parse(fs.readFileSync(formFixturePath, 'utf8'));
  for (const [letterId, expected] of Object.entries(fixture.letters)) {
    const markup = readQuestions(letterId);
    const questionTemplate = markup.match(/<template data-letter-questions>([\s\S]*?)<\/template>/);
    const previewTemplate = markup.match(/<template data-letter-preview-samples>([\s\S]*?)<\/template>/);
    assert(questionTemplate, `${letterId} needs its own question template`);
    assert(previewTemplate, `${letterId} needs its own preview button template`);
    const scopedMarkup = questionTemplate[1] + previewTemplate[1];
    for (const match of scopedMarkup.matchAll(/data-letter-question="([^"]+)"/g)) {
      assert.equal(match[1], letterId, `${letterId} contains another letter's question`);
    }
    const previewSampleIds = expected.previewButtons.map((button) => button.attributes['data-preview-sample']);
    const actual = getFormSignature(scopedMarkup, letterId, previewSampleIds);
    assert.equal(actual.questions.length, expected.questions.length, `${letterId} question count changed from the saved baseline`);
    actual.questions.forEach((question, index) => {
      assert.deepEqual(question, expected.questions[index], `${letterId} question ${index + 1} changed from the saved baseline`);
    });
    assert.deepEqual(controls(questionTemplate[1]), expected.questions.flatMap((question) => question.controls),
      `${letterId} has unexpected or reordered form controls`);
    assert.deepEqual(actual.previewButtons, expected.previewButtons, `${letterId} preview controls changed from the saved baseline`);
    const actualPreviewButtons = controls(previewTemplate[1]).filter((control) => control.tag === 'button');
    assert.equal(actualPreviewButtons.length, expected.previewButtons.length, `${letterId} has unexpected preview buttons`);
  }
}

async function measureCase(generator, testCase) {
  const xsl = await generator.getTemplateText(testCase.state);
  const previewXsl = generator.buildPreviewSafeXsl(xsl, testCase.state);
  return { xsl: sha256(xsl), previewXsl: sha256(previewXsl) };
}

function validateConditionReportTables(markup, name) {
  // Inspect the innermost report tables so an enclosing page table cannot pass.
  const tables = Array.from(markup.matchAll(/<table\b[^>]*>((?:(?!<table\b)[\s\S])*?)<\/table>/g))
    .map((match) => match[1]).filter((table) => table.includes('&#9633;'));
  assert(tables.length > 0, `${name}: missing checkbox condition report`);
  for (const table of tables) {
    const rows = Array.from(table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g));
    assert.equal(rows.length, 3, `${name}: condition report must have three rows`);
    for (const [, row] of rows) {
      const cells = Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g));
      assert.equal(cells.length, 2, `${name}: condition report must have two columns`);
      for (const [, cell] of cells) {
        assert.equal((cell.match(/&#9633;/g) || []).length, 1, `${name}: each cell needs one checkbox`);
        assert(cell.replace(/<[^>]+>|&#9633;/g, '').trim(), `${name}: keep wording beside each checkbox`);
      }
    }
  }
}

async function validateConditionReports(generator, fixture) {
  for (const [letterId, module] of Object.entries(generator.window.letterModules)) {
    if (!module.stateFields.includes('noteAreaType')) continue;
    const base = fixture.cases.find((testCase) => testCase.name === `${letterId}/minimal`)?.state;
    assert(base, `${letterId}: add a baseline configuration for this letter`);
    for (const labelChoice of ['no-label', 'both-labels']) {
      for (const receiveSlipFormat of ['slip-book-band', 'book-wrap']) {
        const state = { ...base, noteAreaType: 'checkboxes', labelChoice, receiveSlipFormat };
        const xsl = await generator.getTemplateText(state);
        validateConditionReportTables(xsl, `${letterId}/${labelChoice}/${receiveSlipFormat}`);
      }
    }
  }

  // Exercise the fallback independently of the browser's XSLT support. Only
  // DOMParser is stubbed; the real preview renderer reads these XML nodes.
  const fallback = generator.window.letterModules['pick-from-shelf'].buildFallbackPreview;
  const state = fixture.cases.find((testCase) => testCase.name === 'pick-from-shelf/minimal').state;
  for (const [value, expected] of [['false', true], [' false ', true], ['FALSE', true], ['true', false], ['', false], ['   ', false], [null, false]]) {
    generator.DOMParser = class {
      parseFromString() {
        return {
          querySelector(selector) {
            if (selector === 'notification_data > group_qualifier') return { textContent: 'sample-request' };
            if (selector === 'notification_data > renewals_allowed' && value !== null) return { textContent: value };
            return null;
          }
        };
      }
    };
    const html = fallback('<notification_data/>', state);
    validateConditionReportTables(html, 'pick-from-shelf/fallback');
    assert.equal(html.includes('NO RENEWALS'), expected, `Fallback renewal value: ${JSON.stringify(value)}`);
  }
  delete generator.DOMParser;
}

function expectedOutput(generator, testCase) {
  const module = generator.window.letterModules[testCase.state.letterType];
  const template = module.getTemplateFile?.(testCase.state) || module.definition.templateFile;
  // Two original Pull Slip configurations already differ with LF templates.
  // Preserve each platform's existing result instead of changing letter behavior.
  const usesCrLf = fs.readFileSync(path.join(projectRoot, template), 'utf8').includes('\r\n');
  return !usesCrLf && testCase.expectedLf ? testCase.expectedLf : testCase.expected;
}

async function validateEmailBodyEditor(generator) {
  const letterType = 'document-delivery-notification-letter';
  const module = generator.window.letterModules[letterType];
  assert.deepEqual(plain(module.validateSetup({loginMethod:'',departmentEmail:'ill@example.edu',downloadLinkText:'View Digital Item'})).fields, ['loginMethod'], 'Document Delivery must require an explicit login method before the editor opens');
  assert.equal(module.validateSetup({loginMethod:'saml',departmentEmail:'ill@example.edu',downloadLinkText:'View Digital Item',emailBody:''}), null, 'Setup validation must not require an edited email before the editor opens');
  assert(readQuestions(letterType).includes('data-document-delivery-editor-step') && readQuestions(letterType).includes('data-document-delivery-submit-email'), 'Document Delivery must provide a separate editor step and email submit button');
  const validState = { letterType, loginMethod: 'saml', departmentEmail: 'ill+books@example.edu', emailBody: JSON.stringify([{tag:'p',children:[{text:'Hello '},{token:'patron-first-name'},{text:' '},{token:'patron-last-name'}]}]) };
  assert.equal(module.validateState(validState), null, 'An edited message must be ready to customize');
  const defaultXsl = await generator.getTemplateText(validState);
  assert(!/<xsl:call-template\b[^>]*name="senderReceiver"/.test(defaultXsl),
    'The generated email must not add a built-in recipient line above its greeting');
  assert(!generator.buildPreviewSafeXsl(defaultXsl, validState).includes('To:'),
    'The email preview must not add a second patron-name line');
  assert(defaultXsl.includes('<xsl:text>Hello </xsl:text>')
    && defaultXsl.includes('notification_data/user_for_printing/first_name')
    && defaultXsl.includes('notification_data/user_for_printing/last_name'),
    'An explicitly edited greeting must retain its patron name fields');
  for (const value of ['', 'not JSON', '{}', '[]', '[null]', '[{"text":"   "}]', '[{"tag":"p","children":[{"tag":"br"}]}]']) {
    assert.deepEqual(plain(module.validateState({ ...validState, emailBody: value })).fields, ['emailBody'],
      'An empty or unreadable message must ask the user to enter email text');
  }

  const body = JSON.stringify([
    { tag: 'p', children: [{ tag: 'strong', children: [{ text: 'Ready & available <today>' }] }, { text: ' ' }, { token: 'item-title' }] },
    { tag: 'ul', children: [{ tag: 'li', children: [{ tag: 'em', children: [{ text: 'Download your item: ' }] }, { token: 'download-link' }] }] },
    { tag: 'p', children: [{ tag: 'u', children: [{ text: 'Contact us: ' }] }, { token: 'department-email' }] }
  ]);
  for (const loginMethod of ['local', 'saml', 'cas']) {
    const xsl = await generator.getTemplateText({ ...validState, loginMethod, emailBody: body });
    assert(xsl.includes('<strong><xsl:text>Ready &amp; available &lt;today&gt;</xsl:text></strong>'),
      'Rich formatting and XML-sensitive text must survive email export');
    assert(xsl.includes('<ul><li><em>') && xsl.includes('</li></ul>') && xsl.includes('<u>'),
      'Lists, emphasis, and underlining must remain in the generated email');
    assert(xsl.includes('<xsl:value-of select="normalize-space(notification_data/phys_item_display/title)"/>'),
      'The title chip must use the current item title from XML');
    assert(xsl.includes(`<xsl:value-of select="notification_data/download_url_${loginMethod}"/>`),
      'The download chip must use the chosen login URL');
    for (const otherMethod of ['local', 'saml', 'cas'].filter(value => value !== loginMethod)) {
      assert(!xsl.includes(`notification_data/download_url_${otherMethod}`), 'The custom message must not include other login URLs');
    }
    assert(xsl.includes('<a href="mailto:ill+books@example.edu"><xsl:text>ill+books@example.edu</xsl:text></a>'),
      'The department email chip must use the department answer as a clickable address');
    assert(!xsl.includes('@@your_request@@') && xsl.includes('<xsl:call-template name="lastFooter" />'),
      'Editing the message must replace the default body while preserving the library footer');
  }

  const compiled = module.renderEmailBody(JSON.stringify([
    { tag: 'a', href: 'https://example.edu/{guide}?a=1&b=2', onclick: 'alert(1)', children: [{ text: 'Guide & help' }] },
    { tag: 'a', href: 'javascript:alert(1)', children: [{ text: 'Unsafe link text' }] },
    { tag: 'script', children: [{ text: '<script>alert(1)</script>' }] },
    { tag: 'img', src: 'https://example.edu/tracker', onerror: 'alert(1)' },
    { tag: 'xsl:value-of', select: 'secret', children: [] },
    { token: 'department-email' }
  ]), { ...validState, departmentEmail: 'ill&help@example.edu' });
  assert(compiled.includes('href="https://example.edu/{{guide}}?a=1&amp;b=2"'),
    'User links must escape XML and XSL attribute expressions');
  assert(compiled.includes('<xsl:text>Guide &amp; help</xsl:text>') && compiled.includes('<xsl:text>Unsafe link text</xsl:text>'),
    'Link labels must remain readable even when an unsafe address is removed');
  assert(compiled.includes('mailto:ill&amp;help@example.edu') && compiled.includes('<xsl:text>ill&amp;help@example.edu</xsl:text>'),
    'Department addresses must be escaped in both links and visible text');
  assert(!/<script|<img|javascript:|onclick=|onerror=|select="secret"/.test(compiled),
    'Pasted attributes, unsafe links, and arbitrary HTML or XSL must not enter exported email markup');
  assert.equal(module.renderEmailBody('malformed JSON', validState), '', 'Unreadable editor state must not become raw markup');
}

function validateEmailMetadata(generator) {
  const letterType = 'document-delivery-notification-letter';
  const module = generator.window.letterModules[letterType];
  const markup = readQuestions(letterType);
  const buttons = controls(markup).filter(control => control.attributes['data-email-insert']);
  const expectedTokens = [...Object.keys(module.metadataTokens), ...Object.keys(module.miscTokens), 'download-link', 'department-email'];
  assert.deepEqual(buttons.map(button => button.attributes['data-email-insert']), expectedTokens,
    'Each metadata and email link insertion option must have exactly one button');
  assert.equal(buttons.find(button => button.attributes['data-email-insert'] === 'item-title').text, 'Title',
    'The title insertion button must show only the field name');
  for (const selected of ['local','saml','cas']) {
    for (const method of ['local','saml','cas']) {
      const fragment = `<xsl:if xmlns:xsl="http://www.w3.org/1999/XSL/Transform" test="notification_data/download_url_${method} != ''"><p>${method}</p></xsl:if>`;
      assert.equal(module.isSourceVisible(fragment, {loginMethod:selected}), selected === method, 'Only the chosen login section may be visible');
    }
    assert(module.isSourceVisible('<xsl:if test="notification_data/terms_of_use != \'\'">Terms</xsl:if>', {loginMethod:selected}), 'Unrelated conditions must remain visible');
  }
  for (const [key, caption] of [['terms_of_use','Terms of Use'], ['borrowing_terms','Borrowing Terms'], ['max_num_of_views','Maximum Views'], ['for_saml_users','SAML Download Link']]) {
    assert.equal(module.sourceCaption({textContent: '@@' + key + '@@', localName:'if'}), 'Condition: ' + caption, 'Protected source sections must have meaningful Condition captions');
  }
  const preferredFields = {
    'item-title': 'title',
    author: 'author', 'journal-title': 'journal_title', year: 'year', volume: 'volume', issue: 'issue', pages: 'pages',
    'chapter-title': 'chapter_title', 'chapter-author': 'chapter_author', publisher: 'publisher',
    'publication-place': 'place_of_publication', edition: 'edition', isbn: 'isbn', issn: 'issn', doi: 'doi',
    'oclc-number': 'oclc_number', 'material-type': 'material_type'
  };
  assert.deepEqual(Object.keys(module.metadataTokens), Object.keys(preferredFields),
    'The email editor must expose the supported bibliographic metadata set');
  for (const [token, field] of Object.entries(preferredFields)) {
    const compiled = module.renderEmailBody(JSON.stringify([{ token }]), {});
    const path = `notification_data/${token === 'item-title' ? 'phys_item_display' : 'resource_sharing_request/flat_d'}/${field}`;
    assert(compiled.includes(`<xsl:choose><xsl:when test="normalize-space(${path}) != ''">`),
      `${token}: prefer the nonempty bibliographic field from the actual request XML`);
    assert(compiled.includes(`<xsl:value-of select="normalize-space(${path})"/>`),
      `${token}: emit XML data with incidental whitespace removed`);
    assert(compiled.startsWith('<xsl:if test="') && compiled.endsWith('</xsl:if>') && !compiled.includes('<xsl:otherwise>'),
      `${token}: the value must be guarded without an empty-value fallback`);
    assert.equal((compiled.match(new RegExp(`<xsl:text>${module.metadataTokens[token].label}: </xsl:text>`, 'g')) || []).length, 0,
      `${token}: the generated email must not add a built-in label to the variable`);
    assert.equal(buttons.find(button => button.attributes['data-email-insert'] === token).text,
      module.metadataTokens[token].label, `${token}: the insertion name must match the value-only editor chip`);
    assert.equal(module.validateState({ loginMethod: 'saml', departmentEmail: 'ill@example.edu', emailBody: JSON.stringify([{ token }]) }), null,
      `${token}: metadata chips must count as editable email content`);
  }
  const separate = module.renderEmailBody(JSON.stringify([{label:'title'},{text:': '},{token:'item-title'}]), {});
  assert(separate.includes('@@title@@') && !separate.includes('<xsl:text>Title: </xsl:text>'), 'A separately added Alma label must retain its own marker without duplicating a built-in metadata caption');
  const year = module.renderEmailBody(JSON.stringify([{ token: 'year' }]), {});
  const yearPaths = [
    'notification_data/resource_sharing_request/flat_d/year',
    'notification_data/resource_sharing_request/flat_d/publication_date',
    'notification_data/phys_item_display/publication_date'
  ];
  assert(year.indexOf(yearPaths[0]) < year.indexOf(yearPaths[1]) && year.indexOf(yearPaths[1]) < year.indexOf(yearPaths[2]),
    'Year must fall back to request publication_date, then item publication_date when year is empty');
  const author = module.renderEmailBody(JSON.stringify([{ token: 'author' }]), {});
  assert(author.includes('normalize-space(notification_data/phys_item_display/author)'),
    'Author must retain the item-display fallback when request metadata is empty');
  assert.equal(module.renderEmailBody(JSON.stringify([{ token: 'unknown-metadata' }]), {}), '',
    'Unknown metadata must not leak raw token names into the email');

  const render = nodes => module.renderEmailBody(JSON.stringify(nodes), {});
  const tokenNode = token => ({ token });
  const paragraph = children => ({ tag: 'p', children });
  const isbnPath = 'notification_data/resource_sharing_request/flat_d/isbn';
  const itemIsbnPath = 'notification_data/phys_item_display/isbn';
  const isbnGuard = `(normalize-space(${isbnPath}) != '') or (normalize-space(${itemIsbnPath}) != '')`.replace(/'/g, '&apos;');
  const emptyParagraph = render([paragraph([{ tag: 'strong', children: [tokenNode('isbn')] }, { text: '\u00a0' }])]);
  assert(emptyParagraph.startsWith(`<xsl:if test="${isbnGuard}"><p>`),
    'A paragraph containing only missing metadata must be omitted with its margins');
  assert(emptyParagraph.includes(`<xsl:if test="${isbnGuard}"><strong>`),
    'Formatting around a missing metadata token must be omitted too');
  assert(!emptyParagraph.includes('<xsl:text>\u00a0</xsl:text>'),
    'A trailing editor spacer must not reserve room after an absent field');
  const emptyList = render([{ tag: 'ul', children: [{ tag: 'li', children: [tokenNode('isbn')] }] }]);
  assert(emptyList.startsWith(`<xsl:if test="${isbnGuard}"><ul><xsl:if test="${isbnGuard}"><li>`),
    'Missing metadata must remove its list item and empty list container');
  const inline = render([tokenNode('author'), { text: ' ' }, tokenNode('isbn'), { text: ' ' }, tokenNode('doi')]);
  const spaces = Array.from(inline.matchAll(/<xsl:if test="([^"]+)"><xsl:text> <\/xsl:text><\/xsl:if>/g), match => match[1]);
  assert.equal(spaces.length, 2, 'Each separator between metadata must have a visibility condition');
  assert(spaces[0].includes(isbnPath) && spaces[1].includes('/author') && spaces[1].includes('/doi'),
    'Separators must follow the next visible field and retain the gap when an intervening field disappears');
  const lineBreaks = render([tokenNode('isbn'), { tag: 'br' }, tokenNode('doi')]);
  assert(lineBreaks.includes('<br />') && !lineBreaks.startsWith('<br />'),
    'A metadata line break must be conditional, never a leading unconditional blank line');
  assert(/<xsl:if test="[^"]*\/isbn[^\"]*\/doi[^\"]*"><br \/><\/xsl:if>/.test(lineBreaks),
    'A break between metadata entries must disappear unless both sides have visible content');
  const prose = render([paragraph([{ text: 'Keep this prose.' }, tokenNode('isbn')])]);
  assert(prose.startsWith('<p><xsl:text>Keep this prose.</xsl:text>'),
    'Ordinary email prose must stay visible when nearby metadata is empty');
  const defaultBody = render(JSON.parse(module.defaultEmailBody));
  assert.equal((defaultBody.match(/<xsl:text>Title: <\/xsl:text>/g) || []).length, 0,
    'The initial email must use value-only Title metadata');
}

function validateEmailMisc(generator) {
  const letterType = 'document-delivery-notification-letter';
  const module = generator.window.letterModules[letterType];
  const markup = readQuestions(letterType);
  const misc = markup.match(/<div[^>]*aria-label="Insert misc\."[^>]*>([\s\S]*?)<\/div>/);
  assert(misc, 'The email editor must group patron details under Insert misc.');
  const buttons = controls(misc[1]);
  const fields = {
    'patron-first-name': { label: 'Patron First Name', field: 'first_name' },
    'patron-last-name': { label: 'Patron Last Name', field: 'last_name' }
  };
  assert.deepEqual(Object.keys(module.miscTokens), Object.keys(fields),
    'The miscellaneous insert options must include both patron name parts');
  assert.deepEqual(buttons.map(button => button.text), Object.values(fields).map(value => value.label),
    'The patron name buttons must use clear first-name and last-name labels');
  for (const [token, { label, field }] of Object.entries(fields)) {
    const compiled = module.renderEmailBody(JSON.stringify([{ token }]), {});
    const primary = `notification_data/user_for_printing/${field}`;
    const fallback = `notification_data/receivers/receiver[1]/user/${field}`;
    assert(compiled.includes(`<xsl:when test="normalize-space(${primary}) != ''">`),
      `${token}: prefer the patron name in user_for_printing`);
    assert(compiled.includes(`<xsl:value-of select="normalize-space(${primary})"/>`)
      && compiled.includes(`<xsl:value-of select="normalize-space(${fallback})"/>`),
      `${token}: support the current patron value and receiver fallback`);
    assert(compiled.indexOf(primary) < compiled.indexOf(fallback),
      `${token}: the receiver fallback must not replace the primary patron name`);
    assert(!compiled.includes('<xsl:text>') && !compiled.includes(label),
      `${token}: export the name value alone so it can be used naturally in a greeting`);
    assert(compiled.startsWith('<xsl:if test="') && compiled.endsWith('</xsl:if>') && !compiled.includes('<xsl:otherwise>'),
      `${token}: missing patron names must disappear without placeholder text`);
    const paragraph = module.renderEmailBody(JSON.stringify([{ tag: 'p', children: [{ token }, { text: '\u00a0' }] }]), {});
    assert(/^<xsl:if test="[^"]+"><p>/.test(paragraph)
      && !paragraph.includes('<xsl:text>\u00a0</xsl:text>'),
      `${token}: an absent name must remove its empty paragraph and trailing insert space`);
    assert.equal(module.validateState({ loginMethod: 'saml', departmentEmail: 'ill@example.edu', emailBody: JSON.stringify([{ token }]) }), null,
      `${token}: a patron-name insert must count as email content`);
  }
}

async function validateDownloadLinkText(generator) {
  const letterType = 'document-delivery-notification-letter';
  const module = generator.window.letterModules[letterType];
  const markup = readQuestions(letterType);
  const fields = controls(markup).filter(control => control.attributes.name);
  const loginIndex = fields.findIndex(control => control.attributes.name === 'loginMethod');
  const labelField = fields[loginIndex + 1];
  assert.equal(labelField.attributes.name, 'downloadLinkText', 'The download-link text question must immediately follow the login method');
  assert.equal(labelField.tag, 'input', 'Download link text must be editable in a text field');
  assert.equal(labelField.attributes.value, 'View Digital Item', 'The initial link text must preserve the existing wording');
  assert(markup.includes('What text should display for the download link?'), 'The new question must explain what the answer controls');

  const state = {
    letterType, loginMethod: 'saml', departmentEmail: 'ill@example.edu',
    downloadLinkText: 'Read your document', emailBody: JSON.stringify([{ tag: 'p', children: [{ token: 'download-link' }] }])
  };
  assert.equal(module.validateState(state), null, 'A custom download link label must be accepted');
  for (const downloadLinkText of ['', '  \n  ']) {
    assert.deepEqual(plain(module.validateState({ ...state, downloadLinkText })).fields, ['downloadLinkText'],
      'An empty label must ask the user to enter download-link text');
  }
  const customLabel = 'Download & read <now> {copy} "today"';
  const escapedLabel = 'Download &amp; read &lt;now&gt; {copy} &quot;today&quot;';
  for (const loginMethod of ['local', 'saml', 'cas']) {
    const xsl = await generator.getTemplateText({ ...state, loginMethod, downloadLinkText: customLabel });
    assert(xsl.includes(`<xsl:text>${escapedLabel}</xsl:text></a>`),
      `${loginMethod}: the selected link must show the entered label as escaped literal text`);
    assert(xsl.includes(`<xsl:value-of select="notification_data/download_url_${loginMethod}"/>`),
      `${loginMethod}: changing the label must preserve the selected login URL`);
    assert(!xsl.includes('View Digital Item') && !xsl.includes('@@click_here@@'),
      `${loginMethod}: the custom message must not retain the old link label`);
    const legacy = await generator.getTemplateText({ ...state, loginMethod, emailBody: '', downloadLinkText: customLabel });
    assert(legacy.includes(`<xsl:text>${escapedLabel}</xsl:text>`) && !legacy.includes('@@click_here@@'),
      `${loginMethod}: the label answer must also apply to the supplied-template download links`);
  }
  const harness = createFormHarness();
  harness.fill({ ...state, downloadLinkText: '  Read your document  ', metadataOptions: [], additionalPreventSpecificPodNames: [] });
  assert.equal(loadGenerator(projectRoot, harness).readFormState().downloadLinkText, 'Read your document',
    'The form must collect and trim the download-link text answer');
}

async function validateEmailFormatting(generator) {
  const letterType = 'document-delivery-notification-letter';
  const module = generator.window.letterModules[letterType];
  const render = nodes => module.renderEmailBody(JSON.stringify(nodes), { loginMethod: 'saml', departmentEmail: 'ill@example.edu' });
  function declarations(markup, tag) {
    const style = markup.match(new RegExp(`<${tag}\\b[^>]*\\bstyle="([^"]*)"`))?.[1] || '';
    return Object.fromEntries(style.split(';').filter(value => value.trim()).map(value => {
      const colon = value.indexOf(':');
      return [value.slice(0, colon).trim(), value.slice(colon + 1).trim()];
    }));
  }
  const body = [
    { tag: 'p', style: { textAlign: 'center' }, children: [
      { tag: 'span', style: { color: 'rgb(18, 52, 86)', backgroundColor: '#fff176', fontSize: '24px' }, children: [{ text: 'Ready & available' }] }
    ] },
    { tag: 'p', style: { textAlign: 'right' }, children: [
      { tag: 's', children: [{ text: 'Old wording' }] },
      { tag: 'sup', children: [{ text: '2' }] },
      { tag: 'sub', children: [{ text: 'n' }] }
    ] }
  ];
  const compiled = render(body);
  assert.equal(declarations(compiled, 'p')['text-align'], 'center', 'Paragraph alignment must survive email export');
  assert.deepEqual(declarations(compiled, 'span'), {
    color: '#123456', 'background-color': '#fff176', 'font-size': '24px'
  }, 'Text color, highlight, and font size must survive export as safe inline CSS');
  assert(compiled.includes('<s><xsl:text>Old wording</xsl:text></s>')
    && compiled.includes('<sup><xsl:text>2</xsl:text></sup>') && compiled.includes('<sub><xsl:text>n</xsl:text></sub>'),
  'Standard inline formatting must retain its semantic elements');
  for (const textAlign of ['left', 'center', 'right', 'justify']) {
    assert.equal(declarations(render([{ tag: 'p', style: { textAlign }, children: [{ text: 'Aligned text' }] }]), 'p')['text-align'], textAlign,
      `${textAlign}: the chosen paragraph alignment must be exported`);
  }
  for (const fontSize of ['10px', '13px', '16px', '18px', '24px', '32px', '48px']) {
    assert.equal(declarations(render([{ tag: 'span', style: { fontSize }, children: [{ text: 'Sized text' }] }]), 'span')['font-size'], fontSize,
      `${fontSize}: supported font sizes must be retained`);
  }
  const transparent = render([{ tag: 'span', style: { backgroundColor: 'transparent' }, children: [{ text: 'No highlight' }] }]);
  for (const border of ['none', '1px solid #687582', 'url(https://example.edu/tracker)']) {
    const table = render([{ tag: 'table', style: {border}, children: [{tag: 'tbody', children: [{tag: 'tr', children: [
      {tag: 'td', style: {border}, children: [{text: 'First cell'}]},
      {tag: 'td', style: {border}, children: [{tag: 'br'}]}
    ]}]}]}]);
    assert(table.includes('<table ') && table.includes('<tbody><tr>') && (table.match(/<td /g) || []).length === 2,
      'Email tables must preserve their rows, populated cells, and empty cells');
    assert.equal(declarations(table, 'td').border, border === 'none' ? 'none' : '1px solid #687582',
      'Table borders must retain the chosen visibility while rejecting arbitrary CSS');
    assert(!table.includes('tracker') && !table.includes('show-table-guides'), 'Editing guides and unsafe table styling must not enter the email');
  }
  assert.equal(declarations(transparent, 'span')['background-color'], 'transparent', 'Clearing a highlight must be represented without a retained highlight color');
  const unsafe = render([{ tag: 'span', style: {
    textAlign: 'right', color: 'expression(alert(1))', backgroundColor: 'url(https://example.edu/tracker)',
    fontSize: '999px', position: 'fixed', backgroundImage: 'url(https://example.edu/tracker)',
    cssText: 'color:red;position:fixed', onclick: 'alert(1)'
  }, children: [{ text: 'Preserve safe text' }] }]);
  assert.deepEqual(declarations(unsafe, 'span'), {}, 'Inline nodes must reject block-only alignment and unsafe or unsupported CSS');
  assert(!/expression\(|tracker|position|onclick|style=/.test(unsafe) && unsafe.includes('Preserve safe text'),
    'Rejected styling must not remove safe text or leak arbitrary CSS into email output');
  const unsafeAlignment = render([{ tag: 'p', style: { textAlign: 'center;color:red' }, children: [{ text: 'Safe content' }] }]);
  assert.deepEqual(declarations(unsafeAlignment, 'p'), {}, 'Alignment values must not inject additional CSS declarations');
  const token = render([{ token: 'item-title', style: { color: '#f78d1e', backgroundColor: '#003e7e' }, className: 'email-detail-token' }]);
  assert(!token.includes('style=') && !token.includes('email-detail-token') && !token.includes('#f78d1e') && !token.includes('#003e7e'),
    'Editor bubble colors must not become styling in the delivered email');
  const styledMetadata = render([{ tag: 'p', style: { textAlign: 'center' }, children: [
    { tag: 'span', style: { color: '#003e7e' }, children: [{ token: 'isbn' }] }
  ] }]);
  assert(styledMetadata.startsWith('<xsl:if test="') && declarations(styledMetadata, 'p')['text-align'] === 'center'
    && declarations(styledMetadata, 'span').color === '#003e7e',
  'Formatting around metadata must retain its styles inside the existing empty-value guard');
  const state = {
    letterType, loginMethod: 'saml', departmentEmail: 'ill@example.edu', downloadLinkText: 'View Digital Item', emailBody: JSON.stringify(body)
  };
  const xsl = await generator.getTemplateText(state);
  assert(xsl.includes(compiled) && xsl.includes('<xsl:call-template name="lastFooter" />'),
    'The fully generated notification must include edited formatting and preserve its library footer');
}

function validateAlmaLabels(generator) {
  const editor = generator.window.EmailEditor.create({letterId:'label-check'});
  assert.equal(editor.almaLabelCaption('your_request'), 'Your Request Label');
  assert.equal(editor.almaLabelCaption('TITLE'), 'Title Label');
  const parts = plain(editor.splitAlmaLabels('Before @@title@@: @@your_request@@.'));
  assert.deepEqual(parts, [{text:'Before '},{label:'title'},{text:': '},{label:'your_request'},{text:'.'}], 'Alma markers must be split individually without swallowing neighbouring wording or punctuation');
  const markup = editor.renderEmailBody(JSON.stringify(parts), {});
  assert(markup.includes('@@title@@') && markup.includes('@@your_request@@') && !markup.includes('Title Label') && !markup.includes('email-label-token'), 'Export must preserve Alma label keys without editor decorations');
  assert.equal(editor.validateMessage({emailBody:JSON.stringify([{label:'title'}])}), null, 'An Alma label must count as message content');
  assert(!editor.renderEmailBody(JSON.stringify([{label:'<script>unsafe</script>'}]), {}).includes('unsafe'), 'Invalid label keys must not inject markup');
}

function validateReusableEmailEditor(generator) {
  const template = fs.readFileSync(path.join(projectRoot, 'shared/email-editor.html'), 'utf8');
  const make = (letterId, path) => generator.window.EmailEditor.create({
    letterId, defaultEmailBody: JSON.stringify([{tag: 'p', children: [{text: 'A general notification'}]}]),
    metadataTokens: {title: {label: 'Title', paths: [path]}}
  });
  const first = make('example-email-one', 'notification_data/first_title');
  const second = make('example-email-two', 'notification_data/second_title');
  const questions = editor => editor.composeQuestions('<template data-letter-questions><div data-email-editor></div></template>', template);
  for (const editor of [first, second]) {
    const html = questions(editor);
    assert(!/loginMethod|downloadLinkText|download-link|Local \/ LDAP|SAML|CAS/.test(html),
      'General email editors must not include digital-delivery questions or download inserts');
    assert(html.includes('data-email-table') && html.includes('data-email-color-trigger'), 'General emails must retain the complete formatting interface');
    assert.equal(editor.validateMessage({emailBody: editor.defaultEmailBody}), null, 'General email content must validate without login settings');
    assert(editor.validateMessage({emailBody: '[]'}), 'The shared editor must still reject an empty message');
  }
  const ids = html => Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]);
  assert(!ids(questions(first)).some(id => ids(questions(second)).includes(id)), 'Multiple editor instances must have unique accessibility IDs');
  const body = JSON.stringify([{tag: 'p', children: [{token: 'title'}]}]);
  assert(first.renderEmailBody(body, {}).includes('notification_data/first_title') && !first.renderEmailBody(body, {}).includes('second_title'), 'One email must retain its own XML mapping');
  assert(second.renderEmailBody(body, {}).includes('notification_data/second_title'), 'A second email must use its independent XML mapping');
}

function validateEmailColorPalettes(generator) {
  const letterType = 'document-delivery-notification-letter';
  const module = generator.window.letterModules[letterType];
  const palette = Array.from(module.colorPalette);
  assert.equal(palette.length, 56, 'The color picker must offer the curated theme, neutral, and color-family swatches');
  const paletteGroups = plain(module.colorPaletteGroups);
  assert(paletteGroups.every(group => group.label && group.colors.length), 'Each color section must have a label and selectable colors');
  assert.deepEqual(paletteGroups.flatMap(group => group.colors), palette,
    'The grouped picker must expose every preset color in its displayed order');
  assert.equal(new Set(palette).size, palette.length, 'Color swatches must not contain duplicate values');
  assert(palette.every(color => /^#[0-9a-f]{6}$/.test(color)), 'Every preset color must be a safe, canonical hex value');
  for (const color of ['#000000', '#ffffff', '#003e7e', '#f78d1e', '#242424', '#fff176']) {
    assert(palette.includes(color), `The palette must offer the existing or default color ${color}`);
  }
  for (const color of palette) {
    const compiled = module.renderEmailBody(JSON.stringify([
      { tag: 'span', style: { color, backgroundColor: color }, children: [{ text: 'Swatch sample' }] }
    ]), {});
    assert(compiled.includes(`color:${color};`) && compiled.includes(`background-color:${color};`),
      `${color}: selected text and highlight swatches must survive email export`);
  }

  const markup = readQuestions(letterType);
  assert(!/<input\b[^>]*type="color"/i.test(markup), 'Color selection must use swatches instead of a native color picker');
  const formControls = controls(markup);
  for (const [command, label, inputName, resetText] of [
    ['foreColor', 'Text color', 'emailEditorTextColor', 'Default text color'],
    ['hiliteColor', 'Highlight color', 'emailEditorHighlightColor', 'No highlight']
  ]) {
    const trigger = formControls.find(control => control.attributes['data-email-color-trigger'] === command);
    assert(trigger && trigger.tag === 'button', `${label}: provide an accessible toolbar button`);
    assert.equal(trigger.attributes['aria-label'], label, `${label}: keep the familiar color-control name`);
    assert.equal(trigger.attributes['aria-haspopup'], 'dialog', `${label}: announce the swatch popup`);
    assert.equal(trigger.attributes['aria-expanded'], 'false', `${label}: the popup must begin closed`);
    const popup = Array.from(markup.matchAll(/<div\b([^>]*\bdata-email-color-palette="([^"]+)"[^>]*)>/g))
      .find(match => match[2] === command);
    assert(popup, `${label}: provide a swatch palette`);
    const popupAttributes = attributes(popup[1]);
    assert.equal(popupAttributes.role, 'dialog', `${label}: expose the popup as a dialog`);
    assert.equal(popupAttributes['aria-label'], `${label} palette`, `${label}: name the swatch dialog`);
    assert.equal(popupAttributes.id, trigger.attributes['aria-controls'], `${label}: connect the trigger to its dialog`);
    assert(popupAttributes.hidden, `${label}: keep the palette hidden until requested`);
    const swatchLabel = command === 'foreColor' ? 'Preset text colors' : 'Preset highlight colors';
    assert(markup.includes(`class="email-color-swatches" role="radiogroup" aria-label="${swatchLabel}"`),
      `${label}: expose the preset swatches as a named radio group`);
    const custom = formControls.find(control => control.attributes.name === inputName);
    assert(custom && custom.tag === 'input' && custom.attributes.type === 'text',
      `${label}: allow a custom hex color without opening a native picker`);
    assert.equal(custom.attributes['data-email-custom-color'], command, `${label}: custom colors must use the matching command`);
    assert(formControls.some(control => control.attributes['data-email-color-reset'] === command && control.text === resetText),
      `${label}: provide the appropriate default or no-highlight action`);
    assert(formControls.some(control => control.attributes['data-email-apply-color'] === command),
      `${label}: provide a custom-color apply control`);
  }
}

async function validateEmailTemplateRegions(generator) {
  const letterType = 'document-delivery-notification-letter';
  const module = generator.window.letterModules[letterType];
  const detect = source => plain(module.detectTemplateRegions(source));
  const cases = [
    ['header and footer calls', '<xsl:call-template name="head"/><xsl:call-template name="lastFooter" />', true, true],
    ['header only', "<xsl:call-template name='header' />", true, false],
    ['footer only', "<xsl:call-template name='footer' />", false, true],
    ['alternate prefix and attribute spacing', "<t:call-template name = 'letterHeader' /><t:call-template\n name = 'letterFooter' />", true, true],
    ['case-insensitive template names', '<xsl:call-template name="LETTERHEADER"/><xsl:call-template name="LASTFOOTER"/>', true, true],
    ['comments are not active calls', '<!-- <xsl:call-template name="head"/>\n<xsl:call-template name="lastFooter"/> -->', false, false],
    ['CDATA is literal text', '<![CDATA[<xsl:call-template name="head"/><xsl:call-template name="lastFooter"/>]]>', false, false],
    ['unused includes and definitions', '<xsl:include href="header.xsl"/><xsl:include href="footer.xsl"/><xsl:template name="head"/><xsl:template name="lastFooter"/>', false, false],
    ['unrelated calls and HTML tags', '<head/><header/><footer/><xsl:call-template name="bodyStyleCss"/><xsl:call-template name="headExtra"/>', false, false],
    ['unprefixed literal tags', '<call-template name="head"/><call-template name="lastFooter"/>', false, false],
    ['no shared sections', '', false, false]
  ];
  for (const [name, source, header, footer] of cases) {
    assert.deepEqual(detect(source), { header, footer }, `${name}: editor placeholders must reflect active shared-section calls`);
  }
  const source = fs.readFileSync(path.join(projectRoot, module.definition.templateFile), 'utf8');
  assert.deepEqual(detect(source), { header: true, footer: true }, 'The supplied default XSL must expose its header and footer');

  const markup = readQuestions(letterType);
  const editor = /<div\b[^>]*class="email-message-editor"[^>]*>\s*<\/div>/.exec(markup);
  assert(editor, 'The message must keep its own editable body element');
  const header = /<div\b[^>]*data-email-template-region="header"[^>]*>/.exec(markup);
  const footer = /<div\b[^>]*data-email-template-region="footer"[^>]*>/.exec(markup);
  assert(header && footer && header.index < editor.index && footer.index > editor.index + editor[0].length,
    'Header and Footer placeholders must be fixed siblings outside the editable body');
  assert(/\bhidden\b/.test(header[0]) && /\bhidden\b/.test(footer[0]),
    'Shared-section placeholders must stay hidden until the source XSL has been inspected');
  assert(/role="note"/.test(header[0]) && /role="note"/.test(footer[0]),
    'Fixed shared-section indicators must be announced as notes, not editable text');
  const state = { letterType, loginMethod: 'saml', departmentEmail: 'ill@example.edu',
    downloadLinkText: 'View Digital Item', emailBody: module.defaultEmailBody };
  const xsl = await generator.getTemplateText(state);
  assert(xsl.includes('<xsl:call-template name="head"') && xsl.includes('<xsl:call-template name="lastFooter"'),
    'Editor placeholders must preserve the actual header and footer calls in the generated letter');
  assert(!/data-email-template-region|email-template-region/.test(xsl),
    'Editor-only Header and Footer bubbles must never be exported as email body content');
}

async function run() {
  validateForms();
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const generator = loadGenerator();
  await validateConditionReports(generator, fixture);
  await validateEmailBodyEditor(generator);
  validateEmailMetadata(generator);
  validateEmailMisc(generator);
  await validateDownloadLinkText(generator);
  await validateEmailFormatting(generator);
  validateAlmaLabels(generator);
  validateReusableEmailEditor(generator);
  validateEmailColorPalettes(generator);
  await validateEmailTemplateRegions(generator);
  const failures = [];
  for (const testCase of fixture.cases) {
    const actual = await measureCase(generator, testCase);
    for (const kind of ['xsl', 'previewXsl']) {
      if (actual[kind] !== expectedOutput(generator, testCase)[kind]) failures.push(`${testCase.name}: ${kind} changed`);
    }
  }
  for (const selectedMethod of ['local', 'saml', 'cas']) {
    const xsl = await generator.getTemplateText({
      letterType: 'document-delivery-notification-letter', loginMethod: selectedMethod,
      departmentEmail: 'ill+books@example.edu'
    });
    for (const method of ['local', 'saml', 'cas']) {
      assert.equal(xsl.includes(`@@for_${method}_users@@`), method === selectedMethod,
        `${selectedMethod}: the generated email must include only its chosen login link`);
    }
    assert(xsl.includes(`<xsl:if test="notification_data/download_url_${selectedMethod} != ''"`),
      `${selectedMethod}: the download heading must follow the chosen URL`);
    assert(xsl.includes('<a href="mailto:ill+books@example.edu">ill+books@example.edu</a>'),
      `${selectedMethod}: the department email must appear as a mail link`);
  }
  assert.equal(failures.length, 0, `Generated letter output must match the approved baseline:\n${failures.join('\n')}`);
  await validateFormState(fixture);
  console.log(`Behavior validation passed (${fixture.cases.length} configurations through both direct state and actual form controls, generated and preview XSL, all seven forms, module isolation, and two-column condition reports).`);
}

if (require.main === module) {
  run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { loadGenerator, measureCase, getFormSignature, validateForms, readQuestions };
