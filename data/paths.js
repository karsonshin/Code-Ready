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
      ['track', 'machine-learning'], ['track', 'ai-foundations'], ['track', 'ai-engineering'], ['track', 'data-science']] }
  ];
})();
