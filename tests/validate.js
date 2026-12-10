const fs = require('fs');
const path = require('path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const indexHtml = read('index.html');
const appJs = read('app.js');
const shippingSlipModuleJs = read('letters/resource-sharing-shipping-slip-letter/letter-module.js');
const pullSlipXsl = read('letters/pull-slip-letter/pull-slip-letter.xsl');
const returnSlipXsl = read('letters/resource-sharing-return-slip-letter/resource-sharing-return-slip-letter.xsl');
const shippingSlipXsl = read('letters/resource-sharing-shipping-slip-letter/resource-sharing-shipping-slip-letter.xsl');
const fulHoldShelfRequestSlipXsl = read('letters/ful-hold-shelf-request-slip-letter/ful-hold-shelf-request-slip-letter.xsl');
const stylesCss = read('styles.css');
const documentDeliverySampleXml = read('letters/document-delivery-notification-letter/sample-document-delivery-notification.xml');
assert(!/(cwlee|calstate|Christopher|csus|Sacramento|01CALS|::enc::|s3\.amazonaws|University of Regina|Archer Library)/i.test(documentDeliverySampleXml), 'Document Delivery sample XML should be anonymized');
assert(documentDeliverySampleXml.includes('<name>Odinson, Thor</name>') && documentDeliverySampleXml.includes('thor.odinson@asgard.example.edu'), 'Document Delivery sample should use the same Thor Odinson patron as the other samples');
assert(['CAS', 'local', 'SAML'].every(method => documentDeliverySampleXml.includes(`https://alma.olympus.example.edu/services/login?auth=${method}&amp;`)), 'Anonymized delivery links must retain all three login methods');
const lettersReadme = read('letters/README.md');
const sampleXml = read('letters/pull-slip-letter/sample-input.xml');
const returnSlipSampleXml = read('letters/resource-sharing-return-slip-letter/sample-resource-sharing-return-slip.xml');
const shippingSlipSampleXml = read('letters/resource-sharing-shipping-slip-letter/sample-resource-sharing-shipping-slip.xml');
const fulHoldShelfRequestSlipSampleXml = read('letters/ful-hold-shelf-request-slip-letter/sample-ful-hold-shelf-request-slip.xml');
const fulHoldShelfCircHoldSampleXml = read('letters/ful-hold-shelf-request-slip-letter/sample-ful-hold-shelf-request-slip-no-external-id.xml');
const pickFromShelfXsl = read('letters/pick-from-shelf/pull-slip-request-letter.xsl');
const borrowingReceiveSlipXsl = read('letters/borrowing-receive-slip/borrowing-receive-slip.xsl');
const borrowingReceiveBookWrapXsl = read('letters/borrowing-receive-slip/borrowing-receive-book-wrap.xsl');

// Generated XSL and exact per-letter form behavior are checked in behavior.js.
// These checks enforce the ownership boundary and protect the template/sample assets.
const registryContext = vm.createContext({ window: {} });
vm.runInContext(read('letters/registry.js'), registryContext);
const letterIds = Array.from(registryContext.window.letterIds || []);
const formBaseline = JSON.parse(read('tests/fixtures/letter-form-signatures.json')).letters;
const behaviorBaseline = JSON.parse(read('tests/fixtures/letter-output-hashes.json')).cases;
const originalStateFields = new Set(Object.keys(behaviorBaseline[0].state));
assert(letterIds.length === 7 && new Set(letterIds).size === letterIds.length, 'Expected seven distinct implemented letters');
assert(JSON.stringify(letterIds.slice().sort()) === JSON.stringify(Object.keys(formBaseline).sort()), 'Letter registry must preserve all implemented letters');

const bootstrapJs = read('bootstrap.js');
assert(indexHtml.includes('./bootstrap.js'), 'Expected the app shell to load the bootstrap script');
assert(!indexHtml.includes('data-letter-question='), 'Letter-specific question markup belongs in each letter folder');
assert(!indexHtml.includes('data-preview-sample='), 'Letter-specific preview buttons belong in each letter folder');
assert(indexHtml.includes('id="letter-specific-questions"') && indexHtml.includes('id="preview-sample-actions"'), 'Expected generic question and preview mounts');
assert(indexHtml.includes('id="rendered-preview"') && indexHtml.includes('id="xsl-preview"'), 'Expected generated XSL and rendered preview outputs');
assert(!indexHtml.includes('name="libraryName"'), 'Library Name field should not appear in the form');
assert(bootstrapJs.includes("await loadScript('./letters/registry.js')"), 'Bootstrap must load the implemented-letter registry');
assert(bootstrapJs.includes('questions.html') && bootstrapJs.includes('letter-module.js'), 'Bootstrap must load each letter\'s own questions and module');
assert(bootstrapJs.indexOf("await loadScript('./app.js')") > bootstrapJs.indexOf('questionMount.appendChild'), 'App initialization must follow question mounting');
assert(bootstrapJs.indexOf("await loadScript('./app.js')") > bootstrapJs.indexOf('letter-module.js'), 'App initialization must follow module loading');
assert(appJs.includes('function getLetterModule') && appJs.includes('letterModule.applyTemplateReplacements'), 'Shared app must dispatch generation through the selected module');
assert(appJs.includes('function getActiveField') && appJs.includes('function getActiveMetadataOptions'), 'Shared app must scope form values and metadata to the active letter');
assert(appJs.includes('PREVIEW_ITEM_BARCODE_SRC') && appJs.includes('987654321'), 'Expected shared preview barcode assets');
assert(appJs.includes("src.includes('item_id_barcode')"), 'Expected item barcode images to be replaced for preview');

const moduleSources = {};
for (const letterId of letterIds) {
  assert(indexHtml.includes(`value="${letterId}"`), `${letterId} must remain available in the selector`);
  assert(!appJs.includes(letterId), `${letterId} behavior must not be hard-coded in the shared app`);
  const moduleSource = read(`letters/${letterId}/letter-module.js`);
  const questions = read(`letters/${letterId}/questions.html`);
  moduleSources[letterId] = moduleSource;
  assert(!/data-letter-question="[^"]*\s+[^"]*"/.test(questions), `${letterId} questions must belong to exactly one letter`);
  for (const match of questions.matchAll(/data-letter-question="([^"]+)"/g)) {
    assert(match[1] === letterId, `${letterId} contains a question owned by another letter`);
  }
  const isolatedContext = vm.createContext({ window: {} });
  vm.runInContext(read('shared/email-editor.js'), isolatedContext);
  vm.runInContext(moduleSource, isolatedContext, { filename: `letters/${letterId}/letter-module.js` });
  const registeredIds = Object.keys(isolatedContext.window.letterModules || {});
  assert(registeredIds.length === 1 && registeredIds[0] === letterId, `${letterId} must register independently and only under its own ID`);
  const letterModule = isolatedContext.window.letterModules[letterId];
  assert(typeof letterModule.applyTemplateReplacements === 'function', `${letterId} must own its XSL customization`);
  assert(typeof letterModule.getAllowedPreviewSamples === 'function', `${letterId} must own its allowed preview choices`);
  assert(Array.isArray(letterModule.stateFields), `${letterId} must declare its own form state fields`);
  const controls = formBaseline[letterId].questions.flatMap((question) => question.controls);
  const neededStateFields = controls.map((control) => control.attributes.name)
    .filter((name) => name && name !== 'metadataOptions' && originalStateFields.has(name));
  for (const field of neededStateFields) {
    assert(letterModule.stateFields.includes(field), `${letterId} must collect its ${field} form answer`);
  }
  const ownedPrefix = `./letters/${letterId}/`;
  const assetPaths = [letterModule.definition?.templateFile, ...Object.values(letterModule.previewSamples || {}).map((sample) => sample.file)];
  if (letterModule.getTemplateFile) {
    assetPaths.push(letterModule.getTemplateFile({ receiveSlipFormat: 'slip-book-band' }), letterModule.getTemplateFile({ receiveSlipFormat: 'book-wrap' }));
  }
  assert(assetPaths.length > 1, `${letterId} must own its template and preview sample files`);
  for (const assetPath of assetPaths) {
    assert(typeof assetPath === 'string' && assetPath.startsWith(ownedPrefix), `${letterId} must load assets only from its own folder`);
    assert(fs.existsSync(path.join(root, assetPath)), `${letterId} asset is missing: ${assetPath}`);
  }
  for (const otherLetterId of letterIds.filter((id) => id !== letterId)) {
    assert(!moduleSource.includes(`letters/${otherLetterId}/`), `${letterId} must not depend on another letter's assets`);
    assert(!moduleSource.includes(`letterModules['${otherLetterId}']`) && !moduleSource.includes(`letterModules["${otherLetterId}"]`), `${letterId} must not call another letter module`);
  }
}

const reservedFolders = fs.readdirSync(path.join(root, 'letters'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !letterIds.includes(entry.name));
assert(reservedFolders.length === 127, 'Preserve all 127 reserved future-letter folders');
for (const entry of reservedFolders) {
  assert(fs.existsSync(path.join(root, 'letters', entry.name, '.gitkeep')), `${entry.name} needs a placeholder so Git retains the future-letter folder`);
}
assert(pullSlipXsl.includes('@@LOGO_URL@@'), 'Expected @@LOGO_URL@@ placeholder in pull-slip-letter.xsl');
assert(pullSlipXsl.includes('SECTION 10B'), 'Expected label sections in pull-slip-letter.xsl');
assert(!pullSlipXsl.includes('transform: scale(0.40)'), 'Pull Slip print CSS should not shrink content to 40% size');
assert(!pullSlipXsl.includes('overflow: hidden !important'), 'Pull Slip print CSS should not hide overflowing notices or two-column content');
assert(pullSlipXsl.includes("notification_data/items/physical_item_display_for_printing/owning_library_details/address1 != ''"), 'Expected Pull Slip owning library address1 to hide when empty');
assert(pullSlipXsl.includes("notification_data/items/physical_item_display_for_printing/owning_library_details/city != '' or notification_data/items/physical_item_display_for_printing/owning_library_details/state != '' or notification_data/items/physical_item_display_for_printing/owning_library_details/postal_code != ''"), 'Expected Pull Slip owning library city/state/postal row to hide when empty');
assert(pullSlipXsl.includes("postal_code != ''\">&#160;</xsl:if>"), 'Expected Pull Slip labels to keep a non-breaking space between state and postal code');
assert(pullSlipXsl.includes("notification_data/borrowing_library_address/line1 != ''"), 'Expected Pull Slip borrowing library address line1 to hide when empty');
assert(pullSlipXsl.includes("notification_data/borrowing_library_address/city != '' or notification_data/borrowing_library_address/state_province != '' or notification_data/borrowing_library_address/postal_code != ''"), 'Expected Pull Slip borrowing library city/state/postal row to hide when empty');
assert(pickFromShelfXsl.includes("notification_data/phys_item_display/owning_library_details/address1 != ''"), 'Expected Pick from Shelf owning library address1 to hide when empty');
assert(pickFromShelfXsl.includes("notification_data/phys_item_display/owning_library_details/city != '' or notification_data/phys_item_display/owning_library_details/state != '' or notification_data/phys_item_display/owning_library_details/postal_code != ''"), 'Expected Pick from Shelf owning library city/state/postal row to hide when empty');
assert(pickFromShelfXsl.includes("notification_data/partner_shipping_info_list/partner_shipping_info/address1 != ''"), 'Expected Pick from Shelf partner shipping address1 to hide when empty');
assert(pickFromShelfXsl.includes("notification_data/partner_shipping_info_list/partner_shipping_info/city != '' or notification_data/partner_shipping_info_list/partner_shipping_info/state != '' or notification_data/partner_shipping_info_list/partner_shipping_info/postal_code != ''"), 'Expected Pick from Shelf partner city/state/postal row to hide when empty');
assert(pickFromShelfXsl.includes("postal_code != ''\">&#160;</xsl:if>"), 'Expected Pick from Shelf labels to keep a non-breaking space between state and postal code');
assert(returnSlipXsl.includes('Return to Lending Library'), 'Expected Return Slip heading in resource-sharing-return-slip-letter.xsl');
assert(returnSlipXsl.includes('font-size:2em;'), 'Expected Return Slip heading to be twice the normal text size');
assert(returnSlipXsl.includes('BEGIN RETURN SLIP CONTENT'), 'Expected replaceable Return Slip content marker in resource-sharing-return-slip-letter.xsl');
assert(returnSlipXsl.includes('width:350px; max-width:350px; border:2px solid #000'), 'Expected Return Slip book-information metadata table to keep its full outline');
assert(returnSlipXsl.includes('width:350px; max-width:350px; text-align:center;') && returnSlipXsl.includes('src="cid:externalId.png" alt="externalId"') && returnSlipXsl.includes('display:block; margin-left:63px; margin-right:0;'), 'Expected Return Slip barcode image to use Alma cid image source');
assert(returnSlipXsl.includes('RETURN SLIP LOGO INSERTION POINT'), 'Expected Return Slip logo insertion point above the request barcode');
assert(returnSlipXsl.includes('BEGIN OPTIONAL BOOK INFORMATION'), 'Expected optional book information marker in resource-sharing-return-slip-letter.xsl');
assert(!returnSlipXsl.includes('BEGIN OPTIONAL RETURN SLIP SIGNATURE'), 'Resource Sharing Return Slip Letter should not show a standalone address signature above the shipping label');
assert(!returnSlipXsl.includes('@@address@@'), 'Resource Sharing Return Slip Letter should not show the partner address outside the shipping label');
assert(!returnSlipXsl.includes('partner_phone'), 'Resource Sharing Return Slip Letter should not show partner phone');
assert(returnSlipXsl.includes("notification_data/request/display/volume !=''"), 'Expected Return Slip volume row to hide when empty');
assert(returnSlipXsl.includes("notification_data/request/display/issue !=''"), 'Expected Return Slip issue row to hide when empty');
assert(returnSlipXsl.includes("notification_data/note_to_partner !=''"), 'Expected Return Slip note-to-partner row to hide when empty');
assert(!returnSlipXsl.includes('@@arrival_date@@'), 'Resource Sharing Return Slip Letter should not show arrival date');
assert(!returnSlipXsl.includes('@@required_return_date@@'), 'Resource Sharing Return Slip Letter should not show required return date');
assert(!returnSlipXsl.includes('@@request_id@@'), 'Resource Sharing Return Slip Letter should not show a Request ID label before the barcode');
assert(!returnSlipXsl.includes('<xsl:call-template name="head"/>'), 'Resource Sharing Return Slip Letter should not render the Alma header');
assert(!returnSlipXsl.includes('<xsl:call-template name="lastFooter"/>'), 'Resource Sharing Return Slip Letter should not render the Alma footer');

const supportedMetadataLabelSources = [
  ...Object.values(moduleSources),
  pullSlipXsl,
  pickFromShelfXsl,
  borrowingReceiveSlipXsl,
  borrowingReceiveBookWrapXsl,
  returnSlipXsl,
  shippingSlipXsl,
  fulHoldShelfRequestSlipXsl
].join('\n');
const rawMetadataLabelPattern = /@@(?:title|author|year|publication_date|volume|issue|pages|publisher|place_of_publication|oclc_number|edition|isbn|issn|borrower_reference|request_note|chapter_number|chapter_title|chapter_author|journal_title|article_title|email|phone|note_to_partner|requester_email)@@/;
assert(!rawMetadataLabelPattern.test(supportedMetadataLabelSources), 'Supported letter metadata labels should use readable display text');
assert(!supportedMetadataLabelSources.includes('Borrower Reference'), 'Borrower Reference labels should display as External ID');
assert(supportedMetadataLabelSources.includes('External ID'), 'Expected borrower reference metadata to display as External ID');

assert(stylesCss.includes('[hidden]'), 'Expected hidden-element CSS safeguard in styles.css');
assert(sampleXml.includes('<notification_data>'), 'Expected sample notification_data XML');
assert(returnSlipSampleXml.includes('<notification_data>'), 'Expected return slip sample notification_data XML');
assert(shippingSlipSampleXml.includes('<notification_data>'), 'Expected shipping slip sample notification_data XML');
assert(fulHoldShelfRequestSlipSampleXml.includes('<notification_data>'), 'Expected Ful Hold Shelf Request Slip sample notification_data XML');
assert(fulHoldShelfCircHoldSampleXml.includes('<notification_data>'), 'Expected Ful Hold Shelf circ hold sample notification_data XML');
assert(fulHoldShelfRequestSlipSampleXml.includes('<external_id>01MCU0000001</external_id>'), 'Expected Ful Hold Shelf resource sharing sample XML to include an external ID');
assert(fulHoldShelfCircHoldSampleXml.includes('<external_id/>'), 'Expected Ful Hold Shelf circ hold sample XML to have no external ID');
assert(shippingSlipXsl.includes('<xsl:template match="/">'), 'Expected shipping slip XSL template');
assert(fulHoldShelfRequestSlipXsl.includes('<xsl:template match="/">'), 'Expected Ful Hold Shelf Request Slip XSL template');
assert(fulHoldShelfRequestSlipXsl.includes('notification_data/request/work_flow_entity/user_id'), 'Expected Ful Hold Shelf Request Slip patron ID to use its XML path');
assert(fulHoldShelfRequestSlipXsl.includes('@@FUL_HOLD_SHELF_BODY_STYLE@@'), 'Expected Ful Hold Shelf Request Slip template to have its own format hook');
assert(!fulHoldShelfRequestSlipXsl.includes('<xsl:call-template name="head"'), 'Ful Hold Shelf Request Slip resource sharing view should not render the Alma header');
assert(fulHoldShelfRequestSlipXsl.includes('notification_data/request/create_date') && fulHoldShelfRequestSlipXsl.includes('@@CREATE_DATE_FORMAT@@'), 'Expected Ful Hold Shelf Request Slip create date to use its XML path and selected format');
assert(fulHoldShelfRequestSlipXsl.includes('notification_data/phys_item_display/title') && fulHoldShelfRequestSlipXsl.includes('notification_data/request/record_display_section/network_number'), 'Expected Ful Hold Shelf Request Slip metadata to use Ful Hold Shelf XML paths');
assert(fulHoldShelfRequestSlipXsl.includes('<!-- BEGIN METADATA: item-barcode -->') && fulHoldShelfRequestSlipXsl.includes('<img src="cid:item_id_barcode.png" alt="Item Barcode" />'), 'Expected Ful Hold Shelf Request Slip item barcode metadata marker and image');
assert(fulHoldShelfRequestSlipXsl.includes('<!-- BEGIN METADATA: external-id-barcode -->') && fulHoldShelfRequestSlipXsl.includes('<img src="cid:group_qualifier.png" alt="group_qualifier" />'), 'Expected Ful Hold Shelf Request Slip external ID barcode metadata marker and image');
assert(!fulHoldShelfRequestSlipXsl.includes('Requested For :') && !fulHoldShelfRequestSlipXsl.includes('<b>Requested For: </b>'), 'Ful Hold Shelf Request Slip should show the patron name without Requested For labels');
assert(!fulHoldShelfRequestSlipXsl.includes('Item specified request.'), 'Ful Hold Shelf Request Slip should not show the item specified request row');
assert(!fulHoldShelfRequestSlipXsl.includes('Item Barcode:') && !fulHoldShelfRequestSlipXsl.includes('External ID Barcode:'), 'Ful Hold Shelf Request Slip barcode metadata should not show barcode labels');
assert(!fulHoldShelfRequestSlipXsl.includes('Location:') && !fulHoldShelfRequestSlipXsl.includes('Move to Library:') && !fulHoldShelfRequestSlipXsl.includes('Request Type:'), 'Ful Hold Shelf Request Slip should not show location, move-to-library, or request-type rows');
assert(fulHoldShelfRequestSlipXsl.includes('<!-- BEGIN OPTIONAL CUSTOM MESSAGE -->') && fulHoldShelfRequestSlipXsl.includes('<!-- BEGIN OPTIONAL NOTE AREA -->'), 'Expected Ful Hold Shelf Request Slip to have Receive Slip-style optional message and condition markers');
assert(shippingSlipXsl.includes(`<xsl:if test="address1!=''"><tr><td><xsl:value-of select="address1"/></td></tr></xsl:if>`), 'Expected Shipping Slip base XSL address1 to hide when empty');
assert(shippingSlipXsl.includes(`<xsl:if test="address5!=''"><tr><td><xsl:value-of select="address5"/></td></tr></xsl:if>`), 'Expected Shipping Slip base XSL address5 to hide when empty');
assert(shippingSlipXsl.includes(`city!='' and state!=''">, </xsl:if>`), 'Expected Shipping Slip base XSL city/state/postal line to include comma formatting');
assert(shippingSlipXsl.includes(`postal_code!=''">&#160;</xsl:if>`), 'Expected Shipping Slip base XSL state/postal separator to be non-breaking');
assert(!/(csuchico|csus|Chico|Sacramento|California State|Meriam|Kalamas|Acheron|PA5624|1912788071|9781912788071|1266487633|30600018707506)/i.test(shippingSlipSampleXml), 'Shipping Slip sample XML should be anonymized');
assert(shippingSlipSampleXml.includes("The Witch's Heart"), 'Expected anonymized Shipping Slip sample title');
assert(shippingSlipSampleXml.includes('Asgard Realm University'), 'Expected anonymized Shipping Slip partner library');
assert(shippingSlipSampleXml.includes('Olympus State University') && shippingSlipSampleXml.includes('12 Thunder Ave') && shippingSlipSampleXml.includes('Mt. Olympus') && shippingSlipSampleXml.includes('<state>BC</state>') && shippingSlipSampleXml.includes('<postal_code>3000</postal_code>'), 'Expected Shipping Slip sample home library to use the Olympus dummy address');
assert(!/(csuchico|Chico|Meriam|Kefala|Antigone|30600018588468|530-898-6501|4147659150002904|9960768620002904|01CALSCHI|cwlee|calstate|Christopher|400 W 1st|Max: the confessions|0980532116|Owl Publishing|Brighton)/i.test(fulHoldShelfRequestSlipSampleXml), 'Ful Hold Shelf Request Slip sample XML should be anonymized');
assert(!/(csuchico|Chico|Meriam|Kefala|Antigone|30600018588468|530-898-6501|4147659150002904|9960768620002904|01CALSCHI|cwlee|calstate|Christopher|400 W 1st|Max: the confessions|0980532116|Owl Publishing|Brighton)/i.test(fulHoldShelfCircHoldSampleXml), 'Ful Hold Shelf circ hold sample XML should be anonymized');
assert(fulHoldShelfRequestSlipSampleXml.includes("The Witch's Heart"), 'Expected anonymized Ful Hold Shelf Request Slip sample title');
assert(fulHoldShelfRequestSlipSampleXml.includes('Olympus State University') && fulHoldShelfRequestSlipSampleXml.includes('12 Thunder Ave') && fulHoldShelfRequestSlipSampleXml.includes('Mt. Olympus') && fulHoldShelfRequestSlipSampleXml.includes('<state_province>BC</state_province>') && fulHoldShelfRequestSlipSampleXml.includes('<postal_code>3000</postal_code>'), 'Expected Ful Hold Shelf Request Slip sample home library to use the Olympus dummy address');
assert(fulHoldShelfRequestSlipSampleXml.includes('Odinson, Thor') && fulHoldShelfRequestSlipSampleXml.includes('616 Bifrost Way') && fulHoldShelfRequestSlipSampleXml.includes('<state>AD</state>'), 'Expected Ful Hold Shelf Request Slip sample patron to use dummy patron details');
assert(shippingSlipModuleJs.includes('function applyPodPrintPrevention'), 'Expected Shipping Slip pod print prevention in the Shipping Slip module');
assert(shippingSlipModuleJs.includes("state.preventSpecificPods !== 'yes'"), 'Expected Shipping Slip pod print prevention to depend on the Yes answer');
assert(shippingSlipModuleJs.includes('state.additionalPreventSpecificPodNames'), 'Expected Shipping Slip pod print prevention to use additional entered pod names');
assert(shippingSlipModuleJs.includes('helpers.escapeXml(podName)'), 'Expected Shipping Slip pod print prevention to XML-escape the entered pod name');
assert(shippingSlipModuleJs.includes('xsl:message terminate="yes"'), 'Expected Shipping Slip pod print prevention to stop the label with xsl:message');
assert(lettersReadme.includes('letter-module.js'), 'Expected letters README to document the per-letter module pattern');
assert(lettersReadme.includes('Keep letter-specific behavior separate') && lettersReadme.includes('shared/'), 'Expected letters README to document the letter isolation rule');

console.log('Validation passed.');
