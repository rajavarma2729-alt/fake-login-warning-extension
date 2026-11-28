# Fake Login Page Warning Extension (PS-10)

A Chrome (Manifest V3) extension that warns you when you click into a password field on a page that is not using HTTPS, or whose domain is not in your trusted list. It never reads, stores or sends the password.

## Install (for testing)
1. Open `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and select this folder

## How to use
- Click the extension icon to open the popup.
- Type a domain (e.g. `example.com`) and click **Save**, or click **Add current site** while on an HTTPS page.
- Use `*.example.com` if you also want to trust every subdomain.
- Click **Remove** to delete a domain.
- On an untrusted HTTPS page, the warning also has an **I know this site, trust it** button.

## Files
| File | Purpose |
|---|---|
| `manifest.json` | Extension settings, permissions, popup, content script |
| `config.js` | Warning text and domain helpers (shared) |
| `content.js` | Detects password-field focus, runs checks, shows the warning |
| `popup.html / popup.css / popup.js` | Trusted-domain manager |
| `demo/` | Test pages |
| `tests/test-logic.js` | Unit tests for domain matching (`node tests/test-logic.js`) |

## Demo and test plan (maps to the SRS acceptance criteria)

Start a local HTTP server from this folder:

    python -m http.server 8000

| ID | Steps | Expected |
|---|---|---|
| AC-01 | Open `http://localhost:8000/demo/test-login.html`, click the password field | Red **Insecure connection** warning |
| AC-02 | Open any HTTPS login page you have not trusted (e.g. `https://github.com/login`), click the password field | Orange **Site not in your trusted list** warning |
| AC-03 | Add that domain in the popup, reload the page, click the password field | No warning |
| AC-04 | Open `http://localhost:8000/demo/no-password.html` | No warning |
| AC-05 | Save a few domains, close and reopen the popup (or restart Chrome) | List is still there |
| AC-06 | Type in a password field | Nothing is read or sent (see `content.js`: it never touches `.value`) |

Extra: on the demo page click **Add a password field dynamically** and focus the new field. The warning still appears.

## Design notes
- **Exact domain matching.** `example.com` trusts only `example.com` (and `www.example.com`). Lookalikes such as `example.com.evil.com` and unrelated subdomains are not trusted unless you add a wildcard like `*.example.com`.
- **Privacy.** The only permissions are `storage` (to keep your list) and `activeTab` (for the "Add current site" button). No network requests are made.
- **Warning UI** is built in a closed Shadow DOM so the page's own CSS and scripts cannot restyle or read it.

## Known limitations
- Advisory only: HTTPS does not prove a site is genuine, and the list is user-maintained.
- Inside embedded login frames the warning appears inside the frame, which may be small.
- No phishing threat-intelligence feed or advanced lookalike detection yet (future work).
