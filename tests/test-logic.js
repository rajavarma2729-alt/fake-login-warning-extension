// Run with: node tests/test-logic.js
const { normalizeDomain, isTrusted } = require("../config.js");
let pass = 0, fail = 0;
function eq(name, got, want) {
  if (got === want) { pass++; console.log("PASS", name); }
  else { fail++; console.log("FAIL", name, "got:", got, "want:", want); }
}
eq("normalize url", normalizeDomain("https://www.Example.com/login?x=1"), "example.com");
eq("normalize port", normalizeDomain("example.com:8080"), "example.com");
eq("normalize wildcard", normalizeDomain("*.Example.com"), "*.example.com");
eq("reject junk", normalizeDomain("not a domain"), "");
eq("reject empty", normalizeDomain(""), "");
const list = ["example.com", "*.bank.com"];
eq("exact match", isTrusted("example.com", list), true);
eq("www match", isTrusted("www.example.com", list), true);
eq("unlisted subdomain not trusted", isTrusted("login.example.com", list), false);
eq("lookalike suffix not trusted", isTrusted("example.com.evil.com", list), false);
eq("lookalike prefix not trusted", isTrusted("evilexample.com", list), false);
eq("wildcard subdomain trusted", isTrusted("login.bank.com", list), true);
eq("wildcard does not match other site", isTrusted("bank.com.evil.io", list), false);
eq("empty list", isTrusted("example.com", []), false);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
