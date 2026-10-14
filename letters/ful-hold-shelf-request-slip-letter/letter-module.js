(function registerFulHoldShelfRequestSlipLetter() {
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

  window.letterModules = window.letterModules || {};
  window.letterModules['ful-hold-shelf-request-slip-letter'] = {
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
}());
