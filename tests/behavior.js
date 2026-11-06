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
    const markup = fs.readFileSync(path.join(projectRoot, 'letters', letterId, 'questions.html'), 'utf8');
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
    const testCase = fixture.cases.find((entry) => entry.name === `${letterId}/customized-all-metadata`);
    harness.fill({ ...testCase.state, logoUrl: '  https://example.org/logo.png  ', customMessageText: '  Preserve message spacing.\n  ' });
    const state = plain(generator.readFormState());
    assert.equal(state.logoUrl, 'https://example.org/logo.png', `${letterId}: own URL trimming was lost`);
    if (Object.hasOwn(state, 'customMessageText')) {
      assert.equal(state.customMessageText, '  Preserve message spacing.\n  ', `${letterId}: message whitespace changed`);
    }
    const before = await measureCase(generator, { state });
    const allowedSamples = plain(generator.getAllowedPreviewSamples(letterId));
    const selectedModule = generator.window.letterModules[letterId];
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
    const markup = fs.readFileSync(path.join(projectRoot, 'letters', letterId, 'questions.html'), 'utf8');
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

async function run() {
  validateForms();
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const generator = loadGenerator();
  await validateConditionReports(generator, fixture);
  const failures = [];
  for (const testCase of fixture.cases) {
    const actual = await measureCase(generator, testCase);
    for (const kind of ['xsl', 'previewXsl']) {
      if (actual[kind] !== expectedOutput(generator, testCase)[kind]) failures.push(`${testCase.name}: ${kind} changed`);
    }
  }
  assert.equal(failures.length, 0, `Generated letter output must match the approved baseline:\n${failures.join('\n')}`);
  await validateFormState(fixture);
  console.log(`Behavior validation passed (${fixture.cases.length} configurations through both direct state and actual form controls, generated and preview XSL, all six forms, module isolation, and two-column condition reports).`);
}

if (require.main === module) {
  run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { loadGenerator, measureCase, getFormSignature, validateForms };
