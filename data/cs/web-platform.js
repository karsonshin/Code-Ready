/* Offer Ready: how web applications behave across browsers, APIs, and servers. */
OR.cs = OR.cs || [];
OR.cs.push({
  id: "web-platform",
  order: 10,
  tag: "CS fundamentals",
  title: "Web platform and API engineering",
  blurb: "Connect browser behavior to backend services: HTML and the DOM, JavaScript's event loop, HTTP, API contracts, cookies and storage, identity, caching, accessibility, testing, and deployment.",
  minutes: 85,
  sections: [
    {
      id: "web-map",
      title: "The web is a client-server system",
      caption: "Static assets may be served through a CDN; application data usually follows an API path. Not every site uses both paths.",
      diagram: {
        title: "Browser, API, and data request paths",
        nodes: [
          { id: "browser", label: "Browser", kind: "client", detail: { why: "The browser renders the interface and sends requests; it does not share memory with the server." } },
          { id: "cdn", label: "Static asset CDN", kind: "cdn", detail: { why: "A content delivery network can serve cached copies of static files near users; it is optional." } },
          { id: "api", label: "Application API", kind: "service", detail: { why: "The API validates requests, applies business rules, and returns a defined response." } },
          { id: "database", label: "Database", kind: "db", detail: { why: "A database stores or retrieves application state according to the service's data model." } }
        ],
        edges: [
          { from: "browser", to: "cdn", label: "static files" },
          { from: "browser", to: "api", label: "HTTP request" },
          { from: "api", to: "database", label: "data operation" }
        ]
      },
      body: `
A web application usually has a **client** (often a browser), a network connection, and one or more **servers** that provide data or behavior. The browser requests documents, scripts, styles, images, and API responses; it interprets them, renders an interface, and sends user actions back to services. A mobile application can use many of the same HTTP APIs without using a browser.

An analogy is a restaurant: the client is the diner, the API is the menu and ordering contract, the server coordinates the work, and the database stores durable ingredients and orders. A CDN is more like a nearby branch that serves copies of static material. The analogy helps identify boundaries, but real systems also handle authentication, concurrent requests, partial failure, and data consistency.

The browser and server do not share memory. They exchange serialized messages over protocols, so input can be delayed, duplicated, malformed, or intercepted if transport protections are absent. A user's interface should distinguish loading, success, empty, and error states rather than assuming every request completes instantly.

Why this matters: user experience depends on both sides. A slow page might come from large assets, network latency, server computation, database access, or client-side rendering. Knowing the request path helps you measure the right layer and choose a fix instead of blindly adding a cache or changing frameworks.
`
    },
    {
      id: "http",
      title: "HTTP requests, responses and semantics",
      body: `
**HTTP** is a request-response protocol. A request has a method, target, headers, and sometimes a body; a response has a status code, headers, and often content. Methods communicate intent: GET is generally for retrieval, POST commonly submits a command or creates a resource, PUT replaces a resource, PATCH modifies part of one, and DELETE requests removal. These meanings guide caches, retries, and clients.

Status codes summarize outcomes. A 2xx response indicates success; 3xx redirects; 4xx usually means the request or caller cannot proceed; 5xx means the server or an upstream dependency failed. Pick the most accurate code and a response body that helps the client recover without disclosing sensitive internals.

Headers carry metadata such as content type, caching policy, authorization, and request identifiers. A request body should have a declared format and schema. APIs should define pagination, validation, versioning, and error behavior rather than making clients infer them.

HTTP is stateless at the protocol level: each request is understood on its own, though cookies and tokens can carry identity references. HTTPS protects HTTP with TLS. Knowing method semantics helps design safe retries: a timed-out POST may have succeeded even though the client did not receive the response. Idempotency keys can let the server recognize a repeated operation.
`
    },
    {
      id: "browser-rendering",
      title: "HTML, CSS, the DOM and rendering",
      body: `
HTML describes document structure; CSS describes presentation; JavaScript can respond to events and update behavior. A browser parses HTML into a **Document Object Model (DOM)** tree, computes styles, lays out boxes, paints pixels, and composites layers. A style or layout change can cause extra rendering work, so unnecessary repeated updates may create jank.

Semantic HTML gives elements meaning: a button is an action, a link navigates, and a heading expresses document structure. These semantics help assistive technology and provide keyboard behavior that custom clickable divs do not get automatically. Use the element that matches the action before adding custom ARIA attributes.

The DOM is an API to a living document, not just a static string. Event listeners respond to clicks, input, focus, and network completion. When updating repeated UI, frameworks often manage a representation of desired state and reconcile it with the DOM, but the browser's underlying model still matters for debugging focus, selection, and accessibility.

Rendering performance depends on more than CSS. Large images, expensive scripts, blocking resources, unnecessary layout changes, and too much client-side work can slow the page. Measure with browser developer tools and test on realistic devices. Web performance is a system problem spanning assets, network, server response, JavaScript execution, and rendering.
`
    },
    {
      id: "event-loop",
      title: "JavaScript, promises and the event loop",
      body: `
Browsers need to respond to input while waiting for network and timer events. JavaScript commonly runs a task on an event loop: it executes a callback, then processes queued work. A long synchronous computation can block the main thread, making the interface feel frozen even if the server is fast.

Promises represent work that may finish later. ` + "`async`" + ` and ` + "`await`" + ` make promise-based control flow easier to read, but awaiting a network request does not make the CPU calculation run in parallel. Web workers can run suitable computation off the main thread, while the UI thread manages rendering and interaction.

The microtask queue processes promise continuations at defined points relative to tasks. You rarely need to memorize every scheduling detail, but you should know that callbacks do not execute at the exact instant a timer expires and that order affects observable behavior. Race conditions can arise when two requests finish in a different order than they were started.

Cancel obsolete work when possible, ignore stale responses, show loading feedback, and avoid updating a component after it has been removed. This links asynchronous programming to concurrency: even in a mostly single-threaded UI, operations overlap in time and their completion order must be handled deliberately.
`
    },
    {
      id: "api-contracts",
      title: "API contracts and resource design",
      body: `
An API is a contract between independently changing clients and services. A REST-style API models resources and uses HTTP methods; GraphQL lets a client request a shape of data through a schema; gRPC uses typed service definitions and efficient binary messages, often for service-to-service communication. These are options, not a ranking. Choose based on consumers, caching, streaming, tooling, and operational constraints.

A contract defines input fields, output fields, validation errors, authentication, pagination, rate limits, and compatibility expectations. Use stable identifiers and explicit timestamps, time zones, units, and nullability. If a client can send the same command twice, define whether the second attempt repeats the effect or returns the original outcome.

Versioning can use a path, header, or compatible additive evolution. Removing a field or changing its meaning can break clients even if the service compiles. Track usage and communicate deprecations. Generated clients from a schema reduce mismatches but do not remove the need to handle failures and validate behavior.

API design connects product needs to data modeling. Start from the operations users need, identify what the server must know, and avoid exposing internal database tables as the public interface. A good contract is small enough to understand, expressive enough for real use, and stable enough for clients to evolve independently.
`
    },
    {
      id: "browser-storage",
      title: "Cookies, local storage and browser state",
      body: `
Browsers offer several ways to keep state. **Cookies** are small values sent with matching requests and can carry a session identifier; flags such as HttpOnly, Secure, and SameSite affect access and cross-site behavior. **Local storage** is available to client-side scripts and persists across browser sessions; it is not automatically attached to requests. **Session storage** is scoped to a tab session. IndexedDB stores larger structured data asynchronously.

Choose storage according to data lifetime, sensitivity, and who needs to read it. Do not put long-lived secrets in local storage when script injection could expose them. A server-managed session identifier in an appropriately configured cookie can reduce direct exposure of credentials, but it still requires CSRF and session-lifecycle protections.

Browser state is not a trusted source of authorization. Users can inspect and modify it. The server must check permissions for every protected action, regardless of what the UI hides or what a client-side role flag says. Treat all client-supplied values as untrusted input.

State also has consistency questions: if a user signs out on one device, what happens elsewhere? If a form autosaves while the user edits again, how are versions reconciled? These questions connect frontend state to distributed systems and data ownership, not just to a browser API choice.
`
    },
    {
      id: "cors",
      title: "Origins, CORS and browser security boundaries",
      body: `
An **origin** is the combination of scheme, host, and port. The browser's same-origin policy limits how one origin can read responses from another, reducing some cross-site data exposure. **CORS** is a server-controlled mechanism that tells browsers which origins may read certain cross-origin responses. It is not a server-side firewall and does not stop non-browser clients from making requests.

Some cross-origin requests trigger a preflight OPTIONS request so the browser can ask whether a method and headers are allowed. A server should allow only the origins and capabilities the application needs. A wildcard origin is not compatible with credentialed requests in the same way as a specific origin, and permissive CORS does not replace authentication or authorization.

Cookies and credentials introduce extra considerations. A browser may send cookies automatically in cross-site contexts unless policy and cookie attributes restrict them. **CSRF** takes advantage of that ambient authority; defenses include SameSite cookie settings, anti-CSRF tokens, and checking request context as appropriate. These protections are separate from XSS defenses.

When debugging CORS, inspect the browser console and response headers, then fix the server policy intentionally. Do not disable browser security or allow every origin as a permanent workaround. The policy is part of the application boundary and should be tested alongside the API.
`
    },
    {
      id: "authentication",
      title: "Authentication, authorization and sessions",
      body: `
**Authentication** asks who or what is making a request; **authorization** asks what that identity may do. Logging in successfully does not imply access to every record. Enforce authorization on the server for each action and resource, including checks that one user cannot access another user's object by changing an identifier.

A session is a way to maintain identity across stateless HTTP requests. A server-side session stores important state and gives the browser a random opaque identifier; signed tokens can carry claims and be verified by services. Tokens need expiration, audience and issuer checks, safe storage, rotation, and revocation strategy. A JWT is a format, not a complete authentication architecture.

For user sign-in across services, **OpenID Connect (OIDC)** layers identity claims on OAuth 2.0 authorization flows. Use established libraries and managed identity providers rather than inventing password or token protocols. OAuth is primarily an authorization framework; do not casually treat every access token as proof of user identity.

Use least privilege: grant only the actions and data needed. Protect account recovery, multi-factor flows, service credentials, and administrative paths. Log security-relevant events without recording passwords, bearer tokens, or unnecessary personal data. Clear identity boundaries are essential for web applications and cloud services alike.
`
    },
    {
      id: "caching",
      title: "Caching, CDNs and browser performance",
      body: `
A **cache** stores a copy of data so a later request can be served faster or with less work. Browser caches can keep static assets; a CDN serves copies from locations closer to users; an application cache may hold computed values; a database buffer cache reduces storage reads. Each cache has a key, freshness rule, and invalidation story.

HTTP caching uses headers such as Cache-Control, ETag, and Last-Modified. A browser can reuse a fresh response or make a conditional request asking whether the content changed. Personalized data must not accidentally be shared through a public cache. Cache keys need to include every request dimension that changes the response, such as language or content encoding.

Caching improves latency and reduces load but introduces staleness and invalidation complexity. If a write updates the source database while a cache still holds the old value, users may briefly see stale data. Decide whether stale reads are acceptable and how the cache is refreshed or expired. A cache outage can expose the underlying store to a sudden traffic surge.

Measure before adding a cache. Optimize image sizes, compression, critical assets, and server response as well. A cache is not a substitute for a suitable data model or query. This connects browser performance to the cache strategies in system design and to the consistency trade-offs in distributed systems.
`
    },
    {
      id: "frontend-state",
      title: "Frontend state and progressive enhancement",
      body: `
The interface should distinguish data owned by the server from temporary UI state. A shopping cart persisted on the server is different from whether a disclosure panel is open. Duplicating server data in several client caches can create stale views; define how mutations update or invalidate those copies.

Single-page applications update views without a full document navigation. This can make interactions feel fluid, but they must still handle loading, error, empty, and success states; support browser back/forward behavior; preserve meaningful URLs; and avoid shipping a large JavaScript bundle for simple pages. Progressive enhancement starts with useful document behavior and layers on richer interaction where it adds value.

Optimistic updates show a likely result before the server confirms it. They can make an interface feel fast, but the app needs a rollback or correction path if the operation fails. For irreversible actions, optimistic behavior may confuse users. Treat network completion as uncertain and communicate status clearly.

State management libraries are tools, not architecture by themselves. Choose the simplest approach that supports the number of components, data lifetime, and synchronization needs. Keep business rules out of presentation-only components where practical, and test behavior from the user's perspective so the UI remains understandable as state changes.
`
    },
    {
      id: "web-accessibility",
      title: "Accessible, usable web interfaces",
      body: `
Accessibility is a quality of the product, not an optional feature for a separate audience. Use semantic headings, buttons, links, labels, and landmarks; ensure keyboard access and a visible focus indicator; provide text alternatives for meaningful images; and caption important audio or video. These practices help screen-reader users, keyboard users, people with temporary injuries, and users in noisy or low-bandwidth environments.

Color should not be the only signal for success, warnings, or chart categories. Check contrast and allow text zoom. Dynamic content such as validation errors or status updates may need to be announced to assistive technology without stealing focus. A custom widget must implement expected keyboard behavior, not just look interactive.

Design forms with clear labels, helpful instructions, and errors that identify both the field and the correction. Preserve valid input after an error. Avoid time limits unless they are essential, and provide ways to pause or extend them when possible.

Automated accessibility checks catch some missing labels and contrast issues but cannot judge whether a workflow makes sense. Test with keyboard navigation, zoom, reduced motion, and assistive technology where available; include people with different needs in usability research. Accessibility is closely connected to HCI, inclusive design, and reliable interaction.
`
    },
    {
      id: "web-testing-deploy",
      title: "Test and deploy the web request path",
      body: `
Test a web feature at several boundaries. Unit tests cover pure logic; component tests check UI behavior; API integration tests verify schemas and permissions; a few end-to-end tests confirm important user journeys in a browser. Use realistic but non-sensitive fixtures. Avoid making every test depend on a live third-party service, since outages there should not make local tests unknowable.

Browser developer tools expose network timing, request headers, response codes, console errors, layout shifts, and memory use. A waterfall can show whether time is spent waiting on the server, downloading assets, or executing scripts. Correlation IDs and distributed traces can connect a browser request to backend work.

Deployment often serves static assets from a CDN and API requests from an application platform, containers, serverless functions, or virtual machines. DNS points names toward services; TLS protects data in transit. A content security policy can restrict which scripts and resources a page may load, but it must be designed and tested because overly broad policies offer little protection.

Use a staged rollout, monitor errors and latency, and keep an easy rollback. Cache-busted asset names help browsers avoid mixing old code with a new API. A release is complete when users can use the feature reliably, not merely when the deployment command exits successfully.
`
    }
  ],
  quiz: [
    { q: "What is the browser's DOM?", choices: ["A structured representation of a document that scripts and browser tools can inspect and update.", "A database server.", "An HTTP status code.", "A cloud load balancer."], answer: 0, explain: "The DOM represents document structure and exposes APIs for interaction and rendering." },
    { q: "What does HTTPS add to HTTP?", choices: ["TLS protection for communication, including encryption and server authentication.", "Automatic authorization for every endpoint.", "A guarantee the site has no bugs.", "A faster database."], answer: 0, explain: "HTTPS uses TLS to protect the connection; applications still need correct authentication and authorization." },
    { q: "Why can a long JavaScript task make a page feel frozen?", choices: ["It can block the main thread from processing input and rendering work.", "It changes the DNS record.", "It disables HTTP status codes.", "It makes every server request synchronous."], answer: 0, explain: "The browser's main thread needs time to respond to events and update the UI." },
    { q: "Does `await` automatically run CPU-heavy JavaScript in parallel?", choices: ["No; it waits for an asynchronous result but does not itself move CPU work to another thread.", "Yes, every awaited expression uses a GPU.", "Yes, it starts a separate server.", "No, it prevents network requests."], answer: 0, explain: "Use a worker or another concurrency mechanism for suitable CPU-bound work." },
    { q: "What is a useful API contract?", choices: ["A definition of inputs, outputs, errors, auth, pagination, and compatibility behavior.", "A screenshot of the UI alone.", "A list of database table names with no operations.", "A promise that networks never fail."], answer: 0, explain: "A contract lets independently changing clients and services communicate predictably." },
    { q: "Where should authorization be enforced?", choices: ["On the server for each protected action and resource.", "Only by hiding buttons in the browser.", "Only in a local-storage role flag.", "Only in CSS."], answer: 0, explain: "Client-side controls improve UX but cannot enforce access because users can modify the client." },
    { q: "What does CORS control?", choices: ["Which browser origins may read certain cross-origin responses under server policy.", "Which users are authenticated.", "Which databases can be queried by any client.", "Whether a server firewall is enabled."], answer: 0, explain: "CORS is a browser-enforced response-sharing policy, not authentication or a server-side firewall." },
    { q: "What is a key risk of caching personalized responses publicly?", choices: ["One user's response could be served to another user.", "The response gets an HTTP method.", "The database becomes strongly consistent.", "The browser cannot render HTML."], answer: 0, explain: "Cache keys and cache directives must prevent private content from being shared across users." },
    { q: "Authentication vs. authorization?", choices: ["Authentication establishes identity; authorization decides permitted actions.", "Authentication chooses the database; authorization chooses the compiler.", "They are synonyms for HTTPS.", "Authorization only happens in the browser."], answer: 0, explain: "A valid identity does not automatically grant access to every resource." },
    { q: "What does an ETag commonly enable?", choices: ["Conditional requests that can avoid retransferring unchanged content.", "A password reset.", "A database transaction.", "An application server process."], answer: 0, explain: "ETags let clients ask whether a representation changed since a prior response." },
    { q: "What is progressive enhancement?", choices: ["Start with useful core document behavior, then add richer interactions where they help.", "Require JavaScript for every text link.", "Hide all content until animation completes.", "Replace semantic HTML with clickable divs."], answer: 0, explain: "Progressive enhancement preserves a useful baseline and layers on capabilities." },
    { q: "Which is a strong accessibility testing practice?", choices: ["Combine automated checks with keyboard, zoom, and assistive-technology testing.", "Check only the color palette.", "Assume semantic markup is never needed.", "Test only on the developer's device."], answer: 0, explain: "Automated tools find some issues; real interaction testing reveals workflow and assistive-technology problems." }
  ],
  cards: [
    { id: "client-server", front: "What is the client-server boundary?", back: "The client and server are separate programs communicating through network protocols and serialized messages." },
    { id: "http", front: "What is in an HTTP request?", back: "A method, target, headers, and sometimes a body; the response has a status, headers, and often content." },
    { id: "https", front: "What does HTTPS provide?", back: "HTTP protected by TLS, including encryption in transit and authentication of the server endpoint." },
    { id: "dom", front: "What is the DOM?", back: "A structured, live representation of a document that browser scripts and tools can inspect or update." },
    { id: "event-loop", front: "Why avoid long synchronous UI tasks?", back: "They block the main thread from promptly handling input, rendering, and other callbacks." },
    { id: "async-await", front: "Does `await` make CPU work parallel?", back: "No. It waits for an asynchronous result; CPU-bound work needs a worker or another concurrency mechanism." },
    { id: "api-contract", front: "What should an API contract define?", back: "Inputs, outputs, errors, authentication, pagination, idempotency, and compatibility expectations." },
    { id: "authz", front: "Authentication vs. authorization?", back: "Authentication establishes who is calling; authorization checks what that identity may do." },
    { id: "cors", front: "What does CORS do?", back: "It lets a server specify which browser origins may read certain cross-origin responses; it is not auth or a firewall." },
    { id: "csrf", front: "What is CSRF at a high level?", back: "A browser is induced to send an authenticated request the user did not intend; defenses include SameSite cookies and anti-CSRF controls." },
    { id: "cache", front: "What is the main risk of public caching for personalized data?", back: "A cache can accidentally serve one user's response to another if directives or keys are wrong." },
    { id: "etag", front: "What does an ETag support?", back: "A conditional request that asks whether a previously retrieved representation has changed." },
    { id: "spa", front: "What trade-off comes with a single-page app?", back: "Fluid client-side updates can add JavaScript cost and require careful routing, state, loading, error, and accessibility handling." },
    { id: "semantic-html", front: "Why use semantic HTML?", back: "It communicates structure and behavior to browsers, keyboards, and assistive technology." },
    { id: "web-waterfall", front: "What can a browser network waterfall reveal?", back: "Whether time is spent on DNS/connect, server response, downloads, or client execution, plus request dependencies." }
  ]
});
