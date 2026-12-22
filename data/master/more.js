/* CS Master, part 4: cloud and DevOps, web APIs and architecture, Linux and IT, security in practice, data representation, UX and data visualisation. In bodies ~ means a backtick. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.master = OR.master || [];
  var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
  OR.master.push(
    { id: 'cloud-devops', order: 22, title: 'Cloud, DevOps and reliability', roles: 'swe de ml', deeper: [['Cloud fundamentals', '#/cs/cloud-core'], ['DevOps and observability', '#/cs/devops-observability'], ['Git, CI/CD', '#/cs/sdlc-git-cicd']], body: md`**Cloud** means renting computing on demand. **IaaS** gives you virtual machines and networks, **PaaS** runs your code for you, **SaaS** is finished software. You always keep responsibility for your **data, identities and configuration** (the **shared responsibility model**).

| Building block | What it is | Examples |
| --- | --- | --- |
| **Compute** | VMs, containers, functions | EC2, Kubernetes, Lambda |
| **Object storage** | Cheap, durable blobs by key | S3, GCS |
| **Block / file storage** | Disks and shared file systems | EBS, EFS |
| **Managed database** | Backups, patching, failover handled for you | RDS, DynamoDB |
| **Network** | Private network (VPC), subnets, routing, firewalls (security groups) | VPC, load balancer |
| **IAM** | Who can do what, via roles and **least privilege** | IAM roles |

**Reliability habits:** spread across **availability zones**; **autoscale**; keep services **stateless** so any copy can serve; put state in managed stores; use **infrastructure as code** (Terraform) so environments are reproducible; tag resources and watch cost (**FinOps**: rightsize, use reserved/spot, delete idle).

**Delivery.** **CI** builds and tests every change; **CD** deploys it automatically. Safer releases use **feature flags**, **canary** (a small share first) and **blue-green** (switch between two environments), with fast **rollback**.

**Observability** answers "what is the system doing?" using **metrics** (numbers over time), **logs** (events) and **traces** (one request across services). Define **SLIs** (measurements), **SLOs** (targets, like 99.9% success) and an **error budget**; alert on user-visible symptoms, not every cause. In an incident: **mitigate first**, communicate, then write a blameless post-mortem with follow-ups.

**Interview line:** "I would run it stateless across zones behind a load balancer, with IaC, CI/CD with canary releases, and SLO-based alerts."` },
    { id: 'web-apis', order: 23, title: 'Web APIs and application architecture', roles: 'swe de ml', deeper: [['REST API design', '#/cs/rest-api'], ['Application architecture', '#/cs/app-architecture'], ['Web platform', '#/cs/web-platform']], body: md`**HTTP** is request and response: a **method** (GET read, POST create, PUT replace, PATCH change, DELETE remove), a **URL**, **headers**, an optional **body**, and a **status code** back (2xx ok, 3xx redirect, 4xx client error, 5xx server error; 401 not logged in, 403 not allowed, 404 missing, 429 slow down).

**REST design rules:** nouns for resources (~/users/7/orders~), methods for actions, **stateless** requests, consistent JSON, **idempotent** PUT/DELETE so retries are safe, **pagination** (prefer cursors for large lists), **versioning** (~/v1/~), clear error bodies, and **idempotency keys** for payments. Describe it with **OpenAPI**. **GraphQL** lets clients ask for exactly the fields they need; **gRPC** is fast binary RPC between services; **webhooks** push events to you.

**Auth:** authenticate (who), authorise (what), on every request. Sessions with cookies for browsers; tokens (JWT, OAuth 2.0 access tokens) for APIs; always HTTPS; rate-limit.

| Style | Idea | Use when |
| --- | --- | --- |
| **Layered** | Controller, service, repository | Most CRUD apps |
| **Hexagonal** | Core logic behind ports; adapters for DB/UI | Long-lived, testable domains |
| **Monolith** | One deployable | Small teams, early products |
| **Microservices** | Independent services owning their data | Many teams, scaling parts differently |
| **Event-driven** | Services react to events on a broker | Decoupling, async workflows |
| **CQRS / event sourcing** | Separate read and write models; store events | Audit, heavy read/write asymmetry |

**Principles:** separate concerns, depend on abstractions, keep modules cohesive and loosely coupled, make config external (**twelve-factor**), and make operations observable. Start simple (a modular monolith) and split only for a reason you can name.

**Common failures:** chatty APIs (N+1 calls), leaking database schema through the API, missing timeouts and retries with backoff, and no pagination.` },
    { id: 'linux-it', order: 24, title: 'Linux, shell and IT essentials', roles: 'swe de ml cs', deeper: [['Linux and the shell', '#/cs/linux-shell'], ['IT fundamentals', '#/cs/it-fundamentals'], ['Networking', '#/cs/networking']], body: md`**Shell survival kit:** ~ls -la~, ~cd~, ~pwd~, ~cat~, ~less~, ~head/tail -f~, ~grep -rn~, ~find . -name~, ~wc -l~, ~sort | uniq -c~, ~cut~, ~awk~, ~sed~, ~xargs~, ~curl -i~, ~tar~, ~ssh~. A **pipe** (~|~) feeds one command's output into the next; ~>~ writes a file, ~>>~ appends, ~2>&1~ merges errors. Use ~set -euo pipefail~ in scripts.

**Files and permissions:** everything is a file; permissions are read/write/execute for owner, group and others (~chmod 640~, ~chown~). Keep private keys at 600. Root is dangerous: use ~sudo~ sparingly.

**Processes:** ~ps aux~, ~top~, ~kill -15 pid~ (polite) vs ~-9~ (force), ~systemctl status/restart~, ~journalctl -u svc -f~. **Disk and memory:** ~df -h~, ~du -sh *~, ~free -h~. **Network:** ~ip a~, ~ss -tulpn~, ~dig~, ~ping~, ~traceroute~, ~curl~.

**Network basics for IT:** an **IP address** identifies a device; **DHCP** hands them out; **DNS** turns names into IPs; **NAT** lets private addresses share one public IP; **subnets** (CIDR, /24 is 256 addresses) divide a network; a **firewall** allows or blocks by port and address; **TCP** is reliable, **UDP** is fast. Standard ports: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 5432 Postgres.

**Troubleshooting method:** define the symptom, check what changed, **work from the bottom up** (power, link, IP, DNS, port, application), change one thing at a time, document the fix. "Is it plugged in, can I ping the gateway, can I resolve the name, is the port open, what do the logs say?"

**Operations hygiene:** patch regularly, use MFA, apply least privilege, follow the **3-2-1 backup rule** (three copies, two media, one off site) and **test restores**. RAID is availability, not backup.` },
    { id: 'appsec', order: 25, title: 'Application security in practice', roles: 'swe de ml', deeper: [['Application security', '#/cs/appsec'], ['Cybersecurity', '#/cs/cybersecurity'], ['Cryptography', '#/cs/cryptography']], body: md`Security is **making attacks costly and failures contained**. Think in the **CIA triad**: confidentiality, integrity, availability.

| Risk (OWASP) | What happens | Defence |
| --- | --- | --- |
| **Broken access control** | User reaches data they should not (change an ID in a URL) | Check authorization server-side on every request; deny by default |
| **Injection** (SQL, command) | Input becomes code | **Parameterised queries**, never string-concatenate |
| **XSS** | Attacker script runs in a victim's browser | Output-encode, CSP, avoid ~innerHTML~ |
| **CSRF** | Another site makes your browser act for you | SameSite cookies, CSRF tokens |
| **Cryptographic failures** | Weak or missing encryption | TLS everywhere; modern algorithms; no custom crypto |
| **Auth failures** | Weak passwords, stolen sessions | MFA, Argon2/bcrypt, short-lived tokens |
| **SSRF** | Server fetches an attacker's internal target | Allow-list URLs, block metadata IPs |
| **Vulnerable dependencies** | A library has a known bug | Scan, pin, update, SBOM |
| **Secrets in code** | Keys leaked via Git | Secrets manager, rotation, scanning |

**Crypto in one paragraph:** **hashing** is one-way (integrity; passwords need slow salted hashes), **symmetric encryption** (AES) uses one shared key, **asymmetric** (RSA, ECC) uses a key pair for key exchange and **signatures**, and **TLS** combines them. Encoding (Base64) is **not** encryption.

**Habits:** least privilege; validate input at trust boundaries; **defence in depth**; log security events without logging secrets; keep a **threat model** (assets, attackers, entry points); patch fast; rehearse incident response. **Phishing** and weak passwords beat most fancy exploits, so MFA and training matter.` },
    { id: 'data-representation', order: 26, title: 'Bits, numbers, text and compression', roles: 'cs swe de ml', deeper: [['Data representation', '#/theory/data-representation'], ['Algorithm analysis', '#/theory/algorithm-analysis']], body: md`**Binary and hex:** a bit is 0 or 1; a byte is 8 bits; one **hex** digit is 4 bits (0xFF = 255). **Bit tricks:** test bit i ~(x >> i) & 1~, set ~x | (1 << i)~, clear with AND of the inverted mask; ~x & (x - 1)~ clears the lowest set bit (power of two test); XOR of equal values is 0.

**Integers:** unsigned n bits give 0 to 2ⁿ−1. **Two's complement** stores signed values: invert and add one to negate; range −2ⁿ⁻¹ to 2ⁿ⁻¹−1. Overflow wraps (undefined behaviour for signed in C; Python ints never overflow). Safe midpoint: ~lo + (hi - lo) // 2~.

**Floats (IEEE 754):** sign, exponent, mantissa; double has about 16 digits. **0.1 + 0.2 ≠ 0.3**, so compare with a tolerance and use integer cents or a decimal type for money. Special values: ±infinity and **NaN** (not equal to itself).

**Memory:** **little-endian** stores the low byte first (x86, ARM); network order is big-endian. Structs get **padding**; arrays are contiguous, so scanning them is **cache-friendly**; cache lines are about 64 bytes.

**Text:** **Unicode** gives each character a code point; **UTF-8** encodes it in 1 to 4 bytes and is ASCII-compatible. Length can mean bytes, code points or user-visible characters; normalise before comparing; always use UTF-8.

**Integrity:** **CRC/checksums** catch accidents; **cryptographic hashes** (SHA-256) resist tampering; **Hamming/Reed-Solomon** codes correct errors.

**Compression:** **entropy** is the lower bound for lossless coding. **Huffman** gives frequent symbols short codes; **LZ77** replaces repeats with back-references (DEFLATE = both); lossy formats (JPEG, MP3) drop what humans barely notice. Random or already compressed data does not shrink.

**Analysis recap:** master theorem for ~T(n) = aT(n/b) + f(n)~; amortized O(1) append; comparison sorts need Ω(n log n); NP-complete problems get exact search for small n, approximations or heuristics for large n.` },
    { id: 'design-dataviz', order: 27, title: 'UX, design principles and data visualisation', roles: 'cs swe de ml', deeper: [['UX and interface design', '#/cs/ux-design'], ['Data visualisation', '#/cs/data-viz'], ['Design principles', '#/theory/design-principles']], body: md`**Good design is invisible: users finish their task without thinking about the interface.**

**Usability principles (Nielsen's heuristics, condensed):** show **system status**; match the real world's language; give users **control and undo**; be **consistent**; **prevent errors** before reporting them; favour **recognition** over recall; keep flows flexible for novices and experts; be minimal; write **helpful error messages**; provide help. **Hick:** fewer choices decide faster. **Fitts:** big, near targets are easy to hit (44 px tap targets).

**Visual basics:** **hierarchy** (size, weight, colour guide the eye), **alignment**, **proximity** (related things together), **contrast**, **whitespace**, a consistent **type scale** and **spacing scale**. Use a **design system** of tokens and components.

**Accessibility (WCAG):** semantic HTML, keyboard operable, visible focus, **4.5:1** text contrast, alt text, captions, no colour-only meaning, respect reduced motion. It helps everyone.

**Process:** research users, define the problem, sketch, prototype, **test with about five users**, iterate, measure.

**Data visualisation:** pick the chart for the question: **line** for trends, **bar** for comparing categories (start at zero), **scatter** for relationships, **histogram** or box plot for distributions, **map** only for geography; avoid 3D and pies with many slices. Maximise **data-ink**: remove gridline clutter and decoration; label directly; use **one highlight colour**; choose palettes that work for colour-blind readers; sort bars; keep scales honest (no truncated bars, no mismatched dual axes). A dashboard answers a few questions at a glance; lead with the headline number, then context.

**Checklist:** what is the question, who is the audience, what should they do next, is anything misleading?` }
  );
})();
