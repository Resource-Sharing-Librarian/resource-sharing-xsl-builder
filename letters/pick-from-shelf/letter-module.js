// Keep this letter's rules local: changes here must not change another letter.
(function registerLetter() {
const DEFAULT_PICK_FROM_SHELF_HOLD_SHELF_HTML = `
	<html>
			<xsl:if test="notification_data/languages/string">
				<xsl:attribute name="lang">
					<xsl:value-of select="notification_data/languages/string"/>
				</xsl:attribute>
			</xsl:if>

		<head>
				<title>
					<xsl:value-of select="notification_data/general_data/subject"/>
				</title>

		<xsl:call-template name="generalStyle" />
		</head>

			<body>
			<h1>
				<strong>@@requested_for@@ :
							<xsl:value-of select="notification_data/user_for_printing/name"/>
				</strong>
			</h1>


				<xsl:call-template name="head" /> <!-- header.xsl -->



			<div class="messageArea">
				<div class="messageBody">
					 <table role='presentation'  cellspacing="0" cellpadding="5" border="0">
						<xsl:if  test="notification_data/request/selected_inventory_type='ITEM'" >
						<tr>
							<td><strong>@@note_item_specified_request@@.</strong></td>
						</tr>
						</xsl:if>
						<xsl:if  test="notification_data/request/manual_description != ''" >
						<tr>
							<td><strong>@@please_note@@: </strong>@@manual_description_note@@ - <xsl:value-of select="notification_data/request/manual_description"/></td>
						</tr>
						</xsl:if>
						<tr>
							<td><strong>@@request_id@@: </strong><img src="cid:request_id_barcode.png" alt="Request Barcode"/></td>
						</tr>
						<xsl:if  test="notification_data/phys_item_display/barcode != ''">
						<tr>
							<td><strong>@@item_barcode@@: </strong><img src="cid:item_id_barcode.png" alt="Item Barcode"/></td>
						</tr>
						</xsl:if>


						<xsl:if test="notification_data/user_for_printing/name">

						<tr>
							<td>
						<strong>@@requested_for@@: </strong>
							<xsl:value-of select="notification_data/user_for_printing/name"/></td>
						</tr>

						</xsl:if>
\t\t\t\t\t\t
						<xsl:if test="notification_data/proxy_requester/name">
							<tr>
								<td><strong>@@proxy_requester@@: </strong><xsl:value-of select="notification_data/proxy_requester/name"/></td>
							</tr>
						</xsl:if>

						<tr>
							<td><xsl:call-template name="recordTitle" />
							</td>
						</tr>

							<xsl:if test="notification_data/phys_item_display/isbn != ''">
								<tr>
								<td>ISBN: <xsl:value-of select="notification_data/phys_item_display/isbn"/></td>
								</tr>
							</xsl:if>
							<xsl:if test="notification_data/phys_item_display/issn != ''">
								<tr>
								<td>ISSN: <xsl:value-of select="notification_data/phys_item_display/issn"/></td>
								</tr>
							</xsl:if>
							<xsl:if test="notification_data/phys_item_display/edition != ''">
								<tr>
								<td>Edition: <xsl:value-of select="notification_data/phys_item_display/edition"/></td>
								</tr>
							</xsl:if>
							<xsl:if test="notification_data/phys_item_display/imprint != ''">
								<tr>
								<td>@@imprint@@: <xsl:value-of select="notification_data/phys_item_display/imprint"/></td>
								</tr>
							</xsl:if>

						<!-- BEGIN OPTIONAL EXTERNAL ID -->
						<xsl:if test="normalize-space(notification_data/external_id) != ''">
						  <tr><td><strong>External ID: </strong><xsl:value-of select="notification_data/external_id"/></td></tr>
						</xsl:if>
						<!-- END OPTIONAL EXTERNAL ID -->

						<strong></strong>
						<tr>
							<td><h2><strong>@@location@@: </strong><xsl:value-of select="notification_data/phys_item_display/location_name"/></h2></td>
							<xsl:if test="notification_data/phys_item_display/call_number != ''">
								<td><h2><strong>@@call_number@@: </strong><xsl:value-of select="notification_data/phys_item_display/call_number"/></h2></td>
							</xsl:if>
							<xsl:if test="notification_data/phys_item_display/accession_number != ''">
								<td><h2><strong>@@accession_number@@: </strong><xsl:value-of select="notification_data/phys_item_display/accession_number"/></h2></td>
							</xsl:if>
						</tr>
						<xsl:if  test="notification_data/phys_item_display/shelving_location/string" >
							<xsl:if  test="notification_data/request/selected_inventory_type='ITEM'" >
							<tr>
								<td><strong>@@shelving_location_for_item@@: </strong>
								 <xsl:for-each select="notification_data/phys_item_display/shelving_location/string">
									<xsl:value-of select="."/>
								 &#160;
								 </xsl:for-each>
								</td>
							</tr>
							</xsl:if>
							<xsl:if  test="notification_data/request/selected_inventory_type='HOLDING'" >
							<tr>
								<td><strong>@@shelving_locations_for_holding@@: </strong>
								<xsl:for-each select="notification_data/phys_item_display/shelving_location/string">
									<xsl:value-of select="."/>
								&#160;
								 </xsl:for-each>
								</td>
							</tr>
							</xsl:if>
							<xsl:if  test="notification_data/request/selected_inventory_type='VIRTUAL_HOLDING'" >
							<tr>
								<td><strong>@@shelving_locations_for_holding@@: </strong>
								<xsl:for-each select="notification_data/phys_item_display/shelving_location/string">
									<xsl:value-of select="."/>
								&#160;
								 </xsl:for-each>
								</td>
							</tr>
							</xsl:if>
						</xsl:if>
						<xsl:if  test="notification_data/phys_item_display/display_alt_call_numbers/string" >
							<xsl:if  test="notification_data/request/selected_inventory_type='ITEM'" >
							<tr>
								<td><strong>@@alt_call_number@@: </strong>
								 <xsl:for-each select="notification_data/phys_item_display/display_alt_call_numbers/string">
									<xsl:value-of select="."/>
								 &#160;
								 </xsl:for-each>
								</td>
							</tr>
							</xsl:if>
							<xsl:if  test="notification_data/request/selected_inventory_type='HOLDING'" >
							<tr>
								<td><strong>@@alt_call_number@@: </strong>
								<xsl:for-each select="notification_data/phys_item_display/display_alt_call_numbers/string">
									<xsl:value-of select="."/>
								&#160;
								 </xsl:for-each>
								</td>
							</tr>
							</xsl:if>
							<xsl:if  test="notification_data/request/selected_inventory_type='VIRTUAL_HOLDING'" >
							<tr>
								<td><strong>@@alt_call_number@@: </strong>
								<xsl:for-each select="notification_data/phys_item_display/display_alt_call_numbers/string">
									<xsl:value-of select="."/>
								&#160;
								 </xsl:for-each>
								</td>
							</tr>
							</xsl:if>
						</xsl:if>

						<strong></strong>

						<tr>
							<td><strong>@@move_to_library@@: </strong><xsl:value-of select="notification_data/destination"/></td>
						</tr>
						<tr>
							<td><strong>@@request_type@@: </strong><xsl:value-of select="notification_data/request_type"/></td>
						</tr>

						<xsl:if test="notification_data/request/system_notes != ''">
							<tr>
							<td><strong>@@system_notes@@:</strong><xsl:value-of select="notification_data/request/system_notes"/></td>
						</tr>
						</xsl:if>

						<xsl:if test="notification_data/request/note != ''">
							<tr>
							<td><strong>Request Note:</strong> <xsl:value-of select="notification_data/request/note"/></td>
						</tr>
						</xsl:if>


					</table>
				</div>
			</div>




	<xsl:call-template name="lastFooter" /> <!-- footer.xsl -->





</body>
</html>`;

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

function applyHoldShelfCustomizationChoice(templateText, state) {
  if (state.letterType === 'pick-from-shelf') {
    let localCircHtml = '';

    if (state.hasCustomHoldShelfLetter === 'no') {
      localCircHtml = applyExternalIdChoice(DEFAULT_PICK_FROM_SHELF_HOLD_SHELF_HTML, state);
    } else if (state.hasCustomHoldShelfLetter === 'yes') {
      localCircHtml = extractFirstHtmlFragment(state.customHoldShelfLetterXsl);
    }

    return templateText.replace(
      /<!-- Start Add Your Local Circ Customizations Here Starting with <html> -->[\s\S]*?<!-- End Local Circ Customizations ending with <\/html> -->/,
      `<!-- Start Add Your Local Circ Customizations Here Starting with <html> --> \n\n${localCircHtml}\n\n<!-- End Local Circ Customizations ending with </html> -->`
    );
  }

  return templateText;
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

function applyCreateDateFormat(templateText, state) {
    return templateText.replaceAll('@@CREATE_DATE_FORMAT@@', state.createDateFormat || 'numerical');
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
  const usesSplitLayout = shouldUseSectionSplitLayout(state);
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

function shouldUseSectionSplitLayout(state) {
  const metadataCount = (state.metadataOptions || []).filter((option) => PHYSICAL_SPLIT_ELIGIBLE_METADATA.has(option)).length + (state.includeExternalId === 'yes' ? 1 : 0);
  const hasCheckboxConditionReport = state.noteAreaType === 'checkboxes';
  const hasBothLabels = state.labelChoice === 'both-labels';
  const labelsTriggerSplit = true;

  return (hasBothLabels || (((state.labelChoice !== '' && state.labelChoice !== 'no-label') && labelsTriggerSplit) || state.includeCustomMessage === 'yes'))
    && (hasBothLabels || metadataCount >= 8 || hasCheckboxConditionReport || state.includeCustomMessage === 'yes');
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
    .replaceAll(
      'style="font-size:16px;width:350px"',
      'style="font-size:16px;width:336px; overflow-wrap:normal; word-break:normal; hyphens:none;"'
    )
    .replaceAll(
      'style="font-size:18px;width:350px"',
      'style="font-size:18px;width:336px; overflow-wrap:normal; word-break:normal; hyphens:none;"'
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

function normalizeMovedCustomMessageBlock(customMessageBlock) {
  if (!customMessageBlock) {
    return '';
  }

  return customMessageBlock
    .replaceAll('width:350px;', 'width:336px; min-width:336px; max-width:336px;')
    .replaceAll('width:350px', 'width:336px')
    .concat('\n                          <div style="height:12px;"></div>');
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

function stripOuterPhysicalTableForPickFromShelf(leftPhysicalContent, state) {
return leftPhysicalContent
    .replace(/^\s*<table\b[^>]*>\s*/i, '')
    .replace(/\s*<\/table>\s*$/i, '')
    .trim();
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

  const leftPhysicalContent = stripOuterPhysicalTableForPickFromShelf(
    trimPhysicalContentForLeftCell(stripPhysicalSectionWrapper(templateWithoutNote)),
    state
  );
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

function normalizeXmlForParsing(text) {
  return text
    .replace(/^\uFEFF/, '')
    .replace(/^\s+<\?xml/, '<?xml');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getXmlValue(xmlDoc, selector) {
  return xmlDoc.querySelector(selector)?.textContent?.trim() || '';
}

function formatPreviewCreateDate(dateText, format) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateText || '');

  if (!match) {
    return dateText || '';
  }

  const [, month, day, year] = match;
  const monthIndex = Number(month) - 1;
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthName = monthNames[monthIndex] || month;

  if (format === 'numerical-europe') {
    return `${day}/${month}/${year}`;
  }

  if (format === 'readable') {
    return `${monthName} ${Number(day)}, ${year}`;
  }

  if (format === 'readable-europe') {
    return `${Number(day)} ${monthName} ${year}`;
  }

  return `${month}/${day}/${year}`;
}

function buildPickFromShelfFallbackPreview(xmlText, state) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(normalizeXmlForParsing(xmlText), 'application/xml');

  if (xmlDoc.querySelector('parsererror')) {
    return '';
  }

  const isHoldShelf = getXmlValue(xmlDoc, 'notification_data > group_qualifier') === '';
  const externalId = getXmlValue(xmlDoc, isHoldShelf ? 'notification_data > external_id' : 'notification_data > incoming_request > external_request_id');
  const externalIdRow = state.includeExternalId === 'yes' && externalId
    ? `<tr><td><strong>External ID: </strong>${escapeHtml(externalId)}</td></tr>` : '';
  const title = getXmlValue(xmlDoc, 'notification_data > phys_item_display > title')
    || getXmlValue(xmlDoc, 'notification_data > incoming_request > title');
  const author = getXmlValue(xmlDoc, 'notification_data > phys_item_display > author');
  const currentDate = getXmlValue(xmlDoc, 'notification_data > general_data > current_date');
  const letterName = getXmlValue(xmlDoc, 'notification_data > general_data > letter_name');
  const requesterName = getXmlValue(xmlDoc, 'notification_data > user_for_printing > name');
  const requesterId = getXmlValue(xmlDoc, 'notification_data > user_for_printing > identifiers > code_value > value');
  const additionalId = getXmlValue(xmlDoc, 'notification_data > additional_id');
  const partnerName = getXmlValue(xmlDoc, 'notification_data > partner_name');
  const podName = getXmlValue(xmlDoc, 'notification_data > pod_name');
  const requesterEmail = getXmlValue(xmlDoc, 'notification_data > incoming_request > requester_email');
  const groupQualifier = getXmlValue(xmlDoc, 'notification_data > group_qualifier');
  const incomingCreateDate = getXmlValue(xmlDoc, 'notification_data > incoming_request > create_date');
  const locationName = getXmlValue(xmlDoc, 'notification_data > phys_item_display > location_name');
  const callNumber = getXmlValue(xmlDoc, 'notification_data > phys_item_display > call_number');
  const barcode = getXmlValue(xmlDoc, 'notification_data > phys_item_display > barcode');
  const isbn = getXmlValue(xmlDoc, 'notification_data > phys_item_display > isbn');
  const edition = getXmlValue(xmlDoc, 'notification_data > phys_item_display > edition');
  const imprint = getXmlValue(xmlDoc, 'notification_data > phys_item_display > imprint');
  const requestType = getXmlValue(xmlDoc, 'notification_data > request_type')
    || getXmlValue(xmlDoc, 'notification_data > request > request_type_display')
    || getXmlValue(xmlDoc, 'notification_data > request > request_type');
  const note = getXmlValue(xmlDoc, 'notification_data > request > note');
  const systemNotes = getXmlValue(xmlDoc, 'notification_data > request > system_notes');
  const destination = getXmlValue(xmlDoc, 'notification_data > destination');
  const expirationDate = getXmlValue(xmlDoc, 'notification_data > request > work_flow_entity > expiration_date');
  const noRenewals = getXmlValue(xmlDoc, 'notification_data > renewals_allowed').toLowerCase() === 'false';
  const formattedCreateDate = formatPreviewCreateDate(incomingCreateDate, state.createDateFormat || 'numerical');
  const logoUrl = state.includeLogo === 'yes' ? state.logoUrl : '';

  if (isHoldShelf) {
    const safeRequesterName = requesterName || '(no patron name in sample)';

    return `
      <div class="messageArea">
        <h1><strong>Requested For: ${escapeHtml(safeRequesterName)}</strong></h1>
        <table cellspacing="0" cellpadding="5" border="0" style="background-color:#e9e9e9; width:100%; height:30px;">
          <tr>
            <td><h1>${escapeHtml(letterName)}</h1></td>
            <td align="right">${escapeHtml(currentDate)}</td>
          </tr>
        </table>
        <div class="messageBody">
          <table role="presentation" cellspacing="0" cellpadding="5" border="0">
            ${barcode ? `<tr><td><strong>Item Barcode: </strong><img src="cid:item_id_barcode.png" alt="Item Barcode" /></td></tr>` : ''}
            <tr><td><strong>Title: </strong>${escapeHtml(title)}</td></tr>
            ${author ? `<tr><td><strong>By: </strong>${escapeHtml(author)}</td></tr>` : ''}
            ${isbn ? `<tr><td><strong>ISBN: </strong>${escapeHtml(isbn)}</td></tr>` : ''}
            ${edition ? `<tr><td><strong>Edition: </strong>${escapeHtml(edition)}</td></tr>` : ''}
            ${imprint ? `<tr><td><strong>Imprint: </strong>${escapeHtml(imprint)}</td></tr>` : ''}
            ${externalIdRow}
            <tr><td><h2><strong>Location: </strong>${escapeHtml(locationName)}</h2></td>${callNumber ? `<td><h2><strong>Call Number: </strong>${escapeHtml(callNumber)}</h2></td>` : ''}</tr>
            <tr><td><strong>Move To Library: </strong>${escapeHtml(destination)}</td></tr>
            <tr><td><strong>Request Type: </strong>${escapeHtml(requestType)}</td></tr>
            ${systemNotes ? `<tr><td><strong>System Notes:</strong> ${escapeHtml(systemNotes)}</td></tr>` : ''}
            ${note ? `<tr><td><strong>Request Note:</strong> ${escapeHtml(note)}</td></tr>` : ''}
          </table>
        </div>
      </div>
    `;
  }

  return `
    <div class="messageArea">
      <div class="messageBody">
        <table border="0" cellspacing="0" cellpadding="0" style="width:350px; max-width:350px; table-layout:fixed;">
          ${partnerName ? `<tr><td style="font-size:14pt; width:350px;"><strong>${escapeHtml(partnerName)}</strong></td></tr>` : ''}
          ${podName ? `<tr><td style="width:350px;"><b>Pod:&nbsp;</b>${escapeHtml(podName)}</td></tr>` : ''}
          ${state.includePartnerEmail === 'no' || !requesterEmail ? '' : `<tr><td style="width:350px;"><b>Requester Email:</b> ${escapeHtml(requesterEmail)}</td></tr>`}
          ${state.includeCreateDate === 'no' || !formattedCreateDate ? '' : `<tr><td style="width:350px;"><b>Date:&nbsp;</b>${escapeHtml(formattedCreateDate)}</td></tr>`}
        </table>
        ${logoUrl ? `<img src="${escapeHtml(logoUrl)}" alt="Library Logo" style="display:block; margin:12px auto; max-height:100px; max-width:350px;" />` : ''}
        <table role="presentation" cellspacing="0" cellpadding="2" border="0" style="width:350px; max-width:350px; table-layout:fixed;">
          <tr>
            <td style="width:350px;">
              <div class="emphBox" style="border:2px solid #000; padding:6px;">
                <div><b>Location:&nbsp;</b><span class="locCallValue">${escapeHtml(locationName)}</span></div>
                <div><b>Call Number:&nbsp;</b><b class="locCallValue">${escapeHtml(callNumber)}</b></div>
              </div>
            </td>
          </tr>
        </table>
        <table role="presentation" cellspacing="0" cellpadding="5" border="0">
          ${groupQualifier ? `<tr><td><img src="cid:group_qualifier.png" alt="group_qualifier" /></td></tr>` : ''}
          <tr><td><div class="recordTitle"><span class="spacer_after_1em">${escapeHtml(title)}</span></div>${author ? `<div><span class="spacer_after_1em"><span class="recordAuthor">By ${escapeHtml(author)}</span></span></div>` : ''}</td></tr>
          <tr><td><b>Due Date:</b> ${escapeHtml(expirationDate)}</td></tr>
          ${systemNotes ? `<tr><td><strong>System Notes:</strong> ${escapeHtml(systemNotes)}</td></tr>` : ''}
          ${note ? `<tr><td><strong>Request Note:</strong> ${escapeHtml(note)}</td></tr>` : ''}
          ${externalIdRow}
          ${barcode ? `<tr><td><img src="cid:item_id_barcode.png" alt="Item Barcode" /></td></tr>` : ''}
          ${noRenewals ? '<tr><td><font color="red">NO RENEWALS</font></td></tr>' : ''}
          <tr><td><b>Item Condition Report</b></td></tr>
        </table>
        <table cellspacing="0" cellpadding="5" border="1" style="width:350px; table-layout:fixed;">
          <tr><td><b><span style="font-size:18px;">&#9633;</span> Binding Issues</b></td><td><b><span style="font-size:18px;">&#9633;</span> Writing/Highlighting</b></td></tr>
          <tr><td><b><span style="font-size:18px;">&#9633;</span> Cover/Spine Issues</b></td><td><b><span style="font-size:18px;">&#9633;</span> Liquid Damage/Stained</b></td></tr>
          <tr><td><b><span style="font-size:18px;">&#9633;</span> Missing CD/DVD</b></td><td><b><span style="font-size:18px;">&#9633;</span> Other (describe below)</b></td></tr>
        </table>
        <h1><font color="red">Do Not Remove Strap</font></h1>
      </div>
    </div>
  `;
}

window.letterModules = window.letterModules || {};
window.letterModules['pick-from-shelf'] = {
stateFields: ["includeExternalId","hasCustomHoldShelfLetter","customHoldShelfLetterXsl","includeLogo","logoUrl","includePartnerEmail","labelChoice","includeCreateDate","createDateFormat","noteAreaType","includeCustomMessage","customMessageText"],
trimFields: ["logoUrl"],
syncQuestions(state, fields) {
    const active = state.letterType === 'pick-from-shelf';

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
refreshFields: ["includeExternalId","noteAreaType"],
liveFields: ["customHoldShelfLetterXsl","customMessageText","logoUrl"],
sampleChangeFields: [],
definition: {
  "code": "B",
  "shortName": "Pick from shelf (Alma P2P Pull Slip)",
  "almaLetter": "Ful Resource Request Letter",
  "chunks": [
    "shell",
    "real-template-file"
  ],
  "templateFile": "./letters/pick-from-shelf/pull-slip-request-letter.xsl"
},
previewSamples: {
  "resource-sharing": {
    "label": "Resource Sharing",
    "file": "./letters/pick-from-shelf/sample-resource-sharing.xml"
  },
  "hold-shelf": {
    "label": "Hold Shelf",
    "file": "./letters/pick-from-shelf/sample-hold-shelf.xml"
  }
},
getAllowedPreviewSamples(state) { return ["resource-sharing","hold-shelf"]; },
applyTemplateReplacements(templateText, state) {
  const logoUrl = state.includeLogo === 'yes' ? state.logoUrl : '';
  let output = templateText.replaceAll('@@LOGO_URL@@', logoUrl || '');
  output = applyAlmaConfiguredLogoChoice(output, state);
  output = applyCreateDateChoice(output, state);
  output = applyCreateDateFormat(output, state);
  output = applyExternalIdChoice(output, state);
  output = applyHoldShelfCustomizationChoice(output, state);
  output = applyMetadataSelection(output, state);
  output = applyNoteAreaChoice(output, state);
  output = applyCustomMessageChoice(output, state);
  output = applySelectedLabelChoice(output, state);
  output = applySectionSplitLayout(output, state);
  output = applyLayoutClass(output, state);
  return output;
},
usesSplitLayout(state) { return shouldUseSectionSplitLayout(state); },
buildPreviewSafeXsl(xslText) {
  let output = xslText.replace(/<xsl:include href="[^"]+"\s*\/>\s*/g, '');
  if (!output.includes('<xsl:template name="generalStyle">')) {
    output = output.replace('<xsl:template match="/">', PREVIEW_INCLUDE_TEMPLATES + '\n<xsl:template match="/">');
  }
  return output;
},
buildFallbackPreview: buildPickFromShelfFallbackPreview,
validateState(state) {
  return state.hasCustomHoldShelfLetter === 'yes' && !extractFirstHtmlFragment(state.customHoldShelfLetterXsl)
    ? { fields: ['customHoldShelfLetterXsl'], message: 'Custom Hold Shelf XSL is Invalid' } : null;
}
};
}());
