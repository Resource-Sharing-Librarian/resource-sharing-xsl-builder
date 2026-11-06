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

function formatPreviewCityStatePostal(city, state, postalCode) {
  const cityState = [city, state].filter(Boolean).join(', ');

  return [cityState, postalCode].filter(Boolean).join(' ');
}

function buildShippingSlipFallbackLabel(xmlDoc, state) {
  const isFullPage = state.returnSlipPrintMethod === 'full-page-multiple';
  const includeReferenceBlock = !state.omitReferenceBlock;
  const isCompactBookInfoLabel = state.compactForBookInformation;
  const referenceStyle = isFullPage
    ? 'width:6.4in; max-width:6.4in; margin:0 auto 0.12in auto; font-size:22px; line-height:1.1;'
    : 'width:100%; max-width:350px; box-sizing:border-box; margin:0 0 6px 0; font-size:10px; line-height:1.15; overflow-wrap:anywhere;';
  const tableStyle = isFullPage
    ? 'width:6.4in; max-width:6.4in; height:8.8in; table-layout:fixed; border-collapse:collapse; margin:0 auto; page-break-after:always; border:2px solid #000;'
    : 'width:100%; max-width:350px; box-sizing:border-box; table-layout:fixed; border-collapse:collapse; margin:0; border:2px solid #000; overflow-wrap:anywhere;';
  const returnCellStyle = isFullPage
    ? 'font-size:24px;width:6.4in; height:2.2in; padding:0.28in; line-height:1.12; border-bottom:2px solid #000; text-align:left;'
    : `font-size:10px; width:auto; padding:${isCompactBookInfoLabel ? '7px 14px' : '12px 16px'}; line-height:1.15; border-bottom:2px solid #000; text-align:left; overflow-wrap:anywhere;`;
  const shipCellStyle = isFullPage
    ? 'font-size:42px;width:6.4in; height:5.8in; padding:0.28in; line-height:1.05; text-align:center;'
    : `font-size:${isCompactBookInfoLabel ? '22px' : '24px'}; width:auto; padding:10px 18px; line-height:1.05; text-align:center; overflow-wrap:anywhere;`;
  const sectionLabelStyle = isFullPage
    ? 'font-size:20px; font-weight:bold; text-transform:uppercase;'
    : 'font-size:9px; font-weight:bold; text-transform:uppercase;';
  const hasOwningAddress = Boolean(
    getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > address1')
    || getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > city')
  );
  const returnField = (itemField, organizationField) => getXmlValue(xmlDoc, hasOwningAddress
    ? `notification_data > item > owning_library_details > ${itemField}`
    : `notification_data > organization_unit > ${organizationField}`);
  const lendingAddress = [
    returnField('name', 'name') || getXmlValue(xmlDoc, 'notification_data > organization_unit > name'),
    returnField('address1', 'address > line1'),
    returnField('address2', 'address > line2'),
    returnField('address3', 'address > line3'),
    returnField('address4', 'address > line4'),
    returnField('address5', 'address > line5'),
    formatPreviewCityStatePostal(
      returnField('city', 'address > city'),
      returnField('state', 'address > state_province'),
      returnField('postal_code', 'address > postal_code')
    ),
    returnField('country', 'address > country')
  ].filter(Boolean);
  const partnerAddress = [
    getXmlValue(xmlDoc, 'notification_data > partner_name'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address1'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address2'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address3'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address4'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address5'),
    formatPreviewCityStatePostal(
      getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > city'),
      getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > state'),
      getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > postal_code')
    ),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > country')
  ].filter(Boolean);
  const title = getXmlValue(xmlDoc, 'notification_data > metadata > title') || getXmlValue(xmlDoc, 'notification_data > item > title');
  const externalId = getXmlValue(xmlDoc, 'notification_data > incoming_request > external_request_id').replace(/^.*\/\//, '');

  return `
    ${includeReferenceBlock ? `<div style="${referenceStyle}">
      <b>Title: </b>${escapeHtml(title)}
      <br/>
      <b>External Identifier: </b>${escapeHtml(externalId)}
    </div>` : ''}
    <table class="shippingLabel" cellspacing="0" cellpadding="0" border="0" style="${tableStyle}">
      <tr>
        <td style="${returnCellStyle}">
          <div style="${sectionLabelStyle}">Return To</div>
          <br/>
          ${lendingAddress.map((line, index) => `<div>${index === 0 ? `<b>${escapeHtml(line)}</b>` : escapeHtml(line)}</div>`).join('')}
        </td>
      </tr>
      <tr>
        <td style="${shipCellStyle}">
          <div style="${sectionLabelStyle}">Ship To</div>
          <br/>
          ${partnerAddress.map((line) => `<div><b>${escapeHtml(line)}</b></div>`).join('')}
        </td>
      </tr>
    </table>
  `;
}

function buildShippingSlipPreviewLogo(state) {
  if (state.includeLogo === 'alma-logo') {
    return `
      <tr>
        <td style="padding:12px 0;">
          <div style="width:100%; max-width:350px; box-sizing:border-box; height:94px; border:1px solid #9fb0c3; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; background:#f8fafc;">
            <strong>Library Logo</strong>
            <span style="font-size:12px; color:#405369; margin-top:6px;">Configured in Alma</span>
          </div>
        </td>
      </tr>
    `;
  }

  if (state.includeLogo === 'yes' && state.logoUrl) {
    return `
      <tr>
        <td style="padding:12px 0;">
          <div style="width:100%; max-width:350px; text-align:center;">
            <img src="${escapeHtml(state.logoUrl)}" alt="Library Logo" style="display:block; margin:0 auto; max-height:100px; max-width:100%;" />
          </div>
        </td>
      </tr>
    `;
  }

  return '';
}

function buildShippingSlipFallbackMetadataRows(xmlDoc, state) {
  const selectedMetadata = new Set(state.metadataOptions || []);
  const metadataDefinitions = [
    ['title', 'Title', 'notification_data > metadata > title'],
    ['author', 'Author', 'notification_data > metadata > author'],
    ['isbn', 'ISBN', 'notification_data > metadata > isbn'],
    ['oclc-number', 'OCLC Number', 'notification_data > metadata > oclc_number'],
    ['place-of-publication', 'Place of Publication', 'notification_data > metadata > place_of_publication'],
    ['publication-date', 'Publication Date', 'notification_data > metadata > publication_date'],
    ['publisher', 'Publisher', 'notification_data > metadata > publisher'],
    ['volume', 'Volume', 'notification_data > metadata > volume'],
    ['issue', 'Issue', 'notification_data > metadata > issue'],
    ['note-to-partner', 'Note to Partner', 'notification_data > note_to_partner']
  ];

  return metadataDefinitions
    .filter(([option]) => selectedMetadata.has(option))
    .map(([, label, selector]) => [label, getXmlValue(xmlDoc, selector)])
    .filter(([, value]) => value)
    .map(([label, value]) => `<tr><td style="padding:2px 4px;"><strong> ${escapeHtml(label)}: </strong>${escapeHtml(value)}</td></tr>`)
    .join('');
}

function buildShippingSlipFallbackPreview(xmlText, state = {}) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(normalizeXmlForParsing(xmlText), 'application/xml');

  if (xmlDoc.querySelector('parsererror')) {
    return '';
  }

  if (state.returnSlipContentMode === 'shipping-label-only') {
    return buildShippingSlipFallbackLabel(xmlDoc, state);
  }

  if (state.returnSlipContentMode === 'include-book-information') {
    const partnerName = getXmlValue(xmlDoc, 'notification_data > partner_name');
    const email = getXmlValue(xmlDoc, 'notification_data > email');
    const groupQualifier = getXmlValue(xmlDoc, 'notification_data > group_qualifier');
    const metadataRows = buildShippingSlipFallbackMetadataRows(xmlDoc, state);
    const externalId = getXmlValue(xmlDoc, 'notification_data > incoming_request > external_request_id');
    const defaultLabelState = {
      ...state,
      returnSlipPrintMethod: 'default-size',
      omitReferenceBlock: true,
      alignWithBookMetadata: true,
      compactForBookInformation: true
    };

    return `
      <div class="messageArea">
        <div class="messageBody">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; max-width:350px; box-sizing:border-box; margin:0; border-collapse:collapse; table-layout:fixed; overflow-wrap:anywhere; font-size:16px; line-height:1.35;">
            <tr><td><h1 style="font-size:2em; margin:0 0 24px 0;">Ship to Borrowing Library</h1></td></tr>
            ${partnerName ? `<tr><td><strong>Ship To: </strong>${escapeHtml(partnerName)}</td></tr>` : ''}
            ${email ? `<tr><td style="padding-top:8px;"><strong>Email: </strong>${escapeHtml(email)}</td></tr>` : ''}
            ${buildShippingSlipPreviewLogo(state)}
            ${groupQualifier ? `<tr><td style="padding:14px 0 10px 0; text-align:center;"><img src="cid:group_qualifier.png" alt="group_qualifier" style="display:block; margin:0 auto; max-width:100%; height:auto;"/></td></tr>` : ''}
            ${metadataRows ? `<tr><td><br/><table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; max-width:350px; box-sizing:border-box; border:2px solid #000; border-collapse:collapse; table-layout:fixed; overflow-wrap:anywhere; font-size:13px; line-height:1.15;">${metadataRows}</table></td></tr>` : ''}
            ${state.includeExternalId === 'yes' && externalId ? `<!-- BEGIN OPTIONAL EXTERNAL ID --><tr><td style="padding-top:4px;"><strong>External ID: </strong>${escapeHtml(externalId.replace(/^.*\/\//, ''))}</td></tr><!-- END OPTIONAL EXTERNAL ID -->` : ''}
          </table>
          <br/>
          ${buildShippingSlipFallbackLabel(xmlDoc, defaultLabelState)}
        </div>
      </div>
    `;
  }

  const shippingAddressParts = [
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address1'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address2'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address3'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address4'),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > address5'),
    [
      getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > city'),
      getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > state'),
      getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > postal_code')
    ].filter(Boolean).join(' '),
    getXmlValue(xmlDoc, 'notification_data > partner_shipping_info_list > partner_shipping_info > country')
  ].filter(Boolean);
  const item = {
    title: getXmlValue(xmlDoc, 'notification_data > metadata > title') || getXmlValue(xmlDoc, 'notification_data > item > title'),
    author: getXmlValue(xmlDoc, 'notification_data > metadata > author') || getXmlValue(xmlDoc, 'notification_data > item > author'),
    volume: getXmlValue(xmlDoc, 'notification_data > metadata > volume'),
    issue: getXmlValue(xmlDoc, 'notification_data > metadata > issue'),
    library: getXmlValue(xmlDoc, 'notification_data > item > library_name'),
    location: getXmlValue(xmlDoc, 'notification_data > item > location_name'),
    barcode: getXmlValue(xmlDoc, 'notification_data > incoming_request > item_barcode')
      || getXmlValue(xmlDoc, 'notification_data > item > optional_barcodes > string')
  };
  const currentDate = getXmlValue(xmlDoc, 'notification_data > general_data > current_date');
  const letterName = getXmlValue(xmlDoc, 'notification_data > general_data > letter_name') || 'Resource Sharing Shipping Slip Letter';
  const partnerName = getXmlValue(xmlDoc, 'notification_data > partner_name');
  const email = getXmlValue(xmlDoc, 'notification_data > email');
  const phone = getXmlValue(xmlDoc, 'notification_data > phone');
  const requestFormat = getXmlValue(xmlDoc, 'notification_data > incoming_request > format');
  const requestNote = getXmlValue(xmlDoc, 'notification_data > incoming_request > note');
  const requesterEmail = getXmlValue(xmlDoc, 'notification_data > incoming_request > requester_email');
  const qualifier = getXmlValue(xmlDoc, 'notification_data > qualifier');
  const groupQualifier = getXmlValue(xmlDoc, 'notification_data > group_qualifier');

  return `
    <div class="messageArea">
      <table cellspacing="0" cellpadding="5" border="0" style="background-color:#e9e9e9; width:100%; height:30px;">
        <tr>
          <td><h1>${escapeHtml(letterName)}</h1></td>
          <td align="right">${escapeHtml(currentDate)}</td>
        </tr>
      </table>
      <div class="messageBody">
        <table cellspacing="0" cellpadding="5" border="0">
          ${partnerName ? `<tr><td><b>Supplied To: </b>${escapeHtml(partnerName)}</td></tr>` : ''}
          ${shippingAddressParts.length ? `<tr><td><b>Shipping Address: </b></td></tr>${shippingAddressParts.map((line) => `<tr><td>${escapeHtml(line)}</td></tr>`).join('')}` : ''}
          ${email ? `<tr><td><b>Email: </b>${escapeHtml(email)}</td></tr>` : ''}
          ${phone ? `<tr><td><b>Phone: </b>${escapeHtml(phone)}</td></tr>` : ''}
          <tr><td><b>My ID: </b><img src="cid:externalId.png" alt="externalId" /></td></tr>
          ${qualifier ? `<tr><td><b>Qualifier: </b><img src="cid:qualifier.png" alt="qualifier" /></td></tr>` : ''}
          ${groupQualifier ? `<tr><td><b>Group Qualifier: </b><img src="cid:group_qualifier.png" alt="group_qualifier" /></td></tr>` : ''}
          ${requestFormat ? `<tr><td><b>Format: </b>${escapeHtml(requestFormat)}</td></tr>` : ''}
          ${requestNote ? `<tr><td><b>Request Note: </b>${escapeHtml(requestNote)}</td></tr>` : ''}
          ${requesterEmail ? `<tr><td><b>Requester Email: </b>${escapeHtml(requesterEmail)}</td></tr>` : ''}
          ${item.barcode ? `<tr><td><b>Item Barcode: </b><img src="cid:Barcode1.png" alt="Barcode1" /></td></tr>` : ''}
          ${item.library ? `<tr><td><b>Library: </b>${escapeHtml(item.library)}</td></tr>` : ''}
          ${item.location ? `<tr><td><b>Location: </b>${escapeHtml(item.location)}</td></tr>` : ''}
          <tr>
            <td>
              ${item.title ? `<b>Title: </b>${escapeHtml(item.title)}&#160;` : ''}
              ${item.author ? `<b>Author: </b>${escapeHtml(item.author)}&#160;` : ''}
              ${item.volume ? `<b>Volume: </b>${escapeHtml(item.volume)}&#160;` : ''}
              ${item.issue ? `<b>Issue: </b>${escapeHtml(item.issue)}` : ''}
            </td>
          </tr>
        </table>
      </div>
    </div>
  `;
}

const letterId = 'resource-sharing-shipping-slip-letter';

  const metadataOptions = [
    {
      option: 'title',
      label: 'Title',
      test: "notification_data/metadata/title !=''",
      value: 'notification_data/metadata/title'
    },
    {
      option: 'author',
      label: 'Author',
      test: "notification_data/metadata/author !=''",
      value: 'notification_data/metadata/author'
    },
    {
      option: 'isbn',
      label: 'ISBN',
      test: "notification_data/metadata/isbn !=''",
      value: 'notification_data/metadata/isbn'
    },
    {
      option: 'oclc-number',
      label: 'OCLC Number',
      test: "notification_data/metadata/oclc_number !=''",
      value: 'notification_data/metadata/oclc_number'
    },
    {
      option: 'place-of-publication',
      label: 'Place of Publication',
      test: "notification_data/metadata/place_of_publication !=''",
      value: 'notification_data/metadata/place_of_publication'
    },
    {
      option: 'publication-date',
      label: 'Publication Date',
      test: "notification_data/metadata/publication_date !=''",
      value: 'notification_data/metadata/publication_date'
    },
    {
      option: 'publisher',
      label: 'Publisher',
      test: "notification_data/metadata/publisher !=''",
      value: 'notification_data/metadata/publisher'
    },
    {
      option: 'volume',
      label: 'Volume',
      test: "notification_data/metadata/volume !=''",
      value: 'notification_data/metadata/volume'
    },
    {
      option: 'issue',
      label: 'Issue',
      test: "notification_data/metadata/issue !=''",
      value: 'notification_data/metadata/issue'
    },
    {
      option: 'note-to-partner',
      label: 'Note to Partner',
      test: "notification_data/note_to_partner !=''",
      value: 'notification_data/note_to_partner'
    }
  ];

  function buildLogoBlock(state, helpers) {
    if (state.includeLogo === 'alma-logo') {
      return [
        '							<tr>',
        '								<td style="padding:12px 0;">',
        '									<div style="width:100%; max-width:350px; text-align:center;">',
        '										<img src="cid:logo.jpg" alt="logo" style="max-width:100%; max-height:100px; height:auto;"/>',
        '									</div>',
        '								</td>',
        '							</tr>'
      ].join('\n');
    }

    if (state.includeLogo === 'yes' && state.logoUrl) {
      return [
        '							<tr>',
        '								<td style="padding:12px 0;">',
        '									<div style="width:100%; max-width:350px; text-align:center;">',
        `										<img src="${helpers.escapeHtml(state.logoUrl)}" alt="Library Logo" style="display:block; margin:0 auto; max-height:100px; max-width:100%;" />`,
        '									</div>',
        '								</td>',
        '							</tr>'
      ].join('\n');
    }

    return '';
  }

  function buildMetadataBlock(state) {
    const selectedMetadata = new Set(state.metadataOptions || []);
    const selectedOptions = metadataOptions.filter(({ option }) => selectedMetadata.has(option));

    if (!selectedOptions.length) {
      return '';
    }

    const combinedTest = selectedOptions.map(({ test }) => test).join(' or ');
    const rows = selectedOptions.flatMap(({ label, test, value }) => [
      `											<xsl:if test="${test}">`,
      '												<tr>',
      '													<td style="padding:2px 4px;">',
      `														<strong> ${label}: </strong>`,
      `														<xsl:value-of select="${value}"/>`,
      '													</td>',
      '												</tr>',
      '											</xsl:if>'
    ]);

    return [
      `							<xsl:if test="${combinedTest}">`,
      '								<tr>',
      '									<td>',
      '										<br/>',
      '										<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; max-width:350px; box-sizing:border-box; border:2px solid #000; border-collapse:collapse; table-layout:fixed; overflow-wrap:anywhere; font-size:13px; line-height:1.15;">',
      ...rows,
      '										</table>',
      '									</td>',
      '								</tr>',
      '							</xsl:if>'
    ].join('\n');
  }

  function buildShippingLabelBlock(state) {
    const isFullPage = state.returnSlipPrintMethod === 'full-page-multiple';
    const includeReferenceBlock = !state.omitReferenceBlock;
    const isCompactBookInfoLabel = state.compactForBookInformation;
    const tableStyle = isFullPage
      ? 'width:6.4in; max-width:6.4in; height:8.8in; table-layout:fixed; border-collapse:collapse; margin:0 auto; page-break-after:always; border:2px solid #000;'
      : 'width:100%; max-width:350px; box-sizing:border-box; table-layout:fixed; border-collapse:collapse; margin:0; border:2px solid #000; overflow-wrap:anywhere;';
    const referenceBlockStyle = isFullPage
      ? 'width:6.4in; max-width:6.4in; margin:0 auto 0.12in auto; font-size:22px; line-height:1.1;'
      : 'width:100%; max-width:350px; box-sizing:border-box; margin:0 0 6px 0; font-size:10px; line-height:1.15; overflow-wrap:anywhere;';
    const returnCellStyle = isFullPage
      ? 'font-size:24px;width:6.4in; height:2.2in; padding:0.28in; line-height:1.12; border-bottom:2px solid #000; text-align:left;'
      : `font-size:10px; width:auto; padding:${isCompactBookInfoLabel ? '7px 14px' : '12px 16px'}; line-height:1.15; border-bottom:2px solid #000; text-align:left; overflow-wrap:anywhere;`;
    const shipCellStyle = isFullPage
      ? 'font-size:42px;width:6.4in; height:5.8in; padding:0.28in; line-height:1.05; text-align:center;'
      : `font-size:${isCompactBookInfoLabel ? '22px' : '24px'}; width:auto; padding:10px 18px; line-height:1.05; text-align:center; overflow-wrap:anywhere;`;
    const sectionLabelStyle = isFullPage
      ? 'font-size:20px; font-weight:bold; text-transform:uppercase;'
      : 'font-size:9px; font-weight:bold; text-transform:uppercase;';

    return [
      ...(includeReferenceBlock ? [
        `				<div style="${referenceBlockStyle}">`,
        '					<b>Title: </b><xsl:value-of select="notification_data/metadata/title"/>',
        '					<br/>',
        '					<b>External Identifier: </b><xsl:call-template name="id-info-hdr"/>',
        '				</div>'
      ] : []),
      `				<table class="shippingLabel" cellspacing="0" cellpadding="0" border="0" style="${tableStyle}">`,
      '					<tr>',
      `						<td style="${returnCellStyle}">`,
      `							<div style="${sectionLabelStyle}">Return To</div>`,
      '							<br/>',
      '							<xsl:choose>',
      '								<xsl:when test="normalize-space(notification_data/item/owning_library_details/address1) != \'\' or normalize-space(notification_data/item/owning_library_details/city) != \'\'">',
      '							<xsl:if test="notification_data/item/owning_library_details/name !=\'\' or notification_data/organization_unit/name !=\'\'"><div><b><xsl:value-of select="(notification_data/item/owning_library_details/name[normalize-space(.) != \'\'] | notification_data/organization_unit/name[normalize-space(.) != \'\'])[1]"/></b></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address1 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address1"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address2 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address2"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address3 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address3"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address4 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address4"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address5 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address5"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/city !=\'\' or notification_data/item/owning_library_details/state !=\'\' or notification_data/item/owning_library_details/postal_code !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/city"/><xsl:if test="notification_data/item/owning_library_details/city !=\'\' and notification_data/item/owning_library_details/state !=\'\'">, </xsl:if><xsl:value-of select="notification_data/item/owning_library_details/state"/><xsl:if test="notification_data/item/owning_library_details/state !=\'\' and notification_data/item/owning_library_details/postal_code !=\'\'">&#160;</xsl:if><xsl:value-of select="notification_data/item/owning_library_details/postal_code"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/country !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/country"/></div></xsl:if>',
      '								</xsl:when>',
      '								<xsl:otherwise>',
      '									<xsl:if test="notification_data/organization_unit/name !=\'\'"><div><b><xsl:value-of select="notification_data/organization_unit/name"/></b></div></xsl:if>',
      ...[1, 2, 3, 4, 5].map(number => `									<xsl:if test="notification_data/organization_unit/address/line${number} !=''"><div><xsl:value-of select="notification_data/organization_unit/address/line${number}"/></div></xsl:if>`),
      '									<xsl:if test="notification_data/organization_unit/address/city !=\'\' or notification_data/organization_unit/address/state_province !=\'\' or notification_data/organization_unit/address/postal_code !=\'\'"><div><xsl:value-of select="notification_data/organization_unit/address/city"/><xsl:if test="notification_data/organization_unit/address/city !=\'\' and notification_data/organization_unit/address/state_province !=\'\'">, </xsl:if><xsl:value-of select="notification_data/organization_unit/address/state_province"/><xsl:if test="notification_data/organization_unit/address/state_province !=\'\' and notification_data/organization_unit/address/postal_code !=\'\'">&#160;</xsl:if><xsl:value-of select="notification_data/organization_unit/address/postal_code"/></div></xsl:if>',
      '									<xsl:if test="notification_data/organization_unit/address/country !=\'\'"><div><xsl:value-of select="notification_data/organization_unit/address/country"/></div></xsl:if>',
      '								</xsl:otherwise>',
      '							</xsl:choose>',
      '						</td>',
      '					</tr>',
      '					<tr>',
      `						<td style="${shipCellStyle}">`,
      `							<div style="${sectionLabelStyle}">Ship To</div>`,
      '							<br/>',
      '							<xsl:if test="notification_data/partner_name !=\'\'"><div><b><xsl:value-of select="notification_data/partner_name"/></b></div></xsl:if>',
      '							<xsl:for-each select="notification_data/partner_shipping_info_list/partner_shipping_info">',
      '								<xsl:if test="address1 !=\'\'"><div><b><xsl:value-of select="address1"/></b></div></xsl:if>',
      '								<xsl:if test="address2 !=\'\'"><div><b><xsl:value-of select="address2"/></b></div></xsl:if>',
      '								<xsl:if test="address3 !=\'\'"><div><b><xsl:value-of select="address3"/></b></div></xsl:if>',
      '								<xsl:if test="address4 !=\'\'"><div><b><xsl:value-of select="address4"/></b></div></xsl:if>',
      '								<xsl:if test="address5 !=\'\'"><div><b><xsl:value-of select="address5"/></b></div></xsl:if>',
      '								<xsl:if test="city !=\'\' or state !=\'\' or postal_code !=\'\'"><div><b><xsl:value-of select="city"/><xsl:if test="city !=\'\' and state !=\'\'">, </xsl:if><xsl:value-of select="state"/><xsl:if test="state !=\'\' and postal_code !=\'\'">&#160;</xsl:if><xsl:value-of select="postal_code"/></b></div></xsl:if>',
      '								<xsl:if test="country !=\'\'"><div><b><xsl:value-of select="country"/></b></div></xsl:if>',
      '							</xsl:for-each>',
      '						</td>',
      '					</tr>',
      '				</table>'
    ].join('\n');
  }

  function buildExternalIdBlock(state) {
    if (state.returnSlipContentMode !== 'include-book-information' || state.includeExternalId !== 'yes') {
      return '';
    }

    return [
      '<!-- BEGIN OPTIONAL EXTERNAL ID -->',
      '<xsl:if test="normalize-space(notification_data/incoming_request/external_request_id) != \'\'">',
      '  <tr><td style="padding-top:4px;"><strong>External ID: </strong><xsl:call-template name="id-info-hdr"/></td></tr>',
      '</xsl:if>',
      '<!-- END OPTIONAL EXTERNAL ID -->'
    ].join('\n');
  }

  function buildBookInformationContent(state, helpers) {
    const defaultLabelState = {
      ...state,
      returnSlipPrintMethod: 'default-size',
      omitReferenceBlock: true,
      alignWithBookMetadata: true,
      compactForBookInformation: true
    };

    return [
      '				<div class="messageArea">',
      '					<div class="messageBody">',
      '						<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:100%; max-width:350px; box-sizing:border-box; margin:0; border-collapse:collapse; table-layout:fixed; overflow-wrap:anywhere; font-size:16px; line-height:1.35;">',
      '							<tr><td><h1 style="font-size:2em; margin:0 0 24px 0;">Ship to Borrowing Library</h1></td></tr>',
      '							<tr><td><strong>Ship To: </strong><xsl:value-of select="notification_data/partner_name"/></td></tr>',
      '							<xsl:if test="notification_data/email !=\'\'"><tr><td style="padding-top:8px;"><strong>Email: </strong><xsl:value-of select="notification_data/email"/></td></tr></xsl:if>',
      buildLogoBlock(state, helpers),
      '							<xsl:if test="notification_data/group_qualifier !=\'\'">',
      '								<tr>',
      '									<td style="padding:14px 0 10px 0; text-align:center;">',
      '										<img src="cid:group_qualifier.png" alt="group_qualifier" style="display:block; margin:0 auto; max-width:100%; height:auto;"/>',
      '									</td>',
      '								</tr>',
      '							</xsl:if>',
      buildMetadataBlock(state),
      buildExternalIdBlock(state),
      '						</table>',
      '						<br/>',
      buildShippingLabelBlock(defaultLabelState),
      '					</div>',
      '				</div>'
    ].filter(Boolean).join('\n');
  }

  function applyContentChoice(templateText, state, helpers) {
    if (state.returnSlipContentMode === 'shipping-label-only') {
      return templateText.replace(
        /[ \t]*<xsl:call-template name="head" \/>[\s\S]*?<xsl:call-template name="lastFooter" \/>[^\r\n]*/g,
        `\n${buildShippingLabelBlock(state)}`
      );
    }

    if (state.returnSlipContentMode === 'include-book-information') {
      return templateText.replace(
        /[ \t]*<xsl:call-template name="head" \/>[\s\S]*?<xsl:call-template name="lastFooter" \/>[^\r\n]*/g,
        `\n${buildBookInformationContent(state, helpers)}`
      );
    }

    return templateText.replace(
      /[ \t]*<tr>\s*<td>\s*<b>External ID: <\/b>\s*<xsl:call-template name="id-info-hdr"\s*\/>\s*<\/td>\s*<\/tr>/g,
      ''
    );
  }

  function applyPodPrintPrevention(templateText, state, helpers) {
    if (state.preventSpecificPods !== 'yes') {
      return templateText;
    }

    const podNames = [
      state.preventSpecificPodName || 'Pod',
      ...(state.additionalPreventSpecificPodNames || [])
    ].filter(Boolean);
    const podPreventionBlock = podNames.flatMap((podName) => [
      `	<xsl:if  test="notification_data/pod_name='${helpers.escapeXml(podName)}'" >`,
      '		<xsl:message terminate="yes">Stops the label for libraries in the pod</xsl:message>',
      '	</xsl:if>'
    ]).join('\n');

    return templateText.replace(
      /(<xsl:template match="\/">\s*)<html>/,
      `$1${podPreventionBlock}\n\t<html>`
    );
  }
const originalModule = {
    metadataOptions,
    applyTemplateReplacements(templateText, state, helpers) {
      let output = applyPodPrintPrevention(templateText, state, helpers);
      output = applyContentChoice(output, state, helpers);
      return output;
    }
  };

function applyOriginalReplacements(templateText, state) {
  return originalModule.applyTemplateReplacements(templateText, state, { escapeHtml, escapeXml });
}

window.letterModules = window.letterModules || {};
window.letterModules['resource-sharing-shipping-slip-letter'] = {
stateFields: ["includeLogo","logoUrl","returnSlipContentMode","returnSlipPrintMethod","preventSpecificPods","preventSpecificPodName","includeExternalId"],
trimFields: ["logoUrl","preventSpecificPodName"],
syncQuestions(state, fields) {
    const active = state.letterType === 'resource-sharing-shipping-slip-letter';

    for (const field of fields('logoUrl')) {
      const group = field.closest('[data-dependent-question], [data-letter-question]');
      const visible = active && group && !group.hidden && group.style.display !== 'none';
      field.required = Boolean(visible);
      if (!visible) field.value = '';
    }
  },
dependentFields: ["includeLogo","returnSlipContentMode","preventSpecificPods"],
refreshFields: ["preventAdditionalPods","includeExternalId"],
liveFields: ["logoUrl"],
sampleChangeFields: [],
additionalPodEntryHtml: [
    '<label class="field field-wide">',
    '  <span>What pods? (must be exact name)</span>',
    '  <input type="text" name="additionalPreventSpecificPodName" value="" required>',
    '</label>',
    '<label class="field field-wide">',
    '  <span>Do you need to stop printing for additional pods?</span>',
    '  <select name="additionalPreventSpecificPods" required>',
    '    <option value="" selected>Select an option</option>',
    '    <option value="yes">Yes</option>',
    '    <option value="no">No</option>',
    '  </select>',
    '</label>'
  ].join(''),
onFieldChange(name, helpers) {
  if (name === 'preventSpecificPods') {
    if (helpers.getValue('preventSpecificPods') !== 'yes') helpers.clearAdditionalPodFields();
    else if (helpers.getValue('preventAdditionalPods') === 'yes') helpers.appendAdditionalPodEntry();
  } else if (name === 'preventAdditionalPods') {
    if (helpers.getValue('preventAdditionalPods') === 'yes') helpers.appendAdditionalPodEntry();
    else helpers.clearAdditionalPodFields();
  }
},
definition: {
  "code": "E",
  "shortName": "Resource Sharing Shipping Slip Letter",
  "almaLetter": "Resource Sharing Shipping Slip Letter",
  "chunks": [
    "shell",
    "real-template-file"
  ],
  "templateFile": "./letters/resource-sharing-shipping-slip-letter/resource-sharing-shipping-slip-letter.xsl"
},
previewSamples: {
  "resource-sharing-shipping-slip": {
    "label": "Resource Sharing Shipping Slip",
    "file": "./letters/resource-sharing-shipping-slip-letter/sample-resource-sharing-shipping-slip.xml"
  }
},
getAllowedPreviewSamples(state) { return ["resource-sharing-shipping-slip"]; },
applyTemplateReplacements(templateText, state) {
  const logoUrl = state.includeLogo === 'yes' ? state.logoUrl : '';
  let output = templateText.replaceAll('@@LOGO_URL@@', logoUrl || '');
  output = applyAlmaConfiguredLogoChoice(output, state);
  output = applyOriginalReplacements(output, state);
  return output.replaceAll('@@LAYOUT_CLASS@@', '');
},
metadataOptions: originalModule.metadataOptions,
buildPreviewSafeXsl(xslText) {
  let output = xslText.replace(/<xsl:include href="[^"]+"\s*\/>\s*/g, '');
  if (!output.includes('<xsl:template name="generalStyle">')) {
    output = output.replace('<xsl:template match="/">', PREVIEW_INCLUDE_TEMPLATES + '\n<xsl:template match="/">');
  }
  return output;
},
buildFallbackPreview: buildShippingSlipFallbackPreview
};
}());
