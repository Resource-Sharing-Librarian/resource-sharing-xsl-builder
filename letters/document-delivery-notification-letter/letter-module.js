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

  const editor = window.EmailEditor.create({
    letterId: 'document-delivery-notification-letter', metadataTokens, miscTokens,
    defaultTemplateFile, previewIncludeTemplates,
    linkTokens: { 'download-link': 'Download link' },
    describeValue(node, path) {
      const values = {
        terms_of_use:'Terms of Use', download_url_local:'Local / LDAP Download URL',
        download_url_saml:'SAML Download URL', download_url_cas:'CAS Download URL',
        download_url_no_authentication:'Download URL Without Authentication',
        delivery_time:'Delivery Time', loan_period:'Loan Period', patron_cost:'Patron Cost',
        borrowing_document_delivery_max_num_of_views:'Maximum Views', document_delivery_max_num_of_views:'Maximum Views', due_date:'Due Date'
      };
      return values[path.split('/').pop()] || null;
    },
    describeCondition(node) {
      const descriptions = {
        terms_of_use:'Appears only when terms of use are provided.',
        to_see_the_resource:'Appears when a document download URL is available.',
        for_local_users:'Appears when the Local / LDAP download URL is available.',
        for_saml_users:'Appears when the SAML download URL is available.',
        for_cas_users:'Appears when the CAS download URL is available.',
        without_authentication:'Appears when downloading without signing in is allowed and a URL is available.',
        borrowing_terms:'Appears when a delivery time, loan period, or patron cost is provided.',
        deliver_in:'Appears when a delivery time is provided.',
        keep_for:'Appears when a nonzero loan period is provided.',
        price:'Appears when a patron cost is provided.',
        attached_are_the_urls:'Appears when the request includes additional URLs.',
        due_date:'Appears for ebook requests that include a due date.'
      };
      const key = node.textContent?.match(/@@([a-zA-Z0-9_ .-]+)@@/)?.[1];
      return descriptions[key] || null;
    },
    describeSource(node) {
      if (node.localName === 'when' && /borrowing_document_delivery_max_num_of_views/.test(node.getAttribute('test') || '')) return 'Borrowing View Limit';
      if (node.localName === 'when' && /request\/document_delivery_max_num_of_views/.test(node.getAttribute('test') || '')) return 'Request View Limit';
      const descriptions = {
        terms_of_use: 'Terms of Use', to_see_the_resource: 'Download Introduction',
        for_local_users: 'Local / LDAP Download Link', for_saml_users: 'SAML Download Link',
        for_cas_users: 'CAS Download Link', without_authentication: 'Download Without Authentication',
        borrowing_terms: 'Borrowing Terms', deliver_in: 'Delivery Time', keep_for: 'Loan Period',
        price: 'Patron Cost', max_num_of_views: 'Maximum Views',
        attached_are_the_urls: 'Additional URLs', due_date: 'Ebook Due Date'
      };
      const key = node.textContent?.match(/@@([a-zA-Z0-9_ .-]+)@@/)?.[1];
      if (key && descriptions[key]) return descriptions[key];
      if (node.localName === 'for-each' && /url_list/.test(node.getAttribute('select') || '')) return 'Additional URL Links';
      return null;
    },
    isSourceVisible(markup, state) {
      if (!['local','saml','cas'].includes(state.loginMethod)) return true;
      const opening = markup.match(/^\s*<[\w.-]+:if\b([^>]*)>/);
      const test = opening?.[1].match(/\btest=(['"])([\s\S]*?)\1/)?.[2].trim();
      const login = test?.match(/^\/?notification_data\/download_url_(local|saml|cas)\s*!=\s*(['"])\2$/)?.[1];
      return !login || login === state.loginMethod;
    },
    renderLinkToken(token, state) {
      if (!['local', 'saml', 'cas'].includes(state.loginMethod)) return {markup: '', condition: 'false()', dynamic: false};
      const path = `notification_data/download_url_${state.loginMethod}`;
      const label = escapeXml(String(state.downloadLinkText ?? 'View Digital Item').trim());
      return {markup: `<a><xsl:attribute name="href"><xsl:value-of select="${path}"/></xsl:attribute><xsl:text>${label}</xsl:text></a>`, condition: `normalize-space(${path}) != ''`, dynamic: true};
    }
  });
  const { renderEmailBody } = editor;
  let setupComplete = false;
  let setupMount = null;

  function validateSetup(state) {
    if (!['local','saml','cas'].includes(state.loginMethod)) return {fields:['loginMethod'], message:'Select your library’s login method.'};
    if (!String(state.downloadLinkText ?? 'View Digital Item').trim()) return {fields:['downloadLinkText'], message:'Enter the text to display for the download link.'};
    if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(state.departmentEmail || '')) return {fields:['departmentEmail'], message:'Enter a valid department email address.'};
    return null;
  }

  function syncSetupView(selectedLetter) {
    if (!setupMount) return;
    const active = selectedLetter === 'document-delivery-notification-letter';
    const step = setupMount.querySelector('[data-document-delivery-editor-step]');
    step.hidden = !active || !setupComplete;
    const submit = document.querySelector('#submit-button');
    submit.hidden = active && setupComplete;
    submit.textContent = active ? 'Submit questions' : 'Submit';
    submit.setAttribute('aria-label', active ? 'Submit setup questions' : 'Generate customized XSL');
  }

  function invalidateSetup() {
    setupComplete = false;
    syncSetupView(document.querySelector('#builder-form').elements.letterType.value);
    setupMount.dispatchEvent(new Event('letter-setup-changed', {bubbles:true}));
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
    ...editor,
    composeQuestions(markup, template) {
      return editor.composeQuestions(markup, '<div class="field-wide email-editor-step" data-document-delivery-editor-step role="region" aria-label="Edit email message" tabindex="-1" hidden>' + template.replace('</fieldset>', '<div class="actions"><button type="submit" class="button primary" data-document-delivery-submit-email>Submit email</button></div></fieldset>') + '</div>');
    },
    initializeQuestions(mount, helpers) {
      editor.initializeQuestions(mount, helpers);
      if (!mount.querySelector?.('[data-document-delivery-editor-step]')) return;
      setupMount = mount;
      const isSetupField = target => target.closest('[data-letter-question="document-delivery-notification-letter"]') && (['loginMethod','downloadLinkText','departmentEmail'].includes(target.name) || target.closest('[data-email-source-question]'));
      mount.addEventListener('input', event => { if (isSetupField(event.target)) invalidateSetup(); });
      mount.addEventListener('change', event => { if (isSetupField(event.target)) invalidateSetup(); });
      mount.addEventListener('email-sources-applied', invalidateSetup);
    },
    syncQuestions(state) { syncSetupView(state.letterType); },
    resetQuestions(settings) {
      setupComplete = false;
      editor.resetQuestions(settings);
      if (setupMount) syncSetupView(document.querySelector('#builder-form').elements.letterType.value);
    },
    validateSetup,
    handleFormSubmit(state, event) {
      if (setupComplete && event.submitter?.hasAttribute('data-document-delivery-submit-email')) return {handled:false};
      const issue = validateSetup(state);
      if (issue) return {handled:true, issue};
      const question = setupMount.querySelector('[data-email-source-question][data-letter-question="document-delivery-notification-letter"]');
      if (question.querySelector('[data-email-use-sources]').value === 'yes') {
        const xsl = question.querySelector('[data-email-existing-xsl]').value.trim();
        const xml = question.querySelector('[data-email-existing-xml]').value.trim();
        if (xsl !== (editor.getSessionTemplate() || '') || xml !== (editor.getSessionSampleXml() || '')) {
          question.querySelector('[data-email-apply-sources]').click();
          if (!question.querySelector('[data-email-source-error]').hidden) {
            question.querySelector(xsl ? '[data-email-existing-xsl]' : '[data-email-existing-xml]').focus();
            return {handled:true};
          }
        }
      }
      editor.setEditorContext(state);
      setupComplete = true;
      syncSetupView(state.letterType);
      setupMount.querySelector('[data-document-delivery-editor-step]').focus();
      return {handled:true};
    },
    get defaultEmailBody() { return editor.defaultEmailBody; },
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
      return validateSetup(state) || editor.validateMessage(state);
    },
    applyTemplateReplacements(templateText, state) {
      if (editor.getSessionTemplate()) return editor.applyEmailBodyToTemplate(templateText, state);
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
