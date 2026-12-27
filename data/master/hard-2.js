/* CS Master: hard parts, part 2: software, security, data, math, ML, theory, cloud and the rest. ~ means a backtick. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.masterHard = OR.masterHard || {};
  var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
  function H(id, title, body) { (OR.masterHard[id] = OR.masterHard[id] || []).push([title, body]); }

  H('software', 'SOLID, one concrete line each', md`- **Single responsibility:** a class changes for one reason. A ~Report~ that computes *and* emails should be two things.
- **Open/closed:** add behaviour by adding code, not editing working code. New payment type = new class, not another ~if~.
- **Liskov substitution:** a subclass must work wherever the parent does. A ~Square~ that subclasses ~Rectangle~ breaks code that sets width and height separately.
- **Interface segregation:** do not force a class to implement methods it does not use.
- **Dependency inversion:** business logic depends on an interface (~Mailer~), not a concrete vendor; that also makes it testable with a fake.`);
  H('software', 'Test doubles, coverage and what to test', md`**Stub** returns canned answers; **mock** also checks how it was called; **fake** is a working lightweight version (in-memory database). Over-mocking makes tests pass while the real system fails.

Test **boundaries** (0, 1, max, off by one), error paths and each fixed bug. **Coverage** shows what was *run*, not what was *checked*. A **flaky** test (passes and fails at random) usually depends on time, order, shared state or the network. **Property-based testing** generates many inputs and checks a rule, such as "sorting twice equals sorting once".`);

  H('security', 'Storing passwords correctly', md`Never store the password or a fast hash of it. Store **hash(password + unique random salt)** with a deliberately **slow** algorithm (Argon2id, scrypt, bcrypt).
- The **salt** stops precomputed tables and hides that two users share a password. It is not secret.
- **Slowness** makes each guess expensive for an attacker holding a stolen database.
- A **pepper** is an extra secret kept outside the database.

Compare hashes in constant time, rate-limit logins, and offer MFA or passkeys.`);
  H('security', 'Sessions, JWT and OAuth without the fog', md`**Session:** the server stores who you are; the browser holds a random id in an ~HttpOnly; Secure; SameSite~ cookie. Easy to revoke.

**JWT:** a signed token the server can verify without a lookup. It is **signed, not encrypted** (anyone can read it) and hard to revoke, so keep it short-lived with a refresh token. Always verify the signature, algorithm, expiry and audience.

**OAuth 2.0** is about **delegated access** ("let this app read my calendar") without sharing a password: the app sends you to the provider, you approve, it receives a **code** and exchanges it for an **access token** (with PKCE for mobile and browser apps). **OpenID Connect** adds an ID token for **login**.`);
  H('appsec', 'XSS vs CSRF, and the three kinds of XSS', md`**XSS** runs the attacker's script **inside your site**, so it can do anything the user can. **Stored** (saved in your database), **reflected** (echoed from the URL), **DOM-based** (your own JavaScript inserts it unsafely). Defence: encode on output, avoid ~innerHTML~, add a CSP.

**CSRF** never reads anything: another site makes your browser **send** a request and the cookie goes along. Defence: ~SameSite~ cookies and anti-CSRF tokens. XSS defeats CSRF protection, so fix XSS first. **IDOR** (changing ~/invoice/41~ to ~42~) is the most common access-control hole: check ownership on every request.`);

  H('data-modeling', 'Slowly changing dimension type 2, worked', md`A customer moves city. Type 2 keeps both versions:

| customer_key | customer_id | city | valid_from | valid_to | current |
| --- | --- | --- | --- | --- | --- |
| 101 | C7 | Austin | 2024-01-01 | 2025-06-30 | no |
| 205 | C7 | Denver | 2025-07-01 | 9999-12-31 | yes |

The **surrogate key** (101, 205) is what fact rows store, so old sales stay with Austin. **customer_id** is the **natural key**. Fact table types: **transaction** (one row per event), **periodic snapshot** (balance per day), **accumulating snapshot** (one row per order, updated through its stages). Amounts that can be summed across every dimension are **additive**; balances are not additive over time.`);
  H('pipelines', 'Watermarks, windows and late data', md`**Event time** is when something happened; **processing time** is when you saw it. They differ (a phone offline for an hour).

Windows: **tumbling** (fixed, no overlap), **sliding** (overlapping), **session** (ends after a quiet gap). A **watermark** of "max event time seen minus 10 minutes" says: *assume older data has arrived, so close earlier windows*. Later events are dropped, sent aside, or used to correct the result. Longer waits mean more complete but slower answers.`);
  H('pipelines', 'Shuffles, skew, CDC and idempotent MERGE', md`A **shuffle** re-groups rows across machines by key (joins, group by). If one key has most rows (**skew**), one task runs for an hour while the rest sit idle. Fixes: **broadcast** the small table, **salt** the hot key into sub-keys, filter and pre-aggregate early.

**Change data capture** reads the database's transaction log and streams inserts, updates and deletes without hammering the source.

~~~sql
MERGE INTO target t USING batch b ON t.id = b.id
WHEN MATCHED AND b.updated_at > t.updated_at THEN UPDATE SET qty = b.qty, updated_at = b.updated_at
WHEN NOT MATCHED THEN INSERT (id, qty, updated_at) VALUES (b.id, b.qty, b.updated_at);
~~~

Running it twice changes nothing the second time. **Schema evolution:** adding an optional column is safe; renaming or retyping breaks consumers.`);

  H('math-stats', 'p-values and confidence intervals, precisely', md`A **p-value** of 0.03 means: *if there were truly no effect*, data at least this extreme would appear 3% of the time. It does **not** mean a 97% chance the effect is real, and says nothing about its size.

A **95% confidence interval** comes from a method that captures the true value in 95% of repeated experiments. **Type I error:** false alarm (rate α). **Type II:** missed effect (rate β); **power** = 1 − β, raised by a larger sample or effect. Test 20 useless ideas at α = 0.05 and you expect one "win": correct for it or pre-register.

**Central limit theorem:** averages of many independent samples (with finite variance) look normal even when the data is not.`);
  H('math-stats', 'Gradients, the chain rule, eigenvectors and PCA', md`The **derivative** is the slope. The **gradient** is the list of slopes, one per parameter; it points toward the steepest increase, so training steps the opposite way. The **chain rule** multiplies slopes through nested functions: if y = f(g(x)) then dy/dx = f′(g(x)) · g′(x). Backpropagation is that, applied layer by layer.

An **eigenvector** of a matrix is a direction the matrix only stretches (by the **eigenvalue**), never turns. **PCA** finds the eigenvectors of the data's covariance: the directions of greatest spread. Keeping the top few compresses the data. Scale features first.`);

  H('ml', 'Regularization: L1 vs L2 and dropout', md`Regularization penalises complexity so the model cannot just memorise.
- **L2 (ridge):** adds λ·Σw². Shrinks all weights smoothly toward zero; good when many features each matter a little.
- **L1 (lasso):** adds λ·Σ|w|. Pushes some weights to **exactly zero**, so it **selects features**. Why: its penalty has a constant pull even near zero, while L2's pull fades.
- **Dropout:** randomly switch off units during training so none is relied on alone.
- **Early stopping:** stop when validation loss starts rising.

Choose λ by validation. Scale features first, or the penalty is unfair.`);
  H('ml', 'Cross-validation, leakage and tuning honestly', md`**k-fold:** split into k parts, train on k−1, validate on the rest, rotate, average. Use **stratified** folds for imbalanced classes, **group** folds when one person has many rows, and **forward-chaining** for time series.

The **test set** is used once, at the end. If you tune against it, it is no longer a test. Put scaling, imputation and feature selection **inside** the pipeline so each fold fits them only on its own training data. A suspiciously perfect score usually means leakage: a column that would not exist at prediction time.`);
  H('ml', 'ROC, precision-recall and imbalanced classes', md`A **ROC curve** plots true-positive rate against false-positive rate across thresholds. **AUC** is the chance a random positive scores above a random negative; 0.5 is guessing.

With 0.1% positives, ROC can look great while most alerts are false, because the false-positive *rate* stays small. Use the **precision-recall** curve. Options: class weights, resampling **the training set only**, and choosing the threshold from the real costs of each error. Check **calibration** if you use the number as a probability.`);
  H('ml', 'Trees, forests, boosting and loss functions', md`A **decision tree** splits on the question that most reduces **impurity** (Gini or entropy). Deep trees overfit. **Random forest:** many trees on random samples and features, averaged: reduces **variance**. **Gradient boosting:** small trees added one after another, each fixing the current errors: reduces **bias**, needs tuning (learning rate, depth, number of trees).

**Losses:** regression uses squared error (punishes outliers) or absolute error (robust); classification uses **cross-entropy**, −log(probability given to the right answer), which punishes confident mistakes hard. **Softmax** turns scores into probabilities.`);

  H('dl-llm', 'Backpropagation and vanishing gradients', md`**Forward pass:** compute the output and loss. **Backward pass:** use the chain rule from the loss back through each layer to get how much each weight contributed. **Update:** step each weight against its gradient, in **mini-batches** (Adam adapts the step size per weight).

Multiplying many small slopes makes gradients **vanish** (early layers stop learning); large ones **explode**. Remedies: **ReLU** activations, **residual connections** (add the input back: a shortcut for the gradient), **normalization** layers, careful initialisation and **gradient clipping**. Without non-linear activations, any stack of layers collapses into one linear layer.`);
  H('dl-llm', 'Attention: queries, keys and values', md`Each token is turned into three vectors: a **query** ("what am I looking for?"), a **key** ("what do I offer?") and a **value** ("what I will pass on").

1. Score: dot product of my query with every key.
2. Scale by √d and apply **softmax**: weights that sum to 1.
3. Output: the weighted average of the values.

In "the trophy didn't fit in the suitcase because **it** was too big", the query for *it* can put weight on *trophy*. **Multi-head** attention does this several times in parallel. Since attention ignores order, **positional information** is added. In text generation a **causal mask** stops a token from seeing the future. Cost grows with length squared; a **KV cache** avoids recomputing earlier tokens.`);
  H('dl-llm', 'How an LLM is trained and tuned; sampling', md`1. **Pretraining:** predict the next token over huge text (self-supervised).
2. **Instruction tuning:** supervised examples of good responses.
3. **Preference tuning** (RLHF, DPO): learn which of two answers people prefer.

**LoRA** fine-tunes cheaply by training small add-on matrices and freezing the original weights. **Quantization** stores weights in fewer bits. **Sampling:** **greedy** takes the top token; **temperature** flattens or sharpens probabilities; **top-p** samples from the smallest set of tokens covering probability p. The model only knows its training data and what is in the context; it does not "look things up" unless given a tool.`);
  H('dl-llm', 'RAG and agent details that decide quality', md`**Chunking:** split on structure (headings, paragraphs), with a little overlap; too big dilutes, too small loses context. **Hybrid search** (keywords + embeddings) catches exact names and error codes that embeddings miss; a **reranker** reorders the top results.

Measure **retrieval** (was the right passage fetched?) separately from **answering** (is it faithful to the passage?). **Agents:** give tools clear descriptions, validate arguments, cap steps and cost, require approval for irreversible actions. **Prompt injection** has no complete fix, so limit what the agent *can* do.`);
  H('mlops', 'Drift, skew and point-in-time correctness', md`- **Data drift:** inputs change (new customer mix). Detect by comparing distributions, for example with the population stability index.
- **Concept drift:** the relationship changes (fraudsters adapt). Visible only once true outcomes arrive.
- **Training-serving skew:** same feature, different code.

**Point-in-time join:** when building training rows, use feature values **as they were at that moment**, never later ones, or you leak the future. A **model registry** records which data, code and parameters produced each version, so you can reproduce and roll back.`);

  H('theory', 'P, NP, NP-complete and reductions', md`**P:** solvable fast (polynomial time). **NP:** a proposed answer can be **checked** fast (given a filled Sudoku, verifying is easy). Every P problem is also in NP.

A **reduction** turns instances of problem A into problem B quickly, so a fast solver for B would solve A: B is **at least as hard**. **NP-complete** = in NP *and* everything in NP reduces to it (SAT, travelling salesman as a yes/no question, subset sum, graph colouring). One fast algorithm for any of them would prove P = NP.

To show your problem is hard, reduce a **known** hard problem **to yours**, not the other way round. Knapsack's DP is **pseudo-polynomial**: polynomial in the capacity's value, exponential in its number of bits.`);
  H('theory', 'Why the halting problem is unsolvable', md`Suppose ~halts(program, input)~ always answered correctly. Write ~trouble(p)~: if ~halts(p, p)~ says yes, loop forever; otherwise stop.

Now run ~trouble(trouble)~. If ~halts~ says it halts, it loops; if ~halts~ says it loops, it halts. Either way ~halts~ was wrong, so it cannot exist. Consequence: no tool can perfectly detect every infinite loop or bug; real analysers are allowed to answer "not sure" or be conservative.`);

  H('cloud-devops', 'Containers vs VMs, and Kubernetes in six words', md`A **VM** brings its own operating system on virtual hardware: strong isolation, heavier. A **container** is an ordinary process with its own view of files and network, sharing the host **kernel**: light and fast. An **image** is the read-only template; a container is a running copy.

Kubernetes: you declare the **desired state** and it keeps reality matching. **Pod** (one or more containers), **Deployment** (keeps N pods, rolls out updates), **Service** (stable address for them), **Ingress** (HTTP routing in), **ConfigMap/Secret** (settings), **liveness/readiness probes** (restart it / send it traffic).`);
  H('cloud-devops', 'SLOs and error budgets with numbers', md`A 99.9% monthly target allows 0.1% failure: about **43 minutes** of full outage in 30 days (99.99% is about 4 minutes). That allowance is the **error budget**: while some is left, ship; when it is spent, work on reliability.

Watch **percentiles**, not averages: p99 = 2 s means 1 in 100 requests is slower. A page that makes 50 backend calls will hit that slow tail often. Dependencies in series **multiply** availability: 99.9% × 99.9% = 99.8%.`);
  H('web-apis', 'Idempotency keys and cursor pagination', md`**Payment retry:** the client sends a unique ~Idempotency-Key~. The server saves key → result in the same transaction as the charge. A repeat returns the saved result instead of charging again.

**Offset pagination** (~OFFSET 10000~) reads and discards rows and skips or repeats items when data changes. **Cursor pagination** (~WHERE id > last_seen ORDER BY id LIMIT 20~) uses the index and stays stable, but cannot jump to page 500.`);
  H('linux-it', 'File descriptors, exit codes and signals', md`Every process starts with **0** stdin, **1** stdout, **2** stderr. ~cmd > out.log 2>&1~ sends both outputs to the file (order matters). Exit code **0** means success; ~$?~ shows the last one; ~a && b~ runs b only on success.

**SIGINT** (Ctrl+C) and **SIGTERM** ask politely and can be handled for clean shutdown; **SIGKILL** cannot be caught. "Address already in use": find the owner with ~lsof -i :8000~.`);
  H('data-representation', 'Two\'s complement, floats and UTF-8 by example', md`**−5 in 8 bits:** 5 is 00000101; invert to 11111010; add 1: **11111011**. The same adder then works for positive and negative numbers.

**Floats** store a binary fraction, and 0.1 has no finite binary form (like 1/3 in decimal), so tiny errors appear. Spacing widens as numbers grow: above 2⁵³ a double cannot hold every integer, which matters for large ids in JavaScript (use BigInt or strings).

**UTF-8:** ~A~ is 1 byte, ~é~ 2, ~€~ 3, most emoji 4. So byte length, ~len()~ (code points in Python, UTF-16 units in JavaScript) and visible characters can all differ.`);
  H('design-dataviz', 'Honest charts: the traps', md`A bar chart that does not start at zero exaggerates differences. Two y-axes let you manufacture any "correlation". Averages hide spread (show the distribution). **Simpson's paradox:** a trend in every group can reverse when the groups are combined, because group sizes differ; always check the split. **Survivorship bias:** looking only at what made it through.`);
  H('tradeoffs', 'How to answer a trade-off question', md`Use four moves: **requirement** ("reads outnumber writes 100 to 1 and a few seconds of staleness is fine"), **choice** ("so I add a cache"), **cost** ("which risks stale data and a stampede"), **mitigation** ("short TTL, delete on write, one-request refill"). Then say **what would change your mind** ("if balances had to be exact, I would read from the primary").`);
  H('habits', 'When you are stuck in an interview', md`Say what you know and shrink the problem: solve n = 1, 2, 3 by hand; drop one constraint; ask which **operation is repeated** and which structure makes it cheap; think about sorting first; ask whether the answer is monotonic (binary search). Narrate. A clean brute force with a clear account of its bottleneck is worth far more than silence. When given a hint, use it and say what it unlocks.`);
  H('habits', 'Learning faster: what actually works', md`- **Recall, do not reread:** close the page and explain it, then check.
- **Space it:** review after a day, three days, a week.
- **Mix topics** so you practise choosing the method, not just applying it.
- **Explain it aloud** (the Teach it back box on problem pages).
- **Write down why you missed it**, not only the right answer.`);
})();
