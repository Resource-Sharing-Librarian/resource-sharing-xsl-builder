(function registerResourceSharingShippingSlipLetter() {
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
      '										<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:350px; max-width:350px; border:2px solid #000; border-collapse:collapse; font-size:13px; line-height:1.15;">',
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
      '							<xsl:if test="notification_data/item/owning_library_details/name !=\'\'"><div><b><xsl:value-of select="notification_data/item/owning_library_details/name"/></b></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address1 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address1"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address2 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address2"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address3 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address3"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address4 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address4"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/address5 !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/address5"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/city !=\'\' or notification_data/item/owning_library_details/state !=\'\' or notification_data/item/owning_library_details/postal_code !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/city"/><xsl:if test="notification_data/item/owning_library_details/city !=\'\' and notification_data/item/owning_library_details/state !=\'\'">, </xsl:if><xsl:value-of select="notification_data/item/owning_library_details/state"/><xsl:if test="notification_data/item/owning_library_details/state !=\'\' and notification_data/item/owning_library_details/postal_code !=\'\'">&#160;</xsl:if><xsl:value-of select="notification_data/item/owning_library_details/postal_code"/></div></xsl:if>',
      '							<xsl:if test="notification_data/item/owning_library_details/country !=\'\'"><div><xsl:value-of select="notification_data/item/owning_library_details/country"/></div></xsl:if>',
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
      '						<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:350px; max-width:350px; margin-left:20px; border-collapse:collapse; font-size:16px; line-height:1.35;">',
      '							<tr><td><h1 style="font-size:2em; margin:0 0 24px 0;">Ship to Borrowing Library</h1></td></tr>',
      '							<tr><td><strong>Ship To: </strong><xsl:value-of select="notification_data/partner_name"/></td></tr>',
      '							<xsl:if test="notification_data/email !=\'\'"><tr><td style="padding-top:8px;"><strong>Email: </strong><xsl:value-of select="notification_data/email"/></td></tr></xsl:if>',
      buildLogoBlock(state, helpers),
      '							<xsl:if test="notification_data/group_qualifier !=\'\'">',
      '								<tr>',
      '									<td style="padding:14px 0 10px 0; text-align:center;">',
      '										<img src="cid:group_qualifier.png" alt="group_qualifier" style="display:block; margin:0 auto;"/>',
      '									</td>',
      '								</tr>',
      '							</xsl:if>',
      buildMetadataBlock(state),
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
      `	<xsl:if  test="notification_data/pod_name='${helpers.escapeXml(podName)}'" >`,
      '		<xsl:message terminate="yes">Stops the label for libraries in the pod</xsl:message>',
      '	</xsl:if>'
    ]).join('\n');

    return templateText.replace(
      /(<xsl:template match="\/">\s*)<html>/,
      `$1${podPreventionBlock}\n\t<html>`
    );
  }

  window.letterModules = window.letterModules || {};
  window.letterModules[letterId] = {
    metadataOptions,
    applyTemplateReplacements(templateText, state, helpers) {
      let output = applyPodPrintPrevention(templateText, state, helpers);
      output = applyContentChoice(output, state, helpers);
      return output;
    }
  };
}());
