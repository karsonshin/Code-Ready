OR.mk('cs', { id: 'appsec', order: 126, tag: 'Security', title: 'Application security and the OWASP Top 10', minutes: 50,
  blurb: 'Threat modelling, injection, XSS, CSRF, broken access control, authentication and sessions, secrets, dependencies, secure SDLC, and a practical hardening checklist.',
  s: [
    ['mindset', 'Security mindset: CIA, threat modelling, defence in depth', `Security protects three properties, the **CIA triad**: **Confidentiality** (only the right people see data), **Integrity** (data is not altered improperly), **Availability** (the system works when needed). Add **authenticity** and **non-repudiation** (you cannot deny an action).

**Core principles:**
- **Least privilege:** every user, service and process gets the minimum access it needs.
- **Defence in depth:** layers of controls (network, host, application, data) so one failure is not fatal.
- **Fail securely:** errors should deny access, not grant it; do not leak internals in error messages.
- **Never trust input:** anything from a user, a file, an API or a database may be hostile. Validate on the server.
- **Secure by default** and **minimise attack surface:** fewer features, ports and dependencies mean fewer holes.
- **Keep it simple** and **do not invent your own cryptography**.
- **Assume breach:** log, monitor, limit blast radius, plan response.

**Threat modelling** asks four questions: What are we building? What can go wrong? What will we do about it? Did we do a good job? **STRIDE** lists categories of threat: **S**poofing identity, **T**ampering with data, **R**epudiation, **I**nformation disclosure, **D**enial of service, **E**levation of privilege. Draw a data-flow diagram, mark **trust boundaries** (where data crosses from untrusted to trusted), and walk each flow through STRIDE.

**Risk** = likelihood × impact. Fix high-impact, easy-to-exploit issues first. Security is a **process**, not a feature you add at the end.`],
    ['injection', 'Injection: SQL, command and others', `**Injection** happens when untrusted input is mixed into a command or query so the interpreter treats data as code. It has been on the OWASP Top 10 since the list began.

**SQL injection**
~~~
# VULNERABLE: string concatenation
query = "SELECT * FROM users WHERE name = '" + name + "'"
# name = "x' OR '1'='1" turns it into: ... WHERE name = 'x' OR '1'='1'  (returns everyone)
# name = "x'; DROP TABLE users; --" can destroy data

# SAFE: parameterised query
cursor.execute("SELECT * FROM users WHERE name = %s", (name,))
~~~
**The fix is parameterised queries (prepared statements)**: the SQL text and the values travel separately, so values can never become code. ORMs do this for you, but raw-SQL escape hatches can reintroduce the flaw. Add least-privilege database accounts (the web app should not be able to ~DROP TABLE~), and never display raw database errors.

**Other injection forms**
- **OS command injection:** user input reaches a shell (~os.system("ping " + host)~). Use APIs that take an argument list, not a shell string; validate against an allow-list.
- **NoSQL injection:** objects such as ~{"$ne": null}~ slipped into a Mongo query bypass login. Validate types.
- **LDAP, XPath, template (SSTI) and header injection:** same idea, different interpreter.
- **Path traversal:** ~../../etc/passwd~. Normalise paths and restrict to a base directory.
- **Deserialization attacks:** deserialising untrusted data (Java serialization, Python pickle) can run code. Use safe formats such as JSON and validate.

**Defence summary:** parameterise, validate against allow-lists (not block-lists), encode output for its context, run with least privilege.`],
    ['xss-csrf', 'XSS, CSRF and browser security', `**Cross-site scripting (XSS)** lets an attacker run JavaScript in other users' browsers on **your** site, so it can steal sessions, act as the user or rewrite the page.
- **Stored XSS:** malicious script saved (a comment) and shown to everyone.
- **Reflected XSS:** script in a link parameter echoed back in the page.
- **DOM-based XSS:** client-side JavaScript writes untrusted data into the page (~innerHTML~).

**Defences:** **encode output for its context** (HTML, attribute, JavaScript, URL); use frameworks that escape by default (React, Angular, Vue) and avoid escape hatches (~dangerouslySetInnerHTML~, ~v-html~, ~innerHTML~); sanitise rich text with a vetted library (DOMPurify); set a **Content Security Policy (CSP)** header that restricts where scripts may load from; mark session cookies **HttpOnly** so scripts cannot read them.

**Cross-site request forgery (CSRF)** tricks a logged-in user's browser into sending an unwanted request (the browser attaches cookies automatically). Example: a hidden form on a malicious site posts to ~bank.com/transfer~.
**Defences:** **SameSite** cookies (~Lax~ or ~Strict~), **anti-CSRF tokens** in forms, checking ~Origin~/~Referer~, and requiring re-authentication for sensitive actions. APIs using ~Authorization~ headers (not cookies) are not CSRF-prone.

**Other browser protections:** **HTTPS everywhere** with **HSTS**; **CORS** correctly restricted (never ~*~ with credentials); **clickjacking** prevented with ~X-Frame-Options~ or CSP ~frame-ancestors~; ~X-Content-Type-Options: nosniff~; **Secure** flag on cookies; **Subresource Integrity** for third-party scripts.

**The same-origin policy** (scheme, host and port must match) isolates sites from each other; many of these attacks work by abusing or sidestepping it.`],
    ['access-auth', 'Broken access control, authentication and sessions', `**Broken access control** is #1 on the OWASP Top 10: users act outside their permissions.
- **IDOR** (insecure direct object reference / BOLA): ~GET /invoices/1043~ works for any logged-in user who guesses another number. **Fix:** check ownership or permission for **every object on every request, on the server**. Random IDs help but are not a control.
- **Privilege escalation:** a normal user reaches admin functions by URL or by flipping a ~role=admin~ field in a request. Deny by default; enforce roles server-side; never trust hidden fields, cookies or JWT claims the user can edit.
- **Missing function-level checks:** hiding a button in the UI is not security.

**Authentication failures**
- Weak or reused passwords, **credential stuffing** (trying leaked passwords), and brute force. Defences: **rate limiting and lockouts**, **MFA**, checking against breached-password lists, no password hints.
- Store passwords with a **slow, salted hash**: Argon2id, scrypt or bcrypt. Never MD5/SHA-1 or unsalted hashes, and never encryption you can reverse.
- Reset flows: single-use, short-lived tokens; do not reveal whether an account exists ("If that email exists, we sent a link").

**Sessions**
- Generate session IDs with a cryptographically secure random generator; **regenerate after login** (prevents fixation); expire on logout and after inactivity; cookies **Secure, HttpOnly, SameSite**.
- **JWTs:** verify the signature **and** algorithm (reject ~alg: none~), check ~exp~, ~aud~ and ~iss~, keep them short-lived, and keep secrets out of the payload (it is only base64, not encrypted).

**OAuth/OIDC:** use a well-tested library; validate ~state~ and use **PKCE**; never roll your own login protocol.

**Test yourself:** log in as user A, copy a request for A's data, replay it as user B. If it works, you have broken access control.`],
    ['crypto-data', 'Protecting data: crypto, secrets and configuration', `**Cryptographic failures** (formerly "sensitive data exposure") means data is not protected properly in transit, at rest or in use.

**In transit:** TLS 1.2 or 1.3 everywhere, including internal service-to-service traffic where practical; redirect HTTP to HTTPS; HSTS.
**At rest:** encrypt databases, disks and backups, with keys held in a **KMS / key vault**, separate from the data. Encrypt especially sensitive fields (card numbers, health data) and **minimise what you store at all**: data you do not keep cannot leak. Mask or tokenise payment data (and see PCI DSS).

**Choose standard primitives:** AES-GCM (or ChaCha20-Poly1305) for encryption, SHA-256 or better for hashing, RSA (2048+) or elliptic curves for asymmetric work, HMAC for message authentication, Argon2/bcrypt for passwords. **Never** invent algorithms, reuse IVs/nonces, use ECB mode, or hard-code keys.

**Secrets management**
- **Never** commit secrets to Git, bake them into images, or print them in logs. Add secret scanning (gitleaks, GitHub secret scanning) to CI and a **pre-commit hook**.
- Load secrets at runtime from environment variables injected by a **secrets manager** (AWS Secrets Manager, Azure Key Vault, HashiCorp Vault).
- **Rotate** regularly and immediately after exposure; use short-lived credentials where possible.

**Security misconfiguration** is among the most common flaws: default passwords, debug mode in production, open cloud storage buckets, verbose error pages, unnecessary services, permissive CORS, missing security headers. **Fix with** hardened, repeatable configuration (infrastructure as code), separate environments, and automated configuration scanning.

**Logging and monitoring:** log authentication events, access-control failures and input validation failures; **never log passwords, tokens or full card numbers**; protect and centralise logs; alert on anomalies; rehearse incident response.`],
    ['supply-chain', 'Dependencies, supply chain and insecure design', `Modern applications are mostly **other people's code**. A vulnerable or malicious dependency is your vulnerability.

**Vulnerable and outdated components:** known flaws in libraries (the Log4Shell and Heartbleed incidents) are exploited en masse within days.
- Keep an inventory (**SBOM**, software bill of materials).
- Use **software composition analysis** (Dependabot, Renovate, npm audit, pip-audit, Snyk, Trivy) in CI, and update regularly in small steps.
- Pin versions with a **lockfile**; verify checksums/signatures; prefer well-maintained packages; remove unused dependencies.

**Supply-chain attacks:** **typosquatting** (a package named ~reqeusts~), **dependency confusion** (an attacker publishes a public package matching your private package name), compromised maintainer accounts, and malicious build steps. Defences: private registries with scoped namespaces, review new dependencies, lock down CI secrets and permissions, sign and verify build artifacts (**SLSA**, Sigstore), and use ephemeral build environments.

**Software and data integrity failures:** auto-updates without signature checks, unsigned CI/CD pipelines, and insecure deserialization.

**Insecure design:** flaws that no amount of perfect coding fixes because the requirement was wrong. Examples: a password-reset flow that uses easily guessed questions, no rate limit on a coupon endpoint, a workflow letting users skip a payment step. **Fix with** threat modelling, abuse-case thinking ("how would a bad actor misuse this?"), and security requirements in the design phase.

**Server-side request forgery (SSRF):** the app fetches a URL supplied by a user, and the attacker points it at internal services or cloud metadata (~169.254.169.254~). Defences: allow-list destinations, block private IP ranges, do not follow redirects blindly, and require IMDSv2 on cloud instances.

**Rate limiting and resource limits** stop abuse and denial of service: limits on request rate, payload size, file upload size and expensive queries.`],
    ['secure-sdlc', 'Building security into the lifecycle: testing, tools and response', `Fixing a flaw in design costs a little; in production costs a lot. **"Shift left"** means testing for security early and continuously.

**Practices across the lifecycle**
- **Requirements/design:** security requirements, threat models, abuse cases.
- **Coding:** secure coding standards, peer review with a security checklist, linters with security rules, secrets scanning.
- **Build/CI:** **SAST** (static analysis of source: Semgrep, CodeQL, SonarQube), **SCA** (dependency scanning), **container image scanning** (Trivy, Grype), **IaC scanning** (Checkov, tfsec).
- **Test:** **DAST** (dynamic scanning of a running app: OWASP ZAP, Burp Suite), **fuzzing**, authenticated penetration testing, and tests for access control.
- **Deploy/run:** hardened images, least-privilege runtime accounts, WAF (web application firewall) as a seatbelt not a substitute for fixing code, runtime monitoring, and patch management.

**Bug bounty and disclosure:** publish a ~security.txt~ and a **responsible disclosure** policy so researchers can report issues safely.

**Incident response, in order:** **Prepare** (roles, runbooks, contacts), **Detect and analyse**, **Contain** (isolate, revoke credentials), **Eradicate** (remove cause), **Recover** (restore, monitor), **Learn** (blameless post-incident review and fixes). Practise with tabletop exercises.

**Vulnerability scoring:** **CVE** is an ID for a known vulnerability; **CVSS** scores severity from 0 to 10. Score matters less than **exploitability in your context**: an internet-facing critical beats an unreachable one.

**Compliance** (SOC 2, ISO 27001, PCI DSS, HIPAA, GDPR) sets requirements and evidence; it is a floor, not a guarantee of security.

**OWASP resources:** the Top 10 (web), the API Security Top 10, the ASVS (verification standard), and the Cheat Sheet Series.`],
    ['checklist', 'A practical hardening checklist and the OWASP Top 10 map', `**OWASP Top 10 (2021) in one list**
1. **Broken access control**: check permissions server-side on every request.
2. **Cryptographic failures**: TLS, strong algorithms, protect data at rest, manage keys.
3. **Injection**: parameterise; encode output.
4. **Insecure design**: threat model, abuse cases.
5. **Security misconfiguration**: hardened defaults, no debug in prod, headers.
6. **Vulnerable and outdated components**: SCA, patch regularly.
7. **Identification and authentication failures**: MFA, strong hashing, rate limits.
8. **Software and data integrity failures**: signed builds, safe deserialization.
9. **Security logging and monitoring failures**: log and alert on security events.
10. **Server-side request forgery (SSRF)**: allow-list outbound destinations.

**Ship checklist for a web app**
- HTTPS + HSTS; secure cookies (~Secure~, ~HttpOnly~, ~SameSite~).
- Authorisation check on every endpoint and object.
- All queries parameterised; inputs validated server-side against allow-lists; output encoded.
- CSP and other security headers; CORS restricted.
- Passwords hashed with Argon2id/bcrypt; MFA available; login rate-limited.
- Secrets in a manager, none in Git; scanning on.
- Dependencies scanned and up to date; lockfile committed.
- Least-privilege database and cloud credentials; no admin accounts for the app.
- Errors do not leak stack traces; logs exclude secrets; alerts exist.
- Backups tested; incident response plan written.

**Hands-on practice (legal, safe):** OWASP **Juice Shop**, **WebGoat**, **DVWA**, PortSwigger **Web Security Academy**, and **picoCTF**. Only test systems you own or have written permission to test.

**Interview tip:** when asked "how would you secure this endpoint?", walk through identity (authN), permission (authZ), input validation, output encoding, transport, secrets, logging and rate limiting, in that order.`]
  ],
  q: [
    ['What is the primary defence against SQL injection?', ['Escaping quotes by hand', 'Parameterised queries', 'Hiding error messages', 'Using a firewall only'], 1, 'Separating SQL text from values means input can never be executed as code.'],
    ['Which cookie flag stops JavaScript from reading a session cookie?', ['Secure', 'HttpOnly', 'SameSite', 'Path'], 1, 'HttpOnly blocks document.cookie access, limiting XSS damage.'],
    ['What does CSRF exploit?', ['Weak passwords', 'The browser automatically attaching cookies to cross-site requests', 'Open ports', 'Outdated TLS'], 1, 'Anti-CSRF tokens and SameSite cookies defend against it.'],
    ['An attacker changes /invoices/100 to /invoices/101 and sees someone else’s invoice. What is this?', ['XSS', 'IDOR / broken access control', 'SQL injection', 'Phishing'], 1, 'The server failed to check that the user owns the object.'],
    ['How should passwords be stored?', ['Plain text', 'MD5', 'Salted hash with Argon2id/bcrypt', 'Reversible encryption'], 2, 'Slow, salted hashes resist brute force; reversible encryption exposes all passwords if the key leaks.'],
    ['What is SSRF?', ['The server fetches an attacker-chosen URL, reaching internal resources', 'A password policy', 'A TLS version', 'A DDoS type'], 0, 'Allow-list destinations and block internal ranges.'],
    ['What does the STRIDE model help with?', ['Choosing a framework', 'Categorising threats during threat modelling', 'Hashing', 'Load testing'], 1, 'Spoofing, Tampering, Repudiation, Information disclosure, DoS, Elevation of privilege.'],
    ['Which is the best action after a secret is committed to a public repo?', ['Delete the file in a new commit', 'Rotate the secret immediately', 'Make the repo private and ignore it', 'Rename the file'], 1, 'The secret remains in history and may already have been copied.'],
    ['What is dependency confusion?', ['Unclear package docs', 'An attacker publishes a public package with the name of your private one', 'A circular import', 'A version conflict'], 1, 'Use scoped namespaces and registry controls.'],
    ['Why is a WAF not enough on its own?', ['It is too slow', 'It is a mitigation layer; the underlying flaw remains and can be bypassed', 'It cannot read HTTP', 'It breaks HTTPS'], 1, 'Fix the vulnerability; use the WAF as defence in depth.']
  ],
  c: [
    ['sec-cia', 'What is the CIA triad?', 'Confidentiality, Integrity, Availability.'],
    ['sec-stride', 'STRIDE?', 'Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.'],
    ['sec-least', 'Least privilege?', 'Give each user and service only the access it needs and no more.'],
    ['sec-sqli', 'How to stop SQL injection?', 'Parameterised queries, least-privilege DB accounts, input validation, no raw errors to users.'],
    ['sec-xss', 'Three XSS types?', 'Stored, reflected, DOM-based. Defend with output encoding, CSP, HttpOnly cookies.'],
    ['sec-csrf', 'CSRF defences?', 'SameSite cookies, anti-CSRF tokens, Origin checks, re-authentication for sensitive actions.'],
    ['sec-idor', 'What is IDOR?', 'Accessing another user’s object by changing an identifier because the server lacks an ownership check.'],
    ['sec-hash', 'Password hashing rule?', 'Slow, salted, adaptive: Argon2id, scrypt or bcrypt. Never MD5/SHA-1 or reversible encryption.'],
    ['sec-jwt', 'JWT pitfalls?', 'Not verifying signature/algorithm, accepting alg none, long lifetimes, sensitive data in the payload.'],
    ['sec-ssrf', 'SSRF defence?', 'Allow-list outbound destinations, block private and metadata IPs, require IMDSv2 in cloud.'],
    ['sec-csp', 'What does CSP do?', 'A header restricting where scripts and resources may load from, limiting XSS impact.'],
    ['sec-hsts', 'What does HSTS do?', 'Tells browsers to use HTTPS only for the site, preventing downgrade attacks.'],
    ['sec-sast', 'SAST vs DAST?', 'SAST scans source code statically. DAST probes a running application.'],
    ['sec-sbom', 'What is an SBOM?', 'Software bill of materials: an inventory of components and versions for tracking vulnerabilities.'],
    ['sec-cvss', 'CVE vs CVSS?', 'CVE is the identifier of a known vulnerability. CVSS is its 0 to 10 severity score.'],
    ['sec-ir', 'Incident response phases?', 'Prepare, detect/analyse, contain, eradicate, recover, learn.']
  ]
});
