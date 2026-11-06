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

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const letterId = 'resource-sharing-return-slip-letter';

  const metadataOptions = [
    {
      option: 'title',
      label: 'Title',
      test: "notification_data/request/display/title !=''",
      value: 'notification_data/request/display/title'
    },
    {
      option: 'author',
      label: 'Author',
      test: "notification_data/request/display/author !=''",
      value: 'notification_data/request/display/author'
    },
    {
      option: 'isbn',
      label: 'ISBN',
      test: "notification_data/request/display/isbn !=''",
      value: 'notification_data/request/display/isbn'
    },
    {
      option: 'oclc-number',
      label: 'OCLC Number',
      test: "notification_data/request/display/oclc_number !=''",
      value: 'notification_data/request/display/oclc_number'
    },
    {
      option: 'place-of-publication',
      label: 'Place of Publication',
      test: "notification_data/request/display/place_of_publication !=''",
      value: 'notification_data/request/display/place_of_publication'
    },
    {
      option: 'publication-date',
      label: 'Publication Date',
      test: "notification_data/request/display/publication_date !=''",
      value: 'notification_data/request/display/publication_date'
    },
    {
      option: 'publisher',
      label: 'Publisher',
      test: "notification_data/request/display/publisher !=''",
      value: 'notification_data/request/display/publisher'
    },
    {
      option: 'volume',
      label: 'Volume',
      test: "notification_data/request/display/volume !=''",
      value: 'notification_data/request/display/volume'
    },
    {
      option: 'issue',
      label: 'Issue',
      test: "notification_data/request/display/issue !=''",
      value: 'notification_data/request/display/issue'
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
        '									<div style="width:350px; max-width:350px; text-align:center;">',
        '										<img src="cid:logo.jpg" alt="logo"/>',
        '									</div>',
        '								</td>',
        '							</tr>'
      ].join('\n');
    }

    if (state.includeLogo === 'yes' && state.logoUrl) {
      return [
        '							<tr>',
        '								<td style="padding:12px 0;">',
        '									<div style="width:350px; max-width:350px; text-align:center;">',
        `										<img src="${helpers.escapeHtml(state.logoUrl)}" alt="Library Logo" style="display:block; margin:0 auto; max-height:100px; max-width:350px;" />`,
        '									</div>',
        '								</td>',
        '							</tr>'
      ].join('\n');
    }

    return '';
  }

  function applyLogoChoice(templateText, state, helpers) {
    const logoBlock = buildLogoBlock(state, helpers);

    return templateText.replace(
      '							<!-- RETURN SLIP LOGO INSERTION POINT -->',
      logoBlock
    );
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
      '							<!-- BEGIN OPTIONAL BOOK INFORMATION -->',
      `							<xsl:if test="${combinedTest}">`,
      '								<tr>',
      '									<td>',
      '										<br/>',
      '										<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:350px; max-width:350px; border:2px solid #000; border-collapse:collapse; font-size:13px; line-height:1.15;">',
      ...rows,
      '										</table>',
      '									</td>',
      '								</tr>',
      '							</xsl:if>',
      '							<!-- END OPTIONAL BOOK INFORMATION -->'
    ].join('\n');
  }

  function buildExternalIdBlock(state) {
    if (state.returnSlipContentMode !== 'include-book-information' || state.includeExternalId !== 'yes') {
      return '';
    }

    return [
      '<!-- BEGIN OPTIONAL EXTERNAL ID -->',
      '<xsl:if test="normalize-space(notification_data/request/external_request_id) != \'\'">',
      '  <tr><td style="padding-top:4px;"><strong>External ID: </strong><xsl:value-of select="notification_data/request/external_request_id"/></td></tr>',
      '</xsl:if>',
      '<!-- END OPTIONAL EXTERNAL ID -->'
    ].join('\n');
  }

  function applyMetadataSelection(templateText, state) {
    return templateText.replace(
      /[ \t]*<!-- BEGIN OPTIONAL BOOK INFORMATION -->[\s\S]*?<!-- END OPTIONAL BOOK INFORMATION -->[^\S\r\n]*/g,
      `${[buildMetadataBlock(state), buildExternalIdBlock(state)].filter(Boolean).join('\n')}\n`
    );
  }

  function buildShippingLabelBlock(state) {
    const isFullPage = state.returnSlipPrintMethod === 'full-page-multiple';
    const includeReferenceBlock = !state.omitReferenceBlock;
    const alignsWithBookMetadata = state.alignWithBookMetadata;
    const isCompactBookInfoLabel = state.compactForBookInformation;
    const tableStyle = isFullPage
      ? 'width:6.4in; max-width:6.4in; height:8.8in; table-layout:fixed; border-collapse:collapse; margin:0 auto; page-break-after:always; border:2px solid #000;'
      : `width:350px; max-width:350px; table-layout:fixed; border-collapse:collapse;${alignsWithBookMetadata ? ' margin-left:20px;' : ''} border:2px solid #000;`;
    const referenceBlockStyle = isFullPage
      ? 'width:6.4in; max-width:6.4in; margin:0 auto 0.12in auto; font-size:22px; line-height:1.1;'
      : 'width:350px; max-width:350px; margin:0 0 6px 0; font-size:10px; line-height:1.15;';
    const returnCellStyle = isFullPage
      ? 'font-size:24px;width:6.4in; height:2.2in; padding:0.28in; line-height:1.12; border-bottom:2px solid #000; text-align:left;'
      : `font-size:10px;width:350px; padding:${isCompactBookInfoLabel ? '7px 14px' : '12px 16px'}; line-height:1.15; border-bottom:2px solid #000; text-align:left;`;
    const shipCellStyle = isFullPage
      ? 'font-size:42px;width:6.4in; height:5.8in; padding:0.28in; line-height:1.05; text-align:center;'
      : `font-size:${isCompactBookInfoLabel ? '22px' : '24px'};width:350px; height:${isCompactBookInfoLabel ? '170px' : '210px'}; padding:10px 18px; line-height:1.05; text-align:center;`;
    const sectionLabelStyle = isFullPage
      ? 'font-size:20px; font-weight:bold; text-transform:uppercase;'
      : 'font-size:9px; font-weight:bold; text-transform:uppercase;';

    return [
      ...(includeReferenceBlock ? [
        `						<div style="${referenceBlockStyle}">`,
        '							<b>Title: </b><xsl:value-of select="notification_data/request/display/title"/>',
        '							<br/>',
        '							<b>External Identifier: </b><xsl:value-of select="notification_data/request/external_request_id"/>',
        '						</div>'
      ] : []),
      `						<table class="shippingLabel" cellspacing="0" cellpadding="0" border="0" style="${tableStyle}">`,
      '							<tr>',
      `								<td style="${returnCellStyle}">`,
      `									<div style="${sectionLabelStyle}">Return To</div>`,
      '									<br/>',
      '									<xsl:if test="notification_data/library/name !=\'\'"><div><b><xsl:value-of select="notification_data/library/name"/></b></div></xsl:if>',
      '									<xsl:if test="notification_data/library/address/line1 !=\'\'"><div><xsl:value-of select="notification_data/library/address/line1"/></div></xsl:if>',
      '									<xsl:if test="notification_data/library/address/line2 !=\'\'"><div><xsl:value-of select="notification_data/library/address/line2"/></div></xsl:if>',
      '									<xsl:if test="notification_data/library/address/line3 !=\'\'"><div><xsl:value-of select="notification_data/library/address/line3"/></div></xsl:if>',
      '									<xsl:if test="notification_data/library/address/line4 !=\'\'"><div><xsl:value-of select="notification_data/library/address/line4"/></div></xsl:if>',
      '									<xsl:if test="notification_data/library/address/line5 !=\'\'"><div><xsl:value-of select="notification_data/library/address/line5"/></div></xsl:if>',
      '									<xsl:if test="notification_data/library/address/city !=\'\' or notification_data/library/address/state_province !=\'\' or notification_data/library/address/postal_code !=\'\'"><div><xsl:value-of select="notification_data/library/address/city"/><xsl:if test="notification_data/library/address/city !=\'\' and notification_data/library/address/state_province !=\'\'">, </xsl:if><xsl:value-of select="notification_data/library/address/state_province"/><xsl:if test="notification_data/library/address/state_province !=\'\' and notification_data/library/address/postal_code !=\'\'">&#160;</xsl:if><xsl:value-of select="notification_data/library/address/postal_code"/></div></xsl:if>',
      '									<xsl:if test="notification_data/library/address/country !=\'\'"><div><xsl:value-of select="notification_data/library/address/country"/></div></xsl:if>',
      '								</td>',
      '							</tr>',
      '							<tr>',
      `								<td style="${shipCellStyle}">`,
      `									<div style="${sectionLabelStyle}">Ship To</div>`,
      '									<br/>',
      '									<xsl:if test="notification_data/partner_name !=\'\'"><div><b><xsl:value-of select="notification_data/partner_name"/></b></div></xsl:if>',
      '									<xsl:if test="notification_data/partner_address/line1 !=\'\'"><div><b><xsl:value-of select="notification_data/partner_address/line1"/></b></div></xsl:if>',
      '									<xsl:if test="notification_data/partner_address/line2 !=\'\'"><div><b><xsl:value-of select="notification_data/partner_address/line2"/></b></div></xsl:if>',
      '									<xsl:if test="notification_data/partner_address/line3 !=\'\'"><div><b><xsl:value-of select="notification_data/partner_address/line3"/></b></div></xsl:if>',
      '									<xsl:if test="notification_data/partner_address/line4 !=\'\'"><div><b><xsl:value-of select="notification_data/partner_address/line4"/></b></div></xsl:if>',
      '									<xsl:if test="notification_data/partner_address/line5 !=\'\'"><div><b><xsl:value-of select="notification_data/partner_address/line5"/></b></div></xsl:if>',
      '									<xsl:if test="notification_data/partner_address/city !=\'\' or notification_data/partner_address/state_province !=\'\' or notification_data/partner_address/postal_code !=\'\'"><div><b><xsl:value-of select="notification_data/partner_address/city"/><xsl:if test="notification_data/partner_address/city !=\'\' and notification_data/partner_address/state_province !=\'\'">, </xsl:if><xsl:value-of select="notification_data/partner_address/state_province"/><xsl:if test="notification_data/partner_address/state_province !=\'\' and notification_data/partner_address/postal_code !=\'\'">&#160;</xsl:if><xsl:value-of select="notification_data/partner_address/postal_code"/></b></div></xsl:if>',
      '									<xsl:if test="notification_data/partner_address/country !=\'\'"><div><b><xsl:value-of select="notification_data/partner_address/country"/></b></div></xsl:if>',
      '								</td>',
      '							</tr>',
      '						</table>'
    ].join('\n');
  }

  function applyContentChoice(templateText, state) {
    if (state.returnSlipContentMode === 'shipping-label-only') {
      return templateText.replace(
        /[ \t]*<!-- BEGIN RETURN SLIP CONTENT -->[\s\S]*?<!-- END RETURN SLIP CONTENT -->[^\S\r\n]*/g,
        `\n${buildShippingLabelBlock(state)}\n`
      );
    }

    if (state.returnSlipContentMode === 'include-book-information') {
      const defaultLabelState = {
        ...state,
        returnSlipPrintMethod: 'default-size',
        omitReferenceBlock: true,
        alignWithBookMetadata: true,
        compactForBookInformation: true
      };

      return templateText.replace(
        '<!-- END RETURN SLIP CONTENT -->',
        `<br/>\n${buildShippingLabelBlock(defaultLabelState)}\n						<!-- END RETURN SLIP CONTENT -->`
      );
    }

    return templateText;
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
      `		<xsl:if  test="notification_data/pod_name='${helpers.escapeXml(podName)}'" >`,
      '			<xsl:message terminate="yes">Stops the label for libraries in the pod</xsl:message>',
      '		</xsl:if>'
    ]).join('\n');

    return templateText.replace(
      /(<xsl:template match="\/">\s*)<html>/,
      `$1${podPreventionBlock}\n\t\t<html>`
    );
  }
const originalModule = {
    metadataOptions,
    applyTemplateReplacements(templateText, state, helpers) {
      let output = applyPodPrintPrevention(templateText, state, helpers);
      output = applyLogoChoice(output, state, helpers);
      output = applyMetadataSelection(output, state);
      output = applyContentChoice(output, state);
      return output;
    }
  };

function applyOriginalReplacements(templateText, state) {
  return originalModule.applyTemplateReplacements(templateText, state, { escapeHtml, escapeXml });
}

window.letterModules = window.letterModules || {};
window.letterModules['resource-sharing-return-slip-letter'] = {
stateFields: ["includeLogo","logoUrl","returnSlipContentMode","returnSlipPrintMethod","preventSpecificPods","preventSpecificPodName","includeExternalId"],
trimFields: ["logoUrl","preventSpecificPodName"],
syncQuestions(state, fields) {
    const active = state.letterType === 'resource-sharing-return-slip-letter';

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
  "code": "D",
  "shortName": "Resource Sharing Return Slip Letter",
  "almaLetter": "Resource Sharing Return Slip Letter",
  "chunks": [
    "shell",
    "real-template-file"
  ],
  "templateFile": "./letters/resource-sharing-return-slip-letter/resource-sharing-return-slip-letter.xsl"
},
previewSamples: {
  "resource-sharing-return-slip": {
    "label": "Resource Sharing Return Slip",
    "file": "./letters/resource-sharing-return-slip-letter/sample-resource-sharing-return-slip.xml"
  }
},
getAllowedPreviewSamples(state) { return ["resource-sharing-return-slip"]; },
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
}
};
}());
