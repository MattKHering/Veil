# Veil

**Preserve the context. Conceal the identity.**

A dependency-free, browser-based sanitizer for support tickets, work orders, invoices and operational text.

## Workflow
1. Paste plain text and add known customer aliases, internal project codes and other sensitive phrases in Custom terms.
2. Sanitize. Strict detection is enabled by default; disabling it preserves more technical context but may miss identifiers.
3. Review the editable result and category counts. Redact selected text manually or rerun with additional custom terms.
4. Check remaining patterns, review every line, affirm the review and copy. Clear when finished.

Detected identifiers are replaced with uppercase X masks by default. Enable Index mode before sanitizing to use typed labels such as `[Name 1]`, `[Name 2]`, `[WO 1]` and `[Email 1]`. Matching values of the same type reuse their number within one run; different values get new numbers and each type has its own sequence. Numbering resets for each run, is not saved, and exposes categories and repetition. Different spellings or partial names may receive different numbers. Manual selections use `[Manual 1]` in Index mode. Work order references such as `wo 1111` become `WOXXXXX`; PO and SO prefixes are retained when present. Category-based fixed mask widths avoid revealing exact identifier lengths. Phone numbers retain their punctuation and digit count, which may still reveal formatting information.

## Deploy
Publish the repository root on GitHub Pages from the main branch. No build, dependencies, API keys, or database. For local use, serve the directory with a trusted local static server bound to loopback (e.g. `python -m http.server 8000 --bind 127.0.0.1`) and open http://127.0.0.1:8000. After assets load, sanitization requires no network connection.

Run synthetic regression tests using Node.js 20+: `node tests/engine.test.js`, `node tests/engine-110.test.js` and `node tests/index-mode.test.js`.

## Security boundaries
- No ticket transmission, analytics, application storage, external libraries or remote AI.
- Content Security Policy denies network connections, forms, objects and frames, and limits scripts/styles to the same origin.
- Browser memory only; Clear and pagehide clear text on a best-effort basis, not guaranteed secure erasure. OS clipboard, browser extensions, session restoration and endpoint tools are outside app control.
- Hosting providers may log page requests. A compromised host or modified application could defeat safeguards.
- Detection is heuristic and may miss identifying or confidential information, or over-redact technical terms. A residual scan is not proof of anonymity. Review confirmation is not a persistent audit trail.
- No FedRAMP authorization or compliance assessment is claimed. Obtain organizational approval before using real customer or regulated data.
- This repository is public. Never commit actual tickets, customer lists or credentials.

## Source
- index.html — interface and CSP
- styles.css — responsive styling
- engine.js — deterministic redaction
- app.js — review workflow
- tests/engine.test.js — synthetic regression tests
