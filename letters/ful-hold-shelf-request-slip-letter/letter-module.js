// Keep this letter's rules local: changes here must not change another letter.
(function registerLetter() {
const PREVIEW_INCLUDE_TEMPLATES = `
<xsl:template name="generalStyle">
 <style>
 body {@@language_related_body_css@@ background-color:#fff}
 .listing td {border-bottom: 1px solid #eee}
 .listing tr:hover td {background-color:#eee}
 .listing th {background-color:#f5f5f5 }
 h4{line-height: 0.2em}
 </style>
</xsl:template>

<xsl:template name="bodyStyleCss">
font-family: arial; color:#333; margin:0; padding:0em; font-size:80%${' '}
</xsl:template>

<xsl:template name="listStyleCss">
list-style: none; margin:0 0 0 1em; padding:0
</xsl:template>

<xsl:template name="mainTableStyleCss">
width:100%; text-align:left
</xsl:template>

<xsl:template name="headerLogoStyleCss">
background-color:#ffffff;  width:100%;
</xsl:template>

<xsl:template name="headerTableStyleCss">
background-color:#e9e9e9;  width:100%; height:30px; text-shadow:1px 1px 1px #fff;
</xsl:template>

<xsl:template name="footerTableStyleCss">
width:100%; text-shadow:1px 1px 1px #333; color:#fff; margin-top:1em;  font-weight:700; line-height:2em; font-size:150%;
</xsl:template>

<xsl:template name="head">
<table cellspacing="0" cellpadding="5" border="0">
	<xsl:attribute name="style">
		<xsl:call-template name="headerTableStyleCss" />
	</xsl:attribute>
	<tr>
  <xsl:for-each select="notification_data/general_data">
	 <td>
		<h1><xsl:value-of select="letter_name"/></h1>
	</td>
	<td align="right">
		<xsl:value-of select="current_date"/>
	</td>
  </xsl:for-each>
</tr>
</table>
</xsl:template>

<xsl:template name="lastFooter">
	<table>
	<xsl:attribute name="style">
		<xsl:call-template name="footerTableStyleCss" />
	</xsl:attribute>
	<tr>
	<xsl:for-each select="notification_data/organization_unit">
		<xsl:attribute name="style">
			<xsl:call-template name="listStyleCss" />
		</xsl:attribute>
			<xsl:if test="name != '' or line1 != '' or line2 != '' or city != '' or postal_code != '' or country != ''"><td align="center"><xsl:if test="name != ''"><xsl:value-of select="name"/></xsl:if><xsl:if test="name != '' and line1 != ''">&#160;</xsl:if><xsl:if test="line1 != ''"><xsl:value-of select="line1"/></xsl:if><xsl:if test="line1 != '' and line2 != ''">&#160;</xsl:if><xsl:if test="line2 != ''"><xsl:value-of select="line2"/></xsl:if><xsl:if test="line2 != '' and city != ''">&#160;</xsl:if><xsl:if test="city != ''"><xsl:value-of select="city"/></xsl:if><xsl:if test="city != '' and postal_code != ''">&#160;</xsl:if><xsl:if test="postal_code != ''"><xsl:value-of select="postal_code"/></xsl:if><xsl:if test="postal_code != '' and country != ''">&#160;</xsl:if><xsl:if test="country != ''"><xsl:value-of select="country"/></xsl:if></td></xsl:if>
	</xsl:for-each>
	</tr>
	</table>
</xsl:template>

<xsl:template name="recordTitle">
			<div class="recordTitle">
				<span class="spacer_after_1em"><xsl:value-of select="notification_data/phys_item_display/title"/></span>
			</div>
			<xsl:if test="notification_data/phys_item_display/author !=''">
				<div class="">
					<span class="spacer_after_1em">
						<span class="recordAuthor">@@by@@ <xsl:value-of select="notification_data/phys_item_display/author"/></span>
					</span>
				</div>
			</xsl:if>
			<xsl:if test="notification_data/phys_item_display/issue_level_description !=''">
				<div class="">
					<span class="spacer_after_1em">
						<span class="volumeIssue">@@description@@ <xsl:value-of select="notification_data/phys_item_display/issue_level_description"/></span>
					</span>
				</div>
			</xsl:if>
</xsl:template>

<xsl:template name="senderReceiver">
<table cellspacing="0" cellpadding="5" border="0" width="100%">
	<tr>
		<td width="50%">
	<xsl:choose>
		<xsl:when test="notification_data/user_for_printing">
			<table cellspacing="0" cellpadding="5" border="0">
		<xsl:attribute name="style">
			<xsl:call-template name="listStyleCss" />
		</xsl:attribute>
			<xsl:if test="notification_data/user_for_printing/name != ''"><tr><td><b><xsl:value-of select="notification_data/user_for_printing/name"/></b></td></tr></xsl:if>
			<xsl:variable name="address1" select="notification_data/user_for_printing/address1"></xsl:variable>
			<xsl:if test="$address1 != ''"><tr><td><xsl:value-of select="$address1"/></td></tr></xsl:if>
			<xsl:variable name="address2" select="notification_data/user_for_printing/address2"></xsl:variable>
			<xsl:if test="$address2 != ''"><tr><td><xsl:value-of select="$address2"/></td></tr></xsl:if>
			<xsl:variable name="address3" select="notification_data/user_for_printing/address3"></xsl:variable>
			<xsl:if test="$address3 != ''"><tr><td><xsl:value-of select="$address3"/></td></tr></xsl:if>
			<xsl:variable name="address4" select="notification_data/user_for_printing/address4"></xsl:variable>
			<xsl:if test="$address4 != ''"><tr><td><xsl:value-of select="$address4"/></td></tr></xsl:if>
			<xsl:variable name="address5" select="notification_data/user_for_printing/address5"></xsl:variable>
			<xsl:if test="$address5 != ''"><tr><td><xsl:value-of select="$address5"/></td></tr></xsl:if>
			<xsl:if test="notification_data/user_for_printing/city != '' or notification_data/user_for_printing/postal_code != ''"><tr><td><xsl:value-of select="notification_data/user_for_printing/city"/><xsl:if test="notification_data/user_for_printing/city != '' and notification_data/user_for_printing/postal_code != ''">&#160;</xsl:if><xsl:value-of select="notification_data/user_for_printing/postal_code"/></td></tr></xsl:if>
			<xsl:if test="notification_data/user_for_printing/state != '' or notification_data/user_for_printing/country != ''"><tr><td><xsl:value-of select="notification_data/user_for_printing/state"/><xsl:if test="notification_data/user_for_printing/state != '' and notification_data/user_for_printing/country != ''">&#160;</xsl:if><xsl:value-of select="notification_data/user_for_printing/country"/></td></tr></xsl:if>
		</table>
		</xsl:when>
		<xsl:when test="notification_data/receivers/receiver/user">
			<xsl:for-each select="notification_data/receivers/receiver/user">
		<table>
		<xsl:attribute name="style">
			<xsl:call-template name="listStyleCss" />
		</xsl:attribute>
			<xsl:if test="last_name != '' or first_name != ''"><tr><td><b><xsl:value-of select="last_name"/><xsl:if test="last_name != '' and first_name != ''">&#160;</xsl:if><xsl:value-of select="first_name"/></b></td></tr></xsl:if>
			<xsl:if test="user_address_list/user_address/line1 != ''"><tr><td><xsl:value-of select="user_address_list/user_address/line1"/></td></tr></xsl:if>
			<xsl:if test="user_address_list/user_address/line2 != ''"><tr><td><xsl:value-of select="user_address_list/user_address/line2"/></td></tr></xsl:if>
			<xsl:if test="user_address_list/user_address/city != '' or user_address_list/user_address/postal_code != ''"><tr><td><xsl:value-of select="user_address_list/user_address/city"/><xsl:if test="user_address_list/user_address/city != '' and user_address_list/user_address/postal_code != ''">&#160;</xsl:if><xsl:value-of select="user_address_list/user_address/postal_code"/></td></tr></xsl:if>
			<xsl:if test="user_address_list/user_address/state_province != '' or user_address_list/user_address/country != ''"><tr><td><xsl:value-of select="user_address_list/user_address/state_province"/><xsl:if test="user_address_list/user_address/state_province != '' and user_address_list/user_address/country != ''">&#160;</xsl:if><xsl:value-of select="user_address_list/user_address/country"/></td></tr></xsl:if>
		</table>
	</xsl:for-each>
		</xsl:when>
		<xsl:otherwise>
		</xsl:otherwise>
	</xsl:choose>
		</td>
		<td width="50%" align="right">
			<xsl:for-each select="notification_data/organization_unit">
		<table>
		<xsl:attribute name="style">
			<xsl:call-template name="listStyleCss" />
		</xsl:attribute>
			<xsl:if test="name != ''"><tr><td><xsl:value-of select="name"/></td></tr></xsl:if>
			<xsl:if test="address/line1 != ''"><tr><td><xsl:value-of select="address/line1"/></td></tr></xsl:if>
			<xsl:if test="address/line2 != ''"><tr><td><xsl:value-of select="address/line2"/></td></tr></xsl:if>
			<xsl:if test="address/city != ''"><tr><td><xsl:value-of select="address/city"/></td></tr></xsl:if>
			<xsl:if test="address/postal_code != ''"><tr><td><xsl:value-of select="address/postal_code"/></td></tr></xsl:if>
			<xsl:if test="address/country != ''"><tr><td><xsl:value-of select="address/country"/></td></tr></xsl:if>
		</table>
	</xsl:for-each>
		</td>
	</tr>
</table>
</xsl:template>

<xsl:template name="toWhomIsConcerned">
<table cellspacing="0" cellpadding="5" border="0">
	<tr>
		<td>
			<xsl:for-each select="notification_data">
				<h3>@@dear@@ &#160;<xsl:value-of select="receivers/receiver/user/first_name"/>&#160;<xsl:value-of select="receivers/receiver/user/last_name"/>,</h3>
			</xsl:for-each>
		</td>
	</tr>
</table>
</xsl:template>
`;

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

function extractFirstHtmlFragment(xslText) {
  if (!xslText) {
    return '';
  }

  const match = xslText.match(/<html\b[\s\S]*?<\/html>/i);
  return match ? match[0].trim() : '';
}

function applyFulHoldShelfExternalIdChoice(templateText, state) {
  if (state.hasCustomHoldShelfLetter === 'yes') {
    const customHtml = extractFirstHtmlFragment(state.customHoldShelfLetterXsl);
    const defaultHtml = extractFirstHtmlFragment(templateText);

    if (!customHtml || !defaultHtml) {
      return templateText;
    }

    const conditionalHtml = [
      '<xsl:choose>',
      '  <xsl:when test="normalize-space(notification_data/external_id) = \'\'">',
      customHtml,
      '  </xsl:when>',
      '  <xsl:otherwise>',
      defaultHtml,
      '  </xsl:otherwise>',
      '</xsl:choose>'
    ].join('\n');

    return templateText.replace(/<html\b[\s\S]*?<\/html>/i, conditionalHtml);
  }

  return templateText;
}

function applyFulHoldShelfFormatChoice(templateText, state) {

  const bodyStyle = state.receiveSlipFormat === 'book-wrap'
    ? 'width:10in !important; max-width:10in !important; margin:0; overflow-wrap:break-word !important;'
    : 'width:375px !important; max-width:375px !important; margin:0; overflow-wrap:break-word !important;';

  return templateText.replaceAll('@@FUL_HOLD_SHELF_BODY_STYLE@@', bodyStyle);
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
  "item-barcode",
  "external-id-barcode",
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

function applyBookWrap(templateText, state) {
    if (state.receiveSlipFormat !== 'book-wrap') return templateText;

    let output = templateText;
    function takeOptionalBlock(name) {
      const pattern = new RegExp('<!-- BEGIN OPTIONAL ' + name + ' -->[\\s\\S]*?<!-- END OPTIONAL ' + name + ' -->');
      const block = output.match(pattern)?.[0] || '';
      output = output.replace(pattern, '');
      return block;
    }
    const message = takeOptionalBlock('CUSTOM MESSAGE');
    const condition = takeOptionalBlock('NOTE AREA');
    output = output.replace('</head>', '<style type="text/css">@page { size: landscape; margin: 0.25in; } @media print { html, body { width:100% !important; max-width:none !important; } }</style></head>');
    output = output.replace(/(<body\b[^>]*>)([\s\S]*?)(<\/body>)/, (match, open, content, close) => {
      const details = content.replace(/<h1>[\s\S]*?<\/h1>/, '');
      return open +
        '<div style="position:relative; width:10in; height:7.25in; margin:0; overflow:hidden; page-break-inside:avoid;">' +
        '<div style="position:absolute; top:0; left:0; width:4in; height:7.25in; box-sizing:border-box; padding:0.2in; overflow:hidden;">' +
        '<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; border-collapse:collapse;">' + message + condition + '</table></div>' +
        '<div style="position:absolute; top:0; left:4in; width:2in; height:7.25in; border-left:2px dotted #1f3b5c; border-right:2px dotted #1f3b5c; box-sizing:border-box; overflow:hidden;">' +
        '<div style="position:relative; width:2in; height:7.25in; overflow:hidden;">' +
        '<div style="position:absolute; left:50%; top:50%; transform:translate(-50%, -50%) rotate(90deg); transform-origin:center center; white-space:nowrap; font-size:28px; font-weight:bold; line-height:1.15;">' +
        '<xsl:value-of select="notification_data/user_for_printing/name" /></div></div></div>' +
        '<div style="position:absolute; top:0; left:6in; width:4in; height:7.25in; box-sizing:border-box; padding:0.2in; overflow:hidden;">' + details + '</div></div>' + close;
    });
    return output;
  }
const originalModule = {
    isLandscapeBookWrap(state) { return state.receiveSlipFormat === 'book-wrap'; },
    applyTemplateReplacements(templateText, state) {
      const selected = new Set(state.metadataOptions || []);
      let output = templateText;

      function takeBarcode(option) {
        const pattern = new RegExp(`<!-- BEGIN METADATA: ${option} -->[\\s\\S]*?<!-- END METADATA: ${option} -->`);
        const block = output.match(pattern)?.[0] || '';
        output = output.replace(pattern, '');
        return selected.has(option) ? block : '';
      }

      const itemBarcode = takeBarcode('item-barcode');
      const externalBarcode = takeBarcode('external-id-barcode');
      output = output.replace('<!-- FUL HOLD SHELF HEADER BARCODE -->', itemBarcode || externalBarcode);
      output = output.replace('<!-- FUL HOLD SHELF LOWER BARCODE -->', itemBarcode ? externalBarcode : '');
      return applyBookWrap(output, state);
    }
  };

function applyOriginalReplacements(templateText, state) {
  return originalModule.applyTemplateReplacements(templateText, state, { escapeHtml, escapeXml });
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
window.letterModules['ful-hold-shelf-request-slip-letter'] = {
stateFields: ["includeExternalId","hasCustomHoldShelfLetter","customHoldShelfLetterXsl","includeLogo","logoUrl","includePatronId","receiveSlipFormat","includeCreateDate","createDateFormat","noteAreaType","includeCustomMessage","customMessageText"],
trimFields: ["logoUrl"],
syncQuestions(state, fields) {
    const active = state.letterType === 'ful-hold-shelf-request-slip-letter';

    for (const field of fields('logoUrl')) {
      const group = field.closest('[data-dependent-question], [data-letter-question]');
      const visible = active && group && !group.hidden && group.style.display !== 'none';
      field.required = Boolean(visible);
      if (!visible) field.value = '';
    }

    if (!active || state.hasCustomHoldShelfLetter !== 'yes') {
      fields('customHoldShelfLetterXsl').forEach(field => { field.value = ''; });
    }
  },
dependentFields: ["includeCreateDate","hasCustomHoldShelfLetter","includeLogo","includeCustomMessage"],
refreshFields: ["includeExternalId","receiveSlipFormat","includePatronId","noteAreaType"],
liveFields: ["customHoldShelfLetterXsl","customMessageText","logoUrl"],
sampleChangeFields: [],
definition: {
  "code": "F",
  "shortName": "Ful Hold Shelf Request Slip Letter",
  "almaLetter": "Ful Hold Shelf Request Slip Letter",
  "chunks": [
    "shell",
    "real-template-file"
  ],
  "templateFile": "./letters/ful-hold-shelf-request-slip-letter/ful-hold-shelf-request-slip-letter.xsl"
},
previewSamples: {
  "ful-hold-shelf-resource-sharing-request": {
    "label": "Resource Sharing Request",
    "file": "./letters/ful-hold-shelf-request-slip-letter/sample-ful-hold-shelf-request-slip.xml"
  },
  "ful-hold-shelf-circ-hold-request": {
    "label": "Circ Hold Request",
    "file": "./letters/ful-hold-shelf-request-slip-letter/sample-ful-hold-shelf-request-slip-no-external-id.xml"
  }
},
getAllowedPreviewSamples(state) { return ["ful-hold-shelf-resource-sharing-request","ful-hold-shelf-circ-hold-request"]; },
applyTemplateReplacements(templateText, state) {
  const logoUrl = state.includeLogo === 'yes' ? state.logoUrl : '';
  let output = templateText.replaceAll('@@LOGO_URL@@', logoUrl || '');
  output = applyFulHoldShelfFormatChoice(output, state);
  output = applyAlmaConfiguredLogoChoice(output, state);
  output = applyOriginalReplacements(output, state);
  output = applyCreateDateChoice(output, state);
  output = applyCreateDateFormat(output, state);
  output = applyBorrowingReceivePatronIdChoice(output, state);
  output = applyMetadataSelection(output, state);
  output = applyExternalIdChoice(output, state);
  output = applyNoteAreaChoice(output, state);
  output = applyCustomMessageChoice(output, state);
  output = applyFulHoldShelfExternalIdChoice(output, state);
  return output.replaceAll('@@LAYOUT_CLASS@@', '');
},
isLandscapeBookWrap(state) { return state.receiveSlipFormat === 'book-wrap'; },
buildPreviewSafeXsl(xslText) {
  let output = xslText.replace(/<xsl:include href="[^"]+"\s*\/>\s*/g, '');
  if (!output.includes('<xsl:template name="generalStyle">')) {
    output = output.replace('<xsl:template match="/">', PREVIEW_INCLUDE_TEMPLATES + '\n<xsl:template match="/">');
  }
  return output;
},
validateState(state) {
  return state.hasCustomHoldShelfLetter === 'yes' && !extractFirstHtmlFragment(state.customHoldShelfLetterXsl)
    ? { fields: ['customHoldShelfLetterXsl'], message: 'Custom Hold Shelf XSL is Invalid' } : null;
}
};
}());
