// Keep this letter's rules local: changes here must not change another letter.
(function registerLetter() {
const DEFAULT_ACCESSIBILITY_STATEMENT = `<<Library>> is committed to accessibility. If you have any problems accessing this material, please contact the <<Accessibility Contact>> at <<Contact Phone>> or <<Contact Email>>.`;

const DEFAULT_COPYRIGHT_STATEMENT = `The copyright law of the United States (Title 17, United States Code), governs the making of photocopies or other reproductions of copyrighted material.
Under certain conditions specified in the law, libraries and archives are authorized to furnish a photocopy or other reproduction.
One of these specified conditions is that the photocopy or reproduction is not to be "used for any purpose other than private study, scholarship, or research."
If a user makes a request for, or later uses, a photocopy or reproduction for purposes in excess of "fair use," that user may be liable for copyright infringement.
This institution reserves the right to refuse to accept a copying order, if, in its judgment, fulfillment of the order would involve violation of copyright law.`;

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

function findAllLabelTableStarts(templateText) {
  return [...templateText.matchAll(/<table class="shippingLabel"/g)].map((match) => match.index);
}

function findLabelBlockFromStart(templateText, startIndex) {
  if (startIndex === -1 || startIndex == null) {
    return null;
  }

  const endCommentPattern = /<!-- ===== END SECTION 10B[^\n]*SHIPPING LABEL[^\n]*-->/g;
  endCommentPattern.lastIndex = startIndex;
  const endMatch = endCommentPattern.exec(templateText);

  if (!endMatch) {
    return null;
  }

  const blockEnd = endMatch.index + endMatch[0].length;
  return {
    start: startIndex,
    end: blockEnd,
    text: templateText.slice(startIndex, blockEnd)
  };
}

function removeLabelBlockAtIndex(templateText, startIndex) {
  const block = findLabelBlockFromStart(templateText, startIndex);

  if (!block) {
    return templateText;
  }

  return `${templateText.slice(0, block.start)}${templateText.slice(block.end)}`;
}

function applySelectedLabelChoice(templateText, state) {
  const labelStarts = findAllLabelTableStarts(templateText);

  if (state.labelChoice === 'shipping-label') {
    return removeLabelBlockAtIndex(templateText, labelStarts[1]);
  }

  if (state.labelChoice === 'return-label') {
    return removeLabelBlockAtIndex(templateText, labelStarts[0]);
  }

  if (state.labelChoice === 'both-labels') {
    return templateText;
  }

  return removeLabelBlockAtIndex(
    removeLabelBlockAtIndex(templateText, labelStarts[1]),
    labelStarts[0]
  );
}

function applyCreateDateChoice(templateText, state) {
  const createDatePattern = /[ \t]*<!-- BEGIN OPTIONAL CREATE DATE -->[\s\S]*?<!-- END OPTIONAL CREATE DATE -->[^\S\r\n]*/;

  if (state.includeCreateDate === 'no') {
    return removeSectionByPattern(templateText, createDatePattern);
  }

  return templateText;
}

function applyPartnerEmailChoice(templateText, state) {
  const partnerEmailPattern = /[ \t]*<!-- BEGIN OPTIONAL PARTNER EMAIL -->[\s\S]*?<!-- END OPTIONAL PARTNER EMAIL -->[^\S\r\n]*/;

  if (state.includePartnerEmail === 'no') {
    return removeSectionByPattern(templateText, partnerEmailPattern);
  }

  return templateText;
}

function applyCreateDateFormat(templateText, state) {
    return templateText.replaceAll('@@CREATE_DATE_FORMAT@@', state.createDateFormat || 'numerical');
  }

function formatAccessibilityPhoneNumber(phone) {
  const digits = (phone || '').replace(/\D/g, '');

  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  if (digits.length === 11 && digits.startsWith('1')) {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
  }

  return (phone || '').trim();
}

function resolveAccessibilityStatementTemplate(state) {
  if (state.accessibilityStatementMode === 'custom') {
    return state.accessibilityCustomStatementText || '';
  }

  const phone = formatAccessibilityPhoneNumber(state.accessibilityPhone);
  const email = (state.accessibilityEmail || '').trim();
  let statement = DEFAULT_ACCESSIBILITY_STATEMENT
    .replaceAll('<<Library>>', state.libraryName || 'Library Name')
    .replaceAll('<<Accessibility Contact>>', state.accessibilityContact || 'Accessibility Contact')
    .replaceAll('<<Contact Phone>>', phone)
    .replaceAll('<<Contact Email>>', email);

  if (!phone && email) {
    statement = statement.replace(/at\s+or\s+/g, 'at ');
  }

  if (phone && !email) {
    statement = statement.replace(/\s+or\s*\./g, '.');
  }

  if (!phone && !email) {
    statement = statement.replace(/\s+at\s*\.\s*$/g, '.');
  }

  return statement;
}

function hasValidAccessibilityContactInfo(state) {
  if (
    state.includeAccessibilityStatement !== 'yes'
    || state.accessibilityStatementMode !== 'default'
  ) {
    return true;
  }

  return Boolean((state.accessibilityPhone || '').trim() || (state.accessibilityEmail || '').trim());
}

function hasValidAccessibilityContactName(state) {
  if (
    state.includeAccessibilityStatement !== 'yes'
    || state.accessibilityStatementMode !== 'default'
  ) {
    return true;
  }

  return Boolean((state.accessibilityContact || '').trim());
}

function buildAccessibilityStatementBlock(state) {
  const email = (state.accessibilityEmail || '').trim();
  let resolvedStatement = resolveAccessibilityStatementTemplate(state);
  let escapedStatement = escapeXml(resolvedStatement);

  if (email) {
    const escapedEmail = escapeXml(email);
    const mailtoLink = `<a href="mailto:${escapedEmail}">${escapedEmail}</a>`;
    escapedStatement = escapedStatement.replaceAll(escapedEmail, mailtoLink);
  }

  const lines = escapedStatement
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const content = lines
    .map((line, index) => `${index > 0 ? '                          <br />\n' : ''}                          ${line}`)
    .join('');

  return [
    '                    <!-- ========================================================',
    '                         SECTION 11C - ACCESSIBILITY NOTICE',
    '                         ======================================================== -->',
    '                    <xsl:call-template name="spacer" />',
    '                    <tr>',
    '                      <td>',
    '                        <font size="1">',
    content,
    '                        </font>',
    '                      </td>',
    '                    </tr>',
    '                    <!-- ===== END SECTION 11C - ACCESSIBILITY NOTICE ===== -->'
  ].join('\n');
}

function applyAccessibilityStatementChoice(templateText, state) {
  const accessibilityPattern = /[ \t]*<!-- [=\s]*\r?\n[ \t]*SECTION 11C - ACCESSIBILITY NOTICE\r?\n[ \t]*[=\s]*-->[\s\S]*?<!-- ===== END SECTION 11C - ACCESSIBILITY NOTICE ===== -->[^\S\r\n]*/;
  const copyrightAnchor = '                    <!-- ========================================================\n                         SECTION 11D - COPYRIGHT NOTICE\n                         ======================================================== -->';

  let output = removeSectionByPattern(templateText, accessibilityPattern);

  if (state.includeAccessibilityStatement !== 'yes') {
    return output;
  }

  return output.replace(copyrightAnchor, `${buildAccessibilityStatementBlock(state)}\n${copyrightAnchor}`);
}

function buildCopyrightStatementBlock(copyrightText) {
  const lines = (copyrightText || DEFAULT_COPYRIGHT_STATEMENT)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const content = lines
    .map((line, index) => `${index > 0 ? '                          <br />\n' : ''}                          ${escapeXml(line)}`)
    .join('');

  return [
    '                    <!-- ========================================================',
    '                         SECTION 11D - COPYRIGHT NOTICE',
    '                         ======================================================== -->',
    '                    <xsl:call-template name="spacer" />',
    '                    <tr>',
    '                      <td>',
    '                        <font size="1">',
    content,
    '                        </font>',
    '                      </td>',
    '                    </tr>',
    '                    <!-- ===== END SECTION 11D - COPYRIGHT NOTICE ===== -->'
  ].join('\n');
}

function applyCopyrightStatementChoice(templateText, state) {
  const copyrightPattern = /[ \t]*<!-- [=\s]*\r?\n[ \t]*SECTION 11D - COPYRIGHT NOTICE\r?\n[ \t]*[=\s]*-->[\s\S]*?<!-- ===== END SECTION 11D - COPYRIGHT NOTICE ===== -->[^\S\r\n]*/;

  if (state.includeCopyrightStatement === 'no') {
    return removeSectionByPattern(templateText, copyrightPattern);
  }

  if (state.includeCopyrightStatement === 'yes') {
    return templateText.replace(copyrightPattern, `${buildCopyrightStatementBlock(state.copyrightStatementText)}\n`);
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

function applyExternalIdChoice(templateText, state) {
  if (state.includeExternalId === 'yes') return templateText;
  return removeSectionByPattern(templateText, /[ \t]*<!-- BEGIN OPTIONAL EXTERNAL ID -->[\s\S]*?<!-- END OPTIONAL EXTERNAL ID -->[^\S\r\n]*/g);
}

function applyMetadataSelection(templateText, state) {
  const allMetadataOptions = [
  "title",
  "author",
  "publication-date",
  "volume",
  "issue",
  "pages",
  "publisher",
  "place-of-publication",
  "oclc-number",
  "request-note",
  "edition",
  "isbn",
  "chapter-title",
  "chapter-author",
  "chapter-number",
  "journal-title",
  "article-title",
  "issn"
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

function applyLayoutClass(templateText, state) {
  const usesSplitLayout = shouldUseSectionSplitLayout(state) || shouldUseDigitalSectionSplitLayout(state);
  return templateText.replaceAll('@@LAYOUT_CLASS@@', usesSplitLayout ? 'section-split-layout' : '');
}

const PHYSICAL_SPLIT_ELIGIBLE_METADATA = new Set([
  'title',
  'author',
  'publication-date',
  'volume',
  'issue',
  'pages',
  'publisher',
  'place-of-publication',
  'oclc-number',
  'request-note',
  'requester-email',
  'edition',
  'isbn'
]);

const DIGITAL_SPLIT_ELIGIBLE_METADATA = new Set([
  'title',
  'author',
  'publication-date',
  'volume',
  'issue',
  'pages',
  'publisher',
  'place-of-publication',
  'oclc-number',
  'request-note',
  'journal-title',
  'article-title',
  'issn',
  'chapter-number',
  'chapter-title',
  'chapter-author'
]);

function shouldUseSectionSplitLayout(state) {
  const metadataCount = (state.metadataOptions || []).filter((option) => PHYSICAL_SPLIT_ELIGIBLE_METADATA.has(option)).length + (state.includeExternalId === 'yes' ? 1 : 0);
  const hasCheckboxConditionReport = state.noteAreaType === 'checkboxes';
  const hasBothLabels = state.labelChoice === 'both-labels';
  const labelsTriggerSplit = state.libraryGroup !== 'california-state-university';

  return (hasBothLabels || (((state.labelChoice !== '' && state.labelChoice !== 'no-label') && labelsTriggerSplit) || state.includeCustomMessage === 'yes'))
    && (hasBothLabels || metadataCount >= 8 || hasCheckboxConditionReport || state.includeCustomMessage === 'yes');
}

function shouldUseDigitalSectionSplitLayout(state) {
  const metadataCount = (state.metadataOptions || []).filter((option) => DIGITAL_SPLIT_ELIGIBLE_METADATA.has(option)).length + (state.includeExternalId === 'yes' ? 1 : 0);

  return (metadataCount > 5 || state.includeCustomMessage === 'yes');
}

function extractSelectedPhysicalLabelBlock(templateText) {
  const blocks = findAllLabelTableStarts(templateText)
    .map((startIndex) => findLabelBlockFromStart(templateText, startIndex))
    .filter(Boolean);

  if (!blocks.length) {
    return {
      labelBlocks: [],
      templateWithoutLabel: templateText
    };
  }

  return {
    labelBlocks: blocks.map((block) => block.text),
    templateWithoutLabel: blocks
      .slice()
      .sort((a, b) => b.start - a.start)
      .reduce((output, block) => `${output.slice(0, block.start)}${output.slice(block.end)}`, templateText)
  };
}

function extractOptionalNoteAreaBlock(templateText) {
  const notePattern = /[ \t]*<!-- BEGIN OPTIONAL NOTE AREA -->[\s\S]*?<!-- END OPTIONAL NOTE AREA -->[^\S\r\n]*/;
  const match = templateText.match(notePattern);

  if (!match) {
    return {
      noteBlock: '',
      templateWithoutNote: templateText
    };
  }

  return {
    noteBlock: match[0],
    templateWithoutNote: templateText.replace(notePattern, '')
  };
}

function extractOptionalCustomMessageBlock(templateText) {
  const customMessagePattern = /[ \t]*<!-- BEGIN OPTIONAL CUSTOM MESSAGE -->[\s\S]*?<!-- END OPTIONAL CUSTOM MESSAGE -->[^\S\r\n]*/;
  const match = templateText.match(customMessagePattern);

  if (!match) {
    return {
      customMessageBlock: '',
      templateWithoutCustomMessage: templateText
    };
  }

  return {
    customMessageBlock: match[0],
    templateWithoutCustomMessage: templateText.replace(customMessagePattern, '')
  };
}

function buildSplitSideNoteBlock(state) {
  if (state.noteAreaType === 'none') {
    return '';
  }

  if (state.noteAreaType === 'checkboxes') {
    return [
      '                          <div style="width:350px; min-width:350px; max-width:350px;">',
      '                            <b><span style="text-decoration:underline;">Item Condition Report:</span></b>',
      '                          </div>',
      '                          <table cellspacing="0" cellpadding="5" border="0" style="width:350px; min-width:350px; max-width:350px; table-layout:fixed; border-collapse:collapse;">',
      '                            <tr>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Binding Issues</b></td>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Writing</b></td>',
      '                            </tr>',
      '                            <tr>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Cover/Spine Issues</b></td>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Liquid/Stained</b></td>',
      '                            </tr>',
      '                            <tr>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Missing CD/DVD</b></td>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Other</b></td>',
      '                            </tr>',
      '                          </table>',
      '                          <div style="height:12px;"></div>'
    ].join('\n');
  }

  return [
    '                          <div style="width:350px; min-width:350px; max-width:350px;">',
    '                            <b>Note:</b>',
    '                            <div style="display:block; width:350px; border-bottom:1px solid #000; height:14px;"></div>',
    '                          </div>',
    '                          <div style="height:12px;"></div>'
  ].join('\n');
}

function normalizeMovedLabelBlock(labelBlock) {
  if (!labelBlock) {
    return '';
  }

  return labelBlock
    .replace(/<tr>\s*<tr>/g, '<tr>')
    .replace(/<\/tr>\s*<\/tr>/g, '</tr>')
    .replace(
      /<table class="shippingLabel"/,
      '<table class="shippingLabel" style="width:336px; min-width:336px; max-width:336px; table-layout:fixed; border-collapse:collapse;"'
    )
    .replace(
      /<td style="font-size:12px;">/,
      '<td style="font-size:12px; overflow-wrap:normal; word-break:normal; hyphens:none;">'
    )
    .replace(
      /style="font-size:(14|16)px;width:350px"/g,
      'style="font-size:$1px;width:336px; overflow-wrap:normal; word-break:normal; hyphens:none;"'
    );
}

function buildMovedPhysicalLabelBlocks(state, labelBlocks) {
  if (!labelBlocks.length) {
    return '';
  }

  const normalizedBlocks = labelBlocks.map((labelBlock) => normalizeMovedLabelBlock(labelBlock));

  if (state.labelChoice === 'both-labels' && normalizedBlocks.length >= 2) {
    return [
      '<div style="width:336px; min-width:336px; max-width:336px; font-weight:bold;">---Shipping Label---</div>',
      '<div style="height:6px;"></div>',
      normalizedBlocks[0],
      '<div style="height:28px;"></div>',
      '<div style="width:336px; min-width:336px; max-width:336px; font-weight:bold;">---Return Label---</div>',
      '<div style="height:6px;"></div>',
      normalizedBlocks[1]
    ].join('\n');
  }

  if (state.labelChoice === 'shipping-label') {
    return [
      '<div style="width:336px; min-width:336px; max-width:336px; font-weight:bold;">---Shipping Label---</div>',
      '<div style="height:6px;"></div>',
      normalizedBlocks[0]
    ].join('\n');
  }

  if (state.labelChoice === 'return-label') {
    return [
      '<div style="width:336px; min-width:336px; max-width:336px; font-weight:bold;">---Return Label---</div>',
      '<div style="height:6px;"></div>',
      normalizedBlocks[0]
    ].join('\n');
  }

  return normalizedBlocks.join('\n');
}

function extractSection08Block(templateText) {
  const pattern = /[ \t]*<!-- ===== BEGIN SECTION 08 - PARTNER\/POD\/LOGO ===== -->[\s\S]*?<!-- ===== END SECTION 08 - PARTNER\/POD\/LOGO ===== -->[^\S\r\n]*/;
  const match = templateText.match(pattern);

  if (!match) {
    return {
      sectionBlock: '',
      templateWithoutSection: templateText
    };
  }

  return {
    sectionBlock: match[0],
    templateWithoutSection: templateText.replace(pattern, '')
  };
}

function wrapSection08ForDigital(sectionBlock) {
  if (!sectionBlock) {
    return '';
  }

  return [
    `                <xsl:if test="notification_data/incoming_request/format != 'PHYSICAL'">`,
    sectionBlock.trim(),
    '                </xsl:if>'
  ].join('\n');
}

function extractPhysicalSectionBlock(templateText) {
  const pattern = /[ \t]*<!-- ===== BEGIN SECTION 10 - PHYSICAL ===== -->[\s\S]*?<!-- ===== END SECTION 10 - PHYSICAL ===== -->[^\S\r\n]*/;
  const match = templateText.match(pattern);

  if (!match) {
    return {
      physicalSectionBlock: '',
      templateWithoutPhysicalSection: templateText
    };
  }

  return {
    physicalSectionBlock: match[0],
    templateWithoutPhysicalSection: templateText.replace(pattern, '')
  };
}

function extractDigitalSectionBlock(templateText) {
  const pattern = /[ \t]*<!-- ===== BEGIN SECTION 11 - DIGITAL ===== -->[\s\S]*?<!-- ===== END SECTION 11 - DIGITAL ===== -->[^\S\r\n]*/;
  const match = templateText.match(pattern);

  if (!match) {
    return {
      digitalSectionBlock: '',
      templateWithoutDigitalSection: templateText
    };
  }

  return {
    digitalSectionBlock: match[0],
    templateWithoutDigitalSection: templateText.replace(pattern, '')
  };
}

function mapPhysicalSectionBlock(templateText, mapper) {
  const { physicalSectionBlock } = extractPhysicalSectionBlock(templateText);

  if (!physicalSectionBlock) {
    return templateText;
  }

  const updatedBlock = mapper(physicalSectionBlock);
  return updatedBlock === physicalSectionBlock
    ? templateText
    : templateText.replace(physicalSectionBlock, updatedBlock);
}

function mapDigitalSectionBlock(templateText, mapper) {
  const { digitalSectionBlock } = extractDigitalSectionBlock(templateText);

  if (!digitalSectionBlock) {
    return templateText;
  }

  const updatedBlock = mapper(digitalSectionBlock);
  return updatedBlock === digitalSectionBlock
    ? templateText
    : templateText.replace(digitalSectionBlock, updatedBlock);
}

function applyPullSlipPhysicalSectionCustomizations(templateText, state) {
  return mapPhysicalSectionBlock(templateText, (physicalSectionBlock) => {
    let output = physicalSectionBlock;
    output = applyMetadataSelection(output, state);
    output = applyNoteAreaChoice(output, state);
    output = applyCustomMessageChoice(output, state);
    output = applySelectedLabelChoice(output, state);
    return output;
  });
}

function applyPullSlipDigitalSectionCustomizations(templateText, state) {
  return mapDigitalSectionBlock(templateText, (digitalSectionBlock) => {
    let output = digitalSectionBlock;
    output = applyMetadataSelection(output, state);
    output = applyCustomMessageChoice(output, state);
    output = applyDigitalBarcodePlacementChoice(output, state);
    output = applyAccessibilityStatementChoice(output, state);
    output = applyCopyrightStatementChoice(output, state);
    output = moveDigitalStatementsBelowMetadata(output, state);
    return output;
  });
}

function getCsuCourierRouteCondition() {
  return [
    "notification_data/pod_name = 'California State Network'",
    "notification_data/pod_name = 'West Coast Courier Pod'",
    "notification_data/pod_name = 'West Coast Pending Pod'",
    "contains(notification_data/group_qualifier, '01STMARYSCA')",
    "notification_data/partner_name = 'Bakersfield'",
    "notification_data/partner_name = 'Channel Islands'",
    "notification_data/partner_name = 'Chico'",
    "notification_data/partner_name = 'Dominguez Hills'",
    "notification_data/partner_name = 'East Bay'",
    "notification_data/partner_name = 'Fresno'",
    "notification_data/partner_name = 'Fullerton'",
    "notification_data/partner_name = 'Humboldt'",
    "notification_data/partner_name = 'Long Beach'",
    "notification_data/partner_name = 'Los Angeles'",
    "notification_data/partner_name = 'Maritime Academy'",
    "notification_data/partner_name = 'Monterey Bay'",
    "notification_data/partner_name = 'Moss Landing'",
    "notification_data/partner_name = 'California State University Moss Landing Marine Laboratories - MLML/MBARI Research Library'",
    "notification_data/partner_name = 'California State University Moss Landing Marine Laboratories Library'",
    "notification_data/partner_name = 'Northridge'",
    "notification_data/partner_name = 'Pomona'",
    "notification_data/partner_name = 'Sacramento'",
    "notification_data/partner_name = 'San Bernardino'",
    "notification_data/partner_name = 'San Diego'",
    "notification_data/partner_name = 'San Francisco'",
    "notification_data/partner_name = 'San Jose'",
    "notification_data/partner_name = 'San Luis Obispo'",
    "notification_data/partner_name = 'San Marcos'",
    "notification_data/partner_name = 'Sonoma'",
    "notification_data/partner_name = 'Stanislaus'"
  ].join('\n                        or ');
}

function buildCsuLoanedToBlock() {
  return [
    '<xsl:variable name="csuLoanedToImage">',
    '  <xsl:choose>',
    `    <xsl:when test="notification_data/partner_name='CSU Bakersfield - CSUB Library' or notification_data/partner_name='Bakersfield' or notification_data/incoming_request/borrowing_institution='California State Univ Bakersfield'">https://ispiecsu.files.wordpress.com/2023/03/bakersfield.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, Channel Islands - John Spoor Broome Library' or notification_data/partner_name='Channel Islands' or notification_data/incoming_request/borrowing_institution='California State Univ Channel Islands'">https://ispiecsu.files.wordpress.com/2023/03/channel-islands.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='CSU, Chico - Meriam Library' or notification_data/partner_name='Chico' or notification_data/incoming_request/borrowing_institution='California State University, Chico'">https://ispiecsu.files.wordpress.com/2023/03/chico-2.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, Dominguez Hills - University Library' or notification_data/partner_name='Dominguez Hills' or notification_data/incoming_request/borrowing_institution='CSU Dominguez Hills'">https://ispiecsu.files.wordpress.com/2023/03/dominguez-hills.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, East Bay - Hayward' or notification_data/partner_name='East Bay' or notification_data/incoming_request/borrowing_institution='California State Univ., East Bay'">https://ispiecsu.files.wordpress.com/2023/03/east-bay.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='Fresno State - FRESNO STATE MAIN' or notification_data/partner_name='Fresno' or notification_data/incoming_request/borrowing_institution='California State University Fresno'">https://ispiecsu.files.wordpress.com/2023/03/fresno-1.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, Fullerton - Pollak Library' or notification_data/partner_name='Fullerton' or notification_data/incoming_request/borrowing_institution='California State Univ., Fullerton'">https://ispiecsu.files.wordpress.com/2023/03/fullerton-23.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='Cal Poly Humboldt - Humboldt State University Library' or notification_data/partner_name='Humboldt' or notification_data/incoming_request/borrowing_institution='Humboldt State University'">https://ispiecsu.files.wordpress.com/2023/03/humboldt.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, Long Beach - University Library' or notification_data/partner_name='Long Beach' or notification_data/incoming_request/borrowing_institution='California State Univ., Long Beach'">https://ispiecsu.files.wordpress.com/2023/03/long-beach.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, Los Angeles - John F Kennedy Memorial Library' or notification_data/partner_name='Los Angeles' or notification_data/incoming_request/borrowing_institution='CSU Los Angeles'">https://ispiecsu.files.wordpress.com/2023/03/los-angeles.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='Cal Maritime - California Maritime Academy Library' or notification_data/partner_name='Maritime Academy' or notification_data/incoming_request/borrowing_institution='California State Univ Maritime'">https://ispiecsu.files.wordpress.com/2023/03/maritime.jpg</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, Monterey Bay - CSU Monterey Bay Library' or notification_data/partner_name='Monterey Bay' or notification_data/incoming_request/borrowing_institution='California State Univ Monterey Bay'">https://ulmsguide.calstate.edu/sites/default/files/styles/large/public/2025-04/Monterey%20Bay.png?itok=oAtRrLXz</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, Northridge - Interlibrary Loan' or notification_data/partner_name='Northridge' or notification_data/incoming_request/borrowing_institution='California State Univ., Northridge'">https://ispiecsu.files.wordpress.com/2023/03/northridge-2.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State Polytechnic University Pomona - Cal Poly Pomona University Library' or notification_data/partner_name='Pomona' or notification_data/incoming_request/borrowing_institution='California State Polytechnic Univ., Pomona'">https://ispiecsu.files.wordpress.com/2023/03/pomona.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='Sacramento State - University Library' or notification_data/partner_name='Sacramento' or notification_data/incoming_request/borrowing_institution='California State University, Sacramento'">https://ispiecsu.files.wordpress.com/2023/03/sacramento.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, San Bernardino' or notification_data/partner_name='San Bernardino' or notification_data/incoming_request/borrowing_institution='California State University, San Bernardino'">https://ispiecsu.files.wordpress.com/2023/03/csusb_logo_23pt.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='San Diego State University Library - SDSU Library' or notification_data/partner_name='San Diego' or notification_data/incoming_request/borrowing_institution='San Diego State University'">https://ispiecsu.files.wordpress.com/2023/03/san-diego.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='San Francisco State University - Main Library' or notification_data/partner_name='San Francisco' or notification_data/incoming_request/borrowing_institution='San Francisco State Univ.'">https://ispiecsu.files.wordpress.com/2023/03/san-francisco.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='San Jose State University - SJSU Library' or notification_data/partner_name='San Jose' or notification_data/incoming_request/borrowing_institution='San Jose State University'">https://ispiecsu.files.wordpress.com/2023/03/san-jose-2.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='Cal Poly University San Luis Obispo - Robert E. Kennedy Library' or notification_data/partner_name='San Luis Obispo' or notification_data/incoming_request/borrowing_institution='California Polytechnic State Univ, San Luis Obispo'">https://ispiecsu.files.wordpress.com/2023/03/san-luis-obispo-2.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University San Marcos - Library' or notification_data/partner_name='San Marcos' or notification_data/incoming_request/borrowing_institution='Calif State Univ., San Marcos'">https://ispiecsu.files.wordpress.com/2023/03/san-marcos.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='Sonoma State University - University Library' or notification_data/partner_name='Sonoma' or notification_data/incoming_request/borrowing_institution='Sonoma State University'">https://ispiecsu.files.wordpress.com/2023/03/sonoma-1.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University, Stanislaus - CSU Stanislaus Library' or notification_data/partner_name='Stanislaus' or notification_data/incoming_request/borrowing_institution='California State University, Stanislaus'">https://ispiecsu.files.wordpress.com/2023/03/stanislaus-1.png</xsl:when>`,
    `    <xsl:when test="notification_data/partner_name='California State University Moss Landing Marine Laboratories - MLML/MBARI Research Library' or notification_data/partner_name='Moss Landing'">https://ispiecsu.files.wordpress.com/2023/03/moss-landing.png</xsl:when>`,
    '    <xsl:otherwise />',
    '  </xsl:choose>',
    '</xsl:variable>',
    '<div style="height:30px;"></div>',
    '<div style="width:336px; min-width:336px; max-width:336px; text-align:center; font-weight:bold;">---Loaned To---</div>',
    '<div style="height:6px;"></div>',
    '<xsl:if test="normalize-space($csuLoanedToImage) != \'\'">',
    '  <div style="width:336px; min-width:336px; max-width:336px; text-align:center;">',
    '    <img src="{$csuLoanedToImage}" alt="Loaned To Logo" style="display:block; margin:0 auto; max-height:110px; max-width:336px;" />',
    '  </div>',
    '</xsl:if>'
  ].join('\n');
}

function buildCsuProvidedByBlock(state, useSplitLayout) {
  const sharedLogoMarkup = useSplitLayout
    ? [
        '<div style="width:336px; min-width:336px; max-width:336px; text-align:center; font-weight:bold;">---Provided By---</div>',
        '<div style="height:6px;"></div>',
        '<div style="width:336px; min-width:336px; max-width:336px; text-align:center;">',
        `  <img src="${escapeHtml(state.logoUrl || '')}" alt="Provided By Logo" style="display:block; margin:0 auto; max-height:110px; max-width:336px;" />`,
        '</div>',
        buildCsuLoanedToBlock()
      ].join('\n')
    : [
        '<tr>',
        '  <td style="width:350px; text-align:center;">',
        '    <div style="width:350px; max-width:350px; text-align:center; font-weight:bold;">---Provided By---</div>',
        '    <div style="height:6px;"></div>',
        `    <img src="${escapeHtml(state.logoUrl || '')}" alt="Provided By Logo" style="display:block; margin:0 auto; max-height:110px; max-width:350px;" />`,
        '    <xsl:variable name="csuLoanedToImage">',
        '      <xsl:choose>',
        "        <xsl:when test=\"notification_data/partner_name='CSU Bakersfield - CSUB Library' or notification_data/partner_name='Bakersfield' or notification_data/incoming_request/borrowing_institution='California State Univ Bakersfield'\">https://ispiecsu.files.wordpress.com/2023/03/bakersfield.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, Channel Islands - John Spoor Broome Library' or notification_data/partner_name='Channel Islands' or notification_data/incoming_request/borrowing_institution='California State Univ Channel Islands'\">https://ispiecsu.files.wordpress.com/2023/03/channel-islands.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='CSU, Chico - Meriam Library' or notification_data/partner_name='Chico' or notification_data/incoming_request/borrowing_institution='California State University, Chico'\">https://ispiecsu.files.wordpress.com/2023/03/chico-2.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, Dominguez Hills - University Library' or notification_data/partner_name='Dominguez Hills' or notification_data/incoming_request/borrowing_institution='CSU Dominguez Hills'\">https://ispiecsu.files.wordpress.com/2023/03/dominguez-hills.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, East Bay - Hayward' or notification_data/partner_name='East Bay' or notification_data/incoming_request/borrowing_institution='California State Univ., East Bay'\">https://ispiecsu.files.wordpress.com/2023/03/east-bay.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='Fresno State - FRESNO STATE MAIN' or notification_data/partner_name='Fresno' or notification_data/incoming_request/borrowing_institution='California State University Fresno'\">https://ispiecsu.files.wordpress.com/2023/03/fresno-1.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, Fullerton - Pollak Library' or notification_data/partner_name='Fullerton' or notification_data/incoming_request/borrowing_institution='California State Univ., Fullerton'\">https://ispiecsu.files.wordpress.com/2023/03/fullerton-23.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='Cal Poly Humboldt - Humboldt State University Library' or notification_data/partner_name='Humboldt' or notification_data/incoming_request/borrowing_institution='Humboldt State University'\">https://ispiecsu.files.wordpress.com/2023/03/humboldt.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, Long Beach - University Library' or notification_data/partner_name='Long Beach' or notification_data/incoming_request/borrowing_institution='California State Univ., Long Beach'\">https://ispiecsu.files.wordpress.com/2023/03/long-beach.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, Los Angeles - John F Kennedy Memorial Library' or notification_data/partner_name='Los Angeles' or notification_data/incoming_request/borrowing_institution='CSU Los Angeles'\">https://ispiecsu.files.wordpress.com/2023/03/los-angeles.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='Cal Maritime - California Maritime Academy Library' or notification_data/partner_name='Maritime Academy' or notification_data/incoming_request/borrowing_institution='California State Univ Maritime'\">https://ispiecsu.files.wordpress.com/2023/03/maritime.jpg</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, Monterey Bay - CSU Monterey Bay Library' or notification_data/partner_name='Monterey Bay' or notification_data/incoming_request/borrowing_institution='California State Univ Monterey Bay'\">https://ulmsguide.calstate.edu/sites/default/files/styles/large/public/2025-04/Monterey%20Bay.png?itok=oAtRrLXz</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, Northridge - Interlibrary Loan' or notification_data/partner_name='Northridge' or notification_data/incoming_request/borrowing_institution='California State Univ., Northridge'\">https://ispiecsu.files.wordpress.com/2023/03/northridge-2.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State Polytechnic University Pomona - Cal Poly Pomona University Library' or notification_data/partner_name='Pomona' or notification_data/incoming_request/borrowing_institution='California State Polytechnic Univ., Pomona'\">https://ispiecsu.files.wordpress.com/2023/03/pomona.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='Sacramento State - University Library' or notification_data/partner_name='Sacramento' or notification_data/incoming_request/borrowing_institution='California State University, Sacramento'\">https://ispiecsu.files.wordpress.com/2023/03/sacramento.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, San Bernardino' or notification_data/partner_name='San Bernardino' or notification_data/incoming_request/borrowing_institution='California State University, San Bernardino'\">https://ispiecsu.files.wordpress.com/2023/03/csusb_logo_23pt.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='San Diego State University Library - SDSU Library' or notification_data/partner_name='San Diego' or notification_data/incoming_request/borrowing_institution='San Diego State University'\">https://ispiecsu.files.wordpress.com/2023/03/san-diego.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='San Francisco State University - Main Library' or notification_data/partner_name='San Francisco' or notification_data/incoming_request/borrowing_institution='San Francisco State Univ.'\">https://ispiecsu.files.wordpress.com/2023/03/san-francisco.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='San Jose State University - SJSU Library' or notification_data/partner_name='San Jose' or notification_data/incoming_request/borrowing_institution='San Jose State University'\">https://ispiecsu.files.wordpress.com/2023/03/san-jose-2.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='Cal Poly University San Luis Obispo - Robert E. Kennedy Library' or notification_data/partner_name='San Luis Obispo' or notification_data/incoming_request/borrowing_institution='California Polytechnic State Univ, San Luis Obispo'\">https://ispiecsu.files.wordpress.com/2023/03/san-luis-obispo-2.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University San Marcos - Library' or notification_data/partner_name='San Marcos' or notification_data/incoming_request/borrowing_institution='Calif State Univ., San Marcos'\">https://ispiecsu.files.wordpress.com/2023/03/san-marcos.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='Sonoma State University - University Library' or notification_data/partner_name='Sonoma' or notification_data/incoming_request/borrowing_institution='Sonoma State University'\">https://ispiecsu.files.wordpress.com/2023/03/sonoma-1.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University, Stanislaus - CSU Stanislaus Library' or notification_data/partner_name='Stanislaus' or notification_data/incoming_request/borrowing_institution='California State University, Stanislaus'\">https://ispiecsu.files.wordpress.com/2023/03/stanislaus-1.png</xsl:when>",
        "        <xsl:when test=\"notification_data/partner_name='California State University Moss Landing Marine Laboratories - MLML/MBARI Research Library' or notification_data/partner_name='Moss Landing'\">https://ispiecsu.files.wordpress.com/2023/03/moss-landing.png</xsl:when>",
        '        <xsl:otherwise />',
        '      </xsl:choose>',
        '    </xsl:variable>',
        '    <div style="height:30px;"></div>',
        '    <div style="width:350px; max-width:350px; text-align:center; font-weight:bold;">---Loaned To---</div>',
        '    <div style="height:6px;"></div>',
        '    <xsl:if test="normalize-space($csuLoanedToImage) != \'\'">',
        '      <img src="{$csuLoanedToImage}" alt="Loaned To Logo" style="display:block; margin:0 auto; max-height:110px; max-width:350px;" />',
        '    </xsl:if>',
        '  </td>',
        '</tr>'
      ].join('\n');

  return sharedLogoMarkup;
}

function applyFulIncomingCsuPodLogo(templateText, state) {
  if (
    state.libraryGroup !== 'california-state-university'
    || state.includeLogo !== 'yes'
  ) {
    return templateText;
  }

  const csuPodLogoTemplate = [
    '  <xsl:template name="print-library-logo">',
    '    <xsl:variable name="podName" select="normalize-space(notification_data/pod_name)" />',
    '    <xsl:variable name="logo">',
    '      <xsl:choose>',
    "        <xsl:when test=\"$podName='California State Network'\">https://ispiecsu.files.wordpress.com/2023/03/csu-plus-small.png</xsl:when>",
    "        <xsl:when test=\"$podName='West Coast Courier Pod' or $podName='West Coast Pending Pod'\">https://ispiecsu.files.wordpress.com/2023/08/west-coast-small-3.png</xsl:when>",
    `        <xsl:otherwise>${escapeHtml(state.logoUrl || '')}</xsl:otherwise>`,
    '      </xsl:choose>',
    '    </xsl:variable>',
    '',
    '    <table border="0" cellspacing="0" cellpadding="0" style="width:350px; max-width:350px; margin:0; border-collapse:collapse;">',
    '      <tr><td height="12">&#160;</td></tr>',
    '      <tr>',
    '        <td align="center" style="text-align:center; width:350px;">',
    '          <img src="{$logo}" alt="Library Logo" style="display:block; margin:0 auto; height:100px; width:auto; max-width:350px;" />',
    '        </td>',
    '      </tr>',
    '      <tr><td height="12">&#160;</td></tr>',
    '    </table>',
    '  </xsl:template>'
  ].join('\n');

  return templateText.replace(
    /  <xsl:template name="print-library-logo">[\s\S]*?  <\/xsl:template>/,
    csuPodLogoTemplate
  );
}

function applyFulIncomingCsuHidePhysicalLabels(templateText, state) {
  if (state.libraryGroup !== 'california-state-university') {
    return templateText;
  }

  const labelStarts = findAllLabelTableStarts(templateText);

  if (!labelStarts.length) {
    return templateText;
  }

  const routeCondition = getCsuCourierRouteCondition();
  const labelBlocks = labelStarts
    .map((startIndex) => findLabelBlockFromStart(templateText, startIndex))
    .filter(Boolean);

  const wrappedLabelBlocks = labelBlocks.map((block) => {
    let wrapStart = block.start;
    const labelPrefix = templateText.slice(Math.max(0, block.start - 220), block.start);
    const movedLabelPrefixMatch = labelPrefix.match(
      /<div style="width:336px; min-width:336px; max-width:336px; font-weight:bold;">---(?:Shipping|Return) Label---<\/div>\s*<div style="height:6px;"><\/div>\s*$/
    );

    if (movedLabelPrefixMatch) {
      wrapStart = block.start - movedLabelPrefixMatch[0].length;
    }

    return {
      ...block,
      wrapStart
    };
  });

  const firstVisibleLabelStart = wrappedLabelBlocks.reduce(
    (minStart, block) => Math.min(minStart, block.wrapStart),
    Number.POSITIVE_INFINITY
  );
  const shouldUseSplitLayout = shouldUseSectionSplitLayout(state);
  const providedByBlock = buildCsuProvidedByBlock(state, shouldUseSplitLayout);

  return wrappedLabelBlocks
    .slice()
    .sort((a, b) => b.start - a.start)
    .reduce((output, block) => {
      const wrapStart = block.wrapStart;

      if (output.slice(wrapStart, block.end).includes('BEGIN CSU OPTIONAL HIDE LABEL')) {
        return output;
      }

      const wrappedBlock = wrapStart === firstVisibleLabelStart && state.includeLogo === 'yes' && state.logoUrl
        ? [
            '                    <!-- BEGIN CSU OPTIONAL HIDE LABEL -->',
            '                    <xsl:choose>',
            '                      <xsl:when test="',
            `                        ${routeCondition}`,
            '                      ">',
            providedByBlock,
            '                      </xsl:when>',
            '                      <xsl:otherwise>',
            output.slice(wrapStart, block.end).trim(),
            '                      </xsl:otherwise>',
            '                    </xsl:choose>',
            '                    <!-- END CSU OPTIONAL HIDE LABEL -->'
          ].join('\n')
        : [
            '                    <!-- BEGIN CSU OPTIONAL HIDE LABEL -->',
            '                    <xsl:if test="not(',
            `                        ${routeCondition}`,
            '                      )">',
            output.slice(wrapStart, block.end).trim(),
            '                    </xsl:if>',
            '                    <!-- END CSU OPTIONAL HIDE LABEL -->'
          ].join('\n');

      return `${output.slice(0, wrapStart)}${wrappedBlock}${output.slice(block.end)}`;
    }, templateText);
}

function extractMarkedBlock(text, beginMarker, endMarker) {
  const start = text.indexOf(beginMarker);

  if (start === -1) {
    return {
      block: '',
      textWithoutBlock: text
    };
  }

  const blockStart = text.lastIndexOf('<!--', start);
  const actualStart = blockStart !== -1 ? blockStart : start;

  const end = text.indexOf(endMarker, start);

  if (end === -1) {
    return {
      block: '',
      textWithoutBlock: text
    };
  }

  const blockEnd = end + endMarker.length;

  return {
    block: text.slice(actualStart, blockEnd),
    textWithoutBlock: `${text.slice(0, actualStart)}${text.slice(blockEnd)}`
  };
}

function stripDigitalOuterWrapper(digitalSectionBlock) {
  return digitalSectionBlock
    .replace(/^\s*<!-- ===== BEGIN SECTION 11 - DIGITAL ===== -->\s*/, '')
    .replace(/^\s*<xsl:if test="notification_data\/incoming_request\/format = 'DIGITAL'">\s*/, '')
    .replace(/\s*<!-- ===== END SECTION 11 - DIGITAL ===== -->\s*$/, '')
    .replace(/\s*<\/xsl:if>\s*$/, '');
}

function stripDigitalArticleWrapper(articleBlock) {
  return articleBlock
    .replace(/^\s*<!-- ===== END SECTION 10 - PHYSICAL ===== -->\s*/, '')
    .replace(/^\s*<!-- [=\s]*SECTION 11A - DIGITAL ARTICLE[\s\S]*?-->\s*/, '')
    .replace(/^\s*<xsl:if test="notification_data\/metadata\/material_type = 'Article'">\s*/, '')
    .replace(/\s*<!-- ===== END SECTION 11A - DIGITAL ARTICLE ===== -->\s*$/, '')
    .replace(/\s*<\/xsl:if>\s*$/, '');
}

function stripDigitalChapterWrapper(chapterBlock) {
  return chapterBlock
    .replace(/^\s*<!-- [=\s]*SECTION 11B - DIGITAL BOOK\/CHAPTER[\s\S]*?-->\s*/, '')
    .replace(/^\s*<xsl:if test="notification_data\/metadata\/material_type = 'Book'">\s*/, '')
    .replace(/\s*<!-- ===== END SECTION 11B - DIGITAL BOOK\/CHAPTER ===== -->\s*$/, '')
    .replace(/\s*<\/xsl:if>\s*$/, '');
}

function stripDigitalCopyrightWrapper(copyrightBlock) {
  return copyrightBlock
    .replace(/^\s*<!-- [=\s]*SECTION 11D - COPYRIGHT NOTICE[\s\S]*?-->\s*/, '')
    .replace(/\s*<!-- ===== END SECTION 11D - COPYRIGHT NOTICE ===== -->\s*$/, '');
}

function normalizeMovedCustomMessageBlock(customMessageBlock) {
  if (!customMessageBlock) {
    return '';
  }

  return customMessageBlock
    .replaceAll('width:350px;', 'width:336px; min-width:336px; max-width:336px;')
    .replaceAll('width:350px', 'width:336px')
    .concat('\n                          <div style="height:12px;"></div>');
}

function stripDigitalAccessibilityWrapper(accessibilityBlock) {
  return accessibilityBlock
    .replace(/^\s*<!-- [=\s]*SECTION 11C - ACCESSIBILITY NOTICE[\s\S]*?-->\s*/, '')
    .replace(/\s*<!-- ===== END SECTION 11C - ACCESSIBILITY NOTICE ===== -->\s*$/, '');
}

function stripDigitalCustomMessageWrapper(customMessageBlock) {
  return customMessageBlock
    .replace(/^\s*<!-- BEGIN OPTIONAL CUSTOM MESSAGE -->\s*/, '')
    .replace(/\s*<!-- END OPTIONAL CUSTOM MESSAGE -->\s*$/, '');
}

function moveDigitalStatementsBelowMetadata(templateText, state) {
  if (shouldUseDigitalSectionSplitLayout(state)) {
    return templateText;
  }

  const accessibilityExtract = extractMarkedBlock(
    templateText,
    'SECTION 11C - ACCESSIBILITY NOTICE',
    '<!-- ===== END SECTION 11C - ACCESSIBILITY NOTICE ===== -->'
  );
  const copyrightExtract = extractMarkedBlock(
    accessibilityExtract.textWithoutBlock,
    'SECTION 11D - COPYRIGHT NOTICE',
    '<!-- ===== END SECTION 11D - COPYRIGHT NOTICE ===== -->'
  );

  const statementsBlock = [
    accessibilityExtract.block ? stripDigitalAccessibilityWrapper(accessibilityExtract.block).trim() : '',
    copyrightExtract.block ? stripDigitalCopyrightWrapper(copyrightExtract.block).trim() : ''
  ].filter(Boolean).join('\n');

  if (!statementsBlock) {
    return copyrightExtract.textWithoutBlock;
  }

  const insertIntoSection = (text, startMarker, endMarker, wrapperStripper, testExpression) => {
    const extract = extractMarkedBlock(text, startMarker, endMarker);

    if (!extract.block) {
      return text;
    }

    let sectionInner = wrapperStripper(extract.block);
    const customMessagePattern = /(\s*<!-- BEGIN OPTIONAL CUSTOM MESSAGE -->[\s\S]*?<!-- END OPTIONAL CUSTOM MESSAGE -->)/;

    if (customMessagePattern.test(sectionInner)) {
      sectionInner = sectionInner.replace(customMessagePattern, `\n${statementsBlock}\n$1`);
    } else {
      const barcodeTailPattern = /(\s*<xsl:call-template name="spacer" \/>\s*<xsl:call-template name="spacer" \/>\s*<tr><td><img src="cid:resource_sharing_request_id\.png" \/><\/td><\/tr>\s*)$/;

      if (barcodeTailPattern.test(sectionInner)) {
        sectionInner = sectionInner.replace(barcodeTailPattern, `\n${statementsBlock}\n$1`);
      } else {
        sectionInner = `${sectionInner}\n${statementsBlock}`;
      }
    }

    const rebuiltBlock = [
      `                    <xsl:if test="${testExpression}">`,
      sectionInner.trim(),
      '                    </xsl:if>',
      `                    ${endMarker}`
    ].join('\n');

    return text.replace(extract.block, rebuiltBlock);
  };

  let output = copyrightExtract.textWithoutBlock;
  output = insertIntoSection(
    output,
    'SECTION 11A - DIGITAL ARTICLE',
    '<!-- ===== END SECTION 11A - DIGITAL ARTICLE ===== -->',
    stripDigitalArticleWrapper,
    "notification_data/metadata/material_type = 'Article'"
  );
  output = insertIntoSection(
    output,
    'SECTION 11B - DIGITAL BOOK/CHAPTER',
    '<!-- ===== END SECTION 11B - DIGITAL BOOK/CHAPTER ===== -->',
    stripDigitalChapterWrapper,
    "notification_data/metadata/material_type = 'Book'"
  );

  return output;
}

function splitDigitalInternalBarcode(innerBlock) {
  const pattern = /(\s*<xsl:call-template name="spacer" \/>\s*<xsl:call-template name="spacer" \/>\s*<tr><td><img src="cid:resource_sharing_request_id\.png" \/><\/td><\/tr>\s*)$/;
  const match = innerBlock.match(pattern);

  if (!match) {
    return {
      leftContent: innerBlock.trim(),
      barcodeBlock: ''
    };
  }

  return {
    leftContent: innerBlock.replace(pattern, '').trim(),
    barcodeBlock: match[1].trim()
  };
}

function splitDigitalBarcodeBlocks(innerBlock) {
  const externalPattern = /^\s*(<xsl:if test="notification_data\/partner_name">\s*<tr><td><img src="cid:externalId\.png" alt="externalId" \/><\/td><\/tr>\s*<\/xsl:if>)\s*(?:<tr><td\s*\/><\/tr>|<xsl:call-template name="spacer" \/>)?\s*/;
  const externalMatch = innerBlock.match(externalPattern);
  const withoutExternal = externalMatch ? innerBlock.replace(externalPattern, '').trim() : innerBlock.trim();
  const internalSplit = splitDigitalInternalBarcode(withoutExternal);

  return {
    leftContent: internalSplit.leftContent,
    externalBarcodeBlock: externalMatch ? externalMatch[1].trim() : '',
    internalBarcodeBlock: internalSplit.barcodeBlock
  };
}

function normalizeDigitalBarcodeBlock(barcodeBlock, hasCustomMessage) {
  if (!barcodeBlock) {
    return '';
  }

  if (!hasCustomMessage) {
    return barcodeBlock;
  }

  return barcodeBlock.replace(/^(\s*<xsl:call-template name="spacer" \/>\s*)+/, '');
}

function buildBottomDigitalBarcodeBlock(externalBarcodeBlock, internalBarcodeBlock) {
  const cleanedExternal = externalBarcodeBlock
    ? [
        '<xsl:if test="notification_data/partner_name">',
        '  <tr><td style="font-weight:bold;">External ID</td></tr>',
        '  <tr><td><img src="cid:externalId.png" alt="externalId" /></td></tr>',
        '</xsl:if>'
      ].join('\n')
    : '';
  const cleanedInternal = internalBarcodeBlock
    ? [
        '                          <tr><td style="font-weight:bold;">Internal ID</td></tr>',
        normalizeDigitalBarcodeBlock(internalBarcodeBlock, true).replace(
          /<tr><td><img src="cid:resource_sharing_request_id\.png" \/><\/td><\/tr>/,
          '<tr><td><img src="cid:resource_sharing_request_id.png" /></td></tr>'
        )
      ].join('\n')
    : '';

  if (!cleanedExternal && !cleanedInternal) {
    return '';
  }

  return [
    '                          <tr><td style="height:180px;"></td></tr>',
    cleanedExternal || '',
    cleanedExternal && cleanedInternal ? '                          <tr><td style="height:12px;"></td></tr>' : '',
    cleanedInternal || ''
  ].filter(Boolean).join('\n');
}

function moveDigitalBarcodesToBottom(sectionInner) {
  const { leftContent, externalBarcodeBlock, internalBarcodeBlock } = splitDigitalBarcodeBlocks(sectionInner);
  const bottomBarcodeBlock = buildBottomDigitalBarcodeBlock(externalBarcodeBlock, internalBarcodeBlock);

  if (!bottomBarcodeBlock) {
    return sectionInner;
  }

  return `${leftContent}\n${bottomBarcodeBlock}`;
}

function applyDigitalBarcodePlacementChoice(templateText, state) {
  if (state.digitalBarcodesAtBottom !== 'yes' || shouldUseDigitalSectionSplitLayout(state)) {
    return templateText;
  }

  const updateSection = (text, startMarker, endMarker, wrapperStripper, testExpression) => {
    const extract = extractMarkedBlock(text, startMarker, endMarker);

    if (!extract.block) {
      return text;
    }

    const sectionInner = wrapperStripper(extract.block);
    const rebuiltBlock = [
      `                    <xsl:if test="${testExpression}">`,
      moveDigitalBarcodesToBottom(sectionInner),
      '                    </xsl:if>',
      `                    ${endMarker}`
    ].join('\n');

    return text.replace(extract.block, rebuiltBlock);
  };

  let output = updateSection(
    templateText,
    'SECTION 11A - DIGITAL ARTICLE',
    '<!-- ===== END SECTION 11A - DIGITAL ARTICLE ===== -->',
    stripDigitalArticleWrapper,
    "notification_data/metadata/material_type = 'Article'"
  );

  output = updateSection(
    output,
    'SECTION 11B - DIGITAL BOOK/CHAPTER',
    '<!-- ===== END SECTION 11B - DIGITAL BOOK/CHAPTER ===== -->',
    stripDigitalChapterWrapper,
    "notification_data/metadata/material_type = 'Book'"
  );

  return output;
}

function applyDigitalLogoChoice(templateText, state) {

  const pattern = /[ \t]*<!-- BEGIN OPTIONAL DIGITAL LOGO -->[\s\S]*?<!-- END OPTIONAL DIGITAL LOGO -->[^\S\r\n]*/;

  if (state.removeDigitalLogo !== 'yes') {
    return templateText.replace(
      pattern,
      '                <!-- BEGIN OPTIONAL DIGITAL LOGO -->\n                <!-- Logo for all printouts -->\n                <xsl:call-template name="print-library-logo" />\n                <!-- END OPTIONAL DIGITAL LOGO -->\n'
    );
  }

  return templateText.replace(
    pattern,
    [
      '                <!-- BEGIN OPTIONAL DIGITAL LOGO -->',
      '                <xsl:if test="notification_data/incoming_request/format = \'PHYSICAL\'">',
      '                  <!-- Logo for physical printouts only -->',
      '                  <xsl:call-template name="print-library-logo" />',
      '                </xsl:if>',
      '                <!-- END OPTIONAL DIGITAL LOGO -->'
    ].join('\n')
  );
}

function applyDigitalSectionSplitLayout(templateText, state) {
  if (!shouldUseDigitalSectionSplitLayout(state)) {
    return templateText;
  }

  const { digitalSectionBlock, templateWithoutDigitalSection } = extractDigitalSectionBlock(templateText);

  if (!digitalSectionBlock) {
    return templateText;
  }

  const digitalInner = stripDigitalOuterWrapper(digitalSectionBlock);
  const articleExtract = extractMarkedBlock(
    digitalInner,
    'SECTION 11A - DIGITAL ARTICLE',
    '<!-- ===== END SECTION 11A - DIGITAL ARTICLE ===== -->'
  );

  if (!articleExtract.block) {
    return templateText;
  }

  const chapterExtract = extractMarkedBlock(
    articleExtract.textWithoutBlock,
    'SECTION 11B - DIGITAL BOOK/CHAPTER',
    '<!-- ===== END SECTION 11B - DIGITAL BOOK/CHAPTER ===== -->'
  );

  const articleCustomMessageExtract = extractMarkedBlock(
    stripDigitalArticleWrapper(articleExtract.block),
    'BEGIN OPTIONAL CUSTOM MESSAGE',
    '<!-- END OPTIONAL CUSTOM MESSAGE -->'
  );

  const chapterCustomMessageExtract = extractMarkedBlock(
    stripDigitalChapterWrapper(chapterExtract.block),
    'BEGIN OPTIONAL CUSTOM MESSAGE',
    '<!-- END OPTIONAL CUSTOM MESSAGE -->'
  );

  const accessibilityExtract = extractMarkedBlock(
    chapterExtract.textWithoutBlock,
    'SECTION 11C - ACCESSIBILITY NOTICE',
    '<!-- ===== END SECTION 11C - ACCESSIBILITY NOTICE ===== -->'
  );

  const copyrightExtract = extractMarkedBlock(
    accessibilityExtract.block ? accessibilityExtract.textWithoutBlock : chapterExtract.textWithoutBlock,
    'SECTION 11D - COPYRIGHT NOTICE',
    '<!-- ===== END SECTION 11D - COPYRIGHT NOTICE ===== -->'
  );

  if (!chapterExtract.block) {
    return templateText;
  }

  const articleInner = articleCustomMessageExtract.textWithoutBlock || stripDigitalArticleWrapper(articleExtract.block);
  const chapterInner = chapterCustomMessageExtract.textWithoutBlock || stripDigitalChapterWrapper(chapterExtract.block);
  const accessibilityInner = accessibilityExtract.block ? stripDigitalAccessibilityWrapper(accessibilityExtract.block).trim() : '';
  const copyrightInner = copyrightExtract.block ? stripDigitalCopyrightWrapper(copyrightExtract.block).trim() : '';
  const articleCustomMessageInner = articleCustomMessageExtract.block ? stripDigitalCustomMessageWrapper(articleCustomMessageExtract.block).trim() : '';
  const chapterCustomMessageInner = chapterCustomMessageExtract.block ? stripDigitalCustomMessageWrapper(chapterCustomMessageExtract.block).trim() : '';

  const moveBarcodesToBottom = state.digitalBarcodesAtBottom === 'yes';
  const articleSplit = moveBarcodesToBottom ? splitDigitalBarcodeBlocks(articleInner) : splitDigitalInternalBarcode(articleInner);
  const chapterSplit = moveBarcodesToBottom ? splitDigitalBarcodeBlocks(chapterInner) : splitDigitalInternalBarcode(chapterInner);

  const buildDigitalRightBlock = (customMessageBlock, barcodeBlock, externalBarcodeBlock = '') => [
    '                      <div style="position:absolute; top:0; left:366px; width:336px !important; min-width:336px; max-width:336px; vertical-align:top; text-align:left;">',
    '                        <table role="presentation" cellspacing="0" cellpadding="2" border="0" style="width:336px; max-width:336px; table-layout:fixed;">',
    customMessageBlock || '',
    accessibilityInner ? '                          <tr><td style="height:12px;"></td></tr>' : '',
    accessibilityInner,
    copyrightInner ? '                          <tr><td style="height:12px;"></td></tr>' : '',
    copyrightInner,
    moveBarcodesToBottom
      ? buildBottomDigitalBarcodeBlock(externalBarcodeBlock, barcodeBlock)
      : normalizeDigitalBarcodeBlock(barcodeBlock, Boolean(customMessageBlock)),
    '                        </table>',
    '                      </div>'
  ].filter(Boolean).join('\n');

  const buildDigitalSplitBlock = (testExpression, leftContent, customMessageBlock, barcodeBlock, externalBarcodeBlock = '') => [
    `                    <xsl:if test="${testExpression}">`,
    '                      <tr>',
    '                        <td style="width:702px !important; border:0; padding:0;" colspan="2">',
    '                          <div style="position:relative; width:702px !important; max-width:702px !important; margin:0;">',
    '                            <div style="width:336px !important; min-width:336px; max-width:336px; margin-right:366px; vertical-align:top; text-align:left;">',
    '                              <table role="presentation" cellspacing="0" cellpadding="2" border="0" style="width:336px; max-width:336px; table-layout:fixed;">',
    leftContent,
    '                              </table>',
    '                            </div>',
    buildDigitalRightBlock(customMessageBlock, barcodeBlock, externalBarcodeBlock),
    '                          </div>',
    '                        </td>',
    '                      </tr>',
    '                    </xsl:if>'
  ].join('\n');

  const rebuiltDigitalBlock = [
    '                  <!-- ===== BEGIN SECTION 11 - DIGITAL ===== -->',
    `                  <xsl:if test="notification_data/incoming_request/format = 'DIGITAL'">`,
    buildDigitalSplitBlock("notification_data/metadata/material_type = 'Article'", articleSplit.leftContent, articleCustomMessageInner, moveBarcodesToBottom ? articleSplit.internalBarcodeBlock : articleSplit.barcodeBlock, moveBarcodesToBottom ? articleSplit.externalBarcodeBlock : ''),
    '',
    buildDigitalSplitBlock("notification_data/metadata/material_type = 'Book'", chapterSplit.leftContent, chapterCustomMessageInner, moveBarcodesToBottom ? chapterSplit.internalBarcodeBlock : chapterSplit.barcodeBlock, moveBarcodesToBottom ? chapterSplit.externalBarcodeBlock : ''),
    '                  </xsl:if>',
    '                  <!-- ===== END SECTION 11 - DIGITAL ===== -->'
  ].join('\n');

  return templateText.replace(digitalSectionBlock, rebuiltDigitalBlock);
}

function stripPhysicalSectionWrapper(physicalSectionBlock) {
  return physicalSectionBlock
    .replace(/^\s*<!-- ===== BEGIN SECTION 10 - PHYSICAL ===== -->\s*/, '')
    .replace(/^\s*<xsl:if test="notification_data\/incoming_request\/format = 'PHYSICAL'">\s*/, '')
    .replace(/\s*<\/xsl:if>\s*$/, '')
    .replace(/\s*<!-- ===== END SECTION 10 - PHYSICAL ===== -->\s*$/, '');
}

function trimPhysicalContentForLeftCell(innerPhysicalContent) {
  let output = innerPhysicalContent.replace(/\s*<!-- ===== END SECTION 10 - PHYSICAL ===== -->\s*$/, '');
  const section10bIndex = output.indexOf('SECTION 10B');

  if (section10bIndex !== -1) {
    const commentStart = output.lastIndexOf('<!--', section10bIndex);

    if (commentStart !== -1) {
      output = output.slice(0, commentStart);
    }
  }

  return output.trim();
}

function applySectionSplitLayout(templateText, state) {
  if (!shouldUseSectionSplitLayout(state)) {
    return templateText.replaceAll('@@HEADER_ADJACENT_LABEL_CELL@@', '');
  }

  const { sectionBlock, templateWithoutSection } = extractSection08Block(templateText);
  const { physicalSectionBlock, templateWithoutPhysicalSection } = extractPhysicalSectionBlock(templateWithoutSection);

  if (!sectionBlock || !physicalSectionBlock) {
    return templateText.replaceAll('@@HEADER_ADJACENT_LABEL_CELL@@', '');
  }

  const { labelBlocks, templateWithoutLabel } = extractSelectedPhysicalLabelBlock(physicalSectionBlock);
  const { customMessageBlock, templateWithoutCustomMessage } = extractOptionalCustomMessageBlock(templateWithoutLabel);
  const { templateWithoutNote } = extractOptionalNoteAreaBlock(templateWithoutCustomMessage);
  let output = templateWithoutPhysicalSection;

  output = output.replace(
    '<div class="rsSlipOuter">',
    '<div class="rsSlipOuter" style="width:702px !important; max-width:702px !important; overflow:visible;">'
  );

  output = output.replace(
    '<div class="rsSlip rsSlipInner">',
    '<div class="rsSlip rsSlipInner" style="width:702px !important; max-width:702px !important;">'
  );

  output = output.replace(
    /(<div class="messageBody">\s*<table role="presentation" border="0" cellspacing="0" cellpadding="0" style=")width:350px; max-width:350px; border-collapse:collapse; table-layout:fixed;(")/,
    '$1width:702px !important; max-width:702px !important; border-collapse:collapse; table-layout:fixed;$2'
  );

  output = output.replace(
    /(<td class="split-layout-main-cell" style=")width:350px; border:0; padding:0; vertical-align:top;(")/,
    '$1width:702px !important; border:0; padding:0; vertical-align:top;$2 colspan="2"'
  );

  output = output.replace(
    /(<!-- ===== BEGIN SECTION 09 - MAIN CONTENT TABLE ===== -->\s*<table role="presentation" cellspacing="0" cellpadding="2" border="0" style=")width:350px; max-width:350px; table-layout:fixed;(")/,
    '$1width:702px !important; max-width:702px !important; table-layout:fixed;$2'
  );

  output = output.replace(
    '<td style="width:350px; border:0; padding:0;" colspan="2">',
    '<td style="width:702px !important; border:0; padding:0;" colspan="2">'
  );

  const sideNoteBlock = buildSplitSideNoteBlock(state);
  const movedCustomMessageBlock = normalizeMovedCustomMessageBlock(customMessageBlock);
  const movedLabelBlocks = buildMovedPhysicalLabelBlocks(state, labelBlocks);
  const sideParts = [movedCustomMessageBlock, sideNoteBlock, movedLabelBlocks].filter(Boolean).map((part) => part.trim()).join('\n');
  const sideColumnBlock = [
    '<div style="width:336px; min-width:336px; max-width:336px; margin:0; text-align:left;">',
    sideParts,
    '</div>'
  ].join('\n');

  if (!sideParts) {
    return output.replaceAll('@@HEADER_ADJACENT_LABEL_CELL@@', '');
  }

  const leftPhysicalContent = trimPhysicalContentForLeftCell(stripPhysicalSectionWrapper(templateWithoutNote));
  const digitalSectionBlock = wrapSection08ForDigital(sectionBlock);

  const rebuiltPhysicalBlock = [
    `                  <xsl:if test="notification_data/incoming_request/format = 'PHYSICAL'">`,
    '                    <div style="position:relative; width:702px !important; max-width:702px !important; margin:0;">',
    '                      <div style="width:336px !important; min-width:336px; max-width:336px; margin-right:366px; vertical-align:top; text-align:left;">',
    sectionBlock.trim(),
    '                          <table role="presentation" cellspacing="0" cellpadding="2" border="0" style="width:336px; max-width:336px; table-layout:fixed;">',
    leftPhysicalContent,
    '                          </table>',
    '                      </div>',
    '                      <div style="position:absolute; top:0; left:366px; width:336px !important; min-width:336px; max-width:336px; vertical-align:top; text-align:left;">',
    sideColumnBlock,
    '                      </div>',
    '                    </div>',
    '                  </xsl:if>'
  ].join('\n');

  output = output.replace(
    '                  <!-- ===== BEGIN SECTION 11 - DIGITAL ===== -->',
    `${digitalSectionBlock}\n\n${rebuiltPhysicalBlock}\n\n                  <!-- ===== BEGIN SECTION 11 - DIGITAL ===== -->`
  );

  output = output.replaceAll('@@HEADER_ADJACENT_LABEL_CELL@@', '');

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

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

window.letterModules = window.letterModules || {};
window.letterModules['pull-slip-letter'] = {
stateFields: ["includeExternalId","includeLogo","logoUrl","includePartnerEmail","labelChoice","includeCreateDate","createDateFormat","noteAreaType","digitalBarcodesAtBottom","removeDigitalLogo","includeAccessibilityStatement","accessibilityStatementMode","accessibilityContact","accessibilityPhone","accessibilityEmail","accessibilityCustomStatementText","includeCopyrightStatement","copyrightStatementText","libraryGroup","includeCustomMessage","customMessageText"],
trimFields: ["logoUrl"],
syncQuestions(state, fields) {
    const active = state.letterType === 'pull-slip-letter';

    for (const field of fields('logoUrl')) {
      const group = field.closest('[data-dependent-question], [data-letter-question]');
      const visible = active && group && !group.hidden && group.style.display !== 'none';
      field.required = Boolean(visible);
      if (!visible) field.value = '';
    }

    const requiresContact = active && state.includeAccessibilityStatement === 'yes' && state.accessibilityStatementMode === 'default';
    if (!requiresContact) fields('accessibilityStatementPreview').forEach(field => { field.value = ''; });
    fields('accessibilityContact').forEach(field => { field.required = requiresContact; });
  },
dependentFields: ["includeCreateDate","includeLogo","includeCopyrightStatement","includeAccessibilityStatement","includeCustomMessage","accessibilityStatementMode"],
refreshFields: ["includeExternalId","noteAreaType"],
liveFields: ["customMessageText","logoUrl"],
sampleChangeFields: ["libraryGroup"],
definition: {
  "code": "A",
  "shortName": "Pull Slip Letter",
  "almaLetter": "Ful Incoming Slip Letter",
  "chunks": [
    "shell",
    "real-template-file"
  ],
  "templateFile": "./letters/pull-slip-letter/pull-slip-letter.xsl"
},
previewSamples: {
  "book": {
    "label": "Book",
    "file": "./letters/pull-slip-letter/sample-input.xml"
  },
  "book-chapter": {
    "label": "Book Chapter",
    "file": "./letters/pull-slip-letter/sample-book-chapter.xml"
  },
  "article": {
    "label": "Article",
    "file": "./letters/pull-slip-letter/sample-article.xml"
  },
  "book-courier": {
    "label": "Book (Courier)",
    "file": "./letters/pull-slip-letter/sample-input-CSU.xml"
  }
},
getAllowedPreviewSamples(state) { return state.libraryGroup === 'california-state-university' ? ['book', 'book-courier', 'book-chapter', 'article'] : ["book","book-chapter","article"]; },
applyTemplateReplacements(templateText, state) {
  const logoUrl = state.includeLogo === 'yes' ? state.logoUrl : '';
  let output = templateText.replaceAll('@@LOGO_URL@@', logoUrl || '');
  output = applyAlmaConfiguredLogoChoice(output, state);
  output = applyCreateDateChoice(output, state);
  output = applyCreateDateFormat(output, state);
  output = applyPartnerEmailChoice(output, state);
  output = applyExternalIdChoice(output, state);
  output = applyPullSlipPhysicalSectionCustomizations(output, state);
  output = applyPullSlipDigitalSectionCustomizations(output, state);
  output = applyDigitalLogoChoice(output, state);
  output = applySectionSplitLayout(output, state);
  output = applyFulIncomingCsuHidePhysicalLabels(output, state);
  output = applyFulIncomingCsuPodLogo(output, state);
  output = applyDigitalSectionSplitLayout(output, state);
  output = applyLayoutClass(output, state);
  return output;
},
usesSplitLayout(state) { return shouldUseSectionSplitLayout(state) || shouldUseDigitalSectionSplitLayout(state); },
normalizeState(state) { return { ...state, copyrightStatementText: state.copyrightStatementText || DEFAULT_COPYRIGHT_STATEMENT }; },
resolveAccessibilityStatementTemplate,
validateState(state) {
  if (!hasValidAccessibilityContactInfo(state)) return { fields: ['accessibilityPhone', 'accessibilityEmail'], message: 'Phone or email is required' };
  if (!hasValidAccessibilityContactName(state)) return { fields: ['accessibilityContact'], message: 'Accessibility Contact is required' };
  return null;
},
getPreviewSampleLabel(sampleType, state) {
  if (sampleType === 'book') return state.libraryGroup === 'california-state-university' ? { text: 'Book (Rapido)', ariaLabel: 'Preview Book Rapido XML' } : { text: 'Book', ariaLabel: 'Preview Book XML' };
  if (sampleType === 'book-courier') return { text: 'Book (Courier)', ariaLabel: 'Preview Book Courier XML' };
  return null;
}
};
}());
