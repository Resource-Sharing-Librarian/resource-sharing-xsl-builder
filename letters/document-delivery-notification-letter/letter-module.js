// This letter's default template and preview stay independent of other letters.
(function registerLetter() {
  const escapeXml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const requestMetadata = 'notification_data/resource_sharing_request/flat_d/';
  const itemMetadata = 'notification_data/phys_item_display/';
  const defaultTemplateFile = './letters/document-delivery-notification-letter/document-delivery-notification-letter.xsl';
  const metadataTokens = {
    'item-title': { label: 'Title', paths: [itemMetadata + 'title', requestMetadata + 'title', 'notification_data/resource_sharing_request/title'] },
    author: { label: 'Author', paths: [requestMetadata + 'author', itemMetadata + 'author'] },
    'journal-title': { label: 'Journal Title', paths: [requestMetadata + 'journal_title', 'notification_data/resource_sharing_request/journal_title'] },
    year: { label: 'Year', paths: [requestMetadata + 'year', requestMetadata + 'publication_date', itemMetadata + 'publication_date'] },
    volume: { label: 'Volume', paths: [requestMetadata + 'volume', itemMetadata + 'enum_a'] },
    issue: { label: 'Issue', paths: [requestMetadata + 'issue', itemMetadata + 'enum_b'] },
    pages: { label: 'Pages', paths: [requestMetadata + 'pages', requestMetadata + 'pages_normalized'] },
    'chapter-title': { label: 'Chapter Title', paths: [requestMetadata + 'chapter_title'] },
    'chapter-author': { label: 'Chapter Author', paths: [requestMetadata + 'chapter_author'] },
    publisher: { label: 'Publisher', paths: [requestMetadata + 'publisher', itemMetadata + 'publisher'] },
    'publication-place': { label: 'Place of Publication', paths: [requestMetadata + 'place_of_publication', itemMetadata + 'publication_place'] },
    edition: { label: 'Edition', paths: [requestMetadata + 'edition', itemMetadata + 'edition'] },
    isbn: { label: 'ISBN', paths: [requestMetadata + 'isbn', itemMetadata + 'isbn'] },
    issn: { label: 'ISSN', paths: [requestMetadata + 'issn', itemMetadata + 'issn'] },
    doi: { label: 'DOI', paths: [requestMetadata + 'doi'] },
    'oclc-number': { label: 'OCLC Number', paths: [requestMetadata + 'oclc_number'] },
    'material-type': { label: 'Material Type', paths: [requestMetadata + 'material_type', itemMetadata + 'material_type'] }
  };
  const miscTokens = {
    'patron-first-name': { label: 'Patron First Name', paths: ['notification_data/user_for_printing/first_name', 'notification_data/receivers/receiver[1]/user/first_name'] },
    'patron-last-name': { label: 'Patron Last Name', paths: ['notification_data/user_for_printing/last_name', 'notification_data/receivers/receiver[1]/user/last_name'] }
  };
  const tokenLabels = {
    ...Object.fromEntries(Object.entries(metadataTokens).map(([key, value]) => [key, `${value.label}: (${value.label})`])),
    ...Object.fromEntries(Object.entries(miscTokens).map(([key, value]) => [key, `(${value.label})`])),
    'download-link': 'Download link', 'department-email': 'Department email'
  };
  const allowedTags = new Set(['p', 'div', 'br', 'strong', 'em', 'u', 's', 'sup', 'sub', 'span', 'ul', 'ol', 'li', 'a']);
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
  const blockTags = new Set(['p', 'div', 'ul', 'ol', 'li']);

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
    const properties = { textAlign: 'text-align', color: 'color', backgroundColor: 'background-color', fontSize: 'font-size' };
    return Object.entries(sanitizeTextStyle(value, tag)).map(([key, entry]) => `${properties[key]}:${entry};`).join('');
  }
  const defaultEmailBody = JSON.stringify([
    { tag: 'p', children: [{ text: 'Hello ' }, { token: 'patron-first-name' }, { text: ' ' }, { token: 'patron-last-name' }, { text: ',' }] },
    { tag: 'p', children: [{ text: 'Your request for a digital version of the following material has been completed.' }] },
    { tag: 'p', children: [{ token: 'journal-title' }] },
    { tag: 'p', children: [{ token: 'item-title' }] },
    { tag: 'p', children: [{ token: 'author' }] },
    { tag: 'p', children: [{ token: 'chapter-title' }] },
    { tag: 'p', children: [{ token: 'chapter-author' }] },
    { tag: 'p', children: [{ text: 'To download the resource: ' }, { token: 'download-link' }] },
    { tag: 'p', children: [{ text: 'If you have any questions or problems with the document, please email ' }, { token: 'department-email' }, { text: '.' }] },
    { tag: 'p', children: [{ text: 'Thank you' }] }
  ]);
  let resetEditor = null;
  let emailEditor = null;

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
      || (Array.isArray(node.children) && hasBodyContent(node.children, depth + 1))
    ));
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
      if (typeof node.text === 'string') {
        return { markup: `<xsl:text>${escapeXml(node.text)}</xsl:text>`, condition: node.text.trim() ? 'true()' : 'false()', dynamic: false, separator: !node.text.trim() };
      }
      if (Object.hasOwn(metadataTokens, node.token) || Object.hasOwn(miscTokens, node.token)) {
        const field = metadataTokens[node.token] || miscTokens[node.token];
        const condition = combine(field.paths.map(path => `normalize-space(${path}) != ''`), 'or');
        const chosenValue = '<xsl:choose>' + field.paths.map(path =>
          `<xsl:when test="normalize-space(${path}) != ''"><xsl:value-of select="normalize-space(${path})"/></xsl:when>`
        ).join('') + '</xsl:choose>';
        const label = Object.hasOwn(metadataTokens, node.token) ? `<xsl:text>${escapeXml(field.label)}: </xsl:text>` : '';
        return { markup: label + chosenValue, condition, dynamic: true };
      }
      if (node.token === 'download-link') {
        if (!['local', 'saml', 'cas'].includes(state.loginMethod)) return empty();
        const path = `notification_data/download_url_${state.loginMethod}`;
        const label = String(state.downloadLinkText ?? 'View Digital Item').trim();
        return { markup: `<a><xsl:attribute name="href"><xsl:value-of select="${path}"/></xsl:attribute><xsl:text>${escapeXml(label)}</xsl:text></a>`, condition: `normalize-space(${path}) != ''`, dynamic: true };
      }
      if (node.token === 'department-email') {
        const email = String(state.departmentEmail || '').trim();
        return { markup: `<a href="mailto:${attribute(email)}"><xsl:text>${escapeXml(email)}</xsl:text></a>`, condition: email ? 'true()' : 'false()', dynamic: true };
      }
      if (node.tag === 'br') return { markup: '<br />', condition: 'false()', dynamic: false, separator: true };
      const children = compileNodes(Array.isArray(node.children) ? node.children : [], depth + 1);
      if (!allowedTags.has(node.tag)) return children;
      let tag = node.tag === 'p' && Array.isArray(node.children) && node.children.some(child => ['p', 'div', 'ul', 'ol'].includes(child?.tag))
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
    const editor = mount.querySelector?.('.email-message-editor');
    if (!editor) return;
    emailEditor = editor;
    const group = editor.closest('fieldset');
    const field = group.querySelector('[name="emailBody"]');
    const linkControls = group.querySelector('.email-link-controls');
    const linkInput = group.querySelector('[name="emailEditorLinkUrl"]');
    const linkError = group.querySelector('#email-link-error');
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

    function makeNodes(nodes) {
      const fragment = document.createDocumentFragment();
      for (const node of nodes) {
        if (typeof node.text === 'string') { fragment.append(document.createTextNode(node.text)); continue; }
        if (Object.hasOwn(tokenLabels, node.token)) {
          const chip = document.createElement('span');
          chip.className = 'email-detail-token';
          chip.dataset.emailToken = node.token;
          chip.contentEditable = 'false';
          chip.textContent = tokenLabels[node.token];
          fragment.append(chip);
          continue;
        }
        if (!allowedTags.has(node.tag)) continue;
        const element = document.createElement(node.tag);
        if (node.tag === 'a' && safeLink(node.href)) element.setAttribute('href', safeLink(node.href));
        const style = serializeTextStyle(node.style, node.tag);
        if (style) element.setAttribute('style', style);
        element.append(makeNodes(node.children || []));
        fragment.append(element);
      }
      return fragment;
    }

    function readNodes(parent, allowTokens = true) {
      return Array.from(parent.childNodes).flatMap(node => {
        if (node.nodeType === 3) return [{ text: node.nodeValue }];
        if (node.nodeType !== 1) return [];
        if (allowTokens && Object.hasOwn(tokenLabels, node.dataset.emailToken)) return [{ token: node.dataset.emailToken }];
        let tag = node.tagName.toLowerCase();
        if (['script', 'style', 'iframe', 'object', 'svg', 'math', 'template'].includes(tag)) return [];
        const originalTag = tag;
        tag = ({ b: 'strong', i: 'em', strike: 's', del: 's', font: 'span' })[tag] || tag;
        const children = readNodes(node, allowTokens);
        if (!allowedTags.has(tag)) return children;
        const style = sanitizeTextStyle({
          textAlign: node.style.textAlign || node.getAttribute('align'),
          color: node.style.color || (originalTag === 'font' ? node.getAttribute('color') : ''),
          backgroundColor: node.style.backgroundColor,
          fontSize: node.style.fontSize || (originalTag === 'font' ? fontSizes[node.getAttribute('size')] : '')
        }, tag);
        return [{ tag, ...(tag === 'a' ? { href: safeLink(node.getAttribute('href')) } : {}),
          ...(Object.keys(style).length ? { style } : {}), children }];
      });
    }

    function rememberSelection() {
      const selection = window.getSelection();
      if (!selection.rangeCount || !editor.contains(selection.getRangeAt(0).commonAncestorContainer)) return;
      savedRange = selection.getRangeAt(0).cloneRange();
      if (history[historyIndex]?.value === field.value) history[historyIndex].selection = captureSelection();
      group.querySelectorAll('[data-email-command][aria-pressed]').forEach(button => {
        button.setAttribute('aria-pressed', String(document.queryCommandState(button.dataset.emailCommand)));
      });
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
      const chip = anchor?.closest('[data-email-token]');
      if (chip && editor.contains(chip)) {
        savedRange.setStartAfter(chip);
        savedRange.collapse(true);
      }
      selection.removeAllRanges();
      selection.addRange(savedRange);
    }

    function sync() {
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
      editor.setAttribute('aria-describedby', 'email-message-help');
      const bodyError = group.querySelector('.field-error');
      if (bodyError) { bodyError.hidden = true; bodyError.textContent = ''; }
      history = [{ value: field.value, selection: null }];
      historyIndex = 0;
      group.querySelector('[data-email-font-size]').value = '3';
      closeColorPalettes();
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
    group.querySelectorAll('[data-email-command], [data-email-insert], [data-email-link], [data-email-color-trigger]').forEach(button => {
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
    group.querySelector('[data-email-font-size]').addEventListener('change', event => runCommand('fontSize', event.target.value));
    group.querySelectorAll('[data-email-insert]').forEach(button => button.addEventListener('click', () => {
      focusSelection();
      const selection = window.getSelection();
      const range = selection.getRangeAt(0);
      const fragment = makeNodes([{ token: button.dataset.emailInsert }, { text: '\u00a0' }]);
      const end = fragment.lastChild;
      range.deleteContents();
      range.insertNode(fragment);
      range.setStartAfter(end);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
      savedRange = range.cloneRange();
      sync();
    }));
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
    // Keep dragged HTML outside the editor; paste uses the formatting allowlist.
    editor.addEventListener('drop', event => event.preventDefault());
    if (helpers.loadTemplateSource) {
      helpers.loadTemplateSource(defaultTemplateFile).then(source => {
        const regions = detectTemplateRegions(source);
        for (const region of ['header', 'footer']) {
          group.querySelector(`[data-email-template-region="${region}"]`).hidden = !regions[region];
        }
      }).catch(error => console.error('Unable to load the original email structure.', error));
    }
  }
  const previewIncludeTemplates = `
<xsl:template name="generalStyle">
  <style>body { font-family: Arial, sans-serif; color: #333; }</style>
</xsl:template>
<xsl:template name="bodyStyleCss">font-family: Arial, sans-serif; color: #333; margin: 0; padding: 0;</xsl:template>
<xsl:template name="head">
  <div class="letter-header" style="background:#eeeeee; box-sizing:border-box; display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:78px; padding:12px 10px; width:100%;">
    <strong style="color:#242424; font-size:24px; line-height:1.1;"><xsl:value-of select="notification_data/general_data/letter_name"/></strong>
    <span style="color:#242424; font-size:12px; white-space:nowrap;"><xsl:value-of select="notification_data/general_data/current_date"/></span>
  </div>
</xsl:template>
<xsl:template name="lastFooter">
  <div class="letter-footer" style="background:#444444; box-sizing:border-box; color:#ffffff; font-size:18px; font-weight:bold; margin-top:14px; padding:10px 12px; text-align:center; width:100%;"><xsl:value-of select="notification_data/organization_unit/name"/></div>
</xsl:template>`;

  function buildFallbackPreview(xmlText, state) {
    if (!state.emailBody) return '';
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, 'application/xml');
    const xslNamespace = 'http://www.w3.org/1999/XSL/Transform';
    // Interpret only the small set of instructions emitted by this editor.
    // This uses the same conditional markup as the exported email, including
    // removal of empty metadata rows, without requiring browser XSLT support.
    const blueprint = parser.parseFromString(`<preview xmlns:xsl="${xslNamespace}">${previewIncludeTemplates}<content><xsl:call-template name="head"/><div class="messageArea"><div class="messageBody">${renderEmailBody(state.emailBody, state)}</div></div><xsl:call-template name="lastFooter"/></content></preview>`, 'application/xml');
    if (xml.querySelector('parsererror') || blueprint.querySelector('parsererror')) return '';
    const templates = Array.from(blueprint.getElementsByTagNameNS(xslNamespace, 'template'));
    const output = document.createElement('div');
    output.style.fontFamily = 'Arial, sans-serif';
    output.style.color = '#333333';
    const evaluate = (expression, boolean = false) => {
      const result = xml.evaluate(`${boolean ? 'boolean' : 'string'}(${expression})`, xml, null,
        boolean ? XPathResult.BOOLEAN_TYPE : XPathResult.STRING_TYPE, null);
      return boolean ? result.booleanValue : result.stringValue;
    };
    function appendChildren(parent, source) {
      for (const node of source.childNodes) {
        if (node.nodeType === 3) {
          if (node.nodeValue.trim()) parent.append(document.createTextNode(node.nodeValue));
          continue;
        }
        if (node.nodeType !== 1) continue;
        if (node.namespaceURI === xslNamespace) {
          if (node.localName === 'text') parent.append(document.createTextNode(node.textContent));
          else if (node.localName === 'value-of') parent.append(document.createTextNode(evaluate(node.getAttribute('select'))));
          else if (node.localName === 'if' && evaluate(node.getAttribute('test'), true)) appendChildren(parent, node);
          else if (node.localName === 'choose') {
            const selected = Array.from(node.children).find(child => child.localName === 'otherwise'
              || (child.localName === 'when' && evaluate(child.getAttribute('test'), true)));
            if (selected) appendChildren(parent, selected);
          } else if (node.localName === 'attribute') {
            const value = document.createElement('span');
            appendChildren(value, node);
            if (node.getAttribute('name') === 'href') parent.setAttribute('href', value.textContent);
          } else if (node.localName === 'call-template') {
            const template = templates.find(item => item.getAttribute('name') === node.getAttribute('name'));
            if (template) appendChildren(parent, template);
          }
          continue;
        }
        if (!allowedTags.has(node.localName)) continue;
        const element = document.createElement(node.localName);
        for (const attribute of node.attributes) {
          if (['class', 'style', 'href'].includes(attribute.name)) {
            // XSL literal attributes double braces; HTML attributes use one.
            element.setAttribute(attribute.name, attribute.value.replace(/\{\{/g, '{').replace(/\}\}/g, '}'));
          }
        }
        appendChildren(element, node);
        parent.append(element);
      }
    }
    appendChildren(output, blueprint.querySelector('content'));
    return output.outerHTML;
  }

  window.letterModules = window.letterModules || {};
  window.letterModules['document-delivery-notification-letter'] = {
    previewFormat: 'email',
    stateFields: ['loginMethod', 'downloadLinkText', 'departmentEmail', 'emailBody'],
    trimFields: ['downloadLinkText', 'departmentEmail'],
    dependentFields: [],
    refreshFields: [],
    liveFields: [],
    sampleChangeFields: [],
    initializeQuestions,
    resetQuestions() { resetEditor?.(); },
    getValidationTarget(name) { return name === 'emailBody' ? emailEditor : null; },
    defaultEmailBody,
    metadataTokens,
    miscTokens,
    sanitizeTextStyle,
    fontSizes,
    colorPalette,
    colorPaletteGroups,
    normalizeColor,
    renderEmailBody,
    buildFallbackPreview,
    detectTemplateRegions,
    definition: {
      code: 'G',
      shortName: 'Document Delivery Notification Letter',
      almaLetter: 'Document Delivery Notification Letter',
      chunks: ['shell', 'real-template-file'],
      templateFile: defaultTemplateFile
    },
    previewSamples: {
      'document-delivery-notification': {
        label: 'Document Delivery Notification',
        file: './letters/document-delivery-notification-letter/sample-document-delivery-notification.xml'
      }
    },
    getAllowedPreviewSamples() {
      return ['document-delivery-notification'];
    },
    validateState(state) {
      if (!['local', 'saml', 'cas'].includes(state.loginMethod)) {
        return { fields: ['loginMethod'], message: 'Select your library’s login method.' };
      }
      if (!String(state.downloadLinkText ?? 'View Digital Item').trim()) {
        return { fields: ['downloadLinkText'], message: 'Enter the text to display for the download link.' };
      }
      if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(state.departmentEmail || '')) {
        return { fields: ['departmentEmail'], message: 'Enter a valid department email address.' };
      }
      if (!hasBodyContent(parseBody(state.emailBody))) {
        return { fields: ['emailBody'], message: 'Enter the text of your email message.' };
      }
      return null;
    },
    applyTemplateReplacements(templateText, state) {
      templateText = templateText.replace(/^[ \t]*<xsl:call-template name="senderReceiver"\s*\/>[ \t]*\r?\n(?:[ \t]*<!-- SenderReceiver\.xsl -->[ \t]*\r?\n)?/gm, '');
      const method = state.loginMethod;
      if (!['local', 'saml', 'cas'].includes(method)) return templateText;

      if (state.emailBody) {
        const body = /<div class="messageArea">[\s\S]*?(?=\s*<xsl:call-template name="lastFooter")/;
        if (!body.test(templateText)) throw new Error('Email message area was not found.');
        return templateText.replace(body, () => `<div class="messageArea"><div class="messageBody">${renderEmailBody(state.emailBody, state)}</div></div>`);
      }

      const allLinksCondition = "((notification_data/download_url_local != '' ) or (notification_data/download_url_saml != '') or (notification_data/download_url_cas != ''))";
      if (!templateText.includes(allLinksCondition)) throw new Error('Download link heading was not found.');
      let result = templateText.replace(allLinksCondition, `notification_data/download_url_${method} != ''`);
      if (state.downloadLinkText !== undefined) {
        const label = escapeXml(String(state.downloadLinkText).trim());
        result = result.replace(/@@click_here@@/g, () => `<xsl:text>${label}</xsl:text>`);
      }
      for (const otherMethod of ['local', 'saml', 'cas'].filter(value => value !== method)) {
        const block = new RegExp(`[ \\t]*<xsl:if test="notification_data/download_url_${otherMethod} != ''">[\\s\\S]*?<\\/xsl:if>[ \\t]*`, 'g');
        result = result.replace(block, '');
      }
      const signoff = '<td>@@sincerely@@<br />@@department@@</td>';
      if (!result.includes(signoff)) throw new Error('Department signoff was not found.');
      const email = escapeXml((state.departmentEmail || '').trim());
      result = result.replace(signoff, `<td>@@sincerely@@<br />@@department@@<br /><a href="mailto:${email}">${email}</a></td>`);
      return result;
    },
    buildPreviewSafeXsl(xslText) {
      return xslText
        .replace(/<xsl:include href="[^"]+"\s*\/>\s*/g, '')
        .replace('<xsl:template match="/">', `${previewIncludeTemplates}\n<xsl:template match="/">`);
    }
  };
}());
