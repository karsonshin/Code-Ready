/* CS Master study aids.
   OR.masterShort[id]  the 30-second version of a section
   OR.masterNeeds[id]  sections to read first (the concept map; "leads to" is the reverse)
   OR.masterAids[id]   one entry per "hard part", in the same order: [question, answer, plain words] */
(function () {
  var OR = (window.OR = window.OR || {});
  var short = (OR.masterShort = {}), needs = (OR.masterNeeds = {}), aids = (OR.masterAids = {});
  function S(id, line, first) { short[id] = line; needs[id] = first || []; }
  function A(id) { aids[id] = [].slice.call(arguments, 1); }

  S('big-o', 'Big-O is how cost grows as input grows; let the input size tell you how fast your idea must be.');
  S('languages', 'Know whether values are copied or shared, what can change, and what your language does for you.');
  S('structures', 'Pick the structure that makes your most frequent operation cheap.', ['big-o', 'languages']);
  S('algorithms', 'Sorted data means binary search; steps mean BFS; weights mean Dijkstra.', ['structures']);
  S('patterns', 'The wording of a problem points to its pattern; learn the cue, then the template.', ['algorithms']);
  S('dp-greedy', 'DP stores answers to repeated subproblems; greedy needs a proof; backtracking tries and undoes.', ['patterns']);
  S('more-algorithms', 'A few graph, string, number and bit tricks cover most of what the basics miss.', ['algorithms']);
  S('architecture', 'Memory near the CPU is fast and small, so touching data in order pays.', ['languages']);
  S('os', 'The OS shares CPU and memory: processes are isolated, threads share.', ['architecture']);
  S('concurrency', 'Threads or async for waiting, processes for computing, and protect anything shared.', ['os']);
  S('networking', 'A request is DNS, then TCP and TLS, then HTTP; each round trip costs time.', ['os']);
  S('databases', 'Model in tables, index what you search, and use transactions where correctness matters.', ['structures']);
  S('distributed', 'Scale by copying, splitting and caching, and expect the network to fail.', ['databases', 'networking']);
  S('numbers', 'About 100,000 seconds a day; memory is far faster than SSD, which is far faster than disk.', ['architecture', 'networking']);
  S('software', 'Small, testable pieces, changed safely and often.', ['languages']);
  S('git', 'Commits are snapshots, branches are movable names, and never rewrite shared history.');
  S('security', 'Authenticate, authorise, encrypt, and never trust input.', ['networking']);
  S('data-modeling', 'State the grain, then facts and dimensions: normalise to write, denormalise to read.', ['databases']);
  S('pipelines', 'Make every step safe to re-run; use batch unless fresh data is truly needed.', ['data-modeling']);
  S('math-stats', 'Averages mislead, rare events make false alarms, and correlation is not causation.');
  S('ml', 'Split the data first, beat a baseline, and watch for leakage and overfitting.', ['math-stats']);
  S('dl-llm', 'An LLM predicts the next token; give it facts by retrieval and judge it on your own tests.', ['ml']);
  S('mlops', 'A model is code, data and parameters: version all three and watch it after release.', ['ml', 'pipelines']);
  S('theory', 'Some problems are probably slow to solve, and some cannot be solved at all.', ['algorithms']);
  S('tradeoffs', 'Every choice buys something and pays something; say both.', ['distributed', 'databases']);
  S('habits', 'Clarify, try an example, brute force, improve, test, analyse.', ['patterns']);
  S('cloud-devops', 'Rent stateless compute, keep state in managed stores, automate releases, measure reliability.', ['os', 'networking']);
  S('web-apis', 'Nouns and methods over HTTP, stateless, paginated, and safe to retry.', ['networking', 'databases']);
  S('linux-it', 'Pipes, permissions, processes, and troubleshooting from the bottom layer up.', ['os']);
  S('appsec', 'Check access on the server, parameterise queries, escape output, keep secrets out of code.', ['security', 'web-apis']);
  S('data-representation', 'Everything is bits: integers overflow, floats round, text has encodings.');
  S('design-dataviz', 'Make the next step obvious and the chart honest.');

  A('big-o',
    ['Quicksort’s worst case is Θ(n²). Is “quicksort is O(n³)” true?', 'Yes. O is only a ceiling, so a looser one is still true, just unhelpful.', '“At most”, “at least” and “about exactly”. A trip can take at most 3 hours, at least 1 hour, or about 2.'],
    ['Why does doubling make appends cheap but adding 10 slots does not?', 'Doubling makes copies rarer as the array grows, so they total under n. A fixed step copies every 10 appends, which totals about n².', 'Like buying a much bigger bookshelf each time: moving is a pain, but you do it less and less often.'],
    ['What is T(n) = 2T(n/2) + n, and what does it describe?', 'O(n log n): merge sort. Each of the log n levels does n work.', 'Split a pile in two, sort each the same way, then merge. Count the work on one layer and multiply by the number of layers.']);
  A('structures',
    ['Why can’t a Python list be a dictionary key?', 'It can change, so its hash could change and the entry would be lost.', 'A coat check: your ticket number says which hook. If the number changed after you hung the coat, nobody could find it.'],
    ['For the 3 largest of a million numbers, which heap and what size?', 'A min-heap of size 3; its root is the weakest of the current winners.', 'A podium with three places: only the weakest winner needs checking against each newcomer.'],
    ['Can a Bloom filter say “not there” about something that is there?', 'No. False positives are possible, false negatives are not.', 'A bouncer with a fuzzy memory: “never seen you” is always right, “I think I have” might be wrong.'],
    ['Range sums with frequent point updates: which structure?', 'A Fenwick tree (a segment tree also works): O(log n) for both.', 'Keep subtotals for blocks, like a shop counting each shelf, so a total does not mean recounting everything.']);
  A('algorithms',
    ['In first_true, why is it hi = mid but lo = mid + 1?', 'mid passed the test so it may be the answer; if it failed it cannot be.', 'Finding the first bad page in a stack: keep a bad one as a candidate, throw away a good one and everything before it.'],
    ['Which algorithm handles negative edge weights and detects negative cycles?', 'Bellman-Ford.', 'Dijkstra assumes a road can only add time. A road that gives time back breaks that promise.'],
    ['How does Kahn’s algorithm reveal a cycle?', 'It outputs fewer nodes than exist, because nodes in a cycle never reach zero incoming edges.', 'Getting dressed: only put on what has nothing left that must go first. If everything waits on something, you are stuck.']);
  A('patterns',
    ['Why can negative numbers break a sliding window on sums?', 'Growing the window might lower the sum, so shrinking is no longer a safe response to “too big”.', 'Two people walking toward each other can skip meeting points that are provably hopeless.'],
    ['Why is a monotonic stack O(n) despite the inner while loop?', 'Each item is pushed once and popped at most once.', 'People waiting in line to spot someone taller: when a tall person arrives, everyone shorter is answered and leaves.']);
  A('dp-greedy',
    ['In 0/1 knapsack with one row, why loop weights downwards?', 'So dp[w − wt] still refers to the previous item’s row and the item is used once.', 'The state is the note you would leave yourself to carry on without remembering how you got there.'],
    ['What breaks greedy for coins {1, 3, 4} making 6?', 'Taking 4 first gives 4+1+1; 3+3 is better.', 'To fit the most meetings, take the one that frees the room soonest. Swapping it in never hurts.']);
  A('os',
    ['What is thrashing?', 'So little memory for the active processes that the machine mostly swaps pages.', 'A small desk and a big archive: if you need more papers than fit, you spend all day fetching.'],
    ['What do threads in a process share, and what is private?', 'They share the heap, globals and files; each has its own stack and registers.', 'Housemates share the kitchen but each has their own to-do list.'],
    ['Why can a garbage-collected program still leak?', 'Something still holds a reference to objects that are no longer needed.', 'A cleaner throws out only what nobody is holding. If you cling to old receipts, they stay.']);
  A('concurrency',
    ['Name the three steps inside count += 1.', 'Read, add, write.', 'Two people read “5” on a whiteboard and both write “6”. One mark is lost.'],
    ['What happens if an async function calls time.sleep(1)?', 'The whole event loop stops for a second; use await asyncio.sleep.', 'One waiter takes many tables: after ordering, they serve others instead of standing in the kitchen.'],
    ['How does lock ordering prevent deadlock?', 'Everyone acquires in the same order, so a circular wait cannot form.', 'Two people each holding one chopstick wait forever. Agree that the left one is always picked up first.']);
  A('networking',
    ['What is the difference between flow control and congestion control?', 'Flow control protects the receiver; congestion control protects the network.', 'Like a phone call that begins “can you hear me?”, “yes, can you?”, “yes” before the real talk.'],
    ['What does a certificate prove?', 'That the public key belongs to that domain, vouched for by a trusted authority.', 'Check the ID card, then agree on a secret code nobody listening can work out.'],
    ['Is CORS a way to protect your server from attackers?', 'No. It limits what other websites can read in a user’s browser.', 'HTTP/1.1 is one checkout lane, HTTP/2 is many baskets on one lane, HTTP/3 is lanes that do not block each other.'],
    ['How many usable host addresses does a /24 have?', '254.', 'Asking for directions: the local helper asks the country desk, then the city desk, then the building itself.']);
  A('databases',
    ['An index on (a, b): does it help WHERE b = 5?', 'Not as a normal lookup: the leftmost column is missing.', 'A phone book sorted by surname then first name is useless for finding everyone called Sam.'],
    ['Which anomaly is “same query, new rows”?', 'A phantom read.', 'Isolation levels are how much of other people’s half-finished work you are allowed to see.'],
    ['Where does customer_city belong?', 'In a customers table, keyed by customer_id.', 'Write each fact in exactly one place, so a change happens once.'],
    ['RANK vs DENSE_RANK after a tie for second?', 'RANK gives 4 next; DENSE_RANK gives 3.', 'A window function adds a column about your group without squashing the group into one row.']);
  A('distributed',
    ['N = 5. Are W = 3 and R = 3 enough to read the latest write?', 'Yes: 3 + 3 > 5, so every read set overlaps the write set.', 'If the phone line between two bank branches is cut, either stop serving or risk disagreeing balances.'],
    ['How many failures can 5 Raft nodes survive?', 'Two, since 3 is still a majority.', 'A committee elects a chair; a decision counts once more than half have written it down.'],
    ['Why not use hash(key) % N to shard?', 'Changing N moves almost every key.', 'Seats around a round table: a new guest only takes over from one neighbour.'],
    ['What problem does the outbox pattern solve?', 'The database write and the published event disagreeing when one of the two fails.', 'You cannot know whether your letter arrived, so send it again and have the reader ignore copies.'],
    ['What is a cache stampede?', 'Many requests miss the same expired key at once and all hit the database.', 'A token bucket is an arcade: tokens refill slowly, and you can spend a saved handful in a burst.']);
  A('software',
    ['Why does a Square subclass of Rectangle violate Liskov?', 'Code that sets width and height independently breaks with a Square.', 'Each part has one job and can be swapped without rewiring the rest.'],
    ['What does 100% coverage not tell you?', 'Whether the assertions check the right things.', 'A stub is a stand-in actor with one line; a fake is an understudy who can really perform.']);
  A('security',
    ['What does a salt protect against?', 'Precomputed tables, and seeing that two users share a password.', 'Add a unique pinch of randomness to each password and grind it slowly, so guessing is costly.'],
    ['Is a JWT’s content secret?', 'No. It is signed, not encrypted; anyone can read it.', 'A session is a cloakroom ticket; a JWT is a stamped pass; OAuth is a valet key that only starts the car.']);
  A('appsec',
    ['Which attack can XSS use to defeat CSRF tokens, and why?', 'XSS itself: its script runs inside your site, so it can read the token.', 'XSS is a forged note slipped into your house; CSRF is tricking you into posting a letter.']);
  A('data-modeling',
    ['A customer moves. Under SCD type 2, which city do last year’s sales show?', 'The old one, because fact rows store the old surrogate key.', 'Do not erase the old address; close it with an end date and add a new line.']);
  A('pipelines',
    ['What does a watermark decide?', 'When to close a window, accepting that very late events may miss it.', 'Waiting for late guests: at some point you start dinner anyway.'],
    ['One task takes an hour while the rest finish in a minute. Likely cause?', 'Data skew: one key holds most rows.', 'One checkout gets the whole coach party while the others stand idle.']);
  A('math-stats',
    ['Does p = 0.03 mean a 97% chance the effect is real?', 'No. It is the chance of data this extreme if there were no effect.', '“If nothing were going on, I would rarely see this.” That is all a p-value says.'],
    ['Which direction do you step to reduce the loss?', 'Opposite the gradient.', 'Walking downhill in fog: feel the slope under your feet and step the other way from uphill.']);
  A('ml',
    ['Which penalty sets weights to exactly zero?', 'L1 (lasso).', 'A tax on big weights. L2 shrinks everyone a bit; L1 fires the least useful.'],
    ['Where should feature scaling be fitted during cross-validation?', 'Inside each fold, on its training data only.', 'Practice papers for revision, one sealed paper for the real exam.'],
    ['With 0.1% positives, which curve should you read?', 'Precision-recall.', 'A smoke alarm that is rarely wrong per hour can still be wrong almost every time it rings, if fires are rare.'],
    ['Which of bagging (forest) and boosting mainly lowers bias?', 'Boosting.', 'A forest is many independent opinions averaged; boosting is a team where each person fixes the last one’s mistakes.']);
  A('dl-llm',
    ['What do residual connections help with?', 'Gradients reaching early layers in deep networks.', 'Blame is passed backwards layer by layer; if it fades on the way, the first layers never learn.'],
    ['What do the softmax weights in attention sum to?', '1, for each query.', 'Each word asks a question and listens most to the words that best answer it.'],
    ['What does LoRA train?', 'Small add-on matrices; the original weights stay frozen.', 'First read the whole library, then learn to follow instructions, then learn what people like.'],
    ['Why can embedding search miss an error code?', 'Exact strings carry little meaning; keyword search catches them.', 'An open-book exam: find the right page first, then answer from it.']);
  A('mlops',
    ['What is point-in-time correctness?', 'Training rows use feature values as they were then, never later ones.', 'No peeking at tomorrow’s newspaper when you practise predicting today.']);
  A('theory',
    ['To prove your problem hard, which way do you reduce?', 'From a known hard problem to yours.', 'P is quick to solve; NP is quick to check someone else’s answer.'],
    ['Why can no perfect infinite-loop detector exist?', 'A program can ask the detector about itself and do the opposite.', 'Like a note saying “this sentence is false”: any verdict contradicts itself.']);
  A('cloud-devops',
    ['What does a container share that a VM does not?', 'The host kernel.', 'A VM is a separate house; a container is a flat in a shared building.'],
    ['Two 99.9% dependencies in series give what?', 'About 99.8%.', 'An error budget is pocket money for failures: spend it on releases, stop when it is gone.']);
  A('web-apis',
    ['What should the server do on a repeated Idempotency-Key?', 'Return the saved result without doing the work again.', 'A bookmark (“after item 500”) beats “skip 500 items” when the list keeps changing.']);
  A('linux-it',
    ['Which signal cannot be caught?', 'SIGKILL.', 'Three pipes into every program: one for input, one for results, one for complaints.']);
  A('data-representation',
    ['Why is 0.1 + 0.2 not exactly 0.3?', 'Neither has a finite binary form, so tiny rounding errors add up.', 'Like writing one third in decimals: you always have to cut it off somewhere.']);
  A('design-dataviz',
    ['What is Simpson’s paradox?', 'A trend in every group reverses when the groups are combined.', 'A chart can be all true numbers and still mislead by where the axis starts.']);
  A('tradeoffs',
    ['What are the four moves?', 'Requirement, choice, cost, mitigation.', 'Say what you need, what you picked, what it costs and how you soften the cost.']);
  A('habits',
    ['Name two ways to get unstuck.', 'Solve tiny cases by hand; find the repeated operation; drop a constraint; sort first.', 'A partial, clearly explained answer beats silence.'],
    ['Why recall instead of rereading?', 'Pulling it from memory strengthens it and shows the gaps.', 'Muscles grow by lifting, not by watching someone lift.']);
})();
