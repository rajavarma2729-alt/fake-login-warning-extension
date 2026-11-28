// popup.js - add, view and remove trusted domains

const input = document.getElementById("domainInput");
const saveBtn = document.getElementById("saveBtn");
const currentBtn = document.getElementById("currentBtn");
const statusEl = document.getElementById("status");
const listEl = document.getElementById("list");
const emptyEl = document.getElementById("empty");
let statusTimer;

function setStatus(text, type) {
  statusEl.textContent = text;
  statusEl.className = type || "";
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { statusEl.textContent = ""; statusEl.className = ""; }, 3000);
}

async function getList() {
  const data = await chrome.storage.local.get(CONFIG.STORAGE_KEY);
  return data[CONFIG.STORAGE_KEY] || [];
}

async function setList(list) {
  await chrome.storage.local.set({ [CONFIG.STORAGE_KEY]: list });
}

async function render() {
  const list = await getList();
  listEl.textContent = "";
  emptyEl.hidden = list.length > 0;
  list.forEach((domain) => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = domain;
    const del = document.createElement("button");
    del.textContent = "Remove";
    del.addEventListener("click", async () => {
      await setList((await getList()).filter((d) => d !== domain));
      setStatus("Removed " + domain, "ok");
      render();
    });
    li.append(name, del);
    listEl.appendChild(li);
  });
}

async function addDomain(raw) {
  const domain = normalizeDomain(raw);
  if (!domain) { setStatus("Enter a valid domain, like example.com", "err"); return; }
  const list = await getList();
  if (list.includes(domain)) { setStatus(domain + " is already saved", "err"); return; }
  await setList([...list, domain]);
  input.value = "";
  setStatus("Saved " + domain, "ok");
  render();
}

saveBtn.addEventListener("click", () => addDomain(input.value));
input.addEventListener("keydown", (e) => { if (e.key === "Enter") addDomain(input.value); });

currentBtn.addEventListener("click", async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    if (url.protocol !== "https:") { setStatus("Only HTTPS sites can be trusted", "err"); return; }
    addDomain(url.hostname);
  } catch (e) {
    setStatus("Cannot read this tab", "err");
  }
});

render();
