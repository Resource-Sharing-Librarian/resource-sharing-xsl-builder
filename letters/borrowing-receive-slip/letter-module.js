// Keep this letter's rules local: changes here must not change another letter.
(function registerLetter() {
function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function removeSectionByPattern(templateText, pattern) {
  return templateText.replace(pattern, '');
}

function applyExternalIdChoice(templateText, state) {
  if (state.includeExternalId === 'yes') {
    return templateText;
  }

  return removeSectionByPattern(
    templateText,
    /[ \t]*<!-- BEGIN OPTIONAL EXTERNAL ID -->[\s\S]*?<!-- END OPTIONAL EXTERNAL ID -->[^\S\r\n]*/g
  );
}

function applyCreateDateChoice(templateText, state) {
  const createDatePattern = /[ \t]*<!-- BEGIN OPTIONAL CREATE DATE -->[\s\S]*?<!-- END OPTIONAL CREATE DATE -->[^\S\r\n]*/;

  if (state.includeCreateDate === 'no') {
    return removeSectionByPattern(templateText, createDatePattern);
  }

  return templateText;
}

function applyCreateDateFormat(templateText, state) {
    return templateText.replaceAll('@@CREATE_DATE_FORMAT@@', state.createDateFormat || 'numerical');
  }

function applyBorrowingReceivePatronIdChoice(templateText, state) {
    const patronIdPattern = /[ \t]*<!-- BEGIN OPTIONAL PATRON ID -->[\s\S]*?<!-- END OPTIONAL PATRON ID -->[^\S\r\n]*/;

    if (state.includePatronId === 'no') {
      return removeSectionByPattern(templateText, patronIdPattern);
    }

    return templateText;
  }

function buildCustomMessageBlock(state) {
    const lines = (state.customMessageText || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

  const content = lines
    .map((line, index) => `${index > 0 ? '                        <br />\n' : ''}                        ${escapeXml(line)}`)
    .join('');

    return [
      '                    <!-- BEGIN OPTIONAL CUSTOM MESSAGE -->',
      '                    <xsl:call-template name="spacer" />',
      '                    <tr>',
      '                      <td style="width:350px;">',
      content,
      '                      </td>',
    '                    </tr>',
    '                    <xsl:call-template name="spacer" />',
    '                    <!-- END OPTIONAL CUSTOM MESSAGE -->'
  ].join('\n');
}

function applyCustomMessageChoice(templateText, state) {
  const customMessagePattern = /[ \t]*<!-- BEGIN OPTIONAL CUSTOM MESSAGE -->[\s\S]*?<!-- END OPTIONAL CUSTOM MESSAGE -->[^\S\r\n]*/g;

  if (state.includeCustomMessage !== 'yes') {
    return removeSectionByPattern(templateText, customMessagePattern);
  }

  return templateText.replace(customMessagePattern, `${buildCustomMessageBlock(state)}\n`);
}

function applyNoteAreaChoice(templateText, state) {
  const notePattern = /[ \t]*<!-- BEGIN OPTIONAL NOTE AREA -->[\s\S]*?<!-- END OPTIONAL NOTE AREA -->[^\S\r\n]*/;

  if (state.noteAreaType === 'none') {
    return removeSectionByPattern(templateText, notePattern);
  }

  if (state.noteAreaType === 'checkboxes') {
    const checkboxRows = [
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Binding Issues</b></td>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Writing</b></td>',
        '                      </tr>',
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Cover/Spine Issues</b></td>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Liquid/Stained</b></td>',
        '                      </tr>',
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Missing CD/DVD</b></td>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Other</b></td>',
        '                      </tr>'
      ];

    const checkboxBlock = [
      '                    <!-- BEGIN OPTIONAL NOTE AREA -->',
      '                    <tr>',
      '                      <td><b><span style="text-decoration:underline;">Item Condition Report:</span></b></td>',
      '                    </tr>',
      '                    <table cellspacing="0" cellpadding="5" border="0" style="width:350px; max-width:350px; table-layout:fixed; border-collapse:collapse;">',
      ...checkboxRows,
      '                    </table>',
      '                    <xsl:call-template name="spacer" />',
      '                    <!-- END OPTIONAL NOTE AREA -->'
    ].join('\n');

    return templateText.replace(notePattern, checkboxBlock);
  }

  return templateText;
}

function applyMetadataSelection(templateText, state) {
  const allMetadataOptions = [
  "title",
  "author",
  "publication-date",
  "volume",
  "issue",
  "publisher",
  "place-of-publication",
  "oclc-number",
  "part",
  "request-note",
  "isbn"
];
  const selectedMetadata = new Set(state.metadataOptions || []);
  let output = templateText;

  allMetadataOptions.forEach((option) => {
    if (selectedMetadata.has(option)) {
      return;
    }

    const pattern = new RegExp(
      `[ \\t]*<!-- BEGIN METADATA: ${escapeRegex(option)} -->[\\s\\S]*?<!-- END METADATA: ${escapeRegex(option)} -->[^\\S\\r\\n]*`,
      'g'
    );

    output = removeSectionByPattern(output, pattern);
  });

  return output;
}

function applyAlmaConfiguredLogoChoice(templateText, state) {
  if (state.includeLogo !== 'alma-logo') {
    return templateText;
  }

  const almaLogoTemplate = [
    '  <xsl:template name="print-library-logo">',
    '    <table border="0" cellspacing="0" cellpadding="0" style="width:350px; max-width:350px; margin:0; border-collapse:collapse;">',
    '      <tr><td height="12">&#160;</td></tr>',
    '      <tr>',
    '        <td align="center" style="text-align:center; width:350px;">',
    '          <img src="cid:logo.jpg" alt="logo"/>',
    '        </td>',
    '      </tr>',
    '      <tr><td height="12">&#160;</td></tr>',
    '    </table>',
    '  </xsl:template>'
  ].join('\n');

  return templateText.replace(
    /\s*<xsl:template name="print-library-logo">[\s\S]*?<\/xsl:template>/,
    `\n${almaLogoTemplate}`
  );
}

window.letterModules = window.letterModules || {};
window.letterModules['borrowing-receive-slip'] = {
stateFields: ["includeExternalId","includeLogo","logoUrl","includePatronId","receiveSlipFormat","includeCreateDate","createDateFormat","noteAreaType","includeCustomMessage","customMessageText"],
trimFields: ["logoUrl"],
syncQuestions(state, fields) {
    const active = state.letterType === 'borrowing-receive-slip';

    for (const field of fields('logoUrl')) {
      const group = field.closest('[data-dependent-question], [data-letter-question]');
      const visible = active && group && !group.hidden && group.style.display !== 'none';
      field.required = Boolean(visible);
      if (!visible) field.value = '';
    }
  },
dependentFields: ["includeCreateDate","includeLogo","includeCustomMessage"],
refreshFields: ["includeExternalId","receiveSlipFormat","includePatronId","noteAreaType"],
liveFields: ["customMessageText","logoUrl"],
sampleChangeFields: [],
definition: {
  "code": "C",
  "shortName": "Borrowing Receive Slip",
  "almaLetter": "Resource Sharing Receive Slip Letter",
  "chunks": [
    "shell",
    "real-template-file"
  ],
  "templateFile": "./letters/borrowing-receive-slip/borrowing-receive-slip.xsl"
},
previewSamples: {
  "borrowing-receive-slip": {
    "label": "Borrowing Receive Slip",
    "file": "./letters/borrowing-receive-slip/sample-borrowing-receive-slip.xml"
  }
},
getAllowedPreviewSamples(state) { return ["borrowing-receive-slip"]; },
applyTemplateReplacements(templateText, state) {
  const logoUrl = state.includeLogo === 'yes' ? state.logoUrl : '';
  let output = templateText.replaceAll('@@LOGO_URL@@', logoUrl || '');
  output = applyAlmaConfiguredLogoChoice(output, state);
  output = applyCreateDateChoice(output, state);
  output = applyCreateDateFormat(output, state);
  output = applyBorrowingReceivePatronIdChoice(output, state);
  output = applyMetadataSelection(output, state);
  output = applyExternalIdChoice(output, state);
  output = applyNoteAreaChoice(output, state);
  output = applyCustomMessageChoice(output, state);
  return output.replaceAll('@@LAYOUT_CLASS@@', '');
},
isLandscapeBookWrap(state) { return state.receiveSlipFormat === 'book-wrap'; },
getTemplateFile(state) { return state.receiveSlipFormat === 'book-wrap' ? './letters/borrowing-receive-slip/borrowing-receive-book-wrap.xsl' : './letters/borrowing-receive-slip/borrowing-receive-slip.xsl'; }
};
}());
