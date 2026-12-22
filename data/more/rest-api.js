OR.mk('cs', { id: 'rest-api', order: 120, tag: 'Software development', title: 'REST APIs and HTTP in practice', minutes: 45,
  blurb: 'How HTTP really works, what REST means, designing resources, methods, status codes, pagination, auth, versioning, idempotency, and when to pick GraphQL or gRPC.',
  s: [
    ['http-basics', 'HTTP in one page', `HTTP is a request/response protocol. The client sends a **method**, a **path**, **headers** and an optional **body**; the server answers with a **status code**, headers and an optional body.

~~~
GET /users/42 HTTP/1.1
Host: api.example.com
Accept: application/json
Authorization: Bearer eyJ...

HTTP/1.1 200 OK
Content-Type: application/json

{"id": 42, "name": "Ada"}
~~~

- **Stateless:** each request carries everything the server needs (identity, parameters). The server keeps no conversation between requests, which is what lets you put ten identical servers behind a load balancer.
- **Headers** carry metadata: ~Content-Type~ (what the body is), ~Accept~ (what the client wants back), ~Authorization~, ~Cache-Control~, ~ETag~.
- **HTTPS** is HTTP inside TLS: the connection is encrypted and the server proves its identity with a certificate.
- HTTP/1.1 sends requests one after another per connection; HTTP/2 multiplexes many requests on one connection; HTTP/3 does the same over QUIC (UDP) to avoid head-of-line blocking.

When something breaks, open the browser's Network tab (or run ~curl -i~) and read the raw request and response. Most API bugs are visible there: a wrong header, a wrong content type, a 401 instead of a 200.`],
    ['rest-ideas', 'What REST actually means', `**REST** is a style for designing APIs around **resources**: things with identities, such as ~/users/42~ or ~/orders/7/items~. You act on a resource with a small, fixed set of HTTP methods rather than inventing a new verb for every action.

The constraints people mean when they say "RESTful":

1. **Resources have URLs** (nouns, not verbs): ~/orders/7~, not ~/getOrder?id=7~.
2. **Uniform interface:** the same few methods (GET, POST, PUT, PATCH, DELETE) mean the same thing everywhere.
3. **Stateless** requests.
4. **Representations:** the client gets a representation of the resource (usually JSON), not the resource itself, and sends representations back to change it.
5. **Cacheable** responses where it is safe.
6. **Layered:** proxies, gateways and CDNs can sit in between without the client knowing.

Strict REST also includes hypermedia (responses contain links to the next actions, "HATEOAS"). Most real "REST APIs" skip that and are better described as **JSON over HTTP with resource-oriented URLs**. In an interview, say that plainly and you sound like someone who has built one.

Good URLs are plural nouns with nesting for ownership: ~GET /users/42/orders~. Keep nesting to one or two levels; beyond that, give the child its own top-level URL.`],
    ['methods', 'Methods, safety and idempotency', `| Method | Meaning | Safe (no changes)? | Idempotent? | Body |
|---|---|---|---|---|
| GET | Read a resource | Yes | Yes | No |
| POST | Create, or run an action | No | **No** | Yes |
| PUT | Replace a resource completely | No | Yes | Yes |
| PATCH | Change part of a resource | No | Not guaranteed | Yes |
| DELETE | Remove a resource | No | Yes | Usually no |

**Idempotent** means sending the same request many times has the same effect as sending it once. It matters because networks fail: if a client times out, it cannot know whether the server processed the request, so it retries. Retrying a ~PUT~ or ~DELETE~ is harmless. Retrying a ~POST /payments~ could charge twice.

The standard fix is an **idempotency key**: the client generates a unique ID, sends it in a header (~Idempotency-Key: 8f1c...~), and the server stores the result under that key. A repeat with the same key returns the stored result instead of acting again. Payment APIs such as Stripe do exactly this.

**Safe** methods (GET, HEAD, OPTIONS) must never change data, because crawlers, prefetchers and caches call them freely. A ~GET /delete-account~ is a famous way to lose data.`],
    ['status-codes', 'Status codes worth knowing', `Pick the code that tells the client what to do next.

- **200 OK**: success with a body. **201 Created**: a POST made something (include a ~Location~ header with its URL). **204 No Content**: success, nothing to send back (typical for DELETE).
- **301/302/307/308**: redirects. 301/308 are permanent; 302/307 temporary; 307/308 keep the method.
- **304 Not Modified**: the cached copy is still good (works with ~ETag~).
- **400 Bad Request**: the request is malformed or fails validation. **401 Unauthorized**: no valid credentials (really "unauthenticated"). **403 Forbidden**: valid credentials, not allowed. **404 Not Found**. **405 Method Not Allowed**. **409 Conflict**: clashes with current state (duplicate, version mismatch). **422 Unprocessable Content**: well-formed but semantically invalid. **429 Too Many Requests**: rate limited, with ~Retry-After~.
- **500 Internal Server Error**: the server's bug. **502 Bad Gateway** and **504 Gateway Timeout**: an upstream service failed or was too slow. **503 Service Unavailable**: overloaded or down for maintenance.

The class is the first digit: 2xx worked, 3xx look elsewhere, 4xx **you** (the client) got it wrong, 5xx **we** (the server) failed. Clients may retry 5xx and 429, but should not blindly retry 4xx, because the same request will fail the same way.

Return a consistent error body, for example ~{"error": {"code": "invalid_email", "message": "...", "field": "email"}}~, so clients can react without parsing prose.`],
    ['design-practice', 'Designing endpoints: pagination, filtering, versioning', `**Pagination.** Never return an unbounded list.
- **Offset/limit** (~?limit=20&offset=40~): simple, but slow on deep pages (the database still walks the skipped rows) and unstable when rows are inserted during paging.
- **Cursor/keyset** (~?limit=20&after=abc123~): the cursor encodes the last item seen, so the query is ~WHERE id > last ORDER BY id LIMIT 20~. Fast and stable; preferred for feeds and large tables.

**Filtering and sorting** go in the query string: ~/orders?status=paid&sort=-created_at~. Whitelist the allowed fields; never pass them straight into SQL.

**Versioning** protects existing clients when you must break the contract: ~/v1/users~ in the path (most common and easiest to see), or a header such as ~Accept: application/vnd.example.v2+json~. Prefer additive changes (new optional fields) so you rarely need a new version.

**Partial responses and expansion:** ~?fields=id,name~ or ~?expand=customer~ avoid over-fetching.

**Bulk and long-running work:** return ~202 Accepted~ with a status URL (~/jobs/9~) that the client polls, or use a webhook.

**Rate limiting:** return ~429~ and headers such as ~Retry-After~ so clients back off. **Caching:** send ~ETag~ and honour ~If-None-Match~ for cheap 304s.

Document it with an **OpenAPI** (Swagger) file: one machine-readable description that generates docs, client libraries and mock servers.`],
    ['auth', 'Authentication and authorization', `**Authentication** = who are you. **Authorization** = what may you do. Keep the two words apart.

Common schemes:
- **API keys:** a long random string identifying an application. Simple; fine for server-to-server, weak for end users because it never expires by itself.
- **Session cookies:** after login the server sets a cookie referencing server-side session state. Great for browsers; needs CSRF protection.
- **Bearer tokens / JWT:** the client sends ~Authorization: Bearer <token>~. A **JWT** is a signed token carrying claims (user id, expiry) that any server with the key can verify without a database lookup. Keep them short-lived; revocation is hard.
- **OAuth 2.0:** a delegation framework: the user lets app A act on their data at service B without giving A their password. The **authorization code flow with PKCE** is the standard for web and mobile apps. **OpenID Connect** adds a login identity layer on top.

Rules that prevent real breaches:
- Always HTTPS. Never put tokens in URLs (they leak into logs and referrers).
- Check authorization on **every** request on the server, including object-level checks ("does this user own order 7?"). Broken object-level authorization is the most common API vulnerability.
- Hash passwords with a slow algorithm (bcrypt, scrypt, Argon2); never store them in plain text.
- Use short-lived access tokens plus refresh tokens; scope tokens to the least privilege needed.
- Configure **CORS** deliberately: it controls which browser origins may call your API; it is not a substitute for authentication.`],
    ['alternatives', 'REST vs GraphQL vs gRPC (and webhooks)', `| | REST | GraphQL | gRPC |
|---|---|---|---|
| Shape | Many URLs, fixed responses | One endpoint, client chooses fields | Typed remote procedures |
| Format | JSON over HTTP | JSON over HTTP | Protocol Buffers over HTTP/2 |
| Strengths | Simple, cacheable, universal tooling | No over/under-fetching, one round trip for nested data | Fast, small, strong contracts, streaming |
| Costs | Over-fetching, many round trips | Caching is harder, query cost and N+1 problems, more server work | Not browser-native, harder to debug by hand |
| Best for | Public APIs, CRUD | Many different clients (mobile, web) needing different data | Service-to-service inside a company |

- **GraphQL** exposes a typed schema; the client sends a query naming exactly the fields it wants. Guard against expensive queries (depth limits, cost limits) and N+1 database calls (batching with a data loader).
- **gRPC** defines services in ~.proto~ files and generates clients and servers in many languages; supports unary and streaming calls.
- **Webhooks** reverse the direction: the provider calls **your** URL when something happens. Verify the signature, respond fast with 2xx, and process asynchronously; providers retry, so handlers must be idempotent.
- **WebSockets / Server-Sent Events** keep a connection open for push updates (chat, live scores).

Default to REST unless a concrete need points elsewhere; say which need when you choose otherwise.`],
    ['robust', 'Building and testing a robust API', `**Validate input at the edge.** Check types, lengths, ranges and allowed values before touching business logic, and return 400/422 with field-level errors. Never trust client data, including IDs in URLs.

**Timeouts and retries.** Every outbound call needs a timeout. Retry only idempotent operations, with **exponential backoff and jitter** (wait 1s, 2s, 4s… plus randomness) so thousands of clients do not retry in lockstep. Use **circuit breakers** to stop calling a dependency that is clearly down.

**Observability.** Log one structured line per request (method, path, status, duration, request ID). Pass a **correlation ID** through every service so one user action can be traced end to end. Track the "golden signals": latency, traffic, errors, saturation.

**Testing pyramid for APIs.**
- Unit tests for business logic.
- Contract tests so a change cannot silently break a client (OpenAPI schema checks).
- Integration tests against a real database in a throwaway container.
- A few end-to-end checks of the critical paths.

**Backward compatibility checklist:** do not remove or rename fields, do not change types, do not make an optional field required, do not change meanings of existing values. Add, then deprecate with a ~Deprecation~/~Sunset~ header and a date, then remove.

**Interview habit:** when asked to design an endpoint, state the resource, method, status codes, auth, idempotency and failure behaviour in that order.`]
  ],
  q: [
    ['Which method should a client be able to retry safely without a special key?', ['POST', 'PUT', 'PATCH that increments a counter', 'POST /payments'], 1, 'PUT replaces a resource with the same content each time, so repeating it has the same effect. POST and increments are not idempotent.'],
    ['A request has valid credentials but the user may not view the resource. Which status fits?', ['401', '403', '404', '500'], 1, '401 means unauthenticated; 403 means authenticated but not permitted.'],
    ['Why is cursor pagination preferred to offset pagination for large feeds?', ['It uses less JSON', 'It stays fast on deep pages and stable when rows are inserted', 'It needs no database index', 'It is required by HTTP'], 1, 'The cursor lets the database seek directly to the next rows instead of counting past skipped ones.'],
    ['What does "stateless" mean for a REST API?', ['The database holds no data', 'Each request carries what the server needs; no per-client conversation is stored between requests', 'Responses are never cached', 'Only GET is allowed'], 1, 'Statelessness makes horizontal scaling and load balancing straightforward.'],
    ['What is an idempotency key for?', ['Encrypting the body', 'Letting the server recognise a retried request and return the original result', 'Choosing the API version', 'Rate limiting'], 1, 'It prevents duplicate side effects such as double charges when clients retry.'],
    ['Which best describes a JWT?', ['An encrypted database row', 'A signed token carrying claims that servers can verify without a lookup', 'A session cookie stored server-side', 'A type of CORS header'], 1, 'JWTs are signed (not necessarily encrypted); keep them short-lived because they are hard to revoke.'],
    ['Which status code should a successful POST that created a resource usually return?', ['200', '201', '204', '302'], 1, '201 Created, with a Location header pointing to the new resource.'],
    ['A GraphQL API is most helpful when…', ['Every client needs the same fixed data', 'Different clients need different shapes of nested data', 'You need browser-native streaming only', 'You want the simplest HTTP caching'], 1, 'GraphQL lets each client ask for exactly the fields it needs, at the cost of harder caching.'],
    ['Which is the best response when a client exceeds its rate limit?', ['500 with no body', '429 with a Retry-After header', '200 with an empty list', '404'], 1, '429 Too Many Requests plus Retry-After tells clients when to try again.'],
    ['What is the most common serious API vulnerability according to OWASP’s API list?', ['Using HTTPS', 'Broken object-level authorization', 'Too many endpoints', 'Using JSON'], 1, 'Failing to check that the caller owns the object they request lets users read or edit others’ data.']
  ],
  c: [
    ['rest-res', 'What is a resource in REST?', 'A thing with an identity and a URL (for example /orders/7). Clients exchange representations of it, usually JSON.'],
    ['rest-idem', 'Which HTTP methods are idempotent?', 'GET, PUT, DELETE (and HEAD/OPTIONS). POST is not; PATCH is not guaranteed.'],
    ['rest-safe', 'What does a "safe" method mean?', 'It does not change server state: GET, HEAD, OPTIONS. Caches and crawlers rely on this.'],
    ['rest-401', '401 vs 403?', '401: not authenticated (no or bad credentials). 403: authenticated but not allowed.'],
    ['rest-409', 'When return 409 Conflict?', 'The request clashes with current state, such as a duplicate unique value or a stale version.'],
    ['rest-cursor', 'Offset vs cursor pagination?', 'Offset is simple but slow deep and unstable under inserts. Cursor (keyset) seeks from the last seen item: fast and stable.'],
    ['rest-key', 'How do payments avoid double charges on retry?', 'The client sends an Idempotency-Key; the server stores the first result under it and returns it for repeats.'],
    ['rest-etag', 'How does ETag caching work?', 'Server sends ETag; client later sends If-None-Match; if unchanged the server returns 304 with no body.'],
    ['rest-jwt', 'JWT trade-off?', 'Verifiable without a database lookup, but hard to revoke before expiry, so keep access tokens short-lived.'],
    ['rest-oauth', 'What problem does OAuth 2.0 solve?', 'Letting a user grant one app limited access to their data at another service without sharing their password.'],
    ['rest-cors', 'What does CORS do?', 'It tells browsers which other origins may call your API from JavaScript. It is not authentication.'],
    ['rest-backoff', 'What is exponential backoff with jitter?', 'Retry after growing delays (1s, 2s, 4s…) plus randomness so clients do not retry at the same instant.'],
    ['rest-webhook', 'What is a webhook?', 'The provider calls your URL when an event happens. Verify the signature, answer fast, handle duplicates.'],
    ['rest-202', 'How to handle long-running work?', 'Return 202 Accepted with a status URL to poll, or notify by webhook.']
  ]
});
