# PS-10: Fake Login Page Warning Extension

A Chrome extension that warns users when they click into a password field on a page that is not using HTTPS or is not in their trusted-domain list.

## Project structure
```
PS10/
├── README.md            (this file)
├── docs/
│   ├── SRS.docx         Software Requirements Specification
│   └── Cheat_Sheet.pdf  One-page summary for presenting
└── extension/           The Chrome extension (load this folder)
    ├── manifest.json
    ├── config.js
    ├── content.js
    ├── popup.html / popup.css / popup.js
    ├── icons/
    ├── demo/            Test pages
    ├── tests/           Unit tests (node tests/test-logic.js)
    └── README.md        Install steps and demo/test plan
```

## Quick start
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `extension/` folder.
3. See `extension/README.md` for the demo steps (AC-01 to AC-06).

## How the pieces connect
| SRS section | Where it is built |
|---|---|
| FR-01 to FR-05 (detect, check, warn) | `extension/content.js` |
| FR-06, FR-07 (trusted list) | `extension/popup.*`, Chrome Storage |
| FR-08 / NFR-04 (never read the password) | `extension/content.js` (never reads `.value`) |
| NFR-05, NFR-06 (Manifest V3, separate files) | `extension/manifest.json`, file layout |
| Acceptance criteria AC-01 to AC-06 | `extension/demo/` and the test table in `extension/README.md` |

Team: ____________________  Members: ____________________
