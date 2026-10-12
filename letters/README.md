# Letter folders

Each supported letter should keep its letter-specific files inside its own folder.

Hard rule: every letter must be wholly separate. A form question, metadata chooser, preview option, template replacement, or module behavior that belongs to a letter must be scoped to that one letter only. Do not put multiple letter IDs in one `data-letter-question` attribute. If a new letter needs the same question as an older letter, duplicate the question block for the new letter and let its own `letter-module.js` decide what to do with the answer.

Recommended layout:

```text
letters/
  letter-folder-name/
    letter-module.js
    letter-template.xsl
    sample-letter.xml
```

Use `letter-module.js` for behavior that should only affect that letter, such as custom metadata choices, label formatting, or conditional XSL replacement. Shared app code should only load the selected letter, read visible fields, and call the selected letter module.

This keeps new letter work from changing older letters by accident.
