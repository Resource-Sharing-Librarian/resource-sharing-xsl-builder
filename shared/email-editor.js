// Reusable email UI and safe message compiler. Letter rules are supplied by each caller.
(function registerEmailEditor() {
  function create(options) {
    const { metadataTokens = {}, miscTokens = {}, defaultTemplateFile } = options;
    let defaultEmailBody = options.defaultEmailBody || '[]';
    let sourceTemplate = '';
    let sampleXml = '';
    const sourceFragments = new Map();
    let originalAssets = null;
    let sessionXsl = '';
    let sessionXml = '';
    let availableMetadataKeys = null;
    const configuredRecommendations = options.recommendedMetadata || Object.keys(options.metadataTokens || {});
    const recommendedLabels = ['Title','Author','Journal Title','Year','Publication Date','Volume','Issue','Pages','Chapter Title','Chapter Author','Publisher','Place Of Publication','Edition','Isbn','Issn','Doi','Oclc Number','Material Type'];
    let refreshSourceUi = null;
    let editorContext = {};
    let sampleDocument = null;
    let sampleDocumentText = null;

    const escapeXml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const tokenLabels = {
    ...Object.fromEntries(Object.entries(metadataTokens).map(([key, value]) => [key, value.label])),
    ...Object.fromEntries(Object.entries(miscTokens).map(([key, value]) => [key, `(${value.label})`])),
    'department-email': 'Department email', ...(options.linkTokens || {})
  };
  const allowedTags = new Set(['p', 'div', 'br', 'strong', 'em', 'u', 's', 'sup', 'sub', 'span', 'ul', 'ol', 'li', 'a', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th']);
  const fontSizes = { 1: '10px', 2: '13px', 3: '16px', 4: '18px', 5: '24px', 6: '32px', 7: '48px' };
  const colorPaletteGroups = [
    { label: 'Theme colors', colors: ['#003e7e', '#f78d1e', '#8050bd', '#007c83', '#31704f', '#b3422f', '#fff176', '#e9f1fa'] },
    { label: 'Neutrals', colors: ['#000000', '#242424', '#46505a', '#687582', '#909aa4', '#bdc6cf', '#e2e7ec', '#ffffff'] },
    { label: 'Color families', colors: [
      '#fbe4e4', '#fff0de', '#fff6cc', '#e7f3df', '#dff4ef', '#e2efff', '#eee5fa', '#fbe3ef',
      '#f3b7b7', '#ffd0a0', '#f5df85', '#bbdca4', '#a6dcd0', '#b2d2fa', '#d0b5ed', '#efb3ce',
      '#e77c7c', '#f5ab62', '#d9b849', '#86bb68', '#64baac', '#77a9e8', '#ab86d3', '#d681ad',
      '#c84444', '#dc7b26', '#a8891e', '#50873c', '#258a7b', '#3f7dbb', '#7956a5', '#b34e84',
      '#7f242a', '#8e4518', '#695310', '#2d582c', '#15594f', '#224c78', '#4b326f', '#732b56'
    ] }
  ];
  const colorPalette = colorPaletteGroups.flatMap(group => group.colors);
  const blockTags = new Set(['p', 'div', 'ul', 'ol', 'li', 'td', 'th']);

  function normalizeColor(value) {
    const color = String(value || '').trim().toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(color)) return color;
    if (/^#[0-9a-f]{3}$/.test(color)) return '#' + [...color.slice(1)].map(digit => digit + digit).join('');
    const rgb = color.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
    if (rgb && rgb.slice(1).every(channel => Number(channel) <= 255)) {
      return '#' + rgb.slice(1).map(channel => Number(channel).toString(16).padStart(2, '0')).join('');
    }
    return '';
  }

  function sanitizeTextStyle(value, tag) {
    const style = value && typeof value === 'object' ? value : {};
    const safe = {};
    if (['table', 'td', 'th'].includes(tag)) {
      safe.border = value?.border === 'none' || value?.border === '0px none rgb(0, 0, 0)' ? 'none' : '1px solid #687582';
      if (tag === 'table') { safe.width = '100%'; safe.borderCollapse = 'collapse'; }
      else { safe.padding = /^(?:[0-3]?\d|40)px$/.test(style.padding || '') ? style.padding : '8px'; safe.verticalAlign = 'top'; }
    }
    if (blockTags.has(tag) && ['left', 'center', 'right', 'justify'].includes(style.textAlign)) safe.textAlign = style.textAlign;
    const color = normalizeColor(style.color);
    if (color) safe.color = color;
    const background = normalizeColor(style.backgroundColor);
    if (background) safe.backgroundColor = background;
    else if (style.backgroundColor === 'transparent' || style.backgroundColor === 'rgba(0, 0, 0, 0)') safe.backgroundColor = 'transparent';
    if (Object.values(fontSizes).includes(style.fontSize)) safe.fontSize = style.fontSize;
    return safe;
  }

  function serializeTextStyle(value, tag) {
    const properties = { textAlign: 'text-align', color: 'color', backgroundColor: 'background-color', fontSize: 'font-size', border: 'border', width: 'width', borderCollapse: 'border-collapse', padding: 'padding', verticalAlign: 'vertical-align' };
    return Object.entries(sanitizeTextStyle(value, tag)).map(([key, entry]) => `${properties[key]}:${entry};`).join('');
  }
  let resetEditor = null;
  let emailEditor = null;

  const xslNamespace = 'http://www.w3.org/1999/XSL/Transform';
  const readable = name => name.replace(/[_-]/g, ' ').replace(/\b\w/g, char => char.toUpperCase());

  function isAlmaLabel(value) {
    return typeof value === 'string' && /^[a-zA-Z0-9_ .-]+$/.test(value);
  }

  function splitAlmaLabels(text) {
    const nodes = [];
    let offset = 0;
    for (const match of String(text).matchAll(/@@([a-zA-Z0-9_ .-]+)@@/g)) {
      if (match.index > offset) nodes.push({text: text.slice(offset, match.index)});
      nodes.push({label: match[1]});
      offset = match.index + match[0].length;
    }
    if (offset < text.length) nodes.push({text: text.slice(offset)});
    return nodes;
  }

  function almaLabelCaption(label) {
    return readable(label.toLowerCase()).trim().replace(/\s+/g, ' ') + ' Label';
  }

  function discoverFields(xmlText) {
    const xml = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (xml.querySelector('parsererror')) throw new Error('The selected letter sample XML could not be read.');
    const fields = {};
    function visit(element, path) {
      const current = path ? path + '/' + element.nodeName : element.nodeName;
      if (!element.children.length) {
        const key = 'xml-' + current.replace(/[^a-zA-Z0-9_-]/g, '-');
        fields[key] = {label: readable(element.localName), paths: [current]};
      } else for (const child of element.children) visit(child, current);
    }
    visit(xml.documentElement, '');
    return fields;
  }

  function sourceCaption(node) {
    const custom = options.describeSource?.(node);
    if (custom) return 'Condition: ' + custom;
    const text = String(node.textContent || node.nodeValue || '').trim().replace(/\s+/g, ' ');
    const label = text.match(/@@([a-zA-Z0-9_ .-]+)@@/)?.[1];
    const select = node.getAttribute?.('select') || '';
    const description = label ? readable(label.toLowerCase())
      : select ? readable(select.split('/').filter(Boolean).pop() || 'Items')
      : text ? readable(text).slice(0, 90)
      : node.localName === 'for-each' ? 'Repeated Items' : 'Letter Section';
    return 'Condition: ' + description;
  }

  function conditionSummary(node) {
    if (node.localName === 'choose') return 'Uses the first matching option below.';
    if (node.localName === 'when') return 'Used when this option matches before the other options.';
    if (node.localName === 'otherwise') return 'Used when none of the earlier options match.';
    if (node.localName === 'for-each') return 'Repeated for each item supplied by the request.';
    return options.describeCondition?.(node) || 'Appears only when its rule is met.';
  }

  function sampleValue(paths) {
    if (!sampleXml) return '';
    if (sampleDocumentText !== sampleXml) {
      sampleDocument = new DOMParser().parseFromString(sampleXml, 'application/xml');
      sampleDocumentText = sampleXml;
    }
    for (const path of paths || []) {
      try {
        const value = sampleDocument.evaluate('string(' + path + ')', sampleDocument, null, 2, null).stringValue.trim();
        if (value) return value;
      } catch (_) { /* A relative expression may need a repeated item's context. */ }
    }
    return '';
  }

  function importDefaultBody(xslText) {
    const xml = new DOMParser().parseFromString(xslText, 'application/xml');
    if (xml.querySelector('parsererror')) throw new Error('The selected letter default XSL could not be read.');
    const body = xml.querySelector('.messageBody') || xml.querySelector('.messageArea') || xml.querySelector('body');
    if (!body) throw new Error('No editable message area was found in the selected letter XSL.');
    sourceFragments.clear();
    function describeValue(node) {
      const select = (node.getAttribute('select') || '').trim();
      if (/^(['"])[\s\S]*\1$/.test(select)) return null;
      let path = select;
      if (/^\$[\w.-]+$/.test(select)) {
        const variable = Array.from(xml.getElementsByTagNameNS(xslNamespace, 'variable')).find(item=>item.getAttribute('name') === select.slice(1));
        path = variable?.getAttribute('select') || select;
      }
      const custom = options.describeValue?.(node, path);
      const normalized = path.replace(/^\//, '');
      const field = Object.values({...metadataTokens, ...miscTokens}).find(field=>field.paths.some(candidate=>candidate.replace(/^\//, '') === normalized));
      let label = custom || field?.label;
      if (!label && path === '.') {
        let ancestor = node.parentElement;
        while (ancestor && !(ancestor.namespaceURI === xslNamespace && ancestor.localName === 'for-each')) ancestor = ancestor.parentElement;
        label = /url_list/.test(ancestor?.getAttribute('select') || '') ? 'URL' : 'Current Item';
      }
      if (!label) label = readable((path.split('/').pop() || 'Value').replace(/^\$/, ''));
      return {metadata: label, path};
    }
    function sourceDetails(parent) {
      const details = [];
      function visit(node) {
        if (node.nodeType === 3) {
          details.push(...splitAlmaLabels(node.nodeValue).filter(part=>part.label));
        } else if (node.nodeType === 1) {
          if (node.namespaceURI === xslNamespace && node.localName === 'value-of') {
            const value = describeValue(node);
            if (value) details.push(value);
          } else for (const child of node.childNodes) visit(child);
        }
      }
      visit(parent);
      return details;
    }
    function preserve(node) {
      const key = 'source-' + sourceFragments.size;
      const value = node.namespaceURI === xslNamespace && node.localName === 'value-of' ? describeValue(node) : null;
      sourceFragments.set(key, {markup: new XMLSerializer().serializeToString(node), label: value?.metadata || sourceCaption(node), path:value?.path, kind: value ? 'metadata' : node.localName === 'a' ? 'link' : 'condition', details: value ? [] : sourceDetails(node)});
      return {source: key};
    }
    function section(node, border, padding) {
      const key = 'source-' + sourceFragments.size;
      const opening = new XMLSerializer().serializeToString(node.cloneNode(false)).replace(/\s*\/>$/, '>');
      sourceFragments.set(key, {kind:'section', sectionTag:node.localName,
        markup:new XMLSerializer().serializeToString(node), opening, closing:'</' + node.nodeName + '>',
        label:sourceCaption(node), summary:conditionSummary(node), rule:node.getAttribute('test') || node.getAttribute('select') || ''});
      return {section:key, children:convert(node, border, padding)};
    }
    function convert(parent, inheritedBorder, inheritedPadding) {
      return Array.from(parent.childNodes).flatMap(node => {
        if (node.nodeType === 3) return !node.nodeValue.trim() && /[\r\n]/.test(node.nodeValue) ? [] : splitAlmaLabels(node.nodeValue);
        if (node.nodeType !== 1) return [];
        if (node.namespaceURI === xslNamespace) {
          if (node.localName === 'text') return splitAlmaLabels(node.textContent);
          if (node.localName === 'value-of') {
            const literal = (node.getAttribute('select') || '').trim().match(/^(?:'([^']*)'|"([^"]*)")$/);
            if (literal) return splitAlmaLabels(literal[1] ?? literal[2]);
          }
          if (['if','choose','when','otherwise','for-each'].includes(node.localName)) return [section(node, inheritedBorder, inheritedPadding)];
          if (node.localName === 'call-template' && ['head','header','letterHeader','lastFooter','footer','letterFooter','generalStyle','bodyStyleCss'].includes(node.getAttribute('name'))) return [];
          return [preserve(node)];
        }
        if (!allowedTags.has(node.localName)) return [preserve(node)];
        if (Array.from(node.children).some(child => child.namespaceURI === xslNamespace && child.localName === 'attribute') || Array.from(node.attributes).some(attribute => /[{}]/.test(attribute.value))) return [preserve(node)];
        const probe = document.createElement(node.localName);
        probe.setAttribute('style', node.getAttribute('style') || '');
        const style = sanitizeTextStyle({textAlign: probe.style.textAlign, color: probe.style.color, backgroundColor: probe.style.backgroundColor, fontSize: probe.style.fontSize,
          border: node.getAttribute('border') === '0' || probe.style.borderStyle === 'none' ? 'none' : probe.style.border || inheritedBorder, padding: probe.style.padding || inheritedPadding}, node.localName);
        return [{tag: node.localName, ...(node.localName === 'table' && (style.border === 'none' || Array.from(node.getElementsByTagNameNS(xslNamespace, '*')).some(child=>['if','choose','for-each'].includes(child.localName))) ? {layout:true} : {}), ...(node.localName === 'a' ? {href: safeLink(node.getAttribute('href'))} : {}), style, children: convert(node, style.border || inheritedBorder, node.hasAttribute('cellpadding') ? node.getAttribute('cellpadding') + 'px' : inheritedPadding)}];
      });
    }
    return JSON.stringify(convert(body));
  }

  async function prepareEditorAssets({loadText, templateFile = defaultTemplateFile, sampleFile}) {
    if (!templateFile || !sampleFile) throw new Error('An email letter needs its own default XSL and sample XML.');
    [sourceTemplate, sampleXml] = await Promise.all([loadText(templateFile), loadText(sampleFile)]);
    const available = discoverFields(sampleXml);
    Object.assign(metadataTokens, available);
    availableMetadataKeys = Object.keys(available);
    for (const [key, field] of Object.entries(metadataTokens)) tokenLabels[key] = field.label;
    if (!Object.hasOwn(options, 'defaultEmailBody')) defaultEmailBody = importDefaultBody(sourceTemplate);
    originalAssets = {xsl: sourceTemplate, xml: sampleXml, body: defaultEmailBody, metadata: {...metadataTokens}, xmlKeys: availableMetadataKeys, fragments: new Map(sourceFragments)};

  }

  function applySessionSources(xsl, xml) {
    if (!originalAssets) throw new Error('The letter defaults are not ready yet.');
    const nextXsl = String(xsl || '').trim();
    const xslChanged = sessionXsl !== nextXsl;
    const nextXml = String(xml || '').trim();
    const resolvedXsl = nextXsl || originalAssets.xsl;
    const resolvedXml = nextXml || originalAssets.xml;
    const parsed = new DOMParser().parseFromString(resolvedXsl, 'application/xml');
    if (parsed.querySelector('parsererror') || parsed.documentElement.namespaceURI !== xslNamespace || !['stylesheet','transform'].includes(parsed.documentElement.localName)) throw new Error('Enter a valid XSL stylesheet. Your current sources have not changed.');
    const fields = discoverFields(resolvedXml);
    if (!fields || !Object.keys(fields).length) throw new Error('Enter valid sample XML. Your current sources have not changed.');
    const previousFragments = new Map(sourceFragments);
    let body;
    try { body = nextXsl ? importDefaultBody(resolvedXsl) : originalAssets.body; }
    catch (error) { sourceFragments.clear(); previousFragments.forEach((value,key) => sourceFragments.set(key,value)); throw error; }
    if (!nextXsl) { sourceFragments.clear(); originalAssets.fragments.forEach((value,key) => sourceFragments.set(key,value)); }
    // Commit both documents together only after both have been validated.
    sessionXsl = nextXsl;
    sessionXml = nextXml;
    sourceTemplate = resolvedXsl;
    sampleXml = resolvedXml;
    defaultEmailBody = body;
    if (!nextXml) Object.keys(metadataTokens).forEach(key => { delete metadataTokens[key]; });
    Object.assign(metadataTokens, originalAssets.metadata, nextXml ? fields : {});
    availableMetadataKeys = nextXml ? Object.keys(fields) : originalAssets.xmlKeys;
    for (const [key, field] of Object.entries(metadataTokens)) tokenLabels[key] = field.label;
    refreshSourceUi?.({replaceBody: Boolean(nextXsl) || !nextXml || xslChanged});
  }

  function sourceQuestions() {
    return `<div class="field field-wide email-source-question" data-letter-question="${options.letterId}" data-email-source-question>
      <label class="field">
        <span>Do you want to use existing XSL and XML?</span>
        <select name="useExistingSources" data-email-use-sources aria-expanded="false" aria-controls="${options.letterId}--source-inputs" aria-label="Do you want to use existing XSL and XML?"><option value="no" selected>No</option><option value="yes">Yes</option></select>
      </label>
      <div class="email-source-inputs" id="${options.letterId}--source-inputs" data-email-source-inputs hidden>
        <p>Paste either source or both. A blank box uses the default for this letter. Applying XSL replaces the message in the editor. These sources are used only in this browser session.</p>
        <label class="field"><span>Existing XSL</span><textarea name="existingXsl" data-email-existing-xsl spellcheck="false" rows="9" aria-label="Existing XSL"></textarea></label>
        <label class="field"><span>Existing XML</span><textarea name="existingXml" data-email-existing-xml spellcheck="false" rows="9" aria-label="Existing XML"></textarea></label>
        <button type="button" class="button secondary" data-email-apply-sources>Apply sources</button>
      </div>
      <p data-email-source-status role="status" hidden>Using the default XSL and XML for this letter.</p>
      <p data-email-source-error role="alert" hidden></p>
    </div>`;
  }

  function recommendedMetadata() {
    if (configuredRecommendations.length) return configuredRecommendations;
    const seen = new Set();
    return (availableMetadataKeys || Object.keys(metadataTokens)).filter(key => {
      const label = metadataTokens[key].label;
      if (!recommendedLabels.includes(label) || seen.has(label)) return false;
      seen.add(label); return true;
    });
  }

  function metadataOptions(query = '') {
    const keys = availableMetadataKeys || Object.keys(metadataTokens);
    const matches = keys.filter(key => (metadataTokens[key].label + ' ' + metadataTokens[key].paths.join(' ')).toLowerCase().includes(query.toLowerCase()));
    matches.sort((left,right) => (metadataTokens[left].label + metadataTokens[left].paths[0]).localeCompare(metadataTokens[right].label + metadataTokens[right].paths[0]));
    return '<option value="">' + (matches.length ? 'Select a metadata field' : 'No matching fields') + '</option>' + matches.map(key => '<option value="' + key + '">' + escapeXml(metadataTokens[key].label + ' - ' + metadataTokens[key].paths.join(' or ')) + '</option>').join('');
  }

  const conditionOperators = {notEmpty:'is not empty', empty:'is empty', equals:'equals', notEquals:'does not equal', contains:'contains', greater:'is greater than', less:'is less than'};
  function conditionSource(condition) {
    if (!condition || !Object.hasOwn(metadataTokens, condition.field) || !Object.hasOwn(conditionOperators, condition.operator)) return null;
    const field = metadataTokens[condition.field];
    const value = String(condition.value || '');
    const literal = value.includes("'") ? 'concat(' + value.split("'").map(part=>"'" + part + "'").join(',"\'",') + ')' : "'" + value + "'";
    const selected = 'normalize-space((' + field.paths.join(' | ') + ")[normalize-space(.) != ''][1])";
    const tests = {
      notEmpty:selected + " != ''", empty:selected + " = ''",
      equals:selected + ' = ' + literal, notEquals:selected + ' != ' + literal,
      contains:'contains(' + selected + ', ' + literal + ')',
      greater:'number(' + selected + ') > number(' + literal + ')', less:'number(' + selected + ') < number(' + literal + ')'
    };
    const rule = tests[condition.operator];
    const description = field.label + ' ' + conditionOperators[condition.operator] + (['empty','notEmpty'].includes(condition.operator) ? '' : ' “' + value + '”');
    return {kind:'section',sectionTag:'if',label:'Condition: ' + description,summary:'Appears only when ' + description + '.',rule,markup:'',opening:'<xsl:if test="' + escapeXml(rule) + '">',closing:'</xsl:if>'};
  }
  function sectionSource(node) { return node.condition ? conditionSource(node.condition) : sourceFragments.get(node.section); }
  function conditionTools() {
    return '<h3 class="email-tools-heading">Insert condition</h3><p>Choose when a section should appear, then type its message in the document.</p>'
      + '<div class="email-condition-controls"><label>Find a variable<input type="search" data-email-condition-search placeholder="Search name or XML path"></label>'
      + '<label>Variable<select data-email-condition-field>' + metadataOptions() + '</select></label>'
      + '<label>Rule<select data-email-condition-operator>' + Object.entries(conditionOperators).map(([key,label])=>'<option value="' + key + '">' + label + '</option>').join('') + '</select></label>'
      + '<label data-email-condition-value-label hidden>Compare with<input type="text" data-email-condition-value></label>'
      + '<button type="button" data-email-add-condition disabled>Insert condition</button></div><p data-email-condition-error role="alert" hidden></p>';
  }

  function metadataTools() {
    return '<h3 class="email-tools-heading">Recommended</h3><div class="email-recommended-metadata">' + recommendedMetadata().map(token => '<button type="button" data-email-insert="' + token + '" title="' + escapeXml(metadataTokens[token].paths.join(' or ')) + '">' + escapeXml(tokenLabels[token]) + '</button>').join('') + '</div>'
      + '<div class="email-all-metadata"><label>Filter full list<input type="search" data-email-field-search aria-label="Filter all metadata fields" placeholder="Search name or XML path"></label>'
      + '<label>All metadata<select data-email-metadata-field aria-label="All metadata fields">' + metadataOptions() + '</select></label>'
      + '<button type="button" data-email-insert-selected disabled>Insert selected field</button></div>';
  }

  function applyEmailBodyToTemplate(templateText, state) {
    const xml = new DOMParser().parseFromString(templateText, 'application/xml');
    const body = xml.querySelector('.messageBody') || xml.querySelector('.messageArea') || xml.querySelector('body');
    if (xml.querySelector('parsererror') || !body) throw new Error('No editable message area was found in this letter XSL.');
    const content = new DOMParser().parseFromString('<content xmlns:xsl="' + xslNamespace + '">' + renderEmailBody(state.emailBody, state) + '</content>', 'application/xml');
    if (content.querySelector('parsererror')) throw new Error('The edited message could not be compiled.');
    if (body.localName === 'body') {
      const regions = Array.from(body.children).filter(node => node.namespaceURI === xslNamespace && node.localName === 'call-template' && /^(head|header|letterHeader|lastFooter|footer|letterFooter)$/.test(node.getAttribute('name')));
      const header = regions.filter(node => /^(head|header|letterHeader)$/.test(node.getAttribute('name')));
      const footer = regions.filter(node => !header.includes(node));
      body.replaceChildren(...header, ...Array.from(content.documentElement.childNodes).map(node => xml.importNode(node, true)), ...footer);
    } else body.replaceChildren(...Array.from(content.documentElement.childNodes).map(node => xml.importNode(node, true)));
    return new XMLSerializer().serializeToString(xml);
  }

  function safeLink(value) {
    const url = String(value || '').trim();
    return /^(https?:\/\/[^\s<>"']+|mailto:[^\s<>"']+@[^\s<>"']+)$/i.test(url) ? url : '';
  }

  // The editor stores a small document tree, never arbitrary HTML or XSL.
  function parseBody(value) {
    try {
      const nodes = JSON.parse(value);
      return Array.isArray(nodes) ? nodes : [];
    } catch (_) {
      return [];
    }
  }

  function hasBodyContent(nodes, depth = 0) {
    return depth < 40 && nodes.some(node => node && (
      (typeof node.text === 'string' && node.text.trim())
      || Object.hasOwn(tokenLabels, node.token)
      || isAlmaLabel(node.label)
      || sourceFragments.has(node.source)
      || (Array.isArray(node.children) && hasBodyContent(node.children, depth + 1))
    ));
  }

  function isSourceVisible(markup, state = {}) {
    return options.isSourceVisible ? options.isSourceVisible(markup, state) : true;
  }

  function setEditorContext(state) {
    editorContext = {...state};
    if (!emailEditor) return;
    for (const chip of emailEditor.querySelectorAll('[data-email-source], [data-email-section]')) {
      const source = sourceFragments.get(chip.dataset.emailSource || chip.dataset.emailSection);
      chip.hidden = source ? !isSourceVisible(source.markup, editorContext) : true;
    }
  }

  function renderEmailBody(value, state) {
    const attribute = text => escapeXml(text).replace(/\{/g, '{{').replace(/\}/g, '}}');
    const combine = (conditions, operator) => {
      const all = operator === 'and';
      if (conditions.includes(all ? 'false()' : 'true()')) return all ? 'false()' : 'true()';
      const terms = [...new Set(conditions.filter(condition => condition !== (all ? 'true()' : 'false()')))];
      return terms.length === 0 ? (all ? 'true()' : 'false()') : terms.length === 1 ? terms[0]
        : terms.map(condition => `(${condition})`).join(` ${operator} `);
    };
    const guard = (condition, markup) => condition === 'false()' ? '' : condition === 'true()' ? markup
      : `<xsl:if test="${escapeXml(condition)}">${markup}</xsl:if>`;
    const empty = () => ({ markup: '', condition: 'false()', dynamic: false });

    // Carry visibility up through paragraphs/lists and their inline formatting.
    // Separators belong to visible neighbours, so absent fields leave no gaps.
    function compileNodes(nodes, depth = 0) {
      if (depth >= 40) return empty();
      const parts = nodes.map(node => compileNode(node, depth));
      const dynamic = parts.some(part => part.dynamic);
      const content = parts.filter(part => !part.separator);
      const condition = combine(content.map(part => part.condition), 'or');
      const markup = parts.map((part, index) => {
        if (!part.separator) return guard(part.condition, part.markup);
        if (!dynamic) return part.markup;
        const before = parts.slice(0, index).filter(other => !other.separator);
        const next = parts.slice(index + 1).find(other => !other.separator && other.markup);
        const separatorCondition = combine([
          combine(before.map(other => other.condition), 'or'), next?.condition || 'false()'
        ], 'and');
        return guard(separatorCondition, part.markup);
      }).join('');
      return { markup, condition, dynamic };
    }

    function compileNode(node, depth) {
      if (!node || typeof node !== 'object') return empty();
      if (node.condition && !conditionSource(node.condition)) throw new Error('This condition uses an unavailable variable or rule.');
      if (sectionSource(node)?.kind === 'section') {
        const source = sectionSource(node);
        if (!isSourceVisible(source.markup, state)) return empty();
        const children = Array.isArray(node.children) ? node.children : [];
        if (source.sectionTag === 'choose' && children.some(child=> !['when','otherwise'].includes(sourceFragments.get(child.section)?.sectionTag))) throw new Error('Add wording inside a conditional option, not between options.');
        const content = compileNodes(children, depth + 1).markup;
        return {markup:source.opening + content + source.closing, condition:'true()', dynamic:false};
      }
      if (isAlmaLabel(node.label)) return {markup: `<xsl:text>@@${escapeXml(node.label)}@@</xsl:text>`, condition: 'true()', dynamic: false};
      if (sourceFragments.has(node.source)) {
        const markup = sourceFragments.get(node.source).markup;
        return isSourceVisible(markup, state) ? {markup, condition:'true()', dynamic:false} : empty();
      }
      if (typeof node.text === 'string') {
        return { markup: `<xsl:text>${escapeXml(node.text)}</xsl:text>`, condition: node.text.trim() ? 'true()' : 'false()', dynamic: false, separator: !node.text.trim() };
      }
      if (Object.hasOwn(metadataTokens, node.token) || Object.hasOwn(miscTokens, node.token)) {
        const field = metadataTokens[node.token] || miscTokens[node.token];
        const condition = combine(field.paths.map(path => `normalize-space(${path}) != ''`), 'or');
        const chosenValue = '<xsl:choose>' + field.paths.map(path =>
          `<xsl:when test="normalize-space(${path}) != ''"><xsl:value-of select="normalize-space(${path})"/></xsl:when>`
        ).join('') + '</xsl:choose>';
        return { markup: chosenValue, condition, dynamic: true };
      }
      if (Object.hasOwn(options.linkTokens || {}, node.token)) return options.renderLinkToken(node.token, state);
      if (node.token === 'department-email') {
        const email = String(state.departmentEmail || '').trim();
        return { markup: `<a href="mailto:${attribute(email)}"><xsl:text>${escapeXml(email)}</xsl:text></a>`, condition: email ? 'true()' : 'false()', dynamic: true };
      }
      if (node.tag === 'br') return { markup: '<br />', condition: 'false()', dynamic: false, separator: true };
      const children = compileNodes(Array.isArray(node.children) ? node.children : [], depth + 1);
      if (!allowedTags.has(node.tag)) return children;
      let tag = node.tag === 'p' && Array.isArray(node.children) && node.children.some(child => (['p', 'div', 'ul', 'ol', 'table'].includes(child?.tag) || child?.condition || child?.section))
        ? 'div' : node.tag;
      const style = serializeTextStyle(node.style, tag);
      const styleAttribute = style ? ` style="${escapeXml(style)}"` : '';
      let opening = `<${tag}${styleAttribute}>`;
      if (tag === 'a') {
        const url = safeLink(node.href);
        if (!url) return children;
        opening = `<a href="${attribute(url)}"${styleAttribute}>`;
      }
      return { markup: `${opening}${children.markup}</${tag}>`, condition: children.dynamic ? children.condition : 'true()', dynamic: children.dynamic };
    }
    return compileNodes(parseBody(value)).markup;
  }

  function detectTemplateRegions(source) {
    const activeSource = String(source || '').replace(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>/g, '');
    const regions = { header: false, footer: false };
    const calls = activeSource.matchAll(/<[\w.-]+:call-template\b([^>]*?)\/?\s*>/gi);
    for (const call of calls) {
      const name = call[1].match(/\bname\s*=\s*(["'])(.*?)\1/i)?.[2].toLowerCase();
      if (['head', 'header', 'letterheader'].includes(name)) regions.header = true;
      if (['lastfooter', 'footer', 'letterfooter'].includes(name)) regions.footer = true;
    }
    return regions;
  }

  function initializeQuestions(mount, helpers = {}) {
    const editor = mount.querySelector?.(`[data-letter-question="${options.letterId}"] .email-message-editor`);
    if (!editor) return;
    emailEditor = editor;
    const group = editor.closest('fieldset');
    const field = group.querySelector('[name="emailBody"]');
    const linkControls = group.querySelector('.email-link-controls');
    const linkInput = group.querySelector('[name="emailEditorLinkUrl"]');
    const linkError = group.querySelector('[id$="email-link-error"]');
    group.addEventListener('click', event => {
      const button = event.target.closest('[data-email-condition-details]');
      if (!button) return;
      event.preventDefault();
      const panel = button.closest('.email-condition-section').querySelector(':scope > [data-email-condition-rule]');
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    });
    group.addEventListener('input', event => {
      if (!event.target.matches('[data-email-field-search]')) return;
      const select = group.querySelector('[data-email-metadata-field]');
      const previous = select.value;
      select.innerHTML = metadataOptions(event.target.value.trim());
      if (Array.from(select.options).some(option => option.value === previous)) select.value = previous;
      group.querySelector('[data-email-insert-selected]').disabled = !select.value;
    });
    group.addEventListener('change', event => {
      if (event.target.matches('[data-email-metadata-field]')) group.querySelector('[data-email-insert-selected]').disabled = !event.target.value;
    });
    group.addEventListener('mousedown', event => { if (event.target.closest('[data-email-insert], [data-email-insert-selected]')) event.preventDefault(); });
    let savedRange = null;
    let history = [];
    let historyIndex = -1;
    let openColorPalette = null;
    const selectedColors = { foreColor: '#242424', hiliteColor: '#fff176' };

    function updateColorControl(command, value) {
      const color = normalizeColor(value);
      if (!color) return;
      selectedColors[command] = color;
      const trigger = group.querySelector(`[data-email-color-trigger="${command}"]`);
      trigger.querySelector('.email-color-indicator').style.setProperty('--email-current-color', color);
      const palette = group.querySelector(`[data-email-color-palette="${command}"]`);
      const customInput = palette.querySelector('[data-email-custom-color]');
      if (document.activeElement !== customInput) customInput.value = color;
      const swatches = Array.from(palette.querySelectorAll('[data-email-swatch]'));
      const active = swatches.find(button => button.dataset.emailSwatch === color) || swatches[0];
      for (const button of swatches) {
        const selected = button.dataset.emailSwatch === color;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-checked', String(selected));
        button.tabIndex = button === active ? 0 : -1;
      }
    }

    function closeColorPalettes(returnFocus = false) {
      const trigger = openColorPalette?.trigger;
      group.querySelectorAll('[data-email-color-palette]').forEach(palette => { palette.hidden = true; });
      group.querySelectorAll('[data-email-color-trigger]').forEach(button => button.setAttribute('aria-expanded', 'false'));
      openColorPalette = null;
      if (returnFocus) trigger?.focus();
    }

    function openPalette(command) {
      if (openColorPalette?.command === command) { closeColorPalettes(true); return; }
      rememberSelection();
      closeColorPalettes();
      const trigger = group.querySelector(`[data-email-color-trigger="${command}"]`);
      const palette = group.querySelector(`[data-email-color-palette="${command}"]`);
      openColorPalette = { command, trigger, palette };
      palette.querySelector('.email-color-error').hidden = true;
      updateColorControl(command, selectedColors[command]);
      palette.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      palette.classList.remove('is-above');
      palette.style.setProperty('--email-palette-shift', '0px');
      const rect = palette.getBoundingClientRect();
      const triggerRect = trigger.getBoundingClientRect();
      if (rect.bottom > window.innerHeight - 12 && triggerRect.top > rect.height + 12) palette.classList.add('is-above');
      const viewportWidth = document.documentElement.clientWidth;
      let shift = Math.min(0, viewportWidth - 12 - rect.right);
      if (rect.left + shift < 12) shift += 12 - (rect.left + shift);
      palette.style.setProperty('--email-palette-shift', `${shift}px`);
      palette.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      palette.querySelector('[data-email-swatch][tabindex="0"]').focus({ preventScroll: true });
    }

    function applyPaletteColor(command, value) {
      const color = normalizeColor(value);
      const palette = group.querySelector(`[data-email-color-palette="${command}"]`);
      if (!color) {
        palette.querySelector('.email-color-error').hidden = false;
        palette.querySelector('[data-email-custom-color]').focus();
        return;
      }
      closeColorPalettes();
      runCommand(command, color);
      updateColorControl(command, color);
    }

    function setupColorPalettes() {
      for (const command of Object.keys(selectedColors)) {
        const trigger = group.querySelector(`[data-email-color-trigger="${command}"]`);
        const palette = group.querySelector(`[data-email-color-palette="${command}"]`);
        const swatchGroup = palette.querySelector('.email-color-swatches');
        for (const section of colorPaletteGroups) {
          const heading = document.createElement('div');
          heading.className = 'email-color-section-title';
          heading.setAttribute('role', 'presentation');
          heading.textContent = section.label;
          const grid = document.createElement('div');
          grid.className = 'email-color-swatch-grid';
          grid.setAttribute('role', 'presentation');
          for (const color of section.colors) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'email-color-swatch';
            button.dataset.emailSwatch = color;
            button.style.setProperty('--email-swatch-color', color);
            const channels = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16) / 255)
              .map(channel => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
            const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
            button.style.setProperty('--email-swatch-ink', luminance > 0.179 ? '#000000' : '#ffffff');
            button.setAttribute('role', 'radio');
            button.setAttribute('aria-label', `${command === 'foreColor' ? 'Text' : 'Highlight'} color ${color}`);
            button.setAttribute('aria-checked', 'false');
            button.title = color.toUpperCase();
            button.tabIndex = -1;
            button.addEventListener('mousedown', event => event.preventDefault());
            button.addEventListener('click', () => applyPaletteColor(command, color));
            grid.append(button);
          }
          swatchGroup.append(heading, grid);
        }
        trigger.addEventListener('click', () => openPalette(command));
        swatchGroup.addEventListener('keydown', event => {
          const buttons = Array.from(swatchGroup.querySelectorAll('[data-email-swatch]'));
          const current = buttons.indexOf(event.target);
          if (current < 0) return;
          const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 };
          let next;
          if (Object.hasOwn(steps, event.key)) next = (current + steps[event.key] + buttons.length) % buttons.length;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = buttons.length - 1;
          else return;
          event.preventDefault();
          buttons.forEach((button, index) => { button.tabIndex = index === next ? 0 : -1; });
          buttons[next].focus();
        });
        palette.querySelector('[data-email-apply-color]').addEventListener('click', () => {
          applyPaletteColor(command, palette.querySelector('[data-email-custom-color]').value);
        });
        const customInput = palette.querySelector('[data-email-custom-color]');
        customInput.addEventListener('input', () => { palette.querySelector('.email-color-error').hidden = true; });
        customInput.addEventListener('keydown', event => {
          if (event.key === 'Enter') { event.preventDefault(); applyPaletteColor(command, customInput.value); }
        });
        palette.querySelector('[data-email-color-reset]').addEventListener('click', () => {
          closeColorPalettes();
          if (command === 'foreColor') { runCommand('foreColor', '#242424'); updateColorControl(command, '#242424'); }
          else runCommand('removeHighlight');
        });
      }
      document.addEventListener('pointerdown', event => {
        if (openColorPalette && !openColorPalette.trigger.closest('.email-color-picker').contains(event.target)) closeColorPalettes();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && openColorPalette) {
          event.preventDefault();
          closeColorPalettes(true);
        }
      });
    }

    function captureSelection() {
      const selection = window.getSelection();
      if (!selection.rangeCount || !editor.contains(selection.getRangeAt(0).commonAncestorContainer)) return null;
      const range = selection.getRangeAt(0);
      const path = node => {
        const result = [];
        while (node !== editor) {
          result.unshift(Array.prototype.indexOf.call(node.parentNode.childNodes, node));
          node = node.parentNode;
        }
        return result;
      };
      return { start: path(range.startContainer), startOffset: range.startOffset,
        end: path(range.endContainer), endOffset: range.endOffset };
    }

    function updateHistoryButtons() {
      group.querySelector('[data-email-command="undo"]').disabled = historyIndex <= 0;
      group.querySelector('[data-email-command="redo"]').disabled = historyIndex >= history.length - 1;
    }

    function restoreHistory(delta) {
      const next = historyIndex + delta;
      if (next < 0 || next >= history.length) return;
      historyIndex = next;
      const entry = history[historyIndex];
      field.value = entry.value;
      editor.replaceChildren(makeNodes(parseBody(field.value)));
      savedRange = null;
      if (entry.selection) {
        const locate = path => path.reduce((node, index) => node.childNodes[index] || node, editor);
        const start = locate(entry.selection.start);
        const end = locate(entry.selection.end);
        const limit = node => node.nodeType === 3 ? node.nodeValue.length : node.childNodes.length;
        savedRange = document.createRange();
        savedRange.setStart(start, Math.min(entry.selection.startOffset, limit(start)));
        savedRange.setEnd(end, Math.min(entry.selection.endOffset, limit(end)));
      }
      focusSelection();
      editor.removeAttribute('aria-invalid');
      field.dispatchEvent(new Event('input', { bubbles: true }));
      updateHistoryButtons();
      rememberSelection();
    }

    function makeLabelChip(label) {
      const chip = document.createElement('span');
      chip.className = 'email-label-token';
      chip.dataset.emailLabel = label;
      chip.contentEditable = 'false';
      chip.textContent = almaLabelCaption(label);
      chip.title = 'Label text is edited in Alma';
      return chip;
    }

    function metadataHint(paths) {
      const value = sampleValue(paths);
      return value ? 'Sample: ' + value : 'No value in this sample. Actual values appear in the preview.';
    }

    function makeSection(node, layoutMode) {
      const source = sectionSource(node);
      const section = document.createElement('section');
      section.className = 'email-condition-section';
      if (node.condition) section.dataset.emailCondition = JSON.stringify(node.condition);
      else section.dataset.emailSection = node.section;
      section.contentEditable = 'false';
      section.hidden = !isSourceVisible(source.markup, editorContext);
      section.setAttribute('role', 'group');
      section.setAttribute('aria-label', source.label);
      const heading = document.createElement('div');
      heading.className = 'email-condition-heading';
      heading.dataset.emailConditionChrome = '';
      const title = document.createElement('strong'); title.textContent = source.label;
      const summary = document.createElement('span'); summary.textContent = source.summary;
      const details = document.createElement('button');
      details.type = 'button'; details.textContent = 'Condition details'; details.dataset.emailConditionDetails = '';
      details.setAttribute('aria-expanded','false'); details.setAttribute('aria-label','Condition details: ' + source.label.replace(/^Condition: /,''));
      heading.append(title,summary,details);
      const rule = document.createElement('div');
      rule.className = 'email-condition-rule'; rule.dataset.emailConditionRule = ''; rule.dataset.emailConditionChrome = ''; rule.hidden = true;
      const explanation = document.createElement('p'); explanation.textContent = source.summary + ' The rule is protected while you edit the message below.';
      rule.append(explanation);
      if (source.rule) { const code = document.createElement('code'); code.textContent = source.rule; rule.append(code); }
      const body = document.createElement('div');
      body.className = 'email-condition-body'; body.dataset.emailSectionBody = '';
      body.contentEditable = source.sectionTag === 'choose' ? 'false' : 'true';
      if (source.sectionTag !== 'choose') {
        body.setAttribute('role','textbox'); body.setAttribute('aria-multiline','true');
        body.setAttribute('aria-label','Message content: ' + source.label.replace(/^Condition: /,''));
      }
      body.append(makeNodes(node.children || [], layoutMode));
      section.append(heading,rule,body);
      return section;
    }

    function makeNodes(nodes, layoutMode = false) {
      const fragment = document.createDocumentFragment();
      for (const node of nodes) {
        if (typeof node.text === 'string') {
          for (const part of splitAlmaLabels(node.text)) fragment.append(part.label ? makeLabelChip(part.label) : document.createTextNode(part.text));
          continue;
        }
        if (isAlmaLabel(node.label)) { fragment.append(makeLabelChip(node.label)); continue; }
        if (sectionSource(node)?.kind === 'section') { fragment.append(makeSection(node, layoutMode)); continue; }
        if (sourceFragments.has(node.source)) {
          const chip = document.createElement('span');
          const source = sourceFragments.get(node.source);
          chip.className = source.kind === 'metadata' || source.kind === 'link' ? 'email-detail-token' : 'email-source-token';
          if (source.kind === 'link') chip.classList.add('email-imported-link');
          chip.dataset.emailSource = node.source;
          chip.contentEditable = 'false';
          chip.hidden = !isSourceVisible(source.markup, editorContext);
          chip.textContent = source.kind === 'link' ? 'Download link' : source.label;
          if (source.kind === 'metadata') chip.title = metadataHint([source.path]);
          if (source.kind === 'link') chip.title = metadataHint((source.details || []).filter(detail=>detail.path).map(detail=>detail.path));
          for (const detail of source.kind === 'metadata' ? [] : source.details || []) {
            if (source.kind === 'link' && detail.metadata) continue;
            const badge = detail.label ? makeLabelChip(detail.label) : document.createElement('span');
            if (detail.metadata) {
              badge.className = 'email-detail-token';
              badge.contentEditable = 'false';
              badge.textContent = detail.metadata;
              badge.title = detail.path;
            }
            chip.append(document.createTextNode(' '), badge);
          }
          fragment.append(chip);
          continue;
        }
        if (Object.hasOwn(tokenLabels, node.token)) {
          const chip = document.createElement('span');
          chip.className = 'email-detail-token';
          chip.dataset.emailToken = node.token;
          chip.contentEditable = 'false';
          chip.textContent = tokenLabels[node.token];
          if (metadataTokens[node.token] || miscTokens[node.token]) chip.title = metadataHint((metadataTokens[node.token] || miscTokens[node.token]).paths);
          fragment.append(chip);
          continue;
        }
        if (!allowedTags.has(node.tag)) continue;
        const isLayout = node.tag === 'table' ? Boolean(node.layout) : layoutMode;
        const projected = isLayout && ['table','thead','tbody','tfoot','tr','td','th'].includes(node.tag);
        const element = document.createElement(projected ? 'div' : node.tag);
        if (projected) { element.dataset.emailLayoutTag = node.tag; element.className = 'email-layout-' + node.tag; }
        if (node.tag === 'a' && safeLink(node.href)) element.setAttribute('href', safeLink(node.href));
        const style = serializeTextStyle(node.style, node.tag);
        if (style) element.setAttribute('style', style);
        element.append(makeNodes(node.children || [], isLayout));
        // A bare flex-cell is cloned by the browser on Enter, creating a new
        // column. Give inline cell contents a normal paragraph editing host.
        if (projected && ['td','th'].includes(node.tag)) {
          const contents = Array.from(element.childNodes);
          let paragraph = null;
          for (const child of contents) {
            const block = child.nodeType === 1 && ['P','DIV','SECTION','UL','OL','TABLE','BLOCKQUOTE','H1','H2','H3','H4','H5','H6','PRE','HR'].includes(child.tagName);
            if (block) { paragraph = null; continue; }
            if (!paragraph) { paragraph = document.createElement('p'); element.insertBefore(paragraph,child); }
            paragraph.append(child);
          }
          if (!element.childNodes.length) { const p = document.createElement('p'); p.append(document.createElement('br')); element.append(p); }
        }
        fragment.append(element);
      }
      return fragment;
    }

    function readNodes(parent, allowTokens = true) {
      return Array.from(parent.childNodes).flatMap(node => {
        if (node.nodeType === 3) return splitAlmaLabels(node.nodeValue);
        if (node.nodeType !== 1) return [];
        if (node.hasAttribute('data-email-condition') || sourceFragments.get(node.dataset.emailSection)?.kind === 'section') {
          const body = Array.from(node.children).find(child=>child.hasAttribute('data-email-section-body'));
          let identity = {section:node.dataset.emailSection};
          if (node.hasAttribute('data-email-condition')) {
            try { identity = {condition:JSON.parse(node.dataset.emailCondition)}; } catch (_) { return []; }
            if (!conditionSource(identity.condition)) return [];
          }
          return allowTokens ? [{...identity,children:body ? readNodes(body,allowTokens) : []}] : body ? readNodes(body,false) : [];
        }
        if (node.hasAttribute('data-email-condition-chrome')) return [];
        if (allowTokens && isAlmaLabel(node.dataset.emailLabel)) return [{label: node.dataset.emailLabel}];
        if (allowTokens && sourceFragments.has(node.dataset.emailSource)) return [{source: node.dataset.emailSource}];
        if (allowTokens && Object.hasOwn(tokenLabels, node.dataset.emailToken)) return [{ token: node.dataset.emailToken }];
        let tag = node.dataset.emailLayoutTag || node.tagName.toLowerCase();
        if (['script', 'style', 'iframe', 'object', 'svg', 'math', 'template'].includes(tag)) return [];
        const originalTag = tag;
        tag = ({ b: 'strong', i: 'em', strike: 's', del: 's', font: 'span' })[tag] || tag;
        const children = readNodes(node, allowTokens);
        if (!allowedTags.has(tag)) return children;
        const style = sanitizeTextStyle({
          padding: node.style.padding,
          border: node.style.borderStyle === 'none' ? 'none' : node.style.border,
          textAlign: node.style.textAlign || node.getAttribute('align'),
          color: node.style.color || (originalTag === 'font' ? node.getAttribute('color') : ''),
          backgroundColor: node.style.backgroundColor,
          fontSize: node.style.fontSize || (originalTag === 'font' ? fontSizes[node.getAttribute('size')] : '')
        }, tag);
        return [{ tag, ...(node.dataset.emailLayoutTag === 'table' ? {layout:true} : {}), ...(tag === 'a' ? { href: safeLink(node.getAttribute('href')) } : {}),
          ...(Object.keys(style).length ? { style } : {}), children }];
      });
    }

    function rememberSelection() {
      const selection = window.getSelection();
      if (!selection.rangeCount || !editor.contains(selection.getRangeAt(0).commonAncestorContainer)) return;
      const anchor = selection.getRangeAt(0).startContainer;
      if ((anchor.nodeType === 1 ? anchor : anchor.parentElement)?.closest('[data-email-condition-chrome]')) return;
      savedRange = selection.getRangeAt(0).cloneRange();
      if (history[historyIndex]?.value === field.value) history[historyIndex].selection = captureSelection();
      group.querySelectorAll('[data-email-command][aria-pressed]').forEach(button => {
        button.setAttribute('aria-pressed', String(document.queryCommandState(button.dataset.emailCommand)));
      });
      const activeTable = (savedRange.startContainer.nodeType === 1 ? savedRange.startContainer : savedRange.startContainer.parentElement).closest('table');
      group.querySelectorAll('[data-email-table-border]').forEach(button => { button.disabled = !activeTable; });
      const fontSize = String(document.queryCommandValue('fontSize'));
      if (fontSizes[fontSize]) group.querySelector('[data-email-font-size]').value = fontSize;
      for (const command of Object.keys(selectedColors)) {
        const color = normalizeColor(document.queryCommandValue(command));
        if (color) updateColorControl(command, color);
      }
    }

    function focusSelection() {
      editor.focus();
      const selection = window.getSelection();
      if (!savedRange || !editor.contains(savedRange.commonAncestorContainer)) {
        savedRange = document.createRange();
        savedRange.selectNodeContents(editor);
        savedRange.collapse(false);
      }
      // Browsers can leave a collapsed caret just outside a paragraph after
      // replacing its text. Keep inserted details on that paragraph's line.
      if (savedRange.collapsed && savedRange.startContainer === editor) {
        const previous = editor.childNodes[savedRange.startOffset - 1];
        const following = editor.childNodes[savedRange.startOffset];
        const isTextBlock = node => node?.nodeType === 1 && ['P', 'DIV', 'LI'].includes(node.tagName);
        const block = isTextBlock(previous) ? previous : isTextBlock(following) ? following : null;
        if (block) {
          savedRange.selectNodeContents(block);
          savedRange.collapse(block === following);
        }
      }
      const anchor = savedRange.startContainer.nodeType === 1
        ? savedRange.startContainer : savedRange.startContainer.parentElement;
      const chip = anchor?.closest('[data-email-source]') || anchor?.closest('[data-email-token], [data-email-label]');
      if (chip && editor.contains(chip)) {
        savedRange.setStartAfter(chip);
        savedRange.collapse(true);
      }
      selection.removeAllRanges();
      selection.addRange(savedRange);
    }

    function normalizeLabelChips() {
      const walker = document.createTreeWalker(editor, 4);
      const textNodes = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.parentElement.closest('[contenteditable]')?.getAttribute('contenteditable') !== 'false' && /@@[a-zA-Z0-9_ .-]+@@/.test(node.nodeValue)) textNodes.push(node);
      }
      if (!textNodes.length) return;
      const selection = window.getSelection();
      const range = selection.rangeCount && editor.contains(selection.getRangeAt(0).commonAncestorContainer) ? selection.getRangeAt(0).cloneRange() : null;
      let start = range && {node: range.startContainer, offset: range.startOffset};
      let end = range && {node: range.endContainer, offset: range.endOffset};
      for (const node of textNodes) {
        const fragment = document.createDocumentFragment();
        const parts = splitAlmaLabels(node.nodeValue).map(part => ({part, node: part.label ? makeLabelChip(part.label) : document.createTextNode(part.text)}));
        const trailing = document.createTextNode('');
        parts.forEach(part => fragment.append(part.node)); fragment.append(trailing);
        function locate(offset) {
          let position = 0;
          for (const item of parts) {
            const length = item.part.label ? item.part.label.length + 4 : item.part.text.length;
            if (offset < position + length) return item.part.label ? {after: item.node} : {node: item.node, offset: Math.max(0, offset - position)};
            position += length;
          }
          return {node: trailing, offset: 0};
        }
        if (start?.node === node) start = locate(start.offset);
        if (end?.node === node) end = locate(end.offset);
        node.replaceWith(fragment);
      }
      if (range) {
        const restored = document.createRange();
        const set = (point, isStart) => point.after ? restored[isStart ? 'setStartAfter' : 'setEndAfter'](point.after) : restored[isStart ? 'setStart' : 'setEnd'](point.node, point.offset);
        set(start, true); set(end, false);
        selection.removeAllRanges(); selection.addRange(restored);
      }
    }

    function sync() {
      normalizeLabelChips();
      field.value = JSON.stringify(readNodes(editor));
      if (field.value !== history[historyIndex]?.value) {
        history = history.slice(0, historyIndex + 1);
        history.push({ value: field.value, selection: captureSelection() });
        if (history.length > 100) history.shift();
        historyIndex = history.length - 1;
      }
      editor.removeAttribute('aria-invalid');
      field.dispatchEvent(new Event('input', { bubbles: true }));
      updateHistoryButtons();
      rememberSelection();
    }

    function insertFragment(fragment) {
      const holder = document.createElement('div');
      holder.append(fragment);
      focusSelection();
      document.execCommand('insertHTML', false, holder.innerHTML);
      sync();
    }

    function reset() {
      editor.replaceChildren(makeNodes(parseBody(field.value)));
      savedRange = null;
      linkControls.hidden = true;
      linkInput.value = '';
      linkError.hidden = true;
      editor.removeAttribute('aria-invalid');
      editor.setAttribute('aria-describedby', group.querySelector('[id$="email-message-help"]').id);
      const bodyError = group.querySelector('.field-error');
      if (bodyError) { bodyError.hidden = true; bodyError.textContent = ''; }
      history = [{ value: field.value, selection: null }];
      historyIndex = 0;
      group.querySelector('[data-email-font-size]').value = '3';
      closeColorPalettes();
      group.querySelector('[data-email-table-panel]').hidden = true;
      editor.classList.add('show-table-guides');
      group.querySelector('[data-email-table-guides]').setAttribute('aria-pressed', 'true');
      group.querySelectorAll('[data-email-table-border]').forEach(button => { button.disabled = true; });
      updateColorControl('foreColor', '#242424');
      updateColorControl('hiliteColor', '#fff176');
      updateHistoryButtons();
    }

    field.value = field.value || defaultEmailBody;
    resetEditor = reset;
    setupColorPalettes();
    reset();
    field.addEventListener('focus', () => editor.focus());
    editor.addEventListener('input', sync);
    editor.addEventListener('keydown', event => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        restoreHistory(key === 'y' || event.shiftKey ? 1 : -1);
      }
    });
    editor.addEventListener('beforeinput', event => {
      if (event.inputType === 'historyUndo' || event.inputType === 'historyRedo') {
        event.preventDefault();
        restoreHistory(event.inputType === 'historyUndo' ? -1 : 1);
      }
    });
    document.addEventListener('selectionchange', rememberSelection);
    group.querySelectorAll('[data-email-command], [data-email-insert], [data-email-link], [data-email-color-trigger], [data-email-table], [data-email-table-border], [data-email-table-guides]').forEach(button => {
      button.addEventListener('mousedown', event => event.preventDefault());
    });
    function runCommand(command, value = null) {
      if (command === 'undo' || command === 'redo') { restoreHistory(command === 'undo' ? -1 : 1); return; }
      focusSelection();
      document.execCommand('styleWithCSS', false, false);
      if (command === 'removeHighlight') document.execCommand('hiliteColor', false, 'transparent');
      else document.execCommand(command, false, value);
      sync();
    }
    group.querySelectorAll('[data-email-command]').forEach(button => button.addEventListener('click', () => runCommand(button.dataset.emailCommand)));
    const tablePanel = group.querySelector('[data-email-table-panel]');
    group.querySelector('[data-email-table]').addEventListener('click', () => {
      rememberSelection();
      tablePanel.hidden = !tablePanel.hidden;
      if (!tablePanel.hidden) tablePanel.querySelector('[data-email-table-rows]').focus();
    });
    group.querySelector('[data-email-cancel-table]').addEventListener('click', () => { tablePanel.hidden = true; focusSelection(); });
    group.querySelector('[data-email-insert-table]').addEventListener('click', () => {
      const rows = Number(tablePanel.querySelector('[data-email-table-rows]').value);
      const columns = Number(tablePanel.querySelector('[data-email-table-columns]').value);
      const valid = value => Number.isInteger(value) && value >= 1 && value <= 10;
      const error = tablePanel.querySelector('[data-email-table-error]');
      error.hidden = valid(rows) && valid(columns);
      if (!error.hidden) return;
      const table = { tag: 'table', children: [{ tag: 'tbody', children: Array.from({length: rows}, () => ({ tag: 'tr', children: Array.from({length: columns}, () => ({ tag: 'td', children: [{tag: 'br'}] })) })) }] };
      insertFragment(makeNodes([table, {tag: 'p', children: [{tag: 'br'}]}]));
      tablePanel.hidden = true;
    });
    tablePanel.addEventListener('keydown', event => {
      if (event.key === 'Enter' && event.target.tagName === 'INPUT') { event.preventDefault(); group.querySelector('[data-email-insert-table]').click(); }
      if (event.key === 'Escape') { event.preventDefault(); tablePanel.hidden = true; focusSelection(); }
    });
    group.querySelector('[data-email-table-guides]').addEventListener('click', event => {
      const visible = editor.classList.toggle('show-table-guides');
      event.currentTarget.setAttribute('aria-pressed', String(visible));
    });
    group.querySelectorAll('[data-email-table-border]').forEach(button => button.addEventListener('click', () => {
      focusSelection();
      const node = savedRange.startContainer.nodeType === 1 ? savedRange.startContainer : savedRange.startContainer.parentElement;
      const table = node.closest('table');
      if (!table || !editor.contains(table)) return;
      [table, ...table.querySelectorAll('td, th')].forEach(cell => { cell.style.border = button.dataset.emailTableBorder === 'show' ? '1px solid #687582' : 'none'; });
      sync();
    }));
    group.addEventListener('input', event => {
      if (event.target.matches('[data-email-condition-search]')) {
        const select = group.querySelector('[data-email-condition-field]');
        const previous = select.value;
        select.innerHTML = metadataOptions(event.target.value.trim());
        if (Array.from(select.options).some(option=>option.value === previous)) select.value = previous;
      }
      if (event.target.closest('.email-condition-tools')) updateConditionControls();
    });
    function updateConditionControls() {
      const operator = group.querySelector('[data-email-condition-operator]').value;
      const needsValue = !['empty','notEmpty'].includes(operator);
      group.querySelector('[data-email-condition-value-label]').hidden = !needsValue;
      group.querySelector('[data-email-add-condition]').disabled = !group.querySelector('[data-email-condition-field]').value || (needsValue && !group.querySelector('[data-email-condition-value]').value.trim());
      const numeric = ['greater','less'].includes(operator);
      const comparison = group.querySelector('[data-email-condition-value]').value.trim();
      const invalidNumber = numeric && comparison && !Number.isFinite(Number(comparison));
      const error = group.querySelector('[data-email-condition-error]');
      error.hidden = !invalidNumber; error.textContent = invalidNumber ? 'Enter a number for this comparison.' : '';
      if (invalidNumber) group.querySelector('[data-email-add-condition]').disabled = true;
    }
    group.addEventListener('change', event => { if (event.target.closest('.email-condition-tools')) updateConditionControls(); });
    group.addEventListener('mousedown', event => { if (event.target.closest('[data-email-add-condition]')) event.preventDefault(); });
    group.addEventListener('click', event => {
      if (!event.target.closest('[data-email-add-condition]')) return;
      updateConditionControls();
      if (group.querySelector('[data-email-add-condition]').disabled) return;
      const condition = {field:group.querySelector('[data-email-condition-field]').value,operator:group.querySelector('[data-email-condition-operator]').value,value:group.querySelector('[data-email-condition-value]').value};
      const section = makeSection({condition,children:[{tag:'p',children:[{tag:'br'}]}]}, false);
      focusSelection();
      const selection = window.getSelection();
      const range = selection.getRangeAt(0); range.collapse(false);
      const anchor = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      const editable = anchor.closest('[contenteditable]');
      if (editable?.contentEditable === 'false') range.setStartAfter(editable.closest('.email-condition-section') || editable);
      const paragraph = anchor.closest('p');
      if (paragraph && editor.contains(paragraph) && editable?.contentEditable !== 'false') {
        const tail = range.cloneRange(); tail.setEnd(paragraph,paragraph.childNodes.length);
        const trailing = paragraph.cloneNode(false); trailing.append(tail.extractContents());
        paragraph.after(section,trailing);
      } else range.insertNode(section);
      const body = section.querySelector('[data-email-section-body]'); body.focus();
      range.selectNodeContents(body.firstChild); range.collapse(true);
      selection.removeAllRanges(); selection.addRange(range); savedRange = range.cloneRange();
      sync();
    });
    group.querySelector('[data-email-font-size]').addEventListener('change', event => runCommand('fontSize', event.target.value));
    group.addEventListener('click', event => {
      const button = event.target.closest('[data-email-insert], [data-email-insert-selected]');
      if (!button || !group.contains(button)) return;
      const token = button.hasAttribute('data-email-insert-selected') ? group.querySelector('[data-email-metadata-field]').value : button.dataset.emailInsert;
      if (!Object.hasOwn(tokenLabels, token)) return;
      focusSelection();
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);
      const fragment = makeNodes([{ token }, { text: '\u00a0' }]);
      const end = fragment.lastChild;
      range.deleteContents();
      range.insertNode(fragment);
      range.setStartAfter(end);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
      savedRange = range.cloneRange();
      sync();
    });
    group.querySelector('[data-email-link]').addEventListener('click', () => {
      linkControls.hidden = false;
      linkError.hidden = true;
      linkInput.focus();
    });
    group.querySelector('[data-email-cancel-link]').addEventListener('click', () => {
      linkControls.hidden = true;
      linkInput.value = '';
      focusSelection();
    });
    group.querySelector('[data-email-apply-link]').addEventListener('click', () => {
      const url = safeLink(linkInput.value);
      if (!url) { linkError.hidden = false; linkInput.focus(); return; }
      focusSelection();
      if (window.getSelection().isCollapsed) {
        insertFragment(makeNodes([{ tag: 'a', href: url, children: [{ text: url }] }]));
      } else {
        document.execCommand('createLink', false, url);
        sync();
      }
      linkControls.hidden = true;
      linkInput.value = '';
    });
    editor.addEventListener('paste', event => {
      event.preventDefault();
      const html = event.clipboardData.getData('text/html');
      if (html) {
        const template = document.createElement('template');
        template.innerHTML = html;
        insertFragment(makeNodes(readNodes(template.content, false)));
      } else {
        const lines = event.clipboardData.getData('text/plain').split(/\r?\n/);
        insertFragment(makeNodes(lines.flatMap((text, index) => [...(index ? [{ tag: 'br' }] : []), { text }])));
      }
    });
    const sourceQuestion = mount.querySelector(`[data-email-source-question][data-letter-question="${options.letterId}"]`);
    function showRegions(source) {
      const regions = detectTemplateRegions(source);
      for (const region of ['header','footer']) group.querySelector(`[data-email-template-region="${region}"]`).hidden = !regions[region];
    }
    refreshSourceUi = ({replaceBody = true} = {}) => {
      const metadata = group.querySelector('.email-metadata-tools');
      metadata.innerHTML = metadataTools();
      group.querySelector('.email-condition-tools').innerHTML = conditionTools();
      if (replaceBody) { field.value = defaultEmailBody; reset(); }
      showRegions(sourceTemplate);
      field.dispatchEvent(new Event('input', {bubbles: true}));
    };
    if (sourceQuestion) {
      const choice = sourceQuestion.querySelector('[data-email-use-sources]');
      const inputs = sourceQuestion.querySelector('[data-email-source-inputs]');
      const status = sourceQuestion.querySelector('[data-email-source-status]');
      const error = sourceQuestion.querySelector('[data-email-source-error]');
      choice.addEventListener('change', () => {
        inputs.hidden = choice.value !== 'yes';
        choice.setAttribute('aria-expanded', String(!inputs.hidden));
        error.hidden = true;
        if (choice.value === 'no') {
          applySessionSources('', '');
          status.textContent = 'Using the default XSL and XML for this letter.';
          status.hidden = true;
          sourceQuestion.dispatchEvent(new Event('email-sources-applied', {bubbles: true}));
        }
      });
      sourceQuestion.querySelector('[data-email-apply-sources]').addEventListener('click', () => {
        try {
          applySessionSources(sourceQuestion.querySelector('[data-email-existing-xsl]').value, sourceQuestion.querySelector('[data-email-existing-xml]').value);
          error.hidden = true;
          status.hidden = false;
          status.textContent = (sessionXsl ? 'Existing XSL' : 'Default XSL') + ' and ' + (sessionXml ? 'existing XML' : 'default XML') + ' are active for this letter.';
          sourceQuestion.dispatchEvent(new Event('email-sources-applied', {bubbles: true}));
        } catch (issue) { error.textContent = issue.message; error.hidden = false; }
      });
    }
    // Keep dragged HTML outside the editor; paste uses the formatting allowlist.
    editor.addEventListener('drop', event => event.preventDefault());
    if (helpers.loadTemplateSource && defaultTemplateFile) {
      helpers.loadTemplateSource(defaultTemplateFile).then(source => {
        const regions = detectTemplateRegions(sourceTemplate || source);
        for (const region of ['header', 'footer']) {
          group.querySelector(`[data-email-template-region="${region}"]`).hidden = !regions[region];
        }
      }).catch(error => console.error('Unable to load the original email structure.', error));
    }
  }
  const previewIncludeTemplates = options.previewIncludeTemplates || "";

  function buildFallbackPreview(xmlText, state, xslText) {
    if (!state.emailBody) return '';
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, 'application/xml');
    const actualSource = xslText || (sourceTemplate && !Object.hasOwn(options, 'defaultEmailBody') ? applyEmailBodyToTemplate(sourceTemplate, state) : '');
    const blueprint = parser.parseFromString(actualSource || `<preview xmlns:xsl="${xslNamespace}">${previewIncludeTemplates}<content><xsl:call-template name="head"/><div class="messageArea"><div class="messageBody">${renderEmailBody(state.emailBody, state)}</div></div><xsl:call-template name="lastFooter"/></content></preview>`, 'application/xml');
    if (xml.querySelector('parsererror') || blueprint.querySelector('parsererror')) throw new Error('The letter XSL or sample XML is invalid.');
    const includes = parser.parseFromString(`<includes xmlns:xsl="${xslNamespace}">${previewIncludeTemplates}</includes>`, 'application/xml');
    const templates = [...Array.from(blueprint.getElementsByTagNameNS(xslNamespace, 'template')), ...Array.from(includes.getElementsByTagNameNS(xslNamespace, 'template'))];
    const globals = Array.from(blueprint.documentElement.children).filter(node => node.namespaceURI === xslNamespace && ['variable','param'].includes(node.localName));
    const output = document.createElement('div');
    output.style.fontFamily = 'Arial, sans-serif';
    output.style.color = '#333333';
    let steps = 0;
    const literal = value => value.includes("'") ? 'concat(' + value.split("'").map(part => "'" + part + "'").join(',"\'",') + ')' : "'" + value + "'";
    function evaluate(expression, context, scope, type = XPathResult.STRING_TYPE) {
      const expanded = expression.replace(/\$([\w.-]+)/g, (_, name) => {
        if (!Object.hasOwn(scope, name)) throw new Error('Unresolved XSL variable: ' + name);
        return literal(String(scope[name]));
      });
      const result = xml.evaluate(expanded, context, null, type, null);
      return type === XPathResult.BOOLEAN_TYPE ? result.booleanValue : type === XPathResult.ORDERED_NODE_SNAPSHOT_TYPE ? result : result.stringValue;
    }
    function appendChildren(parent, source, context = xml, inherited = {}, depth = 0) {
      if (depth > 40) throw new Error('Template nesting exceeds the preview limit.');
      const scope = {...inherited};
      for (const node of source.childNodes) {
        if (++steps > 10000) throw new Error('The sample exceeds the preview limit.');
        if (node.nodeType === 3) { if (node.nodeValue.trim()) parent.append(document.createTextNode(node.nodeValue)); continue; }
        if (node.nodeType !== 1) continue;
        const append = (target = parent, branch = node, ctx = context) => appendChildren(target, branch, ctx, scope, depth + 1);
        if (node.namespaceURI === xslNamespace) {
          const name = node.localName;
          if (name === 'text') parent.append(document.createTextNode(node.textContent));
          else if (name === 'value-of') parent.append(document.createTextNode(evaluate(node.getAttribute('select'), context, scope)));
          else if (name === 'if') { if (evaluate(node.getAttribute('test'), context, scope, XPathResult.BOOLEAN_TYPE)) append(); }
          else if (name === 'choose') {
            const branch = Array.from(node.children).find(child => child.localName === 'otherwise' || evaluate(child.getAttribute('test'), context, scope, XPathResult.BOOLEAN_TYPE));
            if (branch) append(parent, branch);
          } else if (name === 'for-each') {
            const matches = evaluate(node.getAttribute('select'), context, scope, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE);
            for (let index = 0; index < matches.snapshotLength; index++) append(parent, node, matches.snapshotItem(index));
          } else if (name === 'variable' || name === 'param') {
            if (name === 'param' && Object.hasOwn(scope, node.getAttribute('name'))) continue;
            scope[node.getAttribute('name')] = node.hasAttribute('select') ? evaluate(node.getAttribute('select'), context, scope) : node.textContent;
          } else if (name === 'attribute') {
            const value = document.createElement('span'); append(value);
            if (['href','style','class'].includes(node.getAttribute('name'))) parent.setAttribute(node.getAttribute('name'), value.textContent);
          } else if (name === 'call-template') {
            const templateName = node.getAttribute('name');
            const template = templates.find(item => item.getAttribute('name') === templateName);
            if (template) {
              const args = {...scope};
              for (const parameter of node.children) if (parameter.localName === 'with-param') args[parameter.getAttribute('name')] = parameter.hasAttribute('select') ? evaluate(parameter.getAttribute('select'), context, scope) : parameter.textContent;
              appendChildren(parent, template, context, args, depth + 1);
            } else if (/^(head|header|letterHeader|lastFooter|footer|letterFooter)$/.test(templateName)) {
              const header = /^(head|header|letterHeader)$/.test(templateName);
              const region = document.createElement('div');
              region.className = header ? 'letter-header' : 'letter-footer';
              region.style.cssText = header ? 'background:#eee;padding:16px;font-size:24px;font-weight:bold' : 'background:#444;color:white;padding:12px;text-align:center;font-weight:bold';
              region.textContent = evaluate(header ? 'notification_data/general_data/letter_name' : 'notification_data/organization_unit/name', xml, scope);
              parent.append(region);
            } else if (!['generalStyle','bodyStyleCss'].includes(templateName)) throw new Error('The sample preview needs the included template: ' + templateName);
          } else throw new Error('The sample preview does not support xsl:' + name + '. The original XSL is preserved in the generated code.');
          continue;
        }
        if (['html','body'].includes(node.localName)) { append(); continue; }
        if (node.localName === 'head') continue;
        if (!allowedTags.has(node.localName)) continue;
        const element = document.createElement(node.localName);
        for (const attribute of node.attributes) if (['class','style','href'].includes(attribute.name)) element.setAttribute(attribute.name, attribute.value.replace(/\{\{/g, '{').replace(/\}\}/g, '}'));
        append(element);
        parent.append(element);
      }
    }
    try {
      const scope = {};
      for (const node of globals) scope[node.getAttribute('name')] = node.hasAttribute('select') ? evaluate(node.getAttribute('select'), xml, scope) : node.textContent;
      const root = templates.find(node => node.getAttribute('match') === '/') || blueprint.querySelector('content');
      if (!root) throw new Error('No root template was found.');
      appendChildren(output, root, xml, scope);
    } catch (error) {
      output.replaceChildren();
      const notice = document.createElement('p');
      notice.textContent = 'Preview unavailable: ' + error.message;
      output.append(notice);
    }
    return output.outerHTML;
  }


  function composeQuestions(markup, editorTemplate) {
    let html = editorTemplate.replace(/__LETTER_ID__/g, options.letterId);
    const tools = [
      ['email-metadata-tools', 'Insert metadata', Object.keys(metadataTokens)],
      ['email-misc-tools', 'Insert misc.', Object.keys(miscTokens)],
      ['email-link-tools', 'Insert links', [...Object.keys(options.linkTokens || {}), 'department-email']]
    ];
    for (const [className, title, tokens] of tools) {
      const pattern = new RegExp('(<div class="email-editor-tokens ' + className + '"[^>]*>)[\\s\\S]*?</div>');
      if (className === 'email-metadata-tools') {
        html = html.replace(pattern, (_, opening) => opening + metadataTools() + '</div>');
        continue;
      }
      html = html.replace(pattern, (_, opening) => opening + (className === 'email-metadata-tools' && !options.metadataTokens ? '<label class="email-field-search">Find an XML field<input type="search" data-email-field-search placeholder="Search name or XML path"></label>' : '') + '\n      <h3 class="email-tools-heading">' + title + '</h3>\n' + tokens.map(token => '      <button type="button" data-email-insert="' + token + '" title="' + escapeXml((metadataTokens[token]?.paths || miscTokens[token]?.paths || []).join(' or ')) + '">' + escapeXml(miscTokens[token]?.label || tokenLabels[token]) + '</button>').join('\n') + '\n    </div>');
    }
    html = html.replace('<div class="email-condition-tools" role="group" aria-label="Insert condition"></div>', () => '<div class="email-condition-tools" role="group" aria-label="Insert condition">' + conditionTools() + '</div>');
    // IDs belong to an editor instance, including all accessibility references.
    html = html.replace(/email-(?:message-label|message-help|link-error|text-color-palette|highlight-color-palette)/g, id => options.letterId + '--' + id);
    return markup.replace(/(<template data-letter-questions>)/, '$1' + sourceQuestions()).replace('<div data-email-editor></div>', () => html);
  }

  return {
    initializeQuestions,
    setEditorContext,
    isSourceVisible,
    resetQuestions({restoreSources = false} = {}) {
      if (restoreSources && originalAssets) applySessionSources('', '');
      if (emailEditor) {
        const field = emailEditor.closest('fieldset').querySelector('[name="emailBody"]');
        field.value = defaultEmailBody;
        if (restoreSources) {
          const question = emailEditor.closest('form').querySelector(`[data-email-source-question][data-letter-question="${options.letterId}"]`);
          if (question) {
            question.querySelector('[data-email-use-sources]').value = 'no';
            question.querySelector('[data-email-use-sources]').setAttribute('aria-expanded', 'false');
            question.querySelector('[data-email-source-inputs]').hidden = true;
            question.querySelectorAll('textarea').forEach(input => { input.value = ''; });
            question.querySelector('[data-email-source-status]').textContent = 'Using the default XSL and XML for this letter.';
            question.querySelector('[data-email-source-status]').hidden = true;
            question.querySelector('[data-email-source-error]').hidden = true;
          }
        }
      }
      resetEditor?.();
    },
    getValidationTarget(name) { return name === 'emailBody' ? emailEditor : null; },
    get defaultEmailBody() { return defaultEmailBody; },
    prepareEditorAssets,
    applySessionSources,
    getSessionTemplate() { return sessionXsl || null; },
    getSessionSampleXml() { return sessionXml || null; },
    discoverFields,
    splitAlmaLabels,
    almaLabelCaption,
    importDefaultBody,
    sourceCaption,
    applyEmailBodyToTemplate,
    applyTemplateReplacements: applyEmailBodyToTemplate,
    metadataTokens,
    miscTokens,
    sanitizeTextStyle,
    fontSizes,
    colorPalette,
    colorPaletteGroups,
    normalizeColor,
    renderEmailBody,
    buildFallbackPreview,
    previewIncludeTemplates,
    detectTemplateRegions,
    composeQuestions,
    validateMessage(state) {
      return hasBodyContent(parseBody(state.emailBody)) ? null : {fields: ['emailBody'], message: 'Enter the text of your email message.'};
    }
  };
  }
  window.EmailEditor = { create };
}());
