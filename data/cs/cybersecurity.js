/* Offer Ready: defensive cybersecurity and privacy foundations for software builders. */
OR.cs = OR.cs || [];
OR.cs.push({
  id: "cybersecurity",
  order: 11,
  tag: "CS fundamentals",
  title: "Cybersecurity and privacy foundations",
  blurb: "Learn to protect systems by mapping assets and trust boundaries, applying least privilege, securing web and cloud interfaces, handling secrets and dependencies, protecting user data, and responding to incidents.",
  minutes: 95,
  sections: [
    {
      id: "security-goals",
      title: "Security is about protecting useful properties",
      body: `
Cybersecurity is the practice of protecting systems, data, and people from misuse, accidents, and disruption. A common starting point is the **CIA triad**: confidentiality means information is seen only by authorized parties; integrity means it is changed only in authorized ways; availability means people can use the service when needed. Real systems also care about authenticity, accountability, safety, and privacy.

The goals can conflict. Stronger access checks may add latency; aggressive availability measures can expose more data; detailed logs can help investigations but collect sensitive information. Security is therefore a set of explicit engineering trade-offs, not a single product or a promise that nothing will ever go wrong.

An analogy is a campus building: locks protect rooms, access cards identify who entered, backups preserve research after a fire, and staff have procedures for suspicious activity. No single control is enough. Software uses layers such as identity checks, encryption, safe defaults, monitoring, backups, and response plans.

Start with what the system is supposed to protect and what harm a failure could cause. This connects security to requirements and system design: a public profile page and a payment approval endpoint need different guarantees. The right controls follow from the assets, users, and consequences—not from adding every security tool by default.
`
    },
    {
      id: "threat-modeling",
      title: "Threat modeling: assets, boundaries and risks",
      caption: "A simplified trust-boundary view: validate requests and enforce authorization on the server before protected data is accessed.",
      diagram: {
        title: "A defensive trust-boundary model",
        nodes: [
          { id: "caller", label: "Untrusted caller", kind: "client", detail: { why: "A browser or other client can send unexpected input and must not be trusted to enforce permissions." } },
          { id: "api", label: "Server boundary", kind: "service", detail: { why: "The server validates request shape and establishes the caller's identity using its authentication rules." } },
          { id: "policy", label: "Authorization check", kind: "service", detail: { why: "The service checks whether this identity may perform this action on this specific resource." } },
          { id: "data", label: "Protected data", kind: "db", detail: { why: "Access happens only after the server-side policy permits it; hiding a UI control is not a security check." } }
        ],
        edges: [
          { from: "caller", to: "api", label: "request" },
          { from: "api", to: "policy", label: "identity + action" },
          { from: "policy", to: "data", label: "permitted access" }
        ]
      },
      body: `
**Threat modeling** is a structured way to reason about how a system could be harmed and where controls belong. List valuable assets such as accounts, personal records, signing keys, service availability, and business decisions. Identify actors, trust boundaries, data flows, and entry points. Then ask what could go wrong, how likely and costly it is, and which mitigation is proportionate.

A simple diagram may show a browser, API, database, and third-party identity service. Every boundary where data or authority crosses deserves a question: Is the caller authenticated? Is the request validated? Is the data encrypted in transit? Can one tenant reach another tenant's record? What happens if the external provider is unavailable?

Frameworks such as STRIDE provide prompts—spoofing, tampering, repudiation, information disclosure, denial of service, and elevation of privilege—but the labels are not a substitute for understanding the product. Threat models should focus on realistic trust assumptions and impact, not an imaginary attacker with unlimited access to everything.

Prioritize fixes by risk and design controls into the architecture early. Revisit the model when a new integration, data category, or permission is introduced. This is a defensive planning practice: it helps teams prevent mistakes without probing systems they do not own or have permission to assess.
`
    },
    {
      id: "identity-access",
      title: "Identity, authorization and least privilege",
      body: `
**Authentication** verifies an identity; **authorization** decides which action that identity may perform on a particular resource. A valid login does not mean a user may read every account. Check authorization at the server-side boundary for each operation, including object-level access and administrative actions.

Use **least privilege**: identities receive only the permissions needed for their task and only for as long as needed. A web service should not use a cloud administrator credential when it only needs to read one bucket. Separate human identities from service identities, scope tokens, rotate credentials, and remove access when a role ends.

Default-deny behavior is safer: an unrecognized action is rejected rather than silently permitted. Centralized policy helpers can reduce inconsistent checks, but they must be tested at the resource boundary. Hiding a button in the UI is helpful for usability, not a security control; a caller can send requests without using that page.

Audit logs should record important identity and access events while avoiding secrets and unnecessary personal data. Strong identity design connects web sessions, cloud IAM, database roles, and organizational processes. Permission reviews are ongoing because roles, systems, and responsibilities change over time.
`
    },
    {
      id: "web-threats",
      title: "Common web risks and safe design patterns",
      body: `
Web risks often arise when code treats untrusted input as instructions or authority. **Injection** occurs when data is accidentally interpreted as part of a command or query. Use parameterized database queries, safe template escaping, structured APIs, and narrowly scoped permissions instead of building commands by concatenating raw input.

**Cross-site scripting (XSS)** is script content executed in a user's browser under a site's origin; prevent it by context-appropriate output encoding, safe templating, and careful handling of rich text. **Cross-site request forgery (CSRF)** abuses a browser's automatic credentials to trigger an unwanted action; use appropriate SameSite cookies, anti-CSRF tokens, and request checks. These are different problems and need different protections.

Validate input for shape and business rules at the server boundary, but do not assume validation alone prevents injection. Encode output for its destination, enforce authorization, and use secure framework defaults. A Content Security Policy can limit script sources as a defense-in-depth control, not a replacement for fixing unsafe rendering.

Keep error responses helpful to legitimate users but avoid exposing internal stack traces, secrets, or database details. Security testing should use intentionally local or authorized environments and focus on verifying controls. These basic patterns reduce common bug classes without turning the lesson into instructions for attacking real sites.
`
    },
    {
      id: "network-security",
      title: "Transport security, certificates and trust",
      body: `
**TLS** protects data traveling between endpoints. It can provide confidentiality, integrity, and authentication of the server when certificates are validated correctly. HTTPS is HTTP carried over TLS. Encryption in transit protects a connection; it does not prevent an authorized application from storing or exposing data incorrectly after receipt.

Certificates bind a public key to a domain through a chain of trust rooted in certificate authorities already trusted by the client. Browsers check names, validity periods, and signatures. A certificate warning means the client could not establish the expected identity; users should not be trained to click through it.

Modern services typically let a managed platform handle certificate issuance and renewal. The application still needs secure cookie attributes, appropriate redirects, and correct proxy configuration. Terminating TLS at a load balancer can be reasonable, but traffic from that point to another service may need its own protection depending on the network and threat model.

Avoid inventing encryption protocols or disabling certificate verification to make a connection "work." Use well-maintained libraries and supported TLS configurations. Certificate rotation and expiration monitoring are operational tasks; a sound design includes renewal, alerting, and a tested recovery path.
`
    },
    {
      id: "crypto-toolbox",
      title: "Choose the right cryptographic primitive",
      body: `
Cryptographic tools solve different problems. **Encryption** aims to keep content confidential. A **cryptographic hash** produces a fixed-size digest useful for integrity checks and content addressing, but a plain hash does not authenticate who created the data. A **message authentication code (MAC)** uses a shared secret to detect tampering by parties that do not know that secret. A **digital signature** lets others verify that a holder of a private key approved a message.

Authenticated encryption, often called AEAD, combines confidentiality with integrity protection for ciphertext and associated metadata. It is usually the right high-level building block when an application needs to protect stored or transmitted data with a shared key. Use vetted libraries and documented modes; do not design a custom cipher or reuse a nonce where the chosen algorithm forbids it.

Passwords are not encrypted for later recovery. Store a salted, deliberately slow password hash using a password-hashing scheme designed for that purpose. File hashes are not password hashes: attackers can test guesses against a fast digest cheaply.

The most common failures are misuse and key handling, not breaking a modern primitive by clever arithmetic. Learn which security property you need, choose a standard construction, and follow its library guidance. The dedicated Cryptography Foundations track goes deeper into these primitives and their limits.
`
    },
    {
      id: "password-security",
      title: "Passwords, multi-factor authentication and recovery",
      body: `
Passwords are easy to guess, reuse, and phish, so systems should store only a salted password hash produced by a password-hashing algorithm such as Argon2id, scrypt, or bcrypt, configured according to current library guidance. The salt is unique per stored password and is not secret; it prevents identical passwords from producing identical stored hashes and makes precomputed lookup less useful.

Multi-factor authentication adds a second kind of proof, such as a hardware security key or authenticator code. Phishing-resistant methods are preferable for high-value accounts when available. Rate limits and abuse monitoring can slow automated guessing, but they must not lock out legitimate users in a way that becomes an easy denial-of-service path.

Account recovery is part of the authentication system, not an afterthought. Recovery links should be random, short-lived, single-use, and delivered through a verified channel. Avoid revealing whether an account exists in public responses. Notify users about sensitive changes and provide a way to revoke lost sessions or factors.

Never log passwords, recovery tokens, or one-time codes. Encourage password managers and unique credentials. Authentication design is only as strong as its weakest recovery path, so test enrollment, reset, device loss, and sign-out behavior as carefully as the normal login flow.
`
    },
    {
      id: "secrets-keys",
      title: "Secrets and key management",
      body: `
A **secret** is a credential or value that grants authority, such as an API token, database password, private key, or signing secret. Do not commit secrets to source control, place them in client-side code, or print them in logs. Environment variables can be useful for configuration, but they are not automatically a secure vault; access and process visibility still matter.

Use a managed secret store or platform identity mechanism where appropriate. Limit which service can read each secret, scope it to the required action, and rotate it without interrupting users. Prefer short-lived credentials or workload identity to long-lived static keys when the platform supports them.

Encryption keys have lifecycle concerns: generation, storage, access, rotation, backup, and eventual destruction. Keep key-encryption keys separate from the data they protect when the threat model requires it. A backup encrypted with a key that is later lost is not recoverable; record and test the recovery procedure securely.

If a credential is exposed, treat it as compromised: revoke or rotate it, inspect use, and remove it from active access. Deleting a secret from the latest file does not erase it from Git history or caches. Key management is often the hardest part of cryptography in production, so operational controls matter as much as algorithm choice.
`
    },
    {
      id: "secure-development",
      title: "Build security into the development workflow",
      body: `
Secure development combines good design, review, tests, and controlled releases. Establish a process for reporting security issues, prioritizing fixes, and releasing updates. Keep dependencies current, review changes that affect authentication or data access carefully, and make security-relevant assumptions visible in code and documentation.

Automated static analysis can find suspicious code patterns; dependency scanners can flag known vulnerable versions; secret scanners can catch some accidental credentials. Each tool has false positives and blind spots. Use findings as inputs to a human-owned triage process, not as proof that a system is secure or as an excuse to ignore code review.

A software bill of materials (SBOM) lists components included in an artifact. Build provenance and signed artifacts can help establish where a release came from and whether it changed after the build. Pinning versions improves reproducibility, while timely updates address fixes; combine both with a tested update pipeline.

Protect the build system itself. Restrict who can change workflows, use narrowly scoped tokens, separate untrusted pull-request code from production secrets, and require review for release permissions. Security belongs in everyday engineering habits and CI/CD controls, not only in a final penetration test.
`
    },
    {
      id: "cloud-security",
      title: "Cloud, containers and infrastructure security",
      body: `
Cloud security is a shared responsibility. A provider secures parts of the underlying service, while the customer configures identities, network exposure, data access, application code, and operating procedures. The exact boundary depends on whether you use a virtual machine, a managed database, or a serverless product.

Make public access explicit. Review network rules, service accounts, storage permissions, and administrative endpoints. Separate development and production accounts or projects where practical. Restrict workload identity to the resources a service needs; do not give every container the same broad cloud role.

Containers package an application and dependencies but do not automatically make it isolated or safe. Use trusted base images, remove unnecessary tools, run as a non-root user where practical, scan and update images, and avoid embedding credentials in layers. Kubernetes adds orchestration and control-plane complexity; its access controls, network policies, secrets, and upgrade process need ownership.

Infrastructure as code makes configuration reviewable and repeatable, but a reviewed plan can still create an overly permissive system. Protect state files, review changes, and use policy checks. Monitor configuration drift and keep a way to recover when a change exposes or disables a critical resource.
`
    },
    {
      id: "privacy",
      title: "Privacy, data minimization and retention",
      body: `
Privacy is about appropriate collection, use, sharing, and retention of information about people. Security asks whether data is protected from unauthorized access or change; privacy also asks whether collecting or using it is justified and expected. A secure database can still support an invasive product if the product gathers more data than needed.

Practice **data minimization**: collect only what supports a defined purpose, restrict access, set retention periods, and delete or de-identify data when it is no longer needed. Treat pseudonymous identifiers as potentially linkable, not automatically anonymous. Hashing an email does not make it harmless if the same value can be guessed or correlated.

Map where personal data flows: browser, application logs, analytics, support tools, backups, and third-party processors. Users may have rights to access, correct, or delete information depending on the context and applicable law. Legal requirements differ by jurisdiction; consult qualified privacy and legal guidance for real deployments.

Avoid logging credentials, full payment details, private messages, or unnecessary request bodies. Mask data in development and testing. Privacy reviews should happen when a feature changes what is collected or shared, not only after a breach. Responsible handling builds user trust and reduces both regulatory and operational risk.
`
    },
    {
      id: "incident-response",
      title: "Incident response, backups and recovery",
      body: `
An incident is an event that harms confidentiality, integrity, availability, or user trust. Prepare before one occurs: define who triages alerts, how to contain access, how to preserve evidence, who communicates with affected users, and how to restore service. The exact process should fit the organization's size and obligations.

Containment may mean disabling a credential, isolating a workload, limiting a feature, or switching to a safe fallback. Preserve relevant logs and timelines while minimizing access to sensitive information. Do not destroy evidence or make unsupported claims about scope. A clear incident commander and written decisions reduce confusion.

Backups protect against deletion, corruption, and some ransomware scenarios, but only if they are isolated enough from the primary system and restoration is tested. Define recovery time objective (how long recovery may take) and recovery point objective (how much recent data loss is acceptable). These are product and business decisions as well as technical settings.

After recovery, analyze contributing conditions without scapegoating. Update controls, alerts, runbooks, and tests; assign owners and review dates. A security program improves through repeated learning and careful communication. If personal data or legal obligations are involved, follow current organizational policy and qualified guidance.
`
    }
  ],
  quiz: [
    { q: "What does confidentiality primarily protect?", choices: ["Information from being seen by unauthorized parties.", "Service uptime only.", "Code formatting.", "Database query speed."], answer: 0, explain: "Confidentiality concerns who can access information; integrity and availability address other properties." },
    { q: "What is the purpose of threat modeling?", choices: ["Identify assets, trust boundaries, plausible risks, and proportionate mitigations.", "Attack any public site to find weaknesses.", "Replace all security testing.", "Choose a cloud vendor by popularity."], answer: 0, explain: "Threat modeling is defensive design analysis for systems you are building or authorized to assess." },
    { q: "Where should authorization be checked?", choices: ["At the server boundary for each protected action and resource.", "Only by hiding UI buttons.", "Only in a local browser variable.", "Only when a user first signs in."], answer: 0, explain: "A successful login does not grant access to every object; enforce permissions server-side." },
    { q: "What is a safe defense against SQL injection?", choices: ["Parameterized queries and least-privilege database access.", "Concatenating user input into SQL.", "Hiding the query text in the browser.", "Disabling all error logs."], answer: 0, explain: "Parameterized queries keep data separate from query syntax; least privilege limits damage." },
    { q: "What does TLS protect?", choices: ["A network connection with confidentiality, integrity, and server authentication when configured correctly.", "All stored data forever.", "Application authorization decisions.", "A database from all bugs."], answer: 0, explain: "TLS protects data in transit; application and storage controls are still required." },
    { q: "Which statement about a plain cryptographic hash is correct?", choices: ["It can detect changes but does not by itself prove who created the data.", "It encrypts content so it can be recovered.", "It is always a safe password storage format.", "It proves a remote user is authorized."], answer: 0, explain: "A hash has no secret key; use a MAC or signature when authenticity is required." },
    { q: "How should passwords generally be stored?", choices: ["As salted outputs from a password-hashing scheme designed to be slow to guess.", "As plaintext in a private table.", "With reversible encryption for convenient display.", "As a fast unsalted hash."], answer: 0, explain: "Password hashes such as Argon2id, scrypt, or bcrypt are designed to make guessing more expensive." },
    { q: "Why avoid committing credentials to Git even if you delete them later?", choices: ["They may remain in history, caches, or clones and should be considered exposed.", "Git ignores deleted files.", "They become encrypted automatically.", "They can only be read by the author."], answer: 0, explain: "A secret in history must be revoked or rotated; deleting the current line is not enough." },
    { q: "What is an SBOM?", choices: ["A record of software components included in an artifact.", "A password manager.", "A network firewall rule.", "A type of database index."], answer: 0, explain: "An SBOM helps identify dependencies and support supply-chain review." },
    { q: "What does data minimization mean?", choices: ["Collect and retain only information needed for a defined purpose.", "Compress every database table.", "Remove all security logs.", "Hash every value and call it anonymous."], answer: 0, explain: "Minimization limits unnecessary collection, access, and retention; pseudonymous data can remain linkable." },
    { q: "Why must backups be restored in tests?", choices: ["A backup is useful only if it can be recovered within acceptable time and data-loss limits.", "Restoring makes encryption unnecessary.", "Backups always include every external service.", "It prevents all incidents."], answer: 0, explain: "Recovery time and recovery point goals should be validated with actual restore exercises." },
    { q: "What is a sound response when a credential is exposed?", choices: ["Revoke or rotate it, investigate its use, and remove it from active access.", "Delete the latest line and assume the history is clean.", "Post it in a ticket so teammates can check.", "Wait for a user to report misuse."], answer: 0, explain: "Treat an exposed credential as compromised; removing it from the current file does not revoke it." }
  ],
  cards: [
    { id: "cia", front: "What does the CIA triad stand for?", back: "Confidentiality (who can see data), integrity (who can change it), and availability (whether it can be used)." },
    { id: "threat-model", front: "What does a threat model map?", back: "Assets, actors, trust boundaries, data flows, plausible risks, impacts, and mitigations." },
    { id: "authn-authz", front: "Authentication vs. authorization?", back: "Authentication verifies identity; authorization decides which actions and resources that identity may use." },
    { id: "least-privilege", front: "What is least privilege?", back: "Grant only the permissions needed for a task, resource, and duration." },
    { id: "injection", front: "A robust SQL-injection defense?", back: "Parameterized queries keep untrusted data separate from query syntax; also restrict database permissions." },
    { id: "xss-csrf", front: "XSS vs. CSRF?", back: "XSS runs attacker-controlled script in a site's browser origin; CSRF abuses browser credentials to trigger unwanted requests." },
    { id: "tls", front: "What does TLS provide?", back: "Connection confidentiality and integrity, plus server authentication when certificates are correctly validated." },
    { id: "hash-mac-signature", front: "Hash vs. MAC vs. signature?", back: "Hash detects change without proving source; MAC authenticates with a shared secret; signature can be verified with a public key." },
    { id: "password-hash", front: "How should passwords be stored?", back: "With a unique salt and a password-hashing algorithm such as Argon2id, scrypt, or bcrypt; never plaintext or a fast hash." },
    { id: "secrets", front: "What should you do with a leaked secret?", back: "Revoke or rotate it, inspect use, remove active access, and remember that deleting it from the latest file does not erase history." },
    { id: "sbom", front: "What is an SBOM?", back: "A software bill of materials listing components included in an artifact." },
    { id: "shared-responsibility", front: "What does shared cloud responsibility mean?", back: "The provider secures some underlying layers; customers still configure identity, data access, networks, code, and operations." },
    { id: "minimization", front: "What is data minimization?", back: "Collect and retain only what is needed for a defined purpose, with appropriate access and deletion rules." },
    { id: "rto-rpo", front: "RTO vs. RPO?", back: "Recovery time objective is acceptable restore time; recovery point objective is acceptable recent data loss." },
    { id: "response", front: "What follows containment during incident response?", back: "Restore service, preserve evidence, assess impact, communicate appropriately, and track corrective actions with owners." }
  ]
});
