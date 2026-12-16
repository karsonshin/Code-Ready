/* Offer Ready: General Education lessons for useful foundations outside the CS syllabus. */
(function () {
  var OR = (window.OR = window.OR || {});
  OR.gened = OR.gened || [];
  OR.gened.push(
    {
      id: 'math-logic',
      domain: 'Math & applied math',
      title: 'Logic, sets, functions, and proof',
      blurb: 'The language beneath algorithms: precise conditions, collections, mappings, and arguments that a result must always hold.',
      analogy: 'A proof is like checking every rule in a recipe, not just tasting one successful batch.',
      why: 'These ideas make code specifications precise. They help you reason about edge cases, prove loop invariants, understand database sets, and know whether a program works for every valid input rather than one example.',
      connects: ['topic:big-o', 'topic:graphs', 'topic:recursion', 'cs:sql-data'],
      modelAnswer: 'Logic lets us state exactly when a condition is true, sets describe collections, and functions map each input to an output. A proof shows why a claim holds for every case; induction is especially useful when a problem is built from smaller versions of itself.',
      caption: 'Induction proves a claim for a whole sequence by establishing a base case and showing each case follows from the previous one.',
      diagram: {
        title: 'The structure of an inductive proof',
        nodes: [
          { id: 'claim', label: 'Claim about n', kind: 'client', detail: { why: 'State precisely which values of n the claim covers.' } },
          { id: 'base', label: 'Prove base case', kind: 'service', detail: { why: 'Check the first allowed value directly; without it, the chain has no starting point.' } },
          { id: 'assume', label: 'Assume case k', kind: 'service', detail: { why: 'Temporarily assume the claim holds for an arbitrary allowed k.' } },
          { id: 'step', label: 'Prove case k + 1', kind: 'service', detail: { why: 'Use the assumption to establish the next case.' } },
          { id: 'all', label: 'Claim holds for all n', kind: 'external', detail: { why: 'Together, the base case and inductive step establish every later case in the sequence.' } }
        ],
        edges: [
          { from: 'claim', to: 'base' },
          { from: 'claim', to: 'assume' },
          { from: 'assume', to: 'step' },
          { from: 'base', to: 'all' },
          { from: 'step', to: 'all' }
        ]
      },
      questions: [
        { q: 'A loop invariant is most useful for which question?', choices: ['What stays true before and after each loop step?', 'How many users will open the app?', 'Which variable name is shortest?'], answer: 0, explain: 'A loop invariant is a property that remains true at a defined point in every iteration; it helps prove the loop correct.' }
      ],
      sections: [
        { id: 'logic', title: 'Logic: make conditions exact', body: 'A proposition is a statement that is either true or false. Code branches are propositions in action: `x >= 0` is true for some inputs and false for others. **AND** requires both parts to be true; **OR** needs at least one; **NOT** reverses truth. Parentheses matter because they make intent explicit.\n\nThis is more than symbolic math. When a requirements sentence says “active users who paid or are on a trial,” grouping decides whether the rule means `(active AND paid) OR trial` or `active AND (paid OR trial)`. Translate prose into a truth table or a carefully parenthesized condition before implementing it.' },
        { id: 'sets', title: 'Sets and functions: collections and mappings', body: 'A **set** is an unordered collection with no duplicates. Membership asks whether an element is present; union combines sets, intersection keeps shared members, and difference keeps members in one set but not another. A hash set turns many membership checks into expected O(1) lookups.\n\nA **function** maps an input to an output. In programming, functions can be partial (some inputs have no defined result), many-to-one, or one-to-one. Being clear about the input domain and output range helps prevent null cases, key collisions, and ambiguous APIs.' },
        { id: 'proofs', title: 'Proofs and invariants: why it always works', body: 'A proof is a chain of reasons that establishes a claim for all allowed cases. A **loop invariant** is a useful shape: show it is true before the loop, remains true after each step, and implies the answer when the loop ends.\n\n**Induction** uses the same pattern for a sequence or recursive structure: establish a base case, then show that if the claim holds for a smaller case, the next case follows. This is the reasoning behind many recurrences, tree traversals, and dynamic-programming correctness arguments.' },
        { id: 'graphs', title: 'A first look at graph thinking', body: 'A graph is a set of vertices plus edges describing relationships. A friend network, city map, prerequisite list, and web of links can all be graphs. Edges may be directed, weighted, or both.\n\nThis model lets you reuse algorithms across very different stories. Breadth-first search finds fewest-edge paths in an unweighted graph; topological sorting orders a directed acyclic dependency graph. The key skill is deciding what a “thing” and a “relationship” are in the problem.' }
      ]
    },
    {
      id: 'math-quantitative',
      domain: 'Math & applied math',
      title: 'Quantitative thinking: rates, vectors, and optimization',
      blurb: 'Use units, vectors, and simple optimization to check whether a technical answer is plausible before reaching for advanced math.',
      analogy: 'Units work like labels on ingredients: you cannot sensibly add 2 seconds to 5 kilometers.',
      why: 'Dimensional reasoning catches bugs in performance estimates, storage calculations, graphics, and physical simulations. Vectors and matrices are the compact language used by graphics, robotics, machine learning, and many scientific tools.',
      connects: ['topic:big-o', 'cs:data-science', 'cs:python-data'],
      modelAnswer: 'Quantitative reasoning keeps units attached to values, distinguishes totals from rates, and treats vectors as ordered measurements. It is a practical bridge from arithmetic to performance analysis, graphics, simulations, and data science.',
      caption: 'Keep units attached as you move from measurements to rates and vectors; use a stated objective and constraints when comparing options.',
      diagram: {
        title: 'A practical quantitative reasoning path',
        nodes: [
          { id: 'measure', label: 'Value + unit', kind: 'client', detail: { why: 'A number is incomplete without its unit, such as bytes, seconds, or requests per second.' } },
          { id: 'rate', label: 'Rate or ratio', kind: 'service', detail: { why: 'Divide compatible quantities to compare throughput, latency, or other rates.' } },
          { id: 'vector', label: 'Vector / matrix', kind: 'service', detail: { why: 'Represent ordered measurements and transformations while checking that dimensions match.' } },
          { id: 'decision', label: 'Objective + constraints', kind: 'external', detail: { why: 'Optimization compares feasible choices against a named goal rather than an undefined idea of “best.”' } }
        ],
        edges: [
          { from: 'measure', to: 'rate' },
          { from: 'rate', to: 'vector' },
          { from: 'vector', to: 'decision' }
        ]
      },
      questions: [
        { q: 'A service processes 120 requests in 30 seconds. What is its average rate?', choices: ['4 requests per second', '90 requests per second', '150 requests per second'], answer: 0, explain: 'Rate is amount divided by time: 120 / 30 = 4 requests per second.' }
      ],
      sections: [
        { id: 'units', title: 'Units and dimensional analysis', body: 'Keep the unit attached to a value: 500 **bytes**, 20 **requests/second**, 3 **milliseconds**. A rate is an amount divided by time. If a data pipeline handles 2 million rows in 10 minutes, its average rate is 200,000 rows per minute, or about 3,333 rows per second.\n\nBefore trusting an estimate, check that its units combine to the unit you want. Latency is time per operation; throughput is operations per time. They are related but are not interchangeable: a system can have high throughput while each individual request still waits a long time.' },
        { id: 'vectors', title: 'Vectors and matrices without the mystery', body: 'A **vector** is an ordered list of numbers, often used to represent position, direction, or measured features. A **matrix** is a rectangular table of numbers that can represent a transformation or a collection of vectors.\n\nIn 2D graphics, multiplying a position by a transformation matrix can rotate, scale, or move it. In machine learning, a vector can hold features for one example and a matrix can hold many examples. The operation has meaning because the dimensions line up; check the shape before multiplying.' },
        { id: 'optimization', title: 'Optimization and trade-offs', body: 'Optimization means choosing the best option according to a stated objective and constraints. “Best” is not universal: minimizing latency may increase cost; maximizing accuracy may increase false alarms; minimizing memory may increase computation.\n\nA practical method is to name the metric, list constraints, compare the feasible options, then test how sensitive the answer is to assumptions. This is the same thinking used when choosing an algorithm, sizing a system, or deciding whether a feature is worth its maintenance cost.' }
      ]
    },
    {
      id: 'stats-data',
      domain: 'Statistics & data science',
      title: 'Statistics and data literacy',
      blurb: 'Read evidence carefully: distributions, samples, uncertainty, experiments, and the difference between a useful metric and a misleading one.',
      analogy: 'A sample is a handful from a big jar: it can hint at what is inside, but only if the handful was chosen fairly.',
      why: 'Software teams make decisions from logs, experiments, and model scores. Statistical literacy helps you spot selection bias, noisy results, misleading averages, and dashboards that look certain but are not.',
      connects: ['cs:data-science', 'cs:sql-data', 'cs:data-engineering'],
      modelAnswer: 'Statistics helps us summarize data and quantify how uncertain a conclusion is. A sample only represents a population when its collection is appropriate; experiments need comparable groups, and metrics must match the decision we are making.',
      caption: 'Random assignment creates comparable groups on average; compare a pre-chosen outcome and report uncertainty as well as the estimated difference.',
      diagram: {
        title: 'The logic of a simple A/B experiment',
        nodes: [
          { id: 'eligible', label: 'Eligible participants', kind: 'client', detail: { why: 'Define who is included before the experiment so the comparison has a clear population.' } },
          { id: 'assign', label: 'Random assignment', kind: 'service', detail: { why: 'Randomly assign eligible units to alternatives to reduce systematic differences on average.' } },
          { id: 'control', label: 'Control group', kind: 'db', detail: { why: 'The control group receives the current experience or baseline.' } },
          { id: 'treatment', label: 'Treatment group', kind: 'db', detail: { why: 'The treatment group receives the change being evaluated.' } },
          { id: 'compare', label: 'Compare outcome + uncertainty', kind: 'external', detail: { why: 'Use a pre-chosen metric and an appropriate analysis; statistical significance alone does not establish practical value.' } }
        ],
        edges: [
          { from: 'eligible', to: 'assign' },
          { from: 'assign', to: 'control', label: 'random split' },
          { from: 'assign', to: 'treatment', label: 'random split' },
          { from: 'control', to: 'compare' },
          { from: 'treatment', to: 'compare' }
        ]
      },
      questions: [
        { q: 'A highly skewed income dataset has one extremely large value. Which summary is usually less pulled by that outlier?', choices: ['Median', 'Mean', 'Maximum'], answer: 0, explain: 'The median depends on rank, so one extreme value usually moves it less than the arithmetic mean.' }
      ],
      sections: [
        { id: 'summaries', title: 'Summaries: center is not spread', body: 'The **mean** is the arithmetic average; the **median** is the middle value after sorting. The mean is sensitive to extreme values, while the median is often a better description of a skewed distribution. A spread measure such as range, interquartile range, or standard deviation answers a different question from the center.\n\nAlways ask what the distribution looks like. Averages can hide long tails, separate subgroups, and rare failures. For service latency, teams often report percentiles because the slowest few requests can matter even when the average is fine.' },
        { id: 'sampling', title: 'Samples, uncertainty, and selection bias', body: 'A sample is only informative about a larger population when the sampling process gives a fair picture of it. A survey answered only by power users may not describe new users. Missing data can also be systematic: users who abandon a flow may be exactly the users absent from the completion data.\n\nA confidence interval describes a range of estimates compatible with the method and data under its assumptions; it is not a guarantee that a particular future value falls inside it. More observations can reduce random noise, but cannot repair a biased sample or a broken measurement.' },
        { id: 'experiments', title: 'A/B tests and causal claims', body: 'An A/B test randomly assigns eligible units to alternatives, then compares a pre-chosen outcome. Random assignment helps balance known and unknown factors on average, so a difference is more plausibly caused by the change.\n\nCheck that assignment and logging worked, define the metric before peeking, and include enough time to cover normal cycles. Statistical significance does not tell you whether the effect is large or valuable. Correlation in observational data can identify patterns, but by itself does not establish cause.' },
        { id: 'metrics', title: 'Metrics that match decisions', body: 'For classification, **precision** asks “of the alerts we raised, how many were correct?”; **recall** asks “of the real cases, how many did we find?” Accuracy can be misleading when one class is rare. For regression, error size matters; for ranking, the order of results matters.\n\nChoose a metric from the cost of mistakes, then choose a decision threshold from that trade-off. Keep a separate evaluation set for final checks; repeatedly tuning against it leaks information and makes the reported score optimistic.' }
      ]
    },
    {
      id: 'hardware-electrical',
      domain: 'Electrical engineering & hardware',
      title: 'How digital hardware represents and moves information',
      blurb: 'From voltage levels and logic gates to bits, CPU work, memory, caches, and storage: the physical story behind software.',
      analogy: 'A computer is like a workshop: registers are the tools in your hands, RAM is the workbench, and storage is the labeled supply room.',
      why: 'The hardware model explains why memory access, cache misses, parallelism, and data movement affect performance. It also makes binary values, overflow, and device limits less mysterious.',
      connects: ['topic:bits', 'topic:big-o', 'cs:os', 'cs:modern-infra'],
      modelAnswer: 'Digital circuits encode information with physical states that are interpreted as bits. Logic gates combine those bits; a CPU performs instructions using nearby registers and caches, while RAM and persistent storage trade speed, size, and durability.',
      caption: 'The storage hierarchy trades capacity and persistence for speed; nearby levels are smaller and faster.',
      diagram: {
        title: 'Where a CPU gets data',
        nodes: [
          { id: 'cpu', label: 'CPU computation', kind: 'client', detail: { why: 'The processor executes instructions and repeatedly needs input data.' } },
          { id: 'registers', label: 'Registers', kind: 'service', detail: { why: 'Registers hold the values a CPU is actively using; they are very small and fast.' } },
          { id: 'cache', label: 'CPU cache', kind: 'cache', detail: { why: 'Caches keep likely-to-be-reused data near the CPU, using locality to reduce average access time.' } },
          { id: 'ram', label: 'RAM', kind: 'db', detail: { why: 'RAM is larger than cache but slower and usually loses its contents when power is removed.' } },
          { id: 'storage', label: 'Persistent storage', kind: 'storage', detail: { why: 'SSDs or hard drives retain data without power but generally have higher access latency than RAM.' } }
        ],
        edges: [
          { from: 'storage', to: 'ram', label: 'load data' },
          { from: 'ram', to: 'cache', label: 'cache line' },
          { from: 'cache', to: 'registers', label: 'fetch' },
          { from: 'registers', to: 'cpu', label: 'use values' }
        ]
      },
      questions: [
        { q: 'Why is a CPU cache useful?', choices: ['It keeps recently or nearby needed data close to the CPU', 'It permanently stores every file', 'It makes every algorithm constant time'], answer: 0, explain: 'Caches reduce average access time by keeping likely-to-be-reused data near the processor; a miss still requires a slower level.' }
      ],
      sections: [
        { id: 'bits', title: 'Bits, voltage, and logic gates', body: 'A **bit** is a two-state abstraction: 0 or 1. Real circuits use voltage ranges and noise margins to interpret physical signals as those logical values; they are not perfect tiny switches with exactly two voltages.\n\nLogic gates such as AND, OR, and NOT combine bits. Larger circuits built from gates can add numbers, compare values, and store state. Binary is positional just like decimal: the place values are powers of two, so `1011₂` is 8 + 0 + 2 + 1 = 11.' },
        { id: 'cpu-memory', title: 'CPU, registers, cache, and RAM', body: 'The CPU executes instructions. **Registers** are tiny, very fast storage inside the processor. **Caches** hold copies of data that may be used again soon. **RAM** is much larger but slower than registers and caches, and it is usually volatile: power loss clears it.\n\nA cache line typically brings a nearby block of memory, not just one variable. Programs that access data close together in time or address can benefit from locality. Pointer-heavy structures may jump around memory and create more cache misses than a compact array, even when both have similar asymptotic complexity.' },
        { id: 'storage', title: 'Persistent storage and moving data', body: 'SSDs and hard drives keep data when power is off. They have different latency, throughput, and endurance characteristics from RAM. A database may acknowledge a write only after it has reached a durable log or other persistent medium, depending on its configuration.\n\nMoving data costs time and energy. Modern software performance often depends less on raw arithmetic than on fetching data from memory, storage, or a network. This is why batching, caching, compression, and locality can matter.' },
        { id: 'parallel', title: 'Parallel work and physical limits', body: 'Multiple cores can execute independent work at the same time, but shared state needs coordination. More cores do not automatically make one task faster: dependencies, synchronization, memory bandwidth, and scheduling overhead can limit speedup.\n\nAmdahl’s law gives a useful upper bound: if a fraction of work must remain serial, parallelizing the rest cannot remove that serial portion. Measure a real workload before assuming that more threads or a faster device will fix a bottleneck.' }
      ]
    },
    {
      id: 'hci-psychology',
      domain: 'HCI & psychology',
      title: 'Human-computer interaction and cognitive load',
      blurb: 'Design interfaces around what people notice, remember, understand, and can operate—not around what the implementation makes convenient.',
      analogy: 'A good interface is like a well-labeled door: you should not need a manual to guess whether it pushes or pulls.',
      why: 'Even correct software can fail users if actions are hard to discover, feedback is missing, or error recovery is confusing. HCI gives you practical tools to make software usable, accessible, and trustworthy.',
      connects: ['cs:modern-infra', 'topic:design-ds'],
      modelAnswer: 'HCI studies how people interact with technology. Interfaces work better when controls communicate their possible actions, the system gives timely feedback, memory demands stay low, and people can recover from errors.',
      caption: 'A clear interface makes each action’s result visible, helping the user decide what to do next.',
      diagram: {
        title: 'Action, feedback, and a user’s mental model',
        nodes: [
          { id: 'intent', label: 'User intent', kind: 'client', detail: { why: 'The person starts with a goal and a mental model of what the interface will do.' } },
          { id: 'action', label: 'User action', kind: 'client', detail: { why: 'A clear control makes the available action discoverable and operable.' } },
          { id: 'system', label: 'System response', kind: 'service', detail: { why: 'The application processes the action and should provide timely, accurate feedback.' } },
          { id: 'feedback', label: 'Visible feedback', kind: 'external', detail: { why: 'A saved state, progress indicator, or specific error tells the user what happened and supports recovery.' } },
          { id: 'next', label: 'Choose next step', kind: 'client', detail: { why: 'The user updates their understanding and continues, retries, or corrects the input.' } }
        ],
        edges: [
          { from: 'intent', to: 'action' },
          { from: 'action', to: 'system' },
          { from: 'system', to: 'feedback' },
          { from: 'feedback', to: 'next' }
        ]
      },
      questions: [
        { q: 'A form accepts a save action but gives no indication whether it worked. Which design principle is most clearly missing?', choices: ['Feedback about system status', 'A smaller database', 'More hidden controls'], answer: 0, explain: 'Visible feedback tells people what the system did and whether they should wait, retry, or continue.' }
      ],
      sections: [
        { id: 'models', title: 'Mental models and affordances', body: 'A **mental model** is a person’s working guess about how a system behaves. Controls should make their available actions understandable: a button looks pressable, a text field looks editable, and a disabled action explains why it cannot be used.\n\nAn **affordance** is an action an object permits; a **signifier** signals where or how to perform it. Clear labels and consistent patterns reduce guesswork. Do not rely on color alone to communicate status, because people may not perceive the colors the same way.' },
        { id: 'feedback', title: 'Feedback, errors, and recovery', body: 'After an action, show what happened. Saving can show “Saved”; a long operation can show progress; a destructive action can offer undo or ask for confirmation. Feedback should be timely and specific enough to guide the next step.\n\nPrevent common mistakes when possible, but make errors recoverable when prevention is impossible. Preserve user input after validation errors, explain the problem in plain language, and identify the field or action that needs attention.' },
        { id: 'cognitive-load', title: 'Working memory and cognitive load', body: 'People can keep only a limited amount of new information active at once. Interfaces that make users remember a code from one screen while filling another add unnecessary mental work. Prefer recognition over recall: show available choices, use meaningful defaults, and keep context visible.\n\nProgressive disclosure can keep a first view calm while still exposing advanced controls. It should not hide essential information or make common actions hard to find. Chunk related information and use clear headings so students can scan and return to a point.' },
        { id: 'accessibility', title: 'Accessibility is part of usability', body: 'Keyboard access, visible focus, readable contrast, captions, text alternatives, semantic headings, and screen-reader labels help people with different abilities and also improve resilience for everyone. Accessibility is not a special mode added after the interface is finished.\n\nTest with a keyboard, zoom the page, check reduced motion, and use automated checks as a starting point. Automated tools catch some issues, but only people can tell you whether the task itself is understandable.' }
      ]
    },
    {
      id: 'physics-computing',
      domain: 'Physics',
      title: 'Physics ideas useful in computing',
      blurb: 'Use measurement, rates, energy, and feedback to reason about sensors, simulations, graphics, and real-time systems.',
      analogy: 'A simulation is a map, not the territory: it is only trustworthy when its units, assumptions, and step size match the world it represents.',
      why: 'Physics provides the bridge from software to devices and simulations. Dimensional analysis catches unit errors; feedback systems explain how sensors and controllers react; rate limits explain frame budgets and real-time deadlines.',
      connects: ['topic:big-o', 'cs:os', 'cs:modern-infra'],
      modelAnswer: 'For computing applications, physics is often about modeling measured quantities with units, understanding rates and energy, and recognizing feedback. A simulation is an approximation whose assumptions and time step determine what it can represent.',
      caption: 'A simulation is a model: state the assumptions and units, then compare its output with observations instead of treating it as reality.',
      diagram: {
        title: 'From measurement to a checked simulation',
        nodes: [
          { id: 'measure', label: 'Measure state + units', kind: 'client', detail: { why: 'Record physical quantities with meaningful units and appropriate precision.' } },
          { id: 'model', label: 'Choose model + assumptions', kind: 'service', detail: { why: 'A model simplifies reality; assumptions define what it can represent.' } },
          { id: 'step', label: 'Choose time step', kind: 'service', detail: { why: 'The step size affects both computation cost and whether rapid changes are captured accurately.' } },
          { id: 'simulate', label: 'Run simulation', kind: 'service', detail: { why: 'The program advances modeled state according to its equations and step size.' } },
          { id: 'validate', label: 'Compare with observations', kind: 'external', detail: { why: 'Validation checks whether the modeled output matches known cases or measured data within an acceptable error.' } }
        ],
        edges: [
          { from: 'measure', to: 'model' },
          { from: 'model', to: 'step' },
          { from: 'step', to: 'simulate' },
          { from: 'simulate', to: 'validate' }
        ]
      },
      questions: [
        { q: 'A game targets 60 frames per second. About how much time is available for each frame?', choices: ['16.7 milliseconds', '60 milliseconds', '1 second'], answer: 0, explain: 'One second is 1000 ms, and 1000 / 60 is about 16.7 ms per frame.' }
      ],
      sections: [
        { id: 'measurement', title: 'Measurement and units', body: 'A measurement has a value and a unit. A sensor reading of `25` is incomplete until you know whether it means degrees Celsius, meters per second, or something else. Convert units before combining values, and keep precision appropriate to the instrument.\n\nThis matters in robotics, graphics, telemetry, and scientific code. A centimeters-versus-meters mistake can produce a result off by a factor of 100; a seconds-versus-milliseconds mistake can shift a timer by a factor of 1,000.' },
        { id: 'rates', title: 'Rates, latency, and frame budgets', body: 'A rate describes how much changes per unit of time. Frames per second is a rate; time per frame is its reciprocal. At 60 frames per second, the total frame budget is about 1/60 of a second, or 16.7 milliseconds, for input, simulation, rendering, and other work.\n\nAverages can hide slow spikes, so real-time software often cares about worst-case or high-percentile latency, not just mean latency. This connects physics-style measurement to performance engineering.' },
        { id: 'feedback', title: 'Feedback systems and sensors', body: 'A feedback system measures its output, compares it with a target, and adjusts its input. A thermostat is a simple example. A controller that reacts too slowly may lag; one that reacts too aggressively may overshoot and oscillate.\n\nThe same pattern appears in auto-scaling, rate control, and game difficulty adjustment. The measurement may be noisy or delayed, so the system needs a model of how quickly the world can change.' },
        { id: 'models', title: 'Simulation: useful approximation, not reality', body: 'A simulation advances a model in steps. Smaller time steps can represent rapid changes more accurately but require more computation. Large steps may miss collisions or make an unstable system behave unrealistically.\n\nState the assumptions, units, and time step. Validate the model against known cases or measured data. A simulation can be internally consistent and still be a poor description of reality if its assumptions do not fit the real situation.' }
      ]
    },
    {
      id: 'digital-media-games',
      domain: 'Digital media & game design',
      title: 'Digital media and game systems',
      blurb: 'Understand how pixels, sound, frame loops, controls, and feedback shape the experience a player or viewer actually gets.',
      analogy: 'A game loop is a stage crew: it checks cues, moves the set, and raises the curtain again many times each second.',
      why: 'Media and games combine algorithms with perception and timing. Knowing the basic pipeline helps you reason about file sizes, compression, frame rate, input delay, and how a small design choice changes player behavior.',
      connects: ['topic:arrays-hashing', 'topic:queues', 'cs:os'],
      modelAnswer: 'Digital media encodes images and sound as sampled data, often compressed to trade size against quality. A game loop repeatedly reads input, updates state, and renders a frame; design choices determine how responsive, legible, and fair the experience feels.',
      caption: 'This simplified image path shows how sampling and compression turn a visual scene into a storable, transmissible representation.',
      diagram: {
        title: 'From a scene to a digital image',
        nodes: [
          { id: 'scene', label: 'Visual scene', kind: 'external', detail: { why: 'The scene is continuous in the real world, while a digital image stores a finite representation.' } },
          { id: 'sample', label: 'Sample into pixels', kind: 'service', detail: { why: 'Sampling records values on a grid; resolution controls how many spatial samples are stored.' } },
          { id: 'encode', label: 'Encode color values', kind: 'service', detail: { why: 'Bit depth and color representation determine how many values each sample can express.' } },
          { id: 'compress', label: 'Compress', kind: 'service', detail: { why: 'Lossless compression preserves the exact data; lossy compression discards information to reduce size.' } },
          { id: 'file', label: 'Store or transmit', kind: 'storage', detail: { why: 'The encoded file trades storage and bandwidth against fidelity and compatibility.' } }
        ],
        edges: [
          { from: 'scene', to: 'sample' },
          { from: 'sample', to: 'encode' },
          { from: 'encode', to: 'compress' },
          { from: 'compress', to: 'file' }
        ]
      },
      questions: [
        { q: 'Which sequence best describes a simple real-time game loop?', choices: ['Read input, update game state, render a frame', 'Render once, then never read input again', 'Save the screen as text, then sort it'], answer: 0, explain: 'A basic loop samples input, advances the simulation, and draws the updated state repeatedly.' }
      ],
      sections: [
        { id: 'pixels-sound', title: 'Pixels, sampling, and compression', body: 'A raster image is a grid of pixels. An uncompressed image with width `w`, height `h`, and `b` bits per pixel needs roughly `w × h × b` bits before metadata and row padding. Audio stores samples taken at a rate; higher sample rates can represent higher frequencies, while bit depth affects quantization precision.\n\nCompression reduces storage or transmission. Lossless compression preserves the original exactly; lossy compression discards information judged less noticeable. The right choice depends on the medium and the cost of artifacts.' },
        { id: 'game-loop', title: 'The game loop and state', body: 'A simple game loop reads input, updates the game state, and renders a frame. The update step may handle movement, collision checks, timers, and rules. The render step turns state into visible pixels. Separating them makes behavior easier to test and reason about.\n\nMany games use a fixed simulation step for more stable physics and render at a variable display rate. If the machine falls behind, the design must decide whether to skip rendering, catch up, or slow down. That is a product choice as well as a performance choice.' },
        { id: 'feedback-design', title: 'Feedback, controls, and fair challenge', body: 'A player needs to understand what their input did. Animation, sound, and interface changes can confirm an action or warn about danger. Feedback that is too subtle is missed; feedback that is too noisy becomes distracting.\n\nDifficulty should come from a learnable challenge, not unclear controls or inconsistent rules. A useful design loop is: state the intended feeling, build a small prototype, observe a player trying it, and revise based on what they actually do.' },
        { id: 'loops', title: 'Game loops and motivation', body: 'A **core loop** is the repeated action pattern that gives a game its rhythm: notice a goal, act, receive feedback, and choose again. A progression loop provides longer-term goals such as unlocking abilities or finishing a level.\n\nLoops can motivate practice, but they can also pressure people into compulsive use. Ethical design makes time and rewards understandable, avoids deceptive scarcity, and lets players control notifications and spending.' }
      ]
    },
    {
      id: 'economics-finance',
      domain: 'Economics & finance',
      title: 'Economics and personal-finance foundations',
      blurb: 'Make clearer decisions with opportunity cost, incentives, compounding, inflation, and a careful comparison of compensation.',
      analogy: 'A budget is a map of trade-offs: every dollar already assigned to one job cannot also do another job.',
      why: 'Economic thinking helps explain product incentives and engineering trade-offs. Financial basics help students compare offers and understand savings, debt, taxes, and long-term costs without relying on headline numbers.',
      connects: ['cs:data-science', 'cs:data-engineering'],
      modelAnswer: 'Economics studies choices under constraints. Opportunity cost is the value of the next-best option you give up. In finance, time and compounding matter: compare cash flows over time, account for inflation and taxes, and check assumptions before treating a headline amount as take-home value.',
      caption: 'Opportunity cost is the value of the best alternative you give up—not just the money spent on the choice you made.',
      diagram: {
        title: 'Opportunity cost under a limited budget',
        nodes: [
          { id: 'budget', label: 'Limited time / money', kind: 'client', detail: { why: 'A scarce resource cannot be used for every possible goal at once.' } },
          { id: 'chosen', label: 'Choose project A', kind: 'service', detail: { why: 'The chosen option uses some of the available resource and provides its own benefit.' } },
          { id: 'alternative', label: 'Best alternative B', kind: 'service', detail: { why: 'This is the most valuable option that was not chosen.' } },
          { id: 'cost', label: 'Opportunity cost', kind: 'external', detail: { why: 'The opportunity cost is the value of the best forgone alternative, including time or non-cash resources.' } }
        ],
        edges: [
          { from: 'budget', to: 'chosen' },
          { from: 'budget', to: 'alternative' },
          { from: 'chosen', to: 'cost', label: 'decision' },
          { from: 'alternative', to: 'cost', label: 'value given up' }
        ]
      },
      questions: [
        { q: 'If you spend an evening on one project instead of your next-best alternative, what is the opportunity cost?', choices: ['The value of the best alternative you gave up', 'The total amount of money in your bank account', 'Always zero because no cash changed hands'], answer: 0, explain: 'Opportunity cost is the value of the best forgone alternative, including time or other non-cash resources.' }
      ],
      sections: [
        { id: 'tradeoffs', title: 'Scarcity, incentives, and opportunity cost', body: 'Time, money, attention, and compute are limited. An **opportunity cost** is the value of the best alternative you give up when choosing one option. It includes non-cash costs: an engineering team choosing a feature also gives up the work it could have done instead.\n\nIncentives shape behavior. A metric tied to rewards can change what people optimize for; if a team is rewarded only for sign-ups, it may ignore retention or user well-being. Ask what behavior a measure encourages, not only whether it can be counted.' },
        { id: 'marginal', title: 'Marginal thinking and trade-offs', body: 'A marginal decision compares the next unit of benefit with the next unit of cost. The first server may make a service possible; the tenth replica may only slightly improve availability while adding operational burden.\n\nThis is useful in product and technical decisions: what changes if we add one more feature, index, cache, or worker? Compare the incremental benefit with the incremental cost, including complexity and future maintenance.' },
        { id: 'compound', title: 'Interest, compounding, and inflation', body: 'Compound growth means returns can themselves earn returns. For a fixed periodic rate `r` over `n` periods, a starting amount `P` grows to `P × (1 + r)^n` when the rate and timing assumptions hold. Real loans and investments may include fees, taxes, changing rates, or different compounding conventions, so inspect the terms.\n\nInflation reduces what a fixed amount can buy over time. A nominal return is the stated return; a real return adjusts for inflation. These are concepts for understanding trade-offs, not a promise that any investment will produce a particular result.' },
        { id: 'offers', title: 'Comparing compensation and making a plan', body: 'A compensation headline may mix salary, bonus, equity, sign-on payments, and benefits. They differ in certainty, timing, taxes, and liquidity. Compare written terms, vesting schedules, location and cost of living, expected hours, benefits, and the chance that variable pay is actually earned.\n\nBuild a personal budget from take-home pay, recurring expenses, debt obligations, and savings goals. Tax rules vary by country, region, year, and individual situation; use official sources or a qualified professional for a real filing or investment decision.' }
      ]
    }
  );
})();
