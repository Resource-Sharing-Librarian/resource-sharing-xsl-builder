const form = document.querySelector('#builder-form');
const preview = document.querySelector('#xsl-preview');
const xslLineCount = document.querySelector('#xsl-line-count');
const renderedPreview = document.querySelector('#rendered-preview');
const resetButton = document.querySelector('#reset-button');
const copyXslButton = document.querySelector('#copy-xsl-button');
const downloadXslButton = document.querySelector('#download-xsl-button');
const generateAccessibilityStatementButton = document.querySelector('#generate-accessibility-statement-button');
const previewSampleButtons = Array.from(document.querySelectorAll('[data-preview-sample]'));
const metadataSelectAllButtons = Array.from(document.querySelectorAll('.metadata-select-all'));
const letterSpecificQuestions = document.querySelector('#letter-specific-questions');
const letterQuestionGroups = Array.from(document.querySelectorAll('[data-letter-question]'));
const dependentQuestionGroups = Array.from(document.querySelectorAll('[data-dependent-question]'));
const additionalPodFieldContainers = Array.from(document.querySelectorAll('.additional-pod-fields'));
const templateCache = {};
const sampleXmlCache = {};
let toastTimeoutId = null;
let fieldErrorIdCounter = 0;
let selectedPreviewSample = 'book';
const PREVIEW_PAGE_WIDTH = 816;
const PREVIEW_PAGE_HEIGHT = 1056;
const PREVIEW_PAGE_MARGIN = 48;
const LANDSCAPE_PREVIEW_PAGE_WIDTH = 1056;
const LANDSCAPE_PREVIEW_PAGE_HEIGHT = 816;
const LANDSCAPE_BOOK_WRAP_PREVIEW_PAGE_MARGIN = 24;
const ALMA_CONFIGURED_LOGO_SRC = 'cid:logo.jpg';
const DEFAULT_ACCESSIBILITY_STATEMENT = `<<Library>> is committed to accessibility. If you have any problems accessing this material, please contact the <<Accessibility Contact>> at <<Contact Phone>> or <<Contact Email>>.`;
const DEFAULT_COPYRIGHT_STATEMENT = `The copyright law of the United States (Title 17, United States Code), governs the making of photocopies or other reproductions of copyrighted material.
Under certain conditions specified in the law, libraries and archives are authorized to furnish a photocopy or other reproduction.
One of these specified conditions is that the photocopy or reproduction is not to be "used for any purpose other than private study, scholarship, or research."
If a user makes a request for, or later uses, a photocopy or reproduction for purposes in excess of "fair use," that user may be liable for copyright infringement.
This institution reserves the right to refuse to accept a copying order, if, in its judgment, fulfillment of the order would involve violation of copyright law.`;
const PREVIEW_ALMA_LOGO_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="280" height="96" viewBox="0 0 280 96">
  <rect width="280" height="96" fill="#f7f9fb" stroke="#9aa7b2" stroke-width="2"/>
  <text x="140" y="42" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#243447">Library Logo</text>
  <text x="140" y="66" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#52616d">Configured in Alma</text>
</svg>
`)}`;
  const PREVIEW_GROUP_QUALIFIER_BARCODE_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="224" height="104" viewBox="0 0 224 104">
  <rect width="224" height="104" fill="#fff"/>
  <g fill="#111">
    <rect x="12" y="10" width="2" height="66"/>
    <rect x="16" y="10" width="1" height="66"/>
    <rect x="20" y="10" width="3" height="66"/>
    <rect x="26" y="10" width="2" height="66"/>
    <rect x="31" y="10" width="1" height="66"/>
    <rect x="35" y="10" width="4" height="66"/>
    <rect x="42" y="10" width="2" height="66"/>
    <rect x="47" y="10" width="1" height="66"/>
    <rect x="50" y="10" width="3" height="66"/>
    <rect x="56" y="10" width="2" height="66"/>
    <rect x="61" y="10" width="1" height="66"/>
    <rect x="65" y="10" width="4" height="66"/>
    <rect x="72" y="10" width="2" height="66"/>
    <rect x="76" y="10" width="1" height="66"/>
    <rect x="80" y="10" width="3" height="66"/>
    <rect x="86" y="10" width="2" height="66"/>
    <rect x="91" y="10" width="1" height="66"/>
    <rect x="95" y="10" width="4" height="66"/>
    <rect x="102" y="10" width="2" height="66"/>
    <rect x="107" y="10" width="1" height="66"/>
    <rect x="110" y="10" width="3" height="66"/>
    <rect x="116" y="10" width="2" height="66"/>
    <rect x="121" y="10" width="1" height="66"/>
    <rect x="125" y="10" width="4" height="66"/>
    <rect x="132" y="10" width="2" height="66"/>
    <rect x="136" y="10" width="1" height="66"/>
    <rect x="140" y="10" width="3" height="66"/>
    <rect x="146" y="10" width="2" height="66"/>
    <rect x="151" y="10" width="1" height="66"/>
    <rect x="155" y="10" width="4" height="66"/>
    <rect x="162" y="10" width="2" height="66"/>
    <rect x="167" y="10" width="1" height="66"/>
    <rect x="170" y="10" width="3" height="66"/>
    <rect x="176" y="10" width="2" height="66"/>
    <rect x="181" y="10" width="1" height="66"/>
    <rect x="185" y="10" width="4" height="66"/>
    <rect x="192" y="10" width="2" height="66"/>
    <rect x="197" y="10" width="1" height="66"/>
    <rect x="200" y="10" width="3" height="66"/>
    <rect x="206" y="10" width="2" height="66"/>
  </g>
  <text x="112" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#111">01MCU0000001</text>
  </svg>
  `)}`;

  Array.from(letterSpecificQuestions.querySelectorAll('input, select, textarea')).forEach((field) => {
    field.dataset.defaultRequired = field.required ? 'true' : 'false';
  });
const PREVIEW_INTERNAL_ID_BARCODE_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="224" height="104" viewBox="0 0 224 104">
  <rect width="224" height="104" fill="#fff"/>
  <g fill="#111">
    <rect x="12" y="10" width="2" height="66"/>
    <rect x="16" y="10" width="1" height="66"/>
    <rect x="20" y="10" width="3" height="66"/>
    <rect x="26" y="10" width="2" height="66"/>
    <rect x="31" y="10" width="1" height="66"/>
    <rect x="35" y="10" width="4" height="66"/>
    <rect x="42" y="10" width="2" height="66"/>
    <rect x="47" y="10" width="1" height="66"/>
    <rect x="50" y="10" width="3" height="66"/>
    <rect x="56" y="10" width="2" height="66"/>
    <rect x="61" y="10" width="1" height="66"/>
    <rect x="65" y="10" width="4" height="66"/>
    <rect x="72" y="10" width="2" height="66"/>
    <rect x="76" y="10" width="1" height="66"/>
    <rect x="80" y="10" width="3" height="66"/>
    <rect x="86" y="10" width="2" height="66"/>
    <rect x="91" y="10" width="1" height="66"/>
    <rect x="95" y="10" width="4" height="66"/>
    <rect x="102" y="10" width="2" height="66"/>
    <rect x="107" y="10" width="1" height="66"/>
    <rect x="110" y="10" width="3" height="66"/>
    <rect x="116" y="10" width="2" height="66"/>
    <rect x="121" y="10" width="1" height="66"/>
    <rect x="125" y="10" width="4" height="66"/>
    <rect x="132" y="10" width="2" height="66"/>
    <rect x="136" y="10" width="1" height="66"/>
    <rect x="140" y="10" width="3" height="66"/>
    <rect x="146" y="10" width="2" height="66"/>
    <rect x="151" y="10" width="1" height="66"/>
    <rect x="155" y="10" width="4" height="66"/>
    <rect x="162" y="10" width="2" height="66"/>
    <rect x="167" y="10" width="1" height="66"/>
    <rect x="170" y="10" width="3" height="66"/>
    <rect x="176" y="10" width="2" height="66"/>
    <rect x="181" y="10" width="1" height="66"/>
    <rect x="185" y="10" width="4" height="66"/>
    <rect x="192" y="10" width="2" height="66"/>
    <rect x="197" y="10" width="1" height="66"/>
    <rect x="200" y="10" width="3" height="66"/>
    <rect x="206" y="10" width="2" height="66"/>
  </g>
  <text x="112" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#111">000000000000001</text>
</svg>
`)}`;
const PREVIEW_ITEM_BARCODE_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="224" height="104" viewBox="0 0 224 104">
  <rect width="224" height="104" fill="#fff"/>
  <g fill="#111">
    <rect x="12" y="10" width="4" height="66"/>
    <rect x="19" y="10" width="1" height="66"/>
    <rect x="24" y="10" width="3" height="66"/>
    <rect x="31" y="10" width="2" height="66"/>
    <rect x="38" y="10" width="1" height="66"/>
    <rect x="43" y="10" width="4" height="66"/>
    <rect x="52" y="10" width="2" height="66"/>
    <rect x="58" y="10" width="3" height="66"/>
    <rect x="66" y="10" width="1" height="66"/>
    <rect x="71" y="10" width="2" height="66"/>
    <rect x="78" y="10" width="4" height="66"/>
    <rect x="86" y="10" width="1" height="66"/>
    <rect x="91" y="10" width="3" height="66"/>
    <rect x="99" y="10" width="2" height="66"/>
    <rect x="106" y="10" width="1" height="66"/>
    <rect x="111" y="10" width="4" height="66"/>
    <rect x="120" y="10" width="2" height="66"/>
    <rect x="126" y="10" width="3" height="66"/>
    <rect x="134" y="10" width="1" height="66"/>
    <rect x="139" y="10" width="2" height="66"/>
    <rect x="146" y="10" width="4" height="66"/>
    <rect x="154" y="10" width="1" height="66"/>
    <rect x="159" y="10" width="3" height="66"/>
    <rect x="167" y="10" width="2" height="66"/>
    <rect x="174" y="10" width="1" height="66"/>
    <rect x="179" y="10" width="4" height="66"/>
    <rect x="188" y="10" width="2" height="66"/>
    <rect x="194" y="10" width="3" height="66"/>
    <rect x="202" y="10" width="1" height="66"/>
    <rect x="207" y="10" width="3" height="66"/>
  </g>
  <text x="112" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#111">987654321</text>
</svg>
`)}`;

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
						<xsl:if  test="notification_data/external_id != ''" >
							<tr>
								<td><strong>@@external_id@@: </strong><xsl:value-of select="notification_data/external_id"/></td>
							</tr>
						</xsl:if>

						<xsl:if test="notification_data/user_for_printing/name">

						<tr>
							<td>
						<strong>@@requested_for@@: </strong>
							<xsl:value-of select="notification_data/user_for_printing/name"/></td>
						</tr>

						</xsl:if>
						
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

const PREVIEW_PICK_FROM_SHELF_INCLUDE_TEMPLATES = `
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
font-family: arial; color:#333; margin:0; padding:0em; font-size:80% 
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

const previewSampleDefinitions = {
  book: {
    label: 'Book',
    file: './letters/pull-slip-letter/sample-input.xml'
  },
  'book-courier': {
    label: 'Book (Courier)',
    file: './letters/pull-slip-letter/sample-input-CSU.xml'
  },
  'book-chapter': {
    label: 'Book Chapter',
    file: './letters/pull-slip-letter/sample-book-chapter.xml'
  },
  article: {
    label: 'Article',
    file: './letters/pull-slip-letter/sample-article.xml'
  },
  'borrowing-receive-slip': {
    label: 'Borrowing Receive Slip',
    file: './letters/borrowing-receive-slip/sample-borrowing-receive-slip.xml'
  },
  'hold-shelf': {
    label: 'Hold Shelf',
    file: './letters/pick-from-shelf/sample-hold-shelf.xml'
  },
  'resource-sharing': {
    label: 'Resource Sharing',
    file: './letters/pick-from-shelf/sample-resource-sharing.xml'
  },
  'resource-sharing-return-slip': {
    label: 'Resource Sharing Return Slip',
    file: './letters/resource-sharing-return-slip-letter/sample-resource-sharing-return-slip.xml'
  },
  'resource-sharing-shipping-slip': {
    label: 'Resource Sharing Shipping Slip',
    file: './letters/resource-sharing-shipping-slip-letter/sample-resource-sharing-shipping-slip.xml'
  },
  'ful-hold-shelf-circ-hold-request': {
    label: 'Circ Hold Request',
    file: './letters/ful-hold-shelf-request-slip-letter/sample-ful-hold-shelf-request-slip-no-external-id.xml'
  },
  'ful-hold-shelf-resource-sharing-request': {
    label: 'Resource Sharing Request',
    file: './letters/ful-hold-shelf-request-slip-letter/sample-ful-hold-shelf-request-slip.xml'
  }
};

const previewSamplesByLetter = {
  'pull-slip-letter': ['book', 'book-chapter', 'article'],
  'pick-from-shelf': ['resource-sharing', 'hold-shelf'],
  'borrowing-receive-slip': ['borrowing-receive-slip'],
  'resource-sharing-return-slip-letter': ['resource-sharing-return-slip'],
  'resource-sharing-shipping-slip-letter': ['resource-sharing-shipping-slip'],
  'ful-hold-shelf-request-slip-letter': ['ful-hold-shelf-resource-sharing-request', 'ful-hold-shelf-circ-hold-request']
};

const letterDefinitions = {
  'pull-slip-letter': {
    code: 'A',
    shortName: 'Pull Slip Letter',
    almaLetter: 'Ful Incoming Slip Letter',
    chunks: ['shell', 'real-template-file'],
    templateFile: './letters/pull-slip-letter/pull-slip-letter.xsl'
  },
  'pick-from-shelf': {
    code: 'B',
    shortName: 'Pick from shelf (Alma P2P Pull Slip)',
    almaLetter: 'Ful Resource Request Letter',
    chunks: ['shell', 'real-template-file'],
    templateFile: './letters/pick-from-shelf/pull-slip-request-letter.xsl'
  },
  'borrowing-receive-slip': {
    code: 'C',
    shortName: 'Borrowing Receive Slip',
    almaLetter: 'Resource Sharing Receive Slip Letter',
    chunks: ['shell', 'real-template-file'],
    templateFile: './letters/borrowing-receive-slip/borrowing-receive-slip.xsl'
  },
  'resource-sharing-return-slip-letter': {
    code: 'D',
    shortName: 'Resource Sharing Return Slip Letter',
    almaLetter: 'Resource Sharing Return Slip Letter',
    chunks: ['shell', 'real-template-file'],
    templateFile: './letters/resource-sharing-return-slip-letter/resource-sharing-return-slip-letter.xsl'
  },
  'resource-sharing-shipping-slip-letter': {
    code: 'E',
    shortName: 'Resource Sharing Shipping Slip Letter',
    almaLetter: 'Resource Sharing Shipping Slip Letter',
    chunks: ['shell', 'real-template-file'],
    templateFile: './letters/resource-sharing-shipping-slip-letter/resource-sharing-shipping-slip-letter.xsl'
  },
  'ful-hold-shelf-request-slip-letter': {
    code: 'F',
    shortName: 'Ful Hold Shelf Request Slip Letter',
    almaLetter: 'Ful Hold Shelf Request Slip Letter',
    chunks: ['shell', 'real-template-file'],
    templateFile: './letters/ful-hold-shelf-request-slip-letter/ful-hold-shelf-request-slip-letter.xsl'
  },
  'query-to-patron': {
    code: 'G',
    shortName: 'Query to Patron Letter',
    almaLetter: 'Query to Patron Letter',
    chunks: ['shell', 'letter-meta', 'library-header', 'request-fields', 'patron-message', 'staff-contact', 'closing']
  },
  'cancellation-letter': {
    code: 'H',
    shortName: 'Cancellation Letter',
    almaLetter: 'Ful Cancel Request Letter',
    chunks: ['shell', 'letter-meta', 'library-header', 'request-fields', 'cancellation-note', 'staff-contact', 'closing']
  },
  'hold-shelf-letter': {
    code: 'I',
    shortName: 'Hold Shelf Letter',
    almaLetter: 'On Hold Shelf Letter',
    chunks: ['shell', 'letter-meta', 'library-header', 'request-fields', 'hold-shelf', 'staff-contact', 'closing']
  }
};

const chunkCatalog = [
  {
    id: 'shell',
    label: 'Stylesheet shell',
    description: 'Creates the XML declaration, stylesheet wrapper, and root template.'
  },
  {
    id: 'letter-meta',
    label: 'Letter metadata',
    description: 'Adds comments and variables identifying the selected letter template.'
  },
  {
    id: 'real-template-file',
    label: 'Real XSL template',
    description: 'Loads the current production XSL file for this letter instead of a scaffold.'
  },
  {
    id: 'library-header',
    label: 'Library header',
    description: 'Prints the library name and the display name of the chosen letter.'
  },
  {
    id: 'request-fields',
    label: 'Request fields',
    description: 'Outputs common request details like title, author, and request identifier.'
  },
  {
    id: 'pickup-workflow',
    label: 'Pickup workflow',
    description: 'Adds workflow fields for pick-from-shelf processing.'
  },
  {
    id: 'shipping-fields',
    label: 'Shipping fields',
    description: 'Outputs return-address or shipping placeholders.'
  },
  {
    id: 'return-label',
    label: 'Return label block',
    description: 'Prints a compact label-oriented layout for returns.'
  },
  {
    id: 'patron-message',
    label: 'Patron query message',
    description: 'Adds a placeholder section for a question that needs a patron response.'
  },
  {
    id: 'cancellation-note',
    label: 'Cancellation note',
    description: 'Adds cancellation messaging and a reason placeholder.'
  },
  {
    id: 'hold-shelf',
    label: 'Hold shelf notice',
    description: 'Adds pickup-by and hold-location placeholders.'
  },
  {
    id: 'staff-contact',
    label: 'Staff contact',
    description: 'Prints the configured contact email address.'
  },
  {
    id: 'closing',
    label: 'Closing block',
    description: 'Closes the document and signs it with the library name.'
  }
];

const defaultState = readFormState();

function getNamedFields(fieldName) {
  return Array.from(form.querySelectorAll(`[name="${fieldName}"]`));
}

function getActiveField(fieldName, selectedLetter) {
  const candidates = getNamedFields(fieldName);

  if (!candidates.length) {
    return null;
  }

  const visibleCandidate = candidates.find((field) => {
    const questionGroup = field.closest('[data-letter-question]');

    if (!questionGroup) {
      return true;
    }

    return questionAppliesToLetter(questionGroup, selectedLetter)
      && !questionGroup.hidden
      && questionGroup.style.display !== 'none';
  });

  if (visibleCandidate) {
    return visibleCandidate;
  }

  return candidates.find((field) => {
    const questionGroup = field.closest('[data-letter-question]');
    return !questionGroup || questionAppliesToLetter(questionGroup, selectedLetter);
  }) || candidates[0];
}

function getActiveFieldForElement(fieldName, dependentElement) {
  const selectedLetter = form.elements.letterType.value;
  const candidates = getNamedFields(fieldName);

  if (!candidates.length) {
    return null;
  }

  return candidates.find((field) => {
    const questionGroup = field.closest('[data-letter-question]');

    return questionGroup
      && questionAppliesToLetter(questionGroup, selectedLetter)
      && !questionGroup.hidden
      && questionGroup.style.display !== 'none';
  }) || getActiveField(fieldName, selectedLetter);
}

function getActiveFieldValue(fieldName, selectedLetter) {
  return getActiveField(fieldName, selectedLetter)?.value || '';
}

function getActiveMetadataOptions(selectedLetter) {
  return Array.from(form.querySelectorAll('input[name="metadataOptions"]:checked'))
    .filter((input) => {
      const questionGroup = input.closest('[data-letter-question]');

      return questionGroup
        && questionAppliesToLetter(questionGroup, selectedLetter)
        && !questionGroup.hidden
        && questionGroup.style.display !== 'none';
    })
    .map((input) => input.value);
}

function getAdditionalPreventSpecificPodNames(selectedLetter) {
  const lettersWithPodPrevention = [
    'resource-sharing-return-slip-letter',
    'resource-sharing-shipping-slip-letter'
  ];

  if (!lettersWithPodPrevention.includes(selectedLetter)) {
    return [];
  }

  return Array.from(form.querySelectorAll('input[name="additionalPreventSpecificPodName"]'))
    .filter((input) => {
      const questionGroup = input.closest('[data-letter-question]');

      return questionGroup
        && questionAppliesToLetter(questionGroup, selectedLetter)
        && !questionGroup.hidden
        && questionGroup.style.display !== 'none';
    })
    .map((input) => input.value.trim())
    .filter(Boolean);
}

function readFormState() {
  const selectedLetter = form.elements.letterType.value;

  return {
    libraryName: '',
    letterType: selectedLetter,
    hasCustomHoldShelfLetter: getActiveFieldValue('hasCustomHoldShelfLetter', selectedLetter),
    customHoldShelfLetterXsl: getActiveFieldValue('customHoldShelfLetterXsl', selectedLetter),
      includeLogo: getActiveFieldValue('includeLogo', selectedLetter),
      logoUrl: getActiveFieldValue('logoUrl', selectedLetter).trim(),
      includePartnerEmail: getActiveFieldValue('includePartnerEmail', selectedLetter),
      includePatronId: getActiveFieldValue('includePatronId', selectedLetter),
      receiveSlipFormat: getActiveFieldValue('receiveSlipFormat', selectedLetter),
      returnSlipContentMode: getActiveFieldValue('returnSlipContentMode', selectedLetter),
      returnSlipPrintMethod: getActiveFieldValue('returnSlipPrintMethod', selectedLetter),
      preventSpecificPods: getActiveFieldValue('preventSpecificPods', selectedLetter),
      preventSpecificPodName: getActiveFieldValue('preventSpecificPodName', selectedLetter).trim(),
      additionalPreventSpecificPodNames: getAdditionalPreventSpecificPodNames(selectedLetter),
      labelChoice: getActiveFieldValue('labelChoice', selectedLetter),
    includeCreateDate: getActiveFieldValue('includeCreateDate', selectedLetter),
    createDateFormat: getActiveFieldValue('createDateFormat', selectedLetter),
    noteAreaType: getActiveFieldValue('noteAreaType', selectedLetter),
    includeCustomMessage: getActiveFieldValue('includeCustomMessage', selectedLetter),
    customMessageText: getActiveFieldValue('customMessageText', selectedLetter),
    digitalBarcodesAtBottom: getActiveFieldValue('digitalBarcodesAtBottom', selectedLetter),
    removeDigitalLogo: getActiveFieldValue('removeDigitalLogo', selectedLetter),
    includeAccessibilityStatement: getActiveFieldValue('includeAccessibilityStatement', selectedLetter),
    accessibilityStatementMode: getActiveFieldValue('accessibilityStatementMode', selectedLetter),
    accessibilityContact: getActiveFieldValue('accessibilityContact', selectedLetter),
    accessibilityPhone: getActiveFieldValue('accessibilityPhone', selectedLetter),
    accessibilityEmail: getActiveFieldValue('accessibilityEmail', selectedLetter),
    accessibilityCustomStatementText: getActiveFieldValue('accessibilityCustomStatementText', selectedLetter),
    includeCopyrightStatement: getActiveFieldValue('includeCopyrightStatement', selectedLetter),
    copyrightStatementText: getActiveFieldValue('copyrightStatementText', selectedLetter) || DEFAULT_COPYRIGHT_STATEMENT,
    libraryGroup: getActiveFieldValue('libraryGroup', selectedLetter),
    metadataOptions: getActiveMetadataOptions(selectedLetter)
  };
}

function resetFormForLetterChange(nextLetterType = '') {
  Object.entries(defaultState).forEach(([key, value]) => {
    if (key === 'libraryName' || key === 'letterType' || key === 'metadataOptions') {
      return;
    }

    const field = form.elements[key];

    if (!field) {
      return;
    }

    const namedFields = getNamedFields(key);

    if (namedFields.length > 1) {
      namedFields.forEach((namedField) => {
        namedField.value = value;
      });
    } else {
      field.value = value;
    }
  });

  form.querySelectorAll('input[name="metadataOptions"]').forEach((input) => {
    input.checked = false;
  });

  form.elements.letterType.value = nextLetterType;
  syncLetterSpecificQuestions();
  syncSelectedPreviewSample();
  syncPreviewSampleButtons();
  preview.textContent = '';
  renderedPreview.innerHTML = '';
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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

function hasValidCustomHoldShelfXsl(state) {
  const lettersWithCustomHoldShelfXsl = [
    'pick-from-shelf',
    'ful-hold-shelf-request-slip-letter'
  ];

  if (!lettersWithCustomHoldShelfXsl.includes(state.letterType) || state.hasCustomHoldShelfLetter !== 'yes') {
    return true;
  }

  return Boolean(extractFirstHtmlFragment(state.customHoldShelfLetterXsl));
}

function applyHoldShelfCustomizationChoice(templateText, state) {
  if (state.letterType === 'pick-from-shelf') {
    let localCircHtml = '';

    if (state.hasCustomHoldShelfLetter === 'no') {
      localCircHtml = DEFAULT_PICK_FROM_SHELF_HOLD_SHELF_HTML;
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

function applyFulHoldShelfExternalIdChoice(templateText, state) {
  if (state.letterType === 'ful-hold-shelf-request-slip-letter' && state.hasCustomHoldShelfLetter === 'yes') {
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
  if (state.letterType !== 'ful-hold-shelf-request-slip-letter') {
    return templateText;
  }

  const bodyStyle = state.receiveSlipFormat === 'book-wrap'
    ? 'width:10in !important; max-width:10in !important; margin:0; overflow-wrap:break-word !important;'
    : 'width:375px !important; max-width:375px !important; margin:0; overflow-wrap:break-word !important;';

  return templateText.replaceAll('@@FUL_HOLD_SHELF_BODY_STYLE@@', bodyStyle);
}

function getLetterDefinition(letterType) {
  return letterDefinitions[letterType] || letterDefinitions['pull-slip-letter'];
}

function getLetterModule(letterType) {
  return window.letterModules?.[letterType] || null;
}

function getAllowedPreviewSamples(letterType) {
  if (letterType === 'pull-slip-letter' && getActiveFieldValue('libraryGroup', letterType) === 'california-state-university') {
    return ['book', 'book-courier', 'book-chapter', 'article'];
  }

  return previewSamplesByLetter[letterType] || ['book'];
}

function questionAppliesToLetter(element, selectedLetter) {
  const letters = (element.dataset.letterQuestion || '')
    .split(/\s+/)
    .filter(Boolean);

  return letters.includes(selectedLetter);
}

function ensureFieldErrorElement(field) {
  const container = field.closest('.field');

  if (!container) {
    return null;
  }

  let errorElement = container.querySelector('.field-error');

  if (errorElement) {
    return errorElement;
  }

  errorElement = document.createElement('div');
  errorElement.className = 'field-error';
  errorElement.hidden = true;
  errorElement.id = `${field.name || 'field'}-error-${fieldErrorIdCounter += 1}`;
  container.appendChild(errorElement);
  return errorElement;
}

function clearFieldError(field) {
  if (!field) {
    return;
  }

  const errorElement = field.closest('.field')?.querySelector('.field-error');
  const describedBy = (field.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter(Boolean)
    .filter((token) => token !== errorElement?.id);

  field.removeAttribute('aria-invalid');

  if (describedBy.length) {
    field.setAttribute('aria-describedby', describedBy.join(' '));
  } else {
    field.removeAttribute('aria-describedby');
  }

  if (errorElement) {
    errorElement.hidden = true;
    errorElement.textContent = '';
  }
}

function setFieldError(field, message) {
  if (!field) {
    return;
  }

  const errorElement = ensureFieldErrorElement(field);

  if (!errorElement) {
    return;
  }

  errorElement.textContent = message;
  errorElement.hidden = false;
  field.setAttribute('aria-invalid', 'true');

  const describedBy = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
  describedBy.add(errorElement.id);
  field.setAttribute('aria-describedby', Array.from(describedBy).join(' '));
}

function clearAllFieldErrors() {
  form.querySelectorAll('input, select, textarea').forEach((field) => {
    clearFieldError(field);
  });
}

function getActiveAdditionalPodFields() {
  const selectedLetter = form.elements.letterType.value;

  return additionalPodFieldContainers.find((container) => (
    questionAppliesToLetter(container, selectedLetter)
    && !container.hidden
    && container.style.display !== 'none'
  )) || null;
}

function clearAdditionalPodFields() {
  additionalPodFieldContainers.forEach((container) => {
    container.innerHTML = '';
  });
}

function removeFollowingAdditionalPodEntries(entry) {
  let nextEntry = entry?.nextElementSibling;

  while (nextEntry) {
    const entryToRemove = nextEntry;
    nextEntry = nextEntry.nextElementSibling;
    entryToRemove.remove();
  }
}

function createAdditionalPodEntry() {
  const entry = document.createElement('div');
  entry.className = 'additional-pod-entry';

  entry.innerHTML = [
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
  ].join('');

  const input = entry.querySelector('input[name="additionalPreventSpecificPodName"]');
  const select = entry.querySelector('select[name="additionalPreventSpecificPods"]');

  input?.addEventListener('input', () => {
    clearFieldError(input);
    refreshGeneratedPreviewFromCurrentState();
  });

  select?.addEventListener('change', () => {
    clearFieldError(select);
    if (select.value === 'yes') {
      appendAdditionalPodEntry();
    } else {
      removeFollowingAdditionalPodEntries(entry);
    }
    refreshGeneratedPreviewFromCurrentState();
  });

  return entry;
}

function appendAdditionalPodEntry() {
  const additionalPodFields = getActiveAdditionalPodFields();

  if (!additionalPodFields) {
    return;
  }

  const lastSelect = additionalPodFields.querySelector('.additional-pod-entry:last-child select[name="additionalPreventSpecificPods"]');

  if (lastSelect && lastSelect.value === 'yes') {
    const lastEntry = lastSelect.closest('.additional-pod-entry');
    if (lastEntry?.nextElementSibling) {
      return;
    }
  }

  additionalPodFields.appendChild(createAdditionalPodEntry());
}

function announceFieldError(field, message) {
  setFieldError(field, message);
  field.focus();
  showToast(message, 'error');
}

function syncMetadataButtonAccessibility() {
  metadataSelectAllButtons.forEach((button) => {
    const groupTitle = button.closest('.metadata-group')?.querySelector('h4')?.textContent?.trim();
    if (groupTitle) {
      button.setAttribute('aria-label', `Select all ${groupTitle}`);
    }
  });
}

function focusFirstVisibleDependentField(controllingFieldName) {
  const selectedLetter = form.elements.letterType.value;
  const dependentGroup = dependentQuestionGroups.find((element) => (
    element.dataset.dependentQuestion === controllingFieldName
    && questionAppliesToLetter(element, selectedLetter)
    && !element.hidden
  ));

  if (!dependentGroup) {
    return;
  }

  const firstFocusable = dependentGroup.querySelector('input, select, textarea, button');

  if (firstFocusable instanceof HTMLElement) {
    firstFocusable.focus();
  }
}

function syncQuestionsFromChange(controllingFieldName) {
  syncLetterSpecificQuestions();
  focusFirstVisibleDependentField(controllingFieldName);
}

function syncDependentQuestionAccessibility(selectedLetter) {
  const controlMap = new Map();

  dependentQuestionGroups.forEach((element, index) => {
    if (!element.id) {
      element.id = `dependent-question-${index + 1}`;
    }

    const controllingFieldName = element.dataset.dependentQuestion;
    const controllingField = form.elements[controllingFieldName];

    if (!controllingField || !questionAppliesToLetter(element, selectedLetter)) {
      return;
    }

    if (!controlMap.has(controllingFieldName)) {
      controlMap.set(controllingFieldName, []);
    }

    controlMap.get(controllingFieldName).push(element);
  });

  controlMap.forEach((elements, fieldName) => {
    const controllingField = elements
      .map((element) => getActiveFieldForElement(fieldName, element))
      .find(Boolean)
      || getActiveField(fieldName, selectedLetter);

    if (!controllingField) {
      return;
    }

    controllingField.setAttribute('aria-controls', elements.map((element) => element.id).join(' '));
    controllingField.setAttribute('aria-expanded', elements.some((element) => !element.hidden) ? 'true' : 'false');
  });
}

  function syncLetterSpecificQuestions() {
    const selectedLetter = form.elements.letterType.value;
    const hasLetter = Boolean(selectedLetter);
  letterSpecificQuestions.hidden = !hasLetter;
  letterSpecificQuestions.style.display = hasLetter ? '' : 'none';

  letterQuestionGroups.forEach((element) => {
    const isMatch = questionAppliesToLetter(element, selectedLetter);
    element.hidden = !isMatch;
    element.style.display = isMatch ? '' : 'none';
  });

    dependentQuestionGroups.forEach((element) => {
    const controllingField = getActiveFieldForElement(element.dataset.dependentQuestion, element)
      || getActiveField(element.dataset.dependentQuestion, selectedLetter);
    const expectedValue = element.dataset.dependentValue;
    const secondaryControllingField = element.dataset.dependentQuestionSecondary
      ? getActiveFieldForElement(element.dataset.dependentQuestionSecondary, element)
        || getActiveField(element.dataset.dependentQuestionSecondary, selectedLetter)
      : null;
    const secondaryExpectedValue = element.dataset.dependentValueSecondary;
    const shouldShow = hasLetter
      && questionAppliesToLetter(element, selectedLetter)
      && controllingField
      && controllingField.value === expectedValue;
    const shouldShowSecondary = !secondaryControllingField
      || secondaryControllingField.value === secondaryExpectedValue;

    element.hidden = !(shouldShow && shouldShowSecondary);
    element.style.display = shouldShow && shouldShowSecondary ? '' : 'none';

      if (element.hidden) {
        element.querySelectorAll('input, select, textarea').forEach((field) => clearFieldError(field));
      }
    });

    letterSpecificQuestions.querySelectorAll('input, select, textarea').forEach((field) => {
      const owningQuestion = field.closest('[data-dependent-question], [data-letter-question]');
      const defaultRequired = field.dataset.defaultRequired === 'true';
      const isVisible = hasLetter
        && owningQuestion
        && !owningQuestion.hidden
        && owningQuestion.style.display !== 'none';

      field.required = defaultRequired && isVisible;
    });

    form.querySelectorAll('input[name="logoUrl"]').forEach((logoUrlField) => {
      const owningQuestion = logoUrlField.closest('[data-dependent-question], [data-letter-question]');
      const isVisible = hasLetter
        && owningQuestion
        && !owningQuestion.hidden
        && owningQuestion.style.display !== 'none';

      logoUrlField.required = isVisible;

      if (!isVisible) {
        logoUrlField.value = '';
      }
    });

  getNamedFields('customHoldShelfLetterXsl').forEach((customHoldShelfLetterField) => {
    const owningQuestion = customHoldShelfLetterField.closest('[data-letter-question]');
    const owningLetter = owningQuestion?.dataset.letterQuestion;
    const isActiveCustomHoldShelfField = hasLetter
      && owningQuestion
      && questionAppliesToLetter(owningQuestion, selectedLetter)
      && getActiveFieldValue('hasCustomHoldShelfLetter', selectedLetter) === 'yes';

    if (!isActiveCustomHoldShelfField || owningLetter !== selectedLetter) {
      customHoldShelfLetterField.value = '';
    }
  });

  if (
    form.elements.accessibilityStatementPreview
    && (
      !hasLetter
      || selectedLetter !== 'pull-slip-letter'
      || getActiveFieldValue('includeAccessibilityStatement', selectedLetter) !== 'yes'
      || getActiveFieldValue('accessibilityStatementMode', selectedLetter) !== 'default'
    )
  ) {
    form.elements.accessibilityStatementPreview.value = '';
  }

  const accessibilityContactField = getActiveField('accessibilityContact', selectedLetter);

  if (accessibilityContactField) {
    const requiresAccessibilityContact = hasLetter
      && selectedLetter === 'pull-slip-letter'
      && getActiveFieldValue('includeAccessibilityStatement', selectedLetter) === 'yes'
      && getActiveFieldValue('accessibilityStatementMode', selectedLetter) === 'default';

    accessibilityContactField.required = requiresAccessibilityContact;
  }

  syncDependentQuestionAccessibility(selectedLetter);
}

function removeSectionByPattern(templateText, pattern) {
  return templateText.replace(pattern, '');
}

function getShippingLabelBlockPattern() {
  return /[ \t]*<table class="shippingLabel"[\s\S]*?<!-- ===== END SECTION 10B [^\r\n]*SHIPPING LABEL ===== -->[^\S\r\n]*/;
}

function getReturnLabelBlockPattern() {
  return /[ \t]*<table class="shippingLabel"[\s\S]*?<!-- ===== END SECTION 10B - SHIPPING LABEL \(SWAPPED\) ===== -->[^\S\r\n]*/;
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

function applyLabelChoice(templateText, state) {
  const shippingPattern = /[ \t]*<!-- [=\s]*\r?\n[ \t]*SECTION 10B [—-] SHIPPING LABEL\r?\n[ \t]*NOTE: Addresses MUST remain full; do not truncate\.\r?\n[ \t]*[=\s]*-->[\s\S]*?<!-- ===== END SECTION 10B [—-] SHIPPING LABEL ===== -->[^\S\r\n]*/;
  const returnPattern = /[ \t]*<!-- [=\s]*\r?\n[ \t]*SECTION 10B [—-] Return LABEL ?\r?\n[ \t]*[=\s]*-->[\s\S]*?<!-- ===== END SECTION 10B [—-] SHIPPING LABEL \(SWAPPED\) ===== -->[^\S\r\n]*/;

  if (state.labelChoice === 'shipping-label') {
    return removeSectionByPattern(templateText, returnPattern);
  }

  if (state.labelChoice === 'return-label') {
    return removeSectionByPattern(templateText, shippingPattern);
  }

  return removeSectionByPattern(
    removeSectionByPattern(templateText, shippingPattern),
    returnPattern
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

  if (!['pull-slip-letter', 'pick-from-shelf'].includes(state.letterType)) {
    return templateText;
  }

  if (state.includePartnerEmail === 'no') {
    return removeSectionByPattern(templateText, partnerEmailPattern);
  }

  return templateText;
}

  function applyCreateDateFormat(templateText, state) {
    return templateText.replaceAll('@@CREATE_DATE_FORMAT@@', state.createDateFormat || 'numerical');
  }

  function applyBorrowingReceivePatronIdChoice(templateText, state) {
    const patronIdPattern = /[ \t]*<!-- BEGIN OPTIONAL PATRON ID -->[\s\S]*?<!-- END OPTIONAL PATRON ID -->[^\S\r\n]*/;

    if (!['borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType)) {
      return templateText;
    }

    if (state.includePatronId === 'no') {
      return removeSectionByPattern(templateText, patronIdPattern);
    }

    return templateText;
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
    state.letterType !== 'pull-slip-letter'
    || state.includeAccessibilityStatement !== 'yes'
    || state.accessibilityStatementMode !== 'default'
  ) {
    return true;
  }

  return Boolean((state.accessibilityPhone || '').trim() || (state.accessibilityEmail || '').trim());
}

function hasValidAccessibilityContactName(state) {
  if (
    state.letterType !== 'pull-slip-letter'
    || state.includeAccessibilityStatement !== 'yes'
    || state.accessibilityStatementMode !== 'default'
  ) {
    return true;
  }

  return Boolean((state.accessibilityContact || '').trim());
}

function updateAccessibilityStatementPreview() {
  const previewField = form.elements.accessibilityStatementPreview;

  if (!previewField) {
    return;
  }

  previewField.value = resolveAccessibilityStatementTemplate(readFormState());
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

  if (state.letterType !== 'pull-slip-letter') {
    return templateText;
  }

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

  if (state.letterType !== 'pull-slip-letter') {
    return templateText;
  }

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
      ...(['borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType) ? ['                    <xsl:call-template name="spacer" />'] : []),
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

    if (!['pull-slip-letter', 'pick-from-shelf', 'borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType)) {
      return templateText;
    }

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
    const checkboxRows = ['borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType)
      ? [
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Binding Issues</b></td>',
        '                      </tr>',
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Writing</b></td>',
        '                      </tr>',
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Cover/Spine Issues</b></td>',
        '                      </tr>',
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Liquid/Stained</b></td>',
        '                      </tr>',
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Missing CD/DVD</b></td>',
        '                      </tr>',
        '                      <tr>',
        '                        <td><b><span style="font-size:18px;">&#9633;</span> Other</b></td>',
        '                      </tr>'
      ]
      : [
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
    'title',
    'author',
    'publication-date',
    'volume',
    'issue',
    'pages',
      'publisher',
      'place-of-publication',
      'oclc-number',
      'part',
      'borrower-reference',
    'request-note',
    'item-barcode',
    'external-id-barcode',
    'requester-email',
    'edition',
    'isbn',
    'chapter-title',
    'chapter-author',
    'chapter-number',
    'journal-title',
    'article-title',
    'issn'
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
  'borrower-reference',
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
  'borrower-reference',
  'request-note',
  'journal-title',
  'article-title',
  'issn',
  'chapter-number',
  'chapter-title',
  'chapter-author'
]);

const BORROWING_RECEIVE_SPLIT_ELIGIBLE_METADATA = new Set([
  'title',
  'author',
  'volume',
  'issue',
  'isbn',
  'oclc-number',
  'place-of-publication',
  'publication-date',
  'publisher',
  'part',
  'request-note'
]);

function shouldUseSectionSplitLayout(state) {
  const metadataCount = (state.metadataOptions || []).filter((option) => PHYSICAL_SPLIT_ELIGIBLE_METADATA.has(option)).length;
  const hasCheckboxConditionReport = state.noteAreaType === 'checkboxes';
  const hasBothLabels = state.labelChoice === 'both-labels';
  const labelsTriggerSplit = !(
    state.letterType === 'pull-slip-letter'
    && state.libraryGroup === 'california-state-university'
  );

  return ['pull-slip-letter', 'pick-from-shelf'].includes(state.letterType)
    && (hasBothLabels || (((state.labelChoice !== '' && state.labelChoice !== 'no-label') && labelsTriggerSplit) || state.includeCustomMessage === 'yes'))
    && (hasBothLabels || metadataCount >= 8 || hasCheckboxConditionReport || state.includeCustomMessage === 'yes');
}

function shouldUseDigitalSectionSplitLayout(state) {
  const metadataCount = (state.metadataOptions || []).filter((option) => DIGITAL_SPLIT_ELIGIBLE_METADATA.has(option)).length;

  return state.letterType === 'pull-slip-letter' && (metadataCount > 5 || state.includeCustomMessage === 'yes');
}

function shouldUseBorrowingReceiveSplitLayout(state) {
  return false;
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
      '                            </tr>',
      '                            <tr>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Writing</b></td>',
      '                            </tr>',
      '                            <tr>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Cover/Spine Issues</b></td>',
      '                            </tr>',
      '                            <tr>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Liquid/Stained</b></td>',
      '                            </tr>',
      '                            <tr>',
      '                              <td><b><span style="font-size:18px;">&#9633;</span> Missing CD/DVD</b></td>',
      '                            </tr>',
      '                            <tr>',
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

function normalizeBorrowingReceiveSplitNoteBlock(noteBlock) {
  return (noteBlock || '')
    .replaceAll('350px', '336px')
    .replaceAll('width:336px; border-bottom:1px solid #000; height:14px;', 'width:336px; border-bottom:1px solid #000; height:14px;')
    .trim();
}

function normalizeBorrowingReceiveSplitLeftBlock(contentBlock) {
  return (contentBlock || '')
    .replaceAll('width:375px;', 'width:336px;')
    .replaceAll('max-width:375px;', 'max-width:336px;')
    .trim();
}

function applyBorrowingReceiveSplitLayout(templateText, state) {
  if (!shouldUseBorrowingReceiveSplitLayout(state)) {
    return templateText;
  }

  const sideNoteBlock = normalizeBorrowingReceiveSplitNoteBlock(buildSplitSideNoteBlock(state));
  const { templateWithoutNote } = extractOptionalNoteAreaBlock(templateText);
  let output = templateWithoutNote;

  output = output.replace(
    'body style="width: 375px !important; max-width: 375px !important; margin: 0; overflow-wrap: break-word !important;"',
    'body style="width: 702px !important; max-width: 702px !important; margin: 0; overflow-wrap: break-word !important;"'
  );

  output = output.replace(
    'table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:375px; max-width:375px; border-collapse:collapse;"',
    'table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:702px; max-width:702px; border-collapse:collapse;"'
  );

  if (!sideNoteBlock) {
    return output;
  }

  const splitStartPattern = /(<tr>\s*<td style="width:375px;">\s*<h1 style="margin:0 0 12px 0;">[\s\S]*?<xsl:if test="not\(notification_data\/pickup_library_name=''\)">[\s\S]*?<\/xsl:if>)/;
  const splitMatch = output.match(splitStartPattern);

  if (!splitMatch) {
    return output;
  }

  const leftColumnContent = normalizeBorrowingReceiveSplitLeftBlock(splitMatch[1]);
  const splitRowBlock = [
    '                      <tr>',
    '                         <td style="width:702px;">',
    '                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:702px; max-width:702px; border-collapse:collapse;">',
    '                               <tr>',
    '                                  <td style="width:336px; vertical-align:top;">',
    '                                     <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:336px; max-width:336px; border-collapse:collapse;">',
    leftColumnContent,
    '                                     </table>',
    '                                  </td>',
    '                                  <td style="width:30px;">&#160;</td>',
    '                                  <td style="width:336px; vertical-align:top; text-align:left;">',
    sideNoteBlock,
    '                                  </td>',
    '                               </tr>',
    '                            </table>',
    '                         </td>',
    '                      </tr>'
  ].join('\n');

  return output.replace(splitStartPattern, splitRowBlock);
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
    state.letterType !== 'pull-slip-letter'
    || state.libraryGroup !== 'california-state-university'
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
  if (state.letterType !== 'pull-slip-letter' || state.libraryGroup !== 'california-state-university') {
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
  if (state.letterType !== 'pull-slip-letter' || shouldUseDigitalSectionSplitLayout(state)) {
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
  if (state.letterType !== 'pull-slip-letter' || state.digitalBarcodesAtBottom !== 'yes' || shouldUseDigitalSectionSplitLayout(state)) {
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
  if (state.letterType !== 'pull-slip-letter') {
    return templateText;
  }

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

function stripOuterPhysicalTableForPickFromShelf(leftPhysicalContent, state) {
  if (state.letterType !== 'pick-from-shelf') {
    return leftPhysicalContent;
  }

  return leftPhysicalContent
    .replace(/^\s*<table\b[^>]*>\s*/i, '')
    .replace(/\s*<\/table>\s*$/i, '')
    .trim();
}

function extractPhysicalLabelBlock(templateText) {
  const blockPatterns = [
    /[ \t]*<!-- [=\s]*\r?\n[ \t]*SECTION 10B [â€”-] SHIPPING LABEL\r?\n[ \t]*NOTE: Addresses MUST remain full; do not truncate\.\r?\n[ \t]*[=\s]*-->[\s\S]*?<!-- ===== END SECTION 10B [â€”-] SHIPPING LABEL ===== -->[^\S\r\n]*/,
    /[ \t]*<!-- [=\s]*\r?\n[ \t]*SECTION 10B [â€”-] Return LABEL ?\r?\n[ \t]*[=\s]*-->[\s\S]*?<!-- ===== END SECTION 10B [â€”-] SHIPPING LABEL \(SWAPPED\) ===== -->[^\S\r\n]*/
  ];

  for (const pattern of blockPatterns) {
    const match = templateText.match(pattern);
    if (match) {
      return {
        labelBlock: match[0],
        templateWithoutLabel: templateText.replace(pattern, '')
      };
    }
  }

  return {
    labelBlock: '',
    templateWithoutLabel: templateText
  };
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

function buildReturnSlipLogoBlock(state) {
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
      `										<img src="${escapeHtml(state.logoUrl)}" alt="Library Logo" style="display:block; margin:0 auto; max-height:100px; max-width:350px;" />`,
      '									</div>',
      '								</td>',
      '							</tr>'
    ].join('\n');
  }

  return '';
}

function applyReturnSlipLogoChoice(templateText, state) {
  if (state.letterType !== 'resource-sharing-return-slip-letter') {
    return templateText;
  }

  const logoBlock = buildReturnSlipLogoBlock(state);

  return templateText.replace(
    '							<!-- RETURN SLIP LOGO INSERTION POINT -->',
    logoBlock
  );
}

const RETURN_SLIP_METADATA_OPTIONS = [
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

function buildReturnSlipMetadataBlock(state) {
  const selectedMetadata = new Set(state.metadataOptions || []);
  const selectedOptions = RETURN_SLIP_METADATA_OPTIONS.filter(({ option }) => selectedMetadata.has(option));

  if (!selectedOptions.length) {
    return '';
  }

  const combinedTest = selectedOptions.map(({ test }) => test).join(' or ');
  const rows = selectedOptions.flatMap(({ label, test, value }) => [
    `											<xsl:if test="${test}">`,
    '												<tr>',
    '													<td>',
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
    '										<table role="presentation" cellspacing="0" cellpadding="5" border="0" style="width:350px; max-width:350px; border:2px solid #000; border-collapse:collapse;">',
    ...rows,
    '										</table>',
    '									</td>',
    '								</tr>',
    '							</xsl:if>',
    '							<!-- END OPTIONAL BOOK INFORMATION -->'
  ].join('\n');
}

function applyReturnSlipMetadataSelection(templateText, state) {
  if (state.letterType !== 'resource-sharing-return-slip-letter') {
    return templateText;
  }

  return templateText.replace(
    /[ \t]*<!-- BEGIN OPTIONAL BOOK INFORMATION -->[\s\S]*?<!-- END OPTIONAL BOOK INFORMATION -->[^\S\r\n]*/g,
    `${buildReturnSlipMetadataBlock(state)}\n`
  );
}

function buildReturnSlipShippingLabelBlock(state) {
  const isFullPage = state.returnSlipPrintMethod === 'full-page-multiple';
  const includeReferenceBlock = !state.omitReferenceBlock;
  const alignsWithBookMetadata = state.alignWithBookMetadata;
  const tableStyle = isFullPage
    ? 'width:6.4in; max-width:6.4in; height:8.8in; table-layout:fixed; border-collapse:collapse; margin:0 auto; page-break-after:always; border:2px solid #000;'
    : `width:350px; max-width:350px; table-layout:fixed; border-collapse:collapse;${alignsWithBookMetadata ? ' margin-left:20px;' : ''} border:2px solid #000;`;
  const referenceBlockStyle = isFullPage
    ? 'width:6.4in; max-width:6.4in; margin:0 auto 0.12in auto; font-size:22px; line-height:1.1;'
    : 'width:350px; max-width:350px; margin:0 0 6px 0; font-size:10px; line-height:1.15;';
  const returnCellStyle = isFullPage
    ? 'font-size:24px;width:6.4in; height:2.2in; padding:0.28in; line-height:1.12; border-bottom:2px solid #000; text-align:left;'
    : 'font-size:10px;width:350px; padding:12px 16px; line-height:1.15; border-bottom:2px solid #000; text-align:left;';
  const shipCellStyle = isFullPage
    ? 'font-size:42px;width:6.4in; height:5.8in; padding:0.28in; line-height:1.05; text-align:center;'
    : 'font-size:24px;width:350px; height:210px; padding:10px 18px; line-height:1.05; text-align:center;';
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

function applyReturnSlipContentChoice(templateText, state) {
  if (state.letterType !== 'resource-sharing-return-slip-letter') {
    return templateText;
  }

  if (state.returnSlipContentMode === 'shipping-label-only') {
    return templateText.replace(
      /[ \t]*<!-- BEGIN RETURN SLIP CONTENT -->[\s\S]*?<!-- END RETURN SLIP CONTENT -->[^\S\r\n]*/g,
      `\n${buildReturnSlipShippingLabelBlock(state)}\n`
    );
  }

  if (state.returnSlipContentMode === 'include-book-information') {
    const defaultLabelState = {
      ...state,
      returnSlipPrintMethod: 'default-size',
      omitReferenceBlock: true,
      alignWithBookMetadata: true
    };

    return templateText.replace(
      '<!-- END RETURN SLIP CONTENT -->',
      `<br/><br/>\n${buildReturnSlipShippingLabelBlock(defaultLabelState)}\n						<!-- END RETURN SLIP CONTENT -->`
    );
  }

  return templateText;
}

function applyTemplateReplacements(templateText, state) {
  const logoUrl = state.includeLogo === 'yes' ? state.logoUrl : '';
  let output = templateText.replaceAll('@@LOGO_URL@@', logoUrl || '');
  output = applyFulHoldShelfFormatChoice(output, state);
  output = applyAlmaConfiguredLogoChoice(output, state);

  const letterModule = getLetterModule(state.letterType);
  if (letterModule?.applyTemplateReplacements) {
    output = letterModule.applyTemplateReplacements(output, state, {
      escapeHtml,
      escapeXml
    });
  }

    if (['pull-slip-letter', 'pick-from-shelf', 'borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType)) {
      output = applyCreateDateChoice(output, state);
      output = applyCreateDateFormat(output, state);
    }

    if (['borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType)) {
      output = applyBorrowingReceivePatronIdChoice(output, state);
    }

  if (state.letterType === 'pick-from-shelf') {
    output = applyHoldShelfCustomizationChoice(output, state);
  }

    if (state.letterType === 'pull-slip-letter') {
      output = applyPartnerEmailChoice(output, state);
      output = applyPullSlipPhysicalSectionCustomizations(output, state);
      output = applyPullSlipDigitalSectionCustomizations(output, state);
      output = applyDigitalLogoChoice(output, state);
    } else {
      if (['pull-slip-letter', 'pick-from-shelf', 'borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType)) {
        output = applyMetadataSelection(output, state);
      }

      if (['pull-slip-letter', 'pick-from-shelf', 'borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType)) {
        output = applyNoteAreaChoice(output, state);
      }

      if (['pull-slip-letter', 'pick-from-shelf', 'borrowing-receive-slip', 'ful-hold-shelf-request-slip-letter'].includes(state.letterType)) {
        output = applyCustomMessageChoice(output, state);
      }

      if (['pull-slip-letter', 'pick-from-shelf'].includes(state.letterType)) {
        output = applySelectedLabelChoice(output, state);
      }
    }

    if (['pull-slip-letter', 'pick-from-shelf'].includes(state.letterType)) {
      output = applySectionSplitLayout(output, state);
    }

    if (state.letterType === 'pull-slip-letter') {
      output = applyFulIncomingCsuHidePhysicalLabels(output, state);
      output = applyFulIncomingCsuPodLogo(output, state);
    }

    if (state.letterType === 'borrowing-receive-slip') {
      output = applyBorrowingReceiveSplitLayout(output, state);
    }

    if (state.letterType === 'ful-hold-shelf-request-slip-letter') {
      output = applyFulHoldShelfExternalIdChoice(output, state);
    }

    if (state.letterType === 'pull-slip-letter') {
      output = applyDigitalSectionSplitLayout(output, state);
    }

  output = applyLayoutClass(output, state);

  return output;
}

function normalizeXmlForParsing(text) {
  return text
    .replace(/^\uFEFF/, '')
    .replace(/^\s+<\?xml/, '<?xml');
}

function buildPreviewSafeXsl(xslText, state) {
  const needsInlinePreviewIncludes = [
    'pick-from-shelf',
    'resource-sharing-return-slip-letter',
    'resource-sharing-shipping-slip-letter',
    'ful-hold-shelf-request-slip-letter'
  ].includes(state.letterType);

  if (!needsInlinePreviewIncludes) {
    return xslText;
  }

  let output = xslText.replace(/<xsl:include href="[^"]+"\s*\/>\s*/g, '');

  if (!output.includes('<xsl:template name="generalStyle">')) {
    output = output.replace('<xsl:template match="/">', `${PREVIEW_PICK_FROM_SHELF_INCLUDE_TEMPLATES}\n<xsl:template match="/">`);
  }

  return output;
}

function buildLetterMetaChunk(state, definition) {
  return [
    `  <!-- Letter ${definition.code}: ${definition.shortName} -->`,
    `  <!-- Alma letter: ${definition.almaLetter} -->`,
    `  <xsl:variable name="libraryName" select="'${escapeXml(state.libraryName || 'My Library')}'"/>`,
    ''
  ].join('\n');
}

function buildLibraryHeaderChunk(state, definition) {
  return [
    '    <letter>',
    '      <header class="letter-header">',
    `        <h1><xsl:value-of select="$libraryName"/></h1>`,
    `        <p><xsl:text>${escapeXml(definition.shortName)}</xsl:text></p>`,
    '      </header>'
  ].join('\n');
}

function buildRequestFieldsChunk() {
  return [
    '      <section class="request-fields">',
    '        <p><strong>Request ID:</strong> <xsl:value-of select="request_id"/></p>',
    '        <p><strong>Title:</strong> <xsl:value-of select="title"/></p>',
    '        <p><strong>Author:</strong> <xsl:value-of select="author"/></p>',
    '      </section>'
  ].join('\n');
}

function buildPickupWorkflowChunk() {
  return [
    '      <section class="pickup-workflow">',
    '        <p><strong>Pickup Location:</strong> <xsl:value-of select="request/work_flow_entity/assigned_unit_name"/></p>',
    '        <p><strong>Shelving Location:</strong> <xsl:value-of select="phys_item_display/location_name"/></p>',
    '      </section>'
  ].join('\n');
}

function buildShippingFieldsChunk() {
  return [
    '      <section class="shipping-fields">',
    '        <p><strong>Ship To:</strong> <xsl:value-of select="partner_name"/></p>',
    '        <p><strong>Barcode:</strong> <xsl:value-of select="phys_item_display/barcode"/></p>',
    '      </section>'
  ].join('\n');
}

function buildReturnLabelChunk() {
  return [
    '      <section class="return-label">',
    '        <p><strong>Return To:</strong> <xsl:value-of select="library_address"/></p>',
    '        <p><strong>Request ID:</strong> <xsl:value-of select="request_id"/></p>',
    '      </section>'
  ].join('\n');
}

function buildPatronMessageChunk() {
  return [
    '      <section class="patron-message">',
    '        <p><strong>Question for patron:</strong> <xsl:value-of select="message"/></p>',
    '      </section>'
  ].join('\n');
}

function buildCancellationNoteChunk() {
  return [
    '      <section class="cancellation-note">',
    '        <p><strong>Cancellation reason:</strong> <xsl:value-of select="reason"/></p>',
    '      </section>'
  ].join('\n');
}

function buildHoldShelfChunk() {
  return [
    '      <section class="hold-shelf">',
    '        <p><strong>Hold Shelf Location:</strong> <xsl:value-of select="request/current_location"/></p>',
    '        <p><strong>Pickup By:</strong> <xsl:value-of select="expiry_date"/></p>',
    '      </section>'
  ].join('\n');
}

function buildClosingChunk(state) {
  return [
    '      <footer class="letter-footer">',
    `        <p><xsl:text>${escapeXml(state.libraryName || 'My Library')}</xsl:text></p>`,
    '      </footer>',
    '    </letter>'
  ].join('\n');
}

function assembleScaffoldXsl(state) {
  const definition = getLetterDefinition(state.letterType);
  const body = [];

  const chunkBuilders = {
    'library-header': () => buildLibraryHeaderChunk(state, definition),
    'request-fields': () => buildRequestFieldsChunk(),
    'pickup-workflow': () => buildPickupWorkflowChunk(),
    'shipping-fields': () => buildShippingFieldsChunk(),
    'return-label': () => buildReturnLabelChunk(),
    'patron-message': () => buildPatronMessageChunk(),
    'cancellation-note': () => buildCancellationNoteChunk(),
    'hold-shelf': () => buildHoldShelfChunk(),
    'closing': () => buildClosingChunk(state)
  };

  definition.chunks.forEach((chunkId) => {
    if (chunkId === 'shell' || chunkId === 'letter-meta') {
      return;
    }

    const builder = chunkBuilders[chunkId];

    if (builder) {
      body.push(builder());
    }
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<xsl:stylesheet version="1.0"',
    '  xmlns:xsl="http://www.w3.org/1999/XSL/Transform">',
    buildLetterMetaChunk(state, definition),
    '  <xsl:template match="/">',
    '    <xsl:apply-templates select="notification_data"/>',
    '  </xsl:template>',
    '',
    '  <xsl:template match="notification_data">',
    ...body,
    '  </xsl:template>',
    '</xsl:stylesheet>'
  ].join('\n');
}

async function getTemplateText(state) {
  const definition = getLetterDefinition(state.letterType);
  const templateFile = state.letterType === 'borrowing-receive-slip' && state.receiveSlipFormat === 'book-wrap'
    ? './letters/borrowing-receive-slip/borrowing-receive-book-wrap.xsl'
    : definition.templateFile;

  if (!templateFile) {
    return applyTemplateReplacements(assembleScaffoldXsl(state), state);
  }

  if (!templateCache[templateFile]) {
    const response = await fetch(templateFile, { cache: 'no-store' });

    if (!response.ok) {
      throw new Error(`Failed to load template: ${templateFile}`);
    }

    templateCache[templateFile] = await response.text();
  }

  return applyTemplateReplacements(templateCache[templateFile], state);
}

function syncPreviewSampleButtons() {
  const allowedSamples = new Set(getAllowedPreviewSamples(form.elements.letterType.value));
  const isCsuPullSlip = form.elements.letterType.value === 'pull-slip-letter'
    && getActiveFieldValue('libraryGroup', 'pull-slip-letter') === 'california-state-university';

  previewSampleButtons.forEach((button) => {
    const sampleType = button.dataset.previewSample || '';
    const isAllowed = allowedSamples.has(sampleType);

    if (sampleType === 'book') {
      button.textContent = isCsuPullSlip ? 'Book (Rapido)' : 'Book';
      button.setAttribute('aria-label', isCsuPullSlip ? 'Preview Book Rapido XML' : 'Preview Book XML');
    }

    if (sampleType === 'book-courier') {
      button.textContent = 'Book (Courier)';
      button.setAttribute('aria-label', 'Preview Book Courier XML');
    }

    button.hidden = !isAllowed;

    if (!isAllowed) {
      button.classList.remove('is-active');
      button.setAttribute('aria-pressed', 'false');
      return;
    }

    const isActive = button.dataset.previewSample === selectedPreviewSample;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

function syncSelectedPreviewSample() {
  const allowedSamples = getAllowedPreviewSamples(form.elements.letterType.value);

  if (!allowedSamples.includes(selectedPreviewSample)) {
    selectedPreviewSample = allowedSamples[0] || 'book';
  }
}

async function getSampleXml(sampleType = selectedPreviewSample) {
  const sampleDefinition = previewSampleDefinitions[sampleType] || previewSampleDefinitions.book;

  if (sampleXmlCache[sampleDefinition.file]) {
    return sampleXmlCache[sampleDefinition.file];
  }

  const response = await fetch(sampleDefinition.file, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`Failed to load ${sampleDefinition.label} sample XML`);
  }

  sampleXmlCache[sampleDefinition.file] = await response.text();
  return sampleXmlCache[sampleDefinition.file];
}

function applyLibraryNameToPreviewXml(xmlText, state) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(normalizeXmlForParsing(xmlText), 'application/xml');

  if (xmlDoc.querySelector('parsererror')) {
    return xmlText;
  }

  return new XMLSerializer().serializeToString(xmlDoc);
}

function applyCurrentDateToPreviewXml(xmlText) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(normalizeXmlForParsing(xmlText), 'application/xml');

  if (xmlDoc.querySelector('parsererror')) {
    return xmlText;
  }

  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  const today = `${pad(now.getMonth() + 1)}/${pad(now.getDate())}/${now.getFullYear()}`;

    [
      'notification_data > borrowing_library_address > create_date',
      'notification_data > general_data > current_date',
      'notification_data > request > create_date',
      'notification_data > request > create_date_str',
      'notification_data > request > item_arrival_date',
      'notification_data > incoming_request > create_date',
      'notification_data > incoming_request > create_date_str',
      'notification_data > incoming_request > modification_date_str',
    'notification_data > incoming_request > print_slip_date',
    'notification_data > incoming_request > print_slip_date_dummy'
  ].forEach((selector) => {
    xmlDoc.querySelectorAll(selector).forEach((node) => {
      node.textContent = today;
    });
  });

  return new XMLSerializer().serializeToString(xmlDoc);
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
          ${barcode ? `<tr><td><img src="cid:item_id_barcode.png" alt="Item Barcode" /></td></tr>` : ''}
          <tr><td><font color="red">NO RENEWALS</font></td></tr>
          <tr><td><b>Item Condition Report</b></td></tr>
        </table>
        <table cellspacing="0" cellpadding="5" border="1">
          <tr><td><b>__Binding Issues</b></td></tr>
          <tr><td><b>__Writing/Highlighting</b></td></tr>
          <tr><td><b>__Cover/Spine Issues</b></td></tr>
          <tr><td><b>__Liquid Damage/Stained</b></td></tr>
          <tr><td><b>__Missing CD/DVD</b></td></tr>
          <tr><td><b>__Other (describe below)</b></td></tr>
        </table>
        <h1><font color="red">Do Not Remove Strap</font></h1>
      </div>
    </div>
  `;
}

function buildShippingSlipFallbackLabel(xmlDoc, state) {
  const isFullPage = state.returnSlipPrintMethod === 'full-page-multiple';
  const includeReferenceBlock = !state.omitReferenceBlock;
  const alignsWithBookMetadata = state.alignWithBookMetadata;
  const isCompactBookInfoLabel = state.compactForBookInformation;
  const referenceStyle = isFullPage
    ? 'width:6.4in; max-width:6.4in; margin:0 auto 0.12in auto; font-size:22px; line-height:1.1;'
    : 'width:350px; max-width:350px; margin:0 0 6px 0; font-size:10px; line-height:1.15;';
  const tableStyle = isFullPage
    ? 'width:6.4in; max-width:6.4in; height:8.8in; table-layout:fixed; border-collapse:collapse; margin:0 auto; page-break-after:always; border:2px solid #000;'
    : `width:350px; max-width:350px; table-layout:fixed; border-collapse:collapse;${alignsWithBookMetadata ? ' margin-left:20px;' : ''} border:2px solid #000;`;
  const returnCellStyle = isFullPage
    ? 'font-size:24px;width:6.4in; height:2.2in; padding:0.28in; line-height:1.12; border-bottom:2px solid #000; text-align:left;'
    : `font-size:10px;width:350px; padding:${isCompactBookInfoLabel ? '7px 14px' : '12px 16px'}; line-height:1.15; border-bottom:2px solid #000; text-align:left;`;
  const shipCellStyle = isFullPage
    ? 'font-size:42px;width:6.4in; height:5.8in; padding:0.28in; line-height:1.05; text-align:center;'
    : `font-size:${isCompactBookInfoLabel ? '22px' : '24px'};width:350px; height:${isCompactBookInfoLabel ? '170px' : '210px'}; padding:10px 18px; line-height:1.05; text-align:center;`;
  const sectionLabelStyle = isFullPage
    ? 'font-size:20px; font-weight:bold; text-transform:uppercase;'
    : 'font-size:9px; font-weight:bold; text-transform:uppercase;';
  const lendingAddress = [
    getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > name'),
    getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > address1'),
    getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > address2'),
    getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > address3'),
    getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > address4'),
    getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > address5'),
    formatPreviewCityStatePostal(
      getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > city'),
      getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > state'),
      getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > postal_code')
    ),
    getXmlValue(xmlDoc, 'notification_data > item > owning_library_details > country')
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
          <div style="width:350px; max-width:350px; height:94px; border:1px solid #9fb0c3; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; background:#f8fafc;">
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
          <div style="width:350px; max-width:350px; text-align:center;">
            <img src="${escapeHtml(state.logoUrl)}" alt="Library Logo" style="display:block; margin:0 auto; max-height:100px; max-width:350px;" />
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
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:350px; max-width:350px; margin-left:20px; border-collapse:collapse; font-size:16px; line-height:1.35;">
            <tr><td><h1 style="font-size:2em; margin:0 0 24px 0;">Ship to Borrowing Library</h1></td></tr>
            ${partnerName ? `<tr><td><strong>Ship To: </strong>${escapeHtml(partnerName)}</td></tr>` : ''}
            ${email ? `<tr><td style="padding-top:8px;"><strong>Email: </strong>${escapeHtml(email)}</td></tr>` : ''}
            ${buildShippingSlipPreviewLogo(state)}
            ${groupQualifier ? `<tr><td style="padding:14px 0 10px 0; text-align:center;"><img src="cid:group_qualifier.png" alt="group_qualifier" style="display:block; margin:0 auto;"/></td></tr>` : ''}
            ${metadataRows ? `<tr><td><br/><table role="presentation" cellspacing="0" cellpadding="0" border="0" style="width:350px; max-width:350px; border:2px solid #000; border-collapse:collapse; font-size:13px; line-height:1.15;">${metadataRows}</table></td></tr>` : ''}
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
    callNumber: getXmlValue(xmlDoc, 'notification_data > item > call_number') || getXmlValue(xmlDoc, 'notification_data > item > row_call_number'),
    barcode: getXmlValue(xmlDoc, 'notification_data > incoming_request > item_barcode')
      || getXmlValue(xmlDoc, 'notification_data > item > optional_barcodes > string')
  };
  const currentDate = getXmlValue(xmlDoc, 'notification_data > general_data > current_date');
  const letterName = getXmlValue(xmlDoc, 'notification_data > general_data > letter_name') || 'Resource Sharing Shipping Slip Letter';
  const partnerName = getXmlValue(xmlDoc, 'notification_data > partner_name');
  const email = getXmlValue(xmlDoc, 'notification_data > email');
  const phone = getXmlValue(xmlDoc, 'notification_data > phone');
  const externalId = getXmlValue(xmlDoc, 'notification_data > incoming_request > external_request_id');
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
          ${externalId ? `<tr><td><b>External ID: </b>${escapeHtml(externalId.replace(/^.*\/\//, ''))}</td></tr>` : ''}
          <tr><td><b>My ID: </b><img src="cid:externalId.png" alt="externalId" /></td></tr>
          ${qualifier ? `<tr><td><b>Qualifier: </b><img src="cid:qualifier.png" alt="qualifier" /></td></tr>` : ''}
          ${groupQualifier ? `<tr><td><b>Group Qualifier: </b><img src="cid:group_qualifier.png" alt="group_qualifier" /></td></tr>` : ''}
          ${requestFormat ? `<tr><td><b>Format: </b>${escapeHtml(requestFormat)}</td></tr>` : ''}
          ${requestNote ? `<tr><td><b>Request Note: </b>${escapeHtml(requestNote)}</td></tr>` : ''}
          ${requesterEmail ? `<tr><td><b>Requester Email: </b>${escapeHtml(requesterEmail)}</td></tr>` : ''}
          ${item.barcode ? `<tr><td><b>Item Barcode: </b><img src="cid:Barcode1.png" alt="Barcode1" /></td></tr>` : ''}
          ${item.library ? `<tr><td><b>Library: </b>${escapeHtml(item.library)}</td></tr>` : ''}
          ${item.location ? `<tr><td><b>Location: </b>${escapeHtml(item.location)}</td></tr>` : ''}
          ${item.callNumber ? `<tr><td><b>Call Number: </b>${escapeHtml(item.callNumber)}</td></tr>` : ''}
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

function formatPreviewPlaceholderLabel(token) {
  const acronymWords = new Set(['oclc', 'issn', 'isbn']);
  return token
    .split('_')
    .filter(Boolean)
    .map((word) => (acronymWords.has(word) ? word.toUpperCase() : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(' ');
}

function cleanPreviewPlaceholderLabels(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const pattern = /@@([a-zA-Z0-9_]+)@@/g;
  const textNodes = [];

  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  textNodes.forEach((node) => {
    if (!node.nodeValue || !pattern.test(node.nodeValue)) {
      pattern.lastIndex = 0;
      return;
    }

    pattern.lastIndex = 0;
    node.nodeValue = node.nodeValue.replace(pattern, (_, token) => formatPreviewPlaceholderLabel(token));
  });
}

function replacePreviewBarcodeImages(root) {
  root.querySelectorAll('img').forEach((image) => {
    const altText = (image.getAttribute('alt') || '').trim();
    const src = image.getAttribute('src') || '';
    const isAlmaLogo = src === ALMA_CONFIGURED_LOGO_SRC;
    const isInternalIdBarcode = src.includes('resource_sharing_request_id');
    const isItemBarcode = altText === 'Item Barcode' || src.includes('item_id_barcode');
    const isBorrowingReceiveBarcode = src.includes('Barcode.png') || altText === 'Barcode';
    const isShippingSlipBarcode = altText === 'Barcode1'
      || altText === 'qualifier'
      || src.includes('Barcode1')
      || src.includes('qualifier');
    const isPreviewBarcode = altText === 'group_qualifier'
      || altText === 'externalId'
      || src.includes('group_qualifier')
      || src.includes('externalId')
      || isItemBarcode
      || src.includes('resource_sharing_request_id')
      || isBorrowingReceiveBarcode
      || isShippingSlipBarcode;

    if (isAlmaLogo) {
      image.setAttribute('src', PREVIEW_ALMA_LOGO_SRC);
      image.setAttribute('alt', 'preview Alma-configured library logo');
      return;
    }

    if (!isPreviewBarcode) {
      return;
    }

    const previewBarcodeSrc = isItemBarcode
      ? PREVIEW_ITEM_BARCODE_SRC
      : isInternalIdBarcode
        ? PREVIEW_INTERNAL_ID_BARCODE_SRC
        : PREVIEW_GROUP_QUALIFIER_BARCODE_SRC;
    const previewBarcodeAlt = isItemBarcode
      ? 'preview item barcode 987654321'
      : isInternalIdBarcode
        ? 'preview internal id barcode'
        : 'preview barcode';

    image.setAttribute('src', previewBarcodeSrc);
    image.setAttribute('alt', previewBarcodeAlt);
    image.setAttribute('width', '224');
    image.setAttribute('height', '104');
    image.style.width = '224px';
    image.style.maxWidth = '224px';
    image.style.height = '104px';
    image.style.display = 'block';
  });
}

function getPreviewPageMetrics(state) {
  const isLandscapeBookWrap = (state.letterType === 'borrowing-receive-slip' && state.receiveSlipFormat === 'book-wrap')
    || Boolean(getLetterModule(state.letterType)?.isLandscapeBookWrap?.(state));
  const pageWidth = isLandscapeBookWrap ? LANDSCAPE_PREVIEW_PAGE_WIDTH : PREVIEW_PAGE_WIDTH;
  const pageHeight = isLandscapeBookWrap ? LANDSCAPE_PREVIEW_PAGE_HEIGHT : PREVIEW_PAGE_HEIGHT;
  const pageMargin = isLandscapeBookWrap ? LANDSCAPE_BOOK_WRAP_PREVIEW_PAGE_MARGIN : PREVIEW_PAGE_MARGIN;

  return {
    isLandscapeBookWrap,
    pageWidth,
    pageHeight,
    pageMargin,
    contentWidth: pageWidth - (pageMargin * 2),
    contentHeight: pageHeight - (pageMargin * 2)
  };
}

function buildPaginatedPreview(container, state) {
  const sourceMarkup = container.innerHTML.trim();
  const hasSectionSplitLayout = container.classList.contains('section-split-layout');
  const metrics = getPreviewPageMetrics(state);

  if (!sourceMarkup) {
    return;
  }

  const measureHost = document.createElement('div');
  measureHost.className = 'preview-measure-host';
  const measurePage = document.createElement('div');
  measurePage.className = 'preview-measure-page';
  measurePage.style.width = `${metrics.pageWidth}px`;
  measurePage.style.height = `${metrics.pageHeight}px`;
  const measureContent = document.createElement('div');
  measureContent.className = 'preview-measure-content';
  measureContent.style.width = `${metrics.contentWidth}px`;
  measureContent.style.margin = metrics.isLandscapeBookWrap ? `${metrics.pageMargin}px` : '';
  measureContent.innerHTML = sourceMarkup;
  measurePage.appendChild(measureContent);
  measureHost.appendChild(measurePage);
  document.body.appendChild(measureHost);

  const availableWidth = Math.max(320, renderedPreview.clientWidth - 24);
  const scale = Math.min(1, availableWidth / metrics.pageWidth);
  const totalHeight = Math.max(measureContent.scrollHeight, metrics.contentHeight);
  const pageCount = Math.max(1, Math.ceil(totalHeight / metrics.contentHeight));

  document.body.removeChild(measureHost);

  container.innerHTML = '';
  container.classList.add('is-paginated');

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const page = document.createElement('div');
    page.className = 'preview-paper';
    page.style.width = `${metrics.pageWidth * scale}px`;
    page.style.height = `${metrics.pageHeight * scale}px`;

    const viewport = document.createElement('div');
    viewport.className = 'preview-paper-viewport';

    const content = document.createElement('div');
    content.className = 'preview-paper-content';
    content.classList.toggle('section-split-layout', hasSectionSplitLayout);
    content.style.width = `${metrics.contentWidth}px`;
    content.style.margin = metrics.isLandscapeBookWrap ? `${metrics.pageMargin}px` : '';
    content.style.transform = `translateY(-${pageIndex * metrics.contentHeight}px) scale(${scale})`;
    content.innerHTML = sourceMarkup;
    viewport.appendChild(content);
    page.appendChild(viewport);
    container.appendChild(page);
  }
}

function showToast(message, tone = 'success') {
  let toast = document.querySelector('#app-toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.setAttribute('aria-atomic', 'true');
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.toggle('is-error', tone === 'error');
  toast.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  toast.setAttribute('aria-live', tone === 'error' ? 'assertive' : 'polite');
  toast.classList.add('is-visible');

  window.clearTimeout(toastTimeoutId);
  toastTimeoutId = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2200);
}

async function copyPreviewToClipboard() {
  const text = preview.textContent.trim();

  if (!text) {
    showToast('Nothing to copy yet', 'error');
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    showToast('Successfully copied');
  } catch (error) {
    console.error(error);
    showToast('Copy failed', 'error');
  }
}

function downloadPreviewAsText() {
  const text = preview.textContent.trim();

  if (!text) {
    showToast('Nothing to download yet', 'error');
    return;
  }

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'generated-xsl.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast('Successfully downloaded');
}

function updateXslLineCount(text) {
  if (!xslLineCount) {
    return;
  }

  const normalizedText = typeof text === 'string' ? text.replace(/\r\n/g, '\n') : '';
  const lineCount = normalizedText ? normalizedText.split('\n').length : 0;
  xslLineCount.textContent = `Line count: ${lineCount}`;
}

async function renderTransformedOutput(xslText, state) {
  renderedPreview.innerHTML = '';
  renderedPreview.classList.toggle(
    'section-split-layout',
    shouldUseSectionSplitLayout(state) || shouldUseDigitalSectionSplitLayout(state) || shouldUseBorrowingReceiveSplitLayout(state)
  );

  if (!window.XSLTProcessor) {
    renderedPreview.textContent = 'This browser does not support in-page XSLT preview.';
    return;
  }

  try {
    let xmlText = await getSampleXml(selectedPreviewSample);
    xmlText = applyLibraryNameToPreviewXml(xmlText, state);
    xmlText = applyCurrentDateToPreviewXml(xmlText);
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(normalizeXmlForParsing(xmlText), 'application/xml');
    const previewXslText = buildPreviewSafeXsl(xslText, state);
    const xslDoc = parser.parseFromString(normalizeXmlForParsing(previewXslText), 'application/xml');

    if (xmlDoc.querySelector('parsererror') || xslDoc.querySelector('parsererror')) {
      renderedPreview.textContent = 'The sample XML or generated XSL could not be parsed for preview.';
      return;
    }

    const processor = new XSLTProcessor();
    processor.importStylesheet(xslDoc);
    const resultDocument = processor.transformToFragment(xmlDoc, document);

    renderedPreview.appendChild(resultDocument);

    if (state.letterType === 'pick-from-shelf' && !renderedPreview.textContent.trim() && !renderedPreview.querySelector('*')) {
      const fallbackMarkup = buildPickFromShelfFallbackPreview(xmlText, state);

      if (fallbackMarkup) {
        renderedPreview.innerHTML = fallbackMarkup;
      }
    }

    if (state.letterType === 'resource-sharing-shipping-slip-letter' && !renderedPreview.textContent.trim() && !renderedPreview.querySelector('*')) {
      const fallbackMarkup = buildShippingSlipFallbackPreview(xmlText, state);

      if (fallbackMarkup) {
        renderedPreview.innerHTML = fallbackMarkup;
      }
    }

    cleanPreviewPlaceholderLabels(renderedPreview);
    replacePreviewBarcodeImages(renderedPreview);
    buildPaginatedPreview(renderedPreview, state);
  } catch (error) {
    console.error(error);
    if (state.letterType === 'pick-from-shelf') {
      const xmlText = applyCurrentDateToPreviewXml(applyLibraryNameToPreviewXml(await getSampleXml(selectedPreviewSample), state));
      const fallbackMarkup = buildPickFromShelfFallbackPreview(xmlText, state);

      if (fallbackMarkup) {
        renderedPreview.innerHTML = fallbackMarkup;
        cleanPreviewPlaceholderLabels(renderedPreview);
        replacePreviewBarcodeImages(renderedPreview);
        buildPaginatedPreview(renderedPreview, state);
        return;
      }
    }

    if (state.letterType === 'resource-sharing-shipping-slip-letter') {
      const xmlText = applyCurrentDateToPreviewXml(applyLibraryNameToPreviewXml(await getSampleXml(selectedPreviewSample), state));
      const fallbackMarkup = buildShippingSlipFallbackPreview(xmlText, state);

      if (fallbackMarkup) {
        renderedPreview.innerHTML = fallbackMarkup;
        cleanPreviewPlaceholderLabels(renderedPreview);
        replacePreviewBarcodeImages(renderedPreview);
        buildPaginatedPreview(renderedPreview, state);
        return;
      }
    }

    renderedPreview.textContent = `${previewSampleDefinitions[selectedPreviewSample]?.label || 'This'} sample preview is not available yet.`;
  }
}

async function render() {
  const state = readFormState();
  clearAllFieldErrors();

  if (!state.letterType) {
    preview.textContent = '';
    updateXslLineCount('');
    renderedPreview.innerHTML = '';
    renderedPreview.setAttribute('aria-busy', 'false');
    return;
  }

  if (!hasValidCustomHoldShelfXsl(state)) {
    announceFieldError(getActiveField('customHoldShelfLetterXsl', state.letterType), 'Custom Hold Shelf XSL is Invalid');
    return;
  }

  if (!hasValidAccessibilityContactInfo(state)) {
    const accessibilityPhoneField = getActiveField('accessibilityPhone', state.letterType);
    const accessibilityEmailField = getActiveField('accessibilityEmail', state.letterType);
    setFieldError(accessibilityPhoneField, 'Phone or email is required');
    setFieldError(accessibilityEmailField, 'Phone or email is required');
    accessibilityPhoneField?.focus();
    showToast('Phone or email is required', 'error');
    return;
  }

  if (!hasValidAccessibilityContactName(state)) {
    announceFieldError(getActiveField('accessibilityContact', state.letterType), 'Accessibility Contact is required');
    return;
  }

  preview.textContent = 'Loading template preview...';
  updateXslLineCount(preview.textContent);
  renderedPreview.textContent = 'Rendering sample output...';
  renderedPreview.setAttribute('aria-busy', 'true');

  try {
    const xslText = await getTemplateText(state);
    preview.textContent = xslText;
    updateXslLineCount(xslText);
    await renderTransformedOutput(xslText, state);
  } catch (error) {
    console.error(error);
    const fallbackXsl = assembleScaffoldXsl(state);
    preview.textContent = fallbackXsl;
    updateXslLineCount(fallbackXsl);
    await renderTransformedOutput(fallbackXsl, state);
  }
  renderedPreview.setAttribute('aria-busy', 'false');
  showToast('Successfully generated');
}

async function refreshGeneratedPreviewFromCurrentState() {
  const state = readFormState();

  if (!state.letterType || !preview.textContent.trim()) {
    return;
  }

  try {
    const xslText = await getTemplateText(state);
    preview.textContent = xslText;
    updateXslLineCount(xslText);
    renderedPreview.textContent = 'Rendering sample output...';
    renderedPreview.setAttribute('aria-busy', 'true');
    await renderTransformedOutput(xslText, state);
  } catch (error) {
    console.error(error);
    showToast('Preview refresh failed', 'error');
  } finally {
    renderedPreview.setAttribute('aria-busy', 'false');
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  render();
});

form.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) {
    clearFieldError(event.target);
  }

  const refreshingFields = new Set([
    'customHoldShelfLetterXsl',
    'customMessageText',
    'logoUrl'
  ]);

  if (
    (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
    && refreshingFields.has(event.target.name)
  ) {
    refreshGeneratedPreviewFromCurrentState();
  }
});

form.addEventListener('change', (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) {
    clearFieldError(event.target);
  }

  if (
    event.target instanceof HTMLInputElement
    && event.target.name === 'metadataOptions'
  ) {
    refreshGeneratedPreviewFromCurrentState();
  }
});

form.elements.letterType.addEventListener('change', () => {
  resetFormForLetterChange(form.elements.letterType.value);
});

form.querySelectorAll('select[name="includeCreateDate"]').forEach((field) => {
  field.addEventListener('change', () => {
    syncQuestionsFromChange('includeCreateDate');
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="hasCustomHoldShelfLetter"]').forEach((field) => {
  field.addEventListener('change', () => {
    syncQuestionsFromChange('hasCustomHoldShelfLetter');
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="receiveSlipFormat"]').forEach((field) => {
  field.addEventListener('change', () => {
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="includePatronId"]').forEach((field) => {
  field.addEventListener('change', () => {
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="includeLogo"]').forEach((field) => {
  field.addEventListener('change', () => {
    syncQuestionsFromChange('includeLogo');
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="returnSlipContentMode"]').forEach((field) => {
  field.addEventListener('change', () => {
    syncQuestionsFromChange('returnSlipContentMode');
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="preventSpecificPods"]').forEach((field) => {
  field.addEventListener('change', () => {
    const selectedLetter = form.elements.letterType.value;
    syncQuestionsFromChange('preventSpecificPods');
    if (getActiveFieldValue('preventSpecificPods', selectedLetter) !== 'yes') {
      clearAdditionalPodFields();
    } else if (getActiveFieldValue('preventAdditionalPods', selectedLetter) === 'yes') {
      appendAdditionalPodEntry();
    }
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="preventAdditionalPods"]').forEach((field) => {
  field.addEventListener('change', () => {
    const selectedLetter = form.elements.letterType.value;
    if (getActiveFieldValue('preventAdditionalPods', selectedLetter) === 'yes') {
      appendAdditionalPodEntry();
    } else {
      clearAdditionalPodFields();
    }
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="includeCopyrightStatement"]').forEach((field) => {
  field.addEventListener('change', () => {
    syncQuestionsFromChange('includeCopyrightStatement');
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="includeAccessibilityStatement"]').forEach((field) => {
  field.addEventListener('change', () => {
    syncQuestionsFromChange('includeAccessibilityStatement');
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="includeCustomMessage"]').forEach((field) => {
  field.addEventListener('change', () => {
    syncQuestionsFromChange('includeCustomMessage');
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.querySelectorAll('select[name="noteAreaType"]').forEach((field) => {
  field.addEventListener('change', () => {
    refreshGeneratedPreviewFromCurrentState();
  });
});

form.elements.libraryGroup?.addEventListener('change', () => {
  syncSelectedPreviewSample();
  syncPreviewSampleButtons();
  refreshGeneratedPreviewFromCurrentState();
});

form.querySelectorAll('select[name="accessibilityStatementMode"]').forEach((field) => {
  field.addEventListener('change', () => {
    syncQuestionsFromChange('accessibilityStatementMode');
    refreshGeneratedPreviewFromCurrentState();
  });
});

generateAccessibilityStatementButton?.addEventListener('click', () => {
  updateAccessibilityStatementPreview();
});

previewSampleButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    selectedPreviewSample = button.dataset.previewSample || 'book';
    syncPreviewSampleButtons();
    showToast(`${previewSampleDefinitions[selectedPreviewSample]?.label || 'Book'} XML Selected`);

    const state = readFormState();
    const xslText = state.letterType ? await getTemplateText(state) : '';

    if (!xslText) {
      return;
    }

    preview.textContent = xslText;
    updateXslLineCount(xslText);
    renderedPreview.textContent = 'Rendering sample output...';
    await renderTransformedOutput(xslText, state);
  });
});

metadataSelectAllButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const group = button.closest('.metadata-group');

    if (!group) {
      return;
    }

    group.querySelectorAll('input[name="metadataOptions"]').forEach((input) => {
      input.checked = true;
    });

    showToast(`${button.dataset.metadataGroup || 'Metadata'} metadata selected`);
    refreshGeneratedPreviewFromCurrentState();
  });
});

copyXslButton.addEventListener('click', () => {
  copyPreviewToClipboard();
});

downloadXslButton.addEventListener('click', () => {
  downloadPreviewAsText();
});

resetButton.addEventListener('click', () => {
  window.requestAnimationFrame(() => {
    Object.entries(defaultState).forEach(([key, value]) => {
      const field = form.elements[key];

      if (!field) {
        return;
      }

      field.value = value;
    });

    clearAdditionalPodFields();
    syncLetterSpecificQuestions();
    syncSelectedPreviewSample();
    syncPreviewSampleButtons();
    preview.textContent = '';
    updateXslLineCount('');
    renderedPreview.innerHTML = '';
  });
});

syncLetterSpecificQuestions();
syncSelectedPreviewSample();
syncPreviewSampleButtons();
syncMetadataButtonAccessibility();
updateXslLineCount(preview.textContent);
