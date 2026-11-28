// content.js - page detection and warning banner.
// It only listens for focus on password fields. It never reads the typed value.

(() => {
  if (window.__fakeLoginWarningLoaded) return;
  window.__fakeLoginWarningLoaded = true;

  const HOST_ID = "fake-login-warning-host";
  const dismissed = new Set();

  function isPasswordField(el) {
    return !!el && el.tagName === "INPUT" && (el.type || "").toLowerCase() === "password";
  }

  async function loadTrusted() {
    try {
      const data = await chrome.storage.local.get(CONFIG.STORAGE_KEY);
      return data[CONFIG.STORAGE_KEY] || [];
    } catch (e) {
      return []; // extension reloaded or storage unavailable
    }
  }

  async function saveTrusted(list) {
    try { await chrome.storage.local.set({ [CONFIG.STORAGE_KEY]: list }); } catch (e) {}
  }

  async function checkPage() {
    // Step 1: protocol
    if (location.protocol !== "https:") {
      showWarning("insecure");
      return;
    }
    // Step 2: trusted list
    const trusted = await loadTrusted();
    if (!isTrusted(location.hostname, trusted)) {
      showWarning("untrusted");
    }
    // HTTPS and trusted: no warning
  }

  function removeWarning() {
    const old = document.getElementById(HOST_ID);
    if (old) old.remove();
  }

  function showWarning(kind) {
    if (dismissed.has(kind)) return;
    removeWarning();

    const msg = CONFIG.MESSAGES[kind];
    const host = document.createElement("div");
    host.id = HOST_ID;
    host.style.cssText = "all:initial;position:fixed;top:0;left:0;right:0;z-index:2147483647;";
    const root = host.attachShadow({ mode: "closed" });

    const style = document.createElement("style");
    style.textContent = `
      .bar{font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;display:flex;gap:12px;align-items:flex-start;
        padding:12px 16px;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.35);}
      .bar.insecure{background:#b3261e;}
      .bar.untrusted{background:#a15c00;}
      .icon{font-size:20px;line-height:1.2;}
      .text{flex:1;font-size:14px;line-height:1.4;}
      .title{font-weight:700;font-size:15px;margin-bottom:2px;}
      .host{font-family:ui-monospace,Consolas,monospace;background:rgba(255,255,255,.2);padding:0 5px;border-radius:3px;}
      .actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;}
      button{font:inherit;font-size:13px;cursor:pointer;border-radius:6px;padding:5px 10px;border:1px solid rgba(255,255,255,.8);
        background:transparent;color:#fff;}
      button:hover{background:rgba(255,255,255,.2);}
      .close{border:none;font-size:20px;line-height:1;padding:0 6px;}
    `;

    const bar = document.createElement("div");
    bar.className = "bar " + kind;
    bar.setAttribute("role", "alert");

    const icon = document.createElement("div");
    icon.className = "icon";
    icon.textContent = "\u26A0";

    const text = document.createElement("div");
    text.className = "text";
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = msg.title;
    const body = document.createElement("div");
    body.textContent = msg.body + " Site: ";
    const hostName = document.createElement("span");
    hostName.className = "host";
    hostName.textContent = location.hostname;
    body.appendChild(hostName);
    text.append(title, body);

    const actions = document.createElement("div");
    actions.className = "actions";

    if (kind === "untrusted") {
      const trustBtn = document.createElement("button");
      trustBtn.textContent = "I know this site, trust it";
      trustBtn.addEventListener("click", async () => {
        const entry = normalizeDomain(location.hostname);
        const list = await loadTrusted();
        if (entry && !list.includes(entry)) await saveTrusted([...list, entry]);
        removeWarning();
      });
      actions.appendChild(trustBtn);
    }

    const okBtn = document.createElement("button");
    okBtn.textContent = "Dismiss";
    okBtn.addEventListener("click", () => { dismissed.add(kind); removeWarning(); });
    actions.appendChild(okBtn);
    text.appendChild(actions);

    const close = document.createElement("button");
    close.className = "close";
    close.setAttribute("aria-label", "Close warning");
    close.textContent = "\u00D7";
    close.addEventListener("click", () => { dismissed.add(kind); removeWarning(); });

    bar.append(icon, text, close);
    root.append(style, bar);
    (document.body || document.documentElement).appendChild(host);
  }

  // Delegated listener: also catches password fields added later (dynamic pages).
  document.addEventListener("focusin", (e) => {
    if (isPasswordField(e.target)) checkPage();
  }, true);

  // Field already focused when the page finished loading
  if (isPasswordField(document.activeElement)) checkPage();
})();
