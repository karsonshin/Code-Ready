/* Role learning paths. Step: [kind, id, note]; kind is master (CS Master section), compare (comparison set) or track (CS track). */
(function () {
  var OR = (window.OR = window.OR || {});
  OR.paths = [
    { id: 'cs', title: 'CS major', blurb: 'The foundations every other role stands on: complexity, structures, algorithms, systems, networks and theory.', steps: [
      ['master', 'big-o', 'Start here: how to talk about cost'], ['master', 'structures', 'Know what each structure is good at'], ['compare', 'array-linked'], ['compare', 'stack-queue-deque'], ['compare', 'bst-hash-heap'],
      ['master', 'algorithms'], ['compare', 'bfs-dfs'], ['compare', 'merge-quick'], ['master', 'patterns', 'Cues that point at a technique'], ['master', 'dp-greedy'], ['compare', 'dp-greedy-dc'], ['compare', 'memo-tab'],
      ['master', 'os'], ['compare', 'process-thread'], ['compare', 'stack-heap-mem'], ['master', 'concurrency'], ['compare', 'conc-par'], ['compare', 'mutex-sem'], ['compare', 'deadlock-live-starve'],
      ['master', 'networking'], ['compare', 'tcp-udp'], ['master', 'theory'], ['compare', 'dfa-tm-regex'], ['track', 'os'], ['track', 'networking']] },
    { id: 'swe', title: 'Software engineer', blurb: 'Writing, testing, shipping and securing software: patterns, databases, system design and delivery.', steps: [
      ['master', 'big-o'], ['master', 'structures'], ['master', 'patterns'], ['master', 'software', 'Design, testing, delivery'], ['compare', 'inherit-compose'], ['compare', 'abstr-encap'], ['compare', 'unit-int-e2e'], ['compare', 'container-vm'],
      ['master', 'databases'], ['compare', 'sql-nosql'], ['compare', 'sql-joins'], ['master', 'networking'], ['compare', 'rest-graphql-grpc'], ['compare', 'http-https'],
      ['master', 'distributed', 'How big systems are put together'], ['compare', 'mono-micro'], ['compare', 'scale-up-out'], ['compare', 'lb-proxy-gateway'], ['master', 'concurrency'], ['compare', 'thread-async'],
      ['master', 'security'], ['compare', 'authn-authz'], ['compare', 'jwt-session'], ['compare', 'sqli-xss-csrf'], ['track', 'software-engineering'], ['track', 'web-platform']] },
    { id: 'de', title: 'Data engineer', blurb: 'SQL, modelling, pipelines and the platforms data lives on, from raw files to trusted tables.', steps: [
      ['master', 'databases', 'SQL first'], ['compare', 'sql-filters'], ['compare', 'sql-joins'], ['compare', 'union-vs-all'], ['compare', 'delete-truncate-drop'], ['compare', 'subquery-cte-view'], ['compare', 'norm-denorm'], ['compare', 'acid-base'], ['compare', 'btree-lsm'],
      ['master', 'data-modeling'], ['compare', 'oltp-olap'], ['compare', 'star-snowflake'], ['compare', 'lake-warehouse-lakehouse'], ['compare', 'warehouse-mart'],
      ['master', 'pipelines'], ['compare', 'etl-elt'], ['compare', 'batch-stream'], ['compare', 'kafka-queue-pubsub'], ['compare', 'delivery'], ['compare', 'shard-replica'],
      ['master', 'distributed'], ['master', 'math-stats'], ['track', 'sql-data'], ['track', 'data-engineering'], ['track', 'data-modeling']] },
    { id: 'ml', title: 'AI / ML engineer', blurb: 'Statistics, modelling, deep learning, language-model applications and running models in production.', steps: [
      ['master', 'math-stats'], ['master', 'ml', 'The core vocabulary'], ['compare', 'ai-ml-dl'], ['compare', 'sup-unsup-rl'], ['compare', 'class-reg'], ['compare', 'over-under'], ['compare', 'prec-rec-f1'], ['compare', 'tree-forest-boost'], ['compare', 'kmeans-knn'],
      ['master', 'dl-llm'], ['compare', 'cnn-rnn-transformer'], ['compare', 'embed-vector-token'], ['compare', 'prompt-rag-ft'], ['compare', 'gan-diffusion'],
      ['master', 'mlops'], ['compare', 'mlops-cicd'], ['compare', 'drift-skew'], ['master', 'pipelines'], ['master', 'databases'], ['master', 'distributed'],
      ['track', 'machine-learning'], ['track', 'ai-foundations'], ['track', 'ai-engineering'], ['track', 'data-science']] },
    { id: 'frontend', title: 'Front-end / web developer', blurb: 'Browsers, HTML, CSS, JavaScript, APIs and UX: build and ship what users see.', does: 'Builds interfaces, talks to APIs, makes pages fast, accessible and secure.', tools: 'HTML, CSS, JavaScript/TypeScript, React or similar, Git, browser dev tools', steps: [
      ['track', 'programming-basics'], ['track', 'web-platform', 'The browser, HTML, CSS, JS'], ['track', 'ux-design', 'Design principles and accessibility'], ['track', 'rest-api', 'How the front end talks to servers'], ['compare', 'rest-graphql-grpc'], ['compare', 'http-https'],
      ['master', 'networking'], ['master', 'security'], ['compare', 'sqli-xss-csrf'], ['track', 'appsec', 'XSS, CSRF, auth, headers'], ['track', 'data-viz', 'Charts and dashboards'], ['track', 'sdlc-git-cicd'], ['master', 'patterns'],
      ['link', '#/viz', 'Visualizers', 'Watch algorithms run'], ['link', '#/problems?topic=arrays', 'Practice problems']] },
    { id: 'backend', title: 'Back-end / API engineer', blurb: 'Services, databases, queues and the architecture around them.', does: 'Designs and runs APIs and services that are correct, fast and observable.', tools: 'Python/Java/Go/Node, SQL, Redis, Kafka, Docker, cloud', steps: [
      ['track', 'rest-api', 'Design APIs people like'], ['track', 'app-architecture', 'Layers, patterns, modules'], ['master', 'databases'], ['track', 'databases-deep'], ['compare', 'sql-nosql'], ['master', 'distributed'], ['track', 'distributed-systems'], ['compare', 'mono-micro'], ['compare', 'lb-proxy-gateway'],
      ['master', 'concurrency'], ['track', 'appsec'], ['track', 'devops-observability'], ['track', 'sdlc-git-cicd'], ['track', 'cloud-core'], ['theory', 'software-design'], ['theory', 'design-principles'], ['link', '#/system-design', 'System design practice']] },
    { id: 'devops', title: 'Cloud / DevOps / SRE', blurb: 'Linux, networks, cloud, containers, pipelines and keeping systems up.', does: 'Automates delivery, runs infrastructure, watches reliability and responds to incidents.', tools: 'Linux, Bash, Docker, Kubernetes, Terraform, CI/CD, Prometheus, a cloud provider', steps: [
      ['track', 'it-fundamentals'], ['track', 'linux-shell', 'Daily-driver shell skills'], ['master', 'os'], ['master', 'networking'], ['track', 'networking'], ['track', 'cloud-core', 'IAM, compute, storage, networking, cost'], ['track', 'modern-infra'], ['compare', 'container-vm'],
      ['track', 'sdlc-git-cicd', 'Git, pipelines, releases'], ['track', 'devops-observability', 'Metrics, logs, traces, SLOs, incidents'], ['master', 'distributed'], ['compare', 'scale-up-out'], ['master', 'security'], ['track', 'appsec'], ['link', '#/certs', 'Certifications']] },
    { id: 'security', title: 'Security engineer', blurb: 'Threats, cryptography, secure design and how attacks and defences work.', does: 'Finds and fixes weaknesses, hardens systems, monitors and responds to attacks.', tools: 'Burp, nmap, Wireshark, SIEM, scripting, cloud IAM', steps: [
      ['master', 'security'], ['track', 'cybersecurity'], ['track', 'appsec', 'OWASP, auth, secrets, supply chain'], ['track', 'cryptography'], ['compare', 'authn-authz'], ['compare', 'jwt-session'], ['compare', 'sqli-xss-csrf'], ['master', 'networking'], ['track', 'networking'], ['track', 'linux-shell'],
      ['master', 'os'], ['track', 'cloud-core', 'Cloud IAM and shared responsibility'], ['track', 'it-fundamentals'], ['theory', 'data-representation', 'Bits, encodings, hashes'], ['link', '#/certs', 'Certifications']] },
    { id: 'it', title: 'IT support / sysadmin', blurb: 'Hardware, operating systems, networks, accounts and troubleshooting.', does: 'Keeps people and machines working: setup, accounts, networks, fixes and documentation.', tools: 'Windows, macOS, Linux, Active Directory/Entra, DNS/DHCP, ticketing, PowerShell/Bash', steps: [
      ['track', 'it-fundamentals', 'Hardware, OS, networks, troubleshooting'], ['master', 'os'], ['track', 'os'], ['track', 'linux-shell'], ['master', 'networking'], ['track', 'networking'], ['master', 'security'], ['track', 'cybersecurity'],
      ['track', 'cloud-core'], ['track', 'devops-observability'], ['link', '#/certs', 'Certifications', 'A+, Network+, Security+ and cloud']] },
    { id: 'design', title: 'UX / product designer', blurb: 'Research, interaction, visual design, accessibility and data visualisation.', does: 'Turns user problems into usable, accessible interfaces and tests them.', tools: 'Figma, prototyping, user research, design systems', steps: [
      ['track', 'ux-design', 'Principles, research, accessibility'], ['track', 'data-viz', 'Show data honestly'], ['theory', 'design-principles'], ['track', 'web-platform'], ['theory', 'uml', 'Model flows and structures'], ['track', 'rest-api'], ['link', '#/behavioral', 'Behavioral answers']] }
  ];
})();
