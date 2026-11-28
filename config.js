// config.js - shared settings and domain helpers (loaded by content script and popup)

const CONFIG = {
  STORAGE_KEY: "trustedDomains",
  MESSAGES: {
    insecure: {
      title: "Insecure connection",
      body: "This page is not using HTTPS, so anything you type, including your password, could be seen by others. Avoid entering your password here."
    },
    untrusted: {
      title: "Site not in your trusted list",
      body: "This site is not on your trusted list. Check the web address carefully before entering your password."
    }
  }
};

// Clean up what a user types into a domain (or a wildcard like *.example.com).
// Returns "" when the input is not a valid domain.
function normalizeDomain(input) {
  if (typeof input !== "string") return "";
  let d = input.trim().toLowerCase();
  d = d.replace(/^[a-z][a-z0-9+.-]*:\/\//, "");   // remove http://, https://
  d = d.split(/[\/?#]/)[0];                        // remove path, query, hash
  d = d.replace(/:\d+$/, "");                      // remove port
  d = d.replace(/\.$/, "");                        // remove trailing dot
  let wildcard = false;
  if (d.startsWith("*.")) { wildcard = true; d = d.slice(2); }
  d = d.replace(/^www\./, "");
  const valid = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d)
    || d === "localhost";
  if (!valid) return "";
  return wildcard ? "*." + d : d;
}

// Exact hostname match only. Subdomains are trusted only if the user
// wrote an explicit wildcard entry such as *.example.com.
// This keeps lookalikes (example.com.evil.com, evilexample.com) untrusted.
function isTrusted(hostname, trustedList) {
  const host = normalizeDomain(hostname);
  if (!host || !Array.isArray(trustedList)) return false;
  return trustedList.some((entry) => {
    if (entry.startsWith("*.")) {
      const base = entry.slice(2);
      return host.endsWith("." + base);
    }
    return host === entry;
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CONFIG, normalizeDomain, isTrusted };
}
