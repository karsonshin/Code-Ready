/* Offer Ready: a student-first path from basic machine learning to modern AI systems. */
OR.cs = OR.cs || [];
OR.cs.push({
  id: "ai-foundations",
  order: 5.5,
  tag: "CS fundamentals",
  title: "AI foundations",
  blurb: "Build a clear mental model of AI, machine learning, neural networks, backpropagation, training, evaluation, transformers and LLMs, with a worked bridge through vectors, probability, derivatives, and optimization.",
  minutes: 110,
  sections: [
    {
      id: "field-map",
      title: "AI, machine learning and the learning path",
      body: `
**Artificial intelligence (AI)** is the broad field of building systems that perform tasks people associate with perception, prediction, language or decision-making. There is no single agreed test that makes a system "intelligent." **Machine learning (ML)** is one approach within AI: instead of writing every decision as a hand-made rule, we choose a model and let an algorithm fit its parameters from examples. **Deep learning** is ML that uses neural networks with many layers. **Generative AI** produces new content, such as text, images, audio or code; it is one family of AI applications, not a synonym for all AI.

Think of the terms as nested toolboxes: AI is the largest toolbox; ML is one way of building AI; deep learning is a type of ML; an LLM is a deep-learning model trained to work with language. A chess search program can be AI without being a neural network. A spam filter can use ML without generating anything. A chatbot can combine an LLM with ordinary software, a database and safety checks.

**Why learn this in CS?** AI is software, data structures, probability, optimization, and systems working together. The same ideas you meet in functions and graphs reappear as models and computation graphs; databases and networking matter when an AI product retrieves data or calls a remote model. Learning the layers prevents vague claims like "the AI knows" from hiding where information came from or what the software actually did.

The path through this track is deliberate: examples and learning signals → models → neural-network calculations → loss and gradients → backpropagation and training → evaluation → transformers and LLM products. The existing [AI engineering track](#/cs/ai-engineering) then builds on these foundations with retrieval, tools, structured output and deployment.
`
    },
    {
      id: "data-learning",
      title: "Data and ways a model learns",
      body: `
A model learns from **examples**. Each example has an input (the information available to the system) and, in some learning setups, a target (what we want it to predict). For a house-price estimate, an input might contain floor area and location, and the target is the sale price. For an image classifier, the input is pixels and the target might be "cat." The model is not given a human explanation of the example; it receives a representation it can calculate with.

In **supervised learning**, examples have labels or target values. Classification predicts a category; regression predicts a number. In **unsupervised learning**, the goal is to find structure without supplied answer labels, such as clusters or low-dimensional representations. In **self-supervised learning**, the data supplies a prediction task automatically: for example, hide a word or token and train a model to predict it. Many language models use a next-token objective, where the next piece of text is the target. **Reinforcement learning** trains an agent through actions and reward signals over time; reward is a designed signal, not necessarily a perfect measure of what people value.

An analogy: supervised learning is practicing with an answer key; self-supervised learning is covering part of a sentence and trying to fill in the blank; reinforcement learning is learning a game by trying moves and receiving points. These are learning setups, not model architectures: a neural network can be used in several of them.

Data quality is part of the algorithm's effective behavior. Missing labels, biased samples, duplicated examples, or labels created using future information can make a model look good in a notebook and fail in real use. Knowing how examples and targets were produced is as important as knowing which model was selected.
`
    },
    {
      id: "models-parameters",
      title: "What a model is: rules, parameters and baselines",
      body: `
A **model** is a mathematical function that maps an input to a prediction. Its **architecture** describes the form of that function; its **parameters** are values the training procedure adjusts. A simple line is already a model: ` + "`prediction = weight * input + bias`" + `. The weight controls how strongly the input affects the result, and the bias shifts the line. Training searches for values that make predictions fit the examples.

For example, if a simple model estimates study time from practice problems, it might predict ` + "`hours = 0.4 * problems + 1`" + `. The coefficient ` + "`0.4`" + ` and offset ` + "`1`" + ` are parameters. This equation is not a good universal study-time model; it just makes the parts visible. A neural network is a more flexible function with many parameters and layers, not a different kind of magic.

Before reaching for a large model, create a **baseline**: a simple rule or model that gives you a reference score. For a dataset with 90% negative cases, always predicting "negative" gets 90% accuracy but may be useless for detecting fraud. A baseline can expose that immediately. Baselines also help identify whether added complexity buys a real improvement.

Do not confuse parameters with **hyperparameters**. Parameters are fitted from training data; hyperparameters are choices made around training, such as learning rate, number of layers, batch size or regularization strength. In a deployed system, parameters usually stay fixed during inference, while inputs, prompts, retrieved documents and application state can change. Keeping those boundaries clear helps locate bugs: a poor answer may come from the model, the data, the prompt, or the surrounding software.
`
    },
    {
      id: "neural-networks",
      title: "Neural networks: layers of simple computations",
      caption: "A simplified layer-by-layer view: real layers usually contain many units and connections.",
      diagram: {
        title: "A neural network's forward flow",
        nodes: [
          { id: "input", label: "Input features", kind: "client", detail: { why: "The model starts with numeric representations of the example, such as pixels or measured features." } },
          { id: "weighted", label: "Weighted sums", kind: "service", detail: { why: "Each unit combines inputs using learned weights and a bias." } },
          { id: "activation", label: "Activation", kind: "service", detail: { why: "A nonlinear activation lets stacked layers represent more than one linear transformation." } },
          { id: "output", label: "Prediction", kind: "service", detail: { why: "The final layer produces scores or another output for the task; it is not automatically a verified fact." } }
        ],
        edges: [
          { from: "input", to: "weighted", label: "values" },
          { from: "weighted", to: "activation", label: "combine" },
          { from: "activation", to: "output", label: "repeat by layer" }
        ]
      },
      body: `
A **neural network** is a function built by composing many small calculations. The name borrows an analogy from biology, but artificial neurons are not tiny human brain cells. A basic artificial neuron multiplies input values by weights, adds them, adds a bias, and passes the result through an **activation function**. A layer applies many such calculations; later layers consume the earlier layer's outputs.

Imagine several adjustable mixing boards in a row. Each first-stage board combines input signals; the next stage combines those results into more useful patterns. During training, the knobs (weights and biases) are adjusted so the final output better matches the target. **ReLU**, ` + "`max(0, x)`" + `, is a common activation: negative values become zero and positive values pass through. Other activations have different shapes and uses.

Layers matter because their composition can represent complicated relationships. A single linear calculation can only draw a straight decision boundary; multiple layers with nonlinear activations can represent much richer patterns. That flexibility is useful for speech, images and language, but it also means a network can memorize quirks in its examples and require more data, compute and careful evaluation.

The core vocabulary to keep straight: an **input feature** is information supplied to the model; a **weight** scales a connection; a **bias** shifts a unit's calculation; an **activation** adds nonlinearity; a **layer** groups computations; the **output** is the model's prediction. In deep learning, these calculations are represented as tensor operations so hardware can process many values efficiently. This links the idea of a model to both linear algebra and the architecture of GPUs.
`
    },
    {
      id: "forward-pass",
      title: "The forward pass: turning input into a prediction",
      body: `
The **forward pass** is the route an input takes through a model to produce an output. It is like following a recipe from ingredients to a finished dish: the input values enter the first layer, each layer computes and passes on intermediate values, and the final layer emits scores or a prediction. This is the basic unit of inference and is also part of training.

For a single neuron, the calculation is a weighted sum plus bias, followed by an activation. Here is a runnable miniature:

` + "```python\ninputs = [2.0, 3.0]\nweights = [0.5, -0.25]\nbias = 1.0\nz = sum(x * w for x, w in zip(inputs, weights)) + bias\noutput = max(0.0, z)  # ReLU activation\nprint(output)  # 1.25\n```" + `

Real networks repeat this pattern with many units and layers; libraries such as PyTorch handle the tensor arithmetic and track the operations needed for gradients. The forward pass does not, by itself, change the parameters. During inference, the system typically uses the current learned parameters to calculate an answer. During training, it also compares that answer with a target and calculates how the parameters should change.

This distinction helps debug systems: if a model consistently maps a specific input to an odd result, inspect preprocessing, input scaling, model architecture, and the learned parameters. If a training run makes no progress, inspect the loss and gradients in addition to the forward output. In CS terms, a forward pass is a deterministic sequence of program operations for fixed inputs and parameters, even when later sampling adds randomness to an AI system's output.
`
    },
    {
      id: "loss-gradients",
      title: "Loss, gradients and gradient descent",
      body: `
The model needs a training signal that says how far its prediction is from the target. A **loss function** turns the difference into a number: lower is better according to that chosen objective. For a numeric prediction, squared error is one option: ` + "`(prediction - target) ** 2`" + `. For classification, cross-entropy is common because it penalizes assigning low probability to the correct class. The choice of loss shapes what the model learns, so a low loss does not automatically mean the system meets the real-world goal.

A **gradient** tells us how a small change in each parameter would change the loss. Think of standing on a hill in fog: the gradient points uphill, so moving in the opposite direction can go downhill. **Gradient descent** updates parameters by subtracting a scaled gradient: ` + "`parameter = parameter - learning_rate * gradient`" + `. The learning rate controls step size. Too large can overshoot or diverge; too small can make learning very slow. Popular optimizers such as SGD with momentum and Adam modify this basic update using history or per-parameter scaling.

The loop is: make a prediction with the forward pass → calculate loss → find gradients → update parameters → repeat on more examples. An optimizer performs the update; a loss defines the objective; gradients describe local sensitivity. These are related but different jobs.

For a one-weight model ` + "`prediction = w * x`" + ` with squared loss, changing ` + "`w`" + ` changes the prediction in proportion to ` + "`x`" + `. The gradient tells us both the direction and scale of that change. In practice, libraries calculate gradients over large tensors and minibatches. Understanding the simple case helps interpret learning curves, diagnose unstable training, and see why calculus and linear algebra show up in modern AI.
`
    },
    {
      id: "backpropagation",
      title: "Backpropagation: credit assignment through a network",
      caption: "A simplified training flow. Backpropagation calculates gradients through the computation graph; the optimizer then updates parameters for a later pass.",
      diagram: {
        title: "From prediction error to parameter update",
        nodes: [
          { id: "prediction", label: "Prediction", kind: "service", detail: { why: "The forward pass produces an output using the current parameters." } },
          { id: "loss", label: "Loss", kind: "service", detail: { why: "A chosen objective compares the prediction with its target and provides a training signal." } },
          { id: "gradients", label: "Backprop gradients", kind: "service", detail: { why: "The chain rule calculates how the loss changes with each parameter; this step computes gradients but does not update weights." } },
          { id: "optimizer", label: "Optimizer update", kind: "service", detail: { why: "An optimizer uses gradients to adjust parameters. The updated model is used on a later forward pass." } }
        ],
        edges: [
          { from: "prediction", to: "loss", label: "compare with target" },
          { from: "loss", to: "gradients", label: "chain rule" },
          { from: "gradients", to: "optimizer", label: "gradient values" }
        ]
      },
      body: `
**Backpropagation** is an efficient method for calculating how the loss changes with every parameter in a layered network. It uses the **chain rule** from calculus: if one calculation feeds another, the effect of an early value on the final result is the product/sum of the local effects along the path. Backprop starts with the output error and propagates gradient information backward through the computations that produced it.

Analogy: a group project gets a final score, and the team wants to know which earlier decisions contributed to the result. Backprop sends a measured "credit or blame" signal from the final score backward through each dependency. It does not mean that the network reasons backward or changes its prediction in reverse. It is an algorithm for computing derivatives of the loss with respect to parameters.

For a one-parameter example, let ` + "`prediction = w * x`" + ` and ` + "`loss = 0.5 * (prediction - target) ** 2`" + `. The chain rule gives the gradient with respect to ` + "`w`" + ` as ` + "`(prediction - target) * x`" + `. A multilayer network applies the same principle repeatedly to all its operations. **Backprop computes gradients; an optimizer uses those gradients to update parameters.** That distinction is important: Adam is an optimizer, not another name for backpropagation.

Automatic-differentiation tools build a computation graph during the forward pass, then apply chain-rule rules to compute derivatives. This is why a tensor framework can differentiate a complex model without a programmer manually writing every derivative. Backprop can still face issues such as vanishing or exploding gradients, which influence activation choices, initialization, normalization and architecture. The concept connects calculus to the practical debugging of training: inspect gradient magnitudes when loss stalls, becomes unstable or parameters fail to learn.
`
    },
    {
      id: "vectors-and-shapes",
      title: "Math bridge: features, vectors and shapes",
      body: `
A **scalar** is one number; a **vector** is an ordered list of numbers; a **matrix** is a rectangular grid; and a **tensor** generalizes arrays to more dimensions. A row of measurements for one training example can be represented as a vector. A batch of examples can be represented as a matrix whose rows are examples and whose columns are features.

Shapes are part of the meaning. If one example has four features, its vector has four entries. A weight vector for a linear score must have a compatible length. A matrix multiplication is valid only when the inner dimensions match; otherwise the operation is undefined. Libraries report shape errors because a missing batch dimension or transposed axis often signals a real modeling mistake.

For example, if the features are [hours studied, practice tests], the vector [3, 2] records three hours and two tests. The feature order must remain consistent between training and inference, or the same number can be interpreted as a different fact.

Embeddings are vectors learned to represent tokens or other inputs. Similarity calculations compare them geometrically, but numbers do not have an intrinsic human meaning. This connects AI to linear algebra and data preprocessing: a model's output depends on how raw observations become ordered numeric features.
`
    },
    {
      id: "matrix-multiplication",
      title: "Math bridge: weighted sums and matrix multiplication",
      body: `
A neural-network layer often computes a matrix multiplication followed by a bias and an activation. For one input vector, each output is a weighted sum. For a batch, matrix operations perform many weighted sums together, which lets GPUs process them efficiently.

Take inputs [2, 3] and weights [0.5, -0.25]. Their dot product is 2 × 0.5 + 3 × -0.25 = 1 - 0.75 = 0.25. Adding bias 1 produces 1.25; applying ReLU leaves 1.25 because it is positive. If the result were -0.4, ReLU would return 0.

For multiple neurons, each neuron has its own row of weights. Stacking those rows makes a weight matrix; multiplying the input by that matrix produces all neuron scores in one operation. The bias vector is added to the result. Input and output dimensions must line up with the matrix shape.

This is the same arithmetic pattern as many graphics and scientific-computing operations. Understanding it makes neural-network code less mysterious: a layer is structured numerical computation, not a biological simulation. It also helps debug swapped axes, wrong feature counts, and unexpectedly large activations.
`
    },
    {
      id: "derivatives",
      title: "Math bridge: derivatives as local sensitivity",
      body: `
A **derivative** measures how a function's output changes for a very small change in its input. On a graph, it is the slope at a point. If a cost function rises sharply as a parameter increases, its derivative there is large and positive; if it falls as the parameter increases, the derivative is negative.

For the function f(w) = w², the derivative is 2w. At w = 3, the slope is 6: a small increase in w causes roughly six times that small change in f near that point. This is a local approximation, not a promise that the same slope holds far away.

Machine learning needs derivatives because parameters are numerical values and the loss depends on them. A gradient is the collection of derivatives for all parameters. It tells an optimizer which direction locally increases the loss; moving in the opposite direction can reduce it.

The derivative can be zero at a flat point, large at a steep point, or undefined at a corner for some functions. Deep networks use activation functions and optimization methods designed to work with these realities. The intuition links calculus to the practical question: which parameter changes would make the model's training objective better?
`
    },
    {
      id: "chain-rule",
      title: "Math bridge: the chain rule",
      body: `
The **chain rule** finds how a composition of functions changes. If y depends on u and u depends on x, then the effect of x on y is the effect of x on u multiplied by the effect of u on y. In notation, dy/dx = (dy/du)(du/dx), when the derivatives exist.

Imagine a production line: changing an early setting changes an intermediate measurement, which then changes the final output. To estimate the effect on the final result, trace the local effect through each stage. A neural network is a long composition of such stages, so the loss's sensitivity to an early weight depends on every calculation downstream.

Backpropagation applies the chain rule efficiently across the computation graph. It reuses intermediate derivatives instead of recalculating every path from scratch. This is why gradients can be computed for networks with many layers and millions of parameters.

The chain rule does not decide the right learning rate or update the weights. It computes derivatives; an optimizer uses them. Keeping the roles separate clarifies the training loop and helps diagnose failures: wrong derivatives, unstable activations, poor data scaling, and unsuitable optimizer settings are different problems.
`
    },
    {
      id: "probability-logits",
      title: "Math bridge: logits and probabilities",
      body: `
A **probability** is a value from zero to one representing uncertainty under a model, and probabilities for mutually exclusive outcomes sum to one. A classifier often produces one raw score per class. These scores are called **logits**; they can be any real numbers and are not probabilities by themselves.

The **softmax** function transforms a vector of logits into probabilities that sum to one. For example, logits [2, 1, 0] give the first class more probability than the others. Adding the same constant to every logit leaves the softmax result unchanged. Implementations commonly subtract the largest logit before exponentiation to improve numerical stability.

These are model scores, not guaranteed calibrated beliefs. A prediction of 0.9 does not automatically mean that 90% of such predictions will be correct. Calibration must be measured on representative data. A decision threshold also changes behavior: lowering it may catch more positives while increasing false alarms.

Probability helps describe uncertainty but does not remove uncertainty. Class imbalance, distribution shift, and label quality affect interpretation. This connects AI to the statistics track: ask how a score was evaluated, what population it represents, and what decision cost follows from a false positive or false negative.
`
    },
    {
      id: "cross-entropy",
      title: "Math bridge: cross-entropy and model loss",
      body: `
For a classification task, **cross-entropy loss** penalizes the model when it assigns low probability to the correct class. If the correct answer has predicted probability p, the loss for that example is -log(p). A probability near one gives a small loss; a probability near zero gives a large loss.

For example, if a model assigns 0.8 probability to the correct class, its loss is about -log(0.8), which is small. If it assigns 0.01, the loss is much larger. This encourages the model to raise the correct class's probability during training.

The loss is averaged or otherwise aggregated across examples and may include additional terms such as a regularization penalty. Training minimizes the chosen objective, not every quality we care about. A model can have low average loss yet fail on a rare group or a high-impact edge case.

Loss is different from a user-facing metric. Cross-entropy is useful for optimization; precision, recall, calibration, and task-specific evaluations help decide whether a deployed system works. Choose the loss based on the learning problem, and choose evaluation measures based on the real consequences of mistakes.
`
    },
    {
      id: "gradient-update",
      title: "Math bridge: a worked gradient update",
      body: `
Gradient descent updates a parameter by subtracting learning rate times its gradient. Suppose a parameter is 2.0, its measured gradient is 0.5, and the learning rate is 0.1. The new value is 2.0 - 0.1 × 0.5 = 1.95. A positive gradient means increasing the parameter locally increases loss, so the update moves it down.

If the gradient were -0.5, the update would be 2.0 - 0.1 × (-0.5) = 2.05. The sign matters. The learning rate controls the step size: too large can overshoot or make loss diverge; too small can make progress slow. The best setting depends on the model, data, and optimizer.

An optimizer such as SGD or Adam may use momentum, running averages, or per-parameter scaling, so its update is more involved than this simple example. The underlying idea remains: use derivative information to choose a parameter change that tends to lower the training objective.

Track training and validation curves, gradient magnitudes, and the scale of inputs. If loss becomes NaN or oscillates wildly, investigate numerical range and learning rate rather than blindly adding epochs. This worked calculation connects algebra to the parameter updates happening inside a training loop.
`
    },
    {
      id: "math-limitations",
      title: "Math bridge: approximation, uncertainty and limits",
      body: `
The math in a model is an approximation to a task, and every estimate depends on data and assumptions. A gradient describes local change near the current parameters; it does not guarantee a globally best solution. Neural-network optimization is generally non-convex, and training can reach different outcomes from different initial conditions or data orders.

Floating-point arithmetic has finite precision. Very large or very small intermediate values can overflow or underflow; subtracting nearly equal numbers can lose precision. Stable implementations use techniques such as normalized inputs, careful log-sum-exp calculations, and suitable numeric types. A model can fail because its mathematical formula is sound but its numerical implementation is unstable.

Evaluation metrics are estimates from samples. A small test set can produce noisy results; a biased sample can produce confidently wrong conclusions. Report the task, data conditions, sample size, uncertainty, and important subgroups when making claims.

Use the math to ask better questions, not to make a score look authoritative. A model's confidence is not a guarantee, and optimization only improves the objective it was given. For deeper study, the Google ML Crash Course includes refreshers on linear algebra, probability, and calculus alongside neural-network lessons.
`
    },
    {
      id: "training-loop",
      title: "The training loop: batches, epochs and validation",
      body: `
A typical training run divides examples into **batches**. For each batch, the system runs a forward pass, computes loss, uses backpropagation to find gradients, and updates parameters. One full pass through all training examples is an **epoch**. A training run may use many epochs, but more is not always better: eventually a model may start memorizing the training examples instead of learning patterns that generalize.

The **batch size** controls how many examples contribute to an update. Small batches use less memory and produce noisier gradient estimates; large batches use more memory and can make hardware more efficient, but they are not automatically better. The **learning rate** controls update size; the **optimizer** specifies update behavior. These are hyperparameters, often selected by evaluating performance on validation data rather than by looking at the final test set.

Split examples by role. **Training data** fits parameters. **Validation data** helps choose hyperparameters, checkpoints and decision thresholds. **Test data** is held back for a final estimate after choices are settled. If you repeatedly tune based on test results, the test set becomes part of the development process and no longer gives an independent estimate.

Data splitting must match the situation. For time-dependent predictions, random splitting can leak future patterns into training; use chronological splits. For multiple records belonging to one person or device, keep groups together so near-duplicates do not appear in both train and test. This is data engineering as much as machine learning: provenance, transformations and reproducibility determine whether the score means what you think it means.
`
    },
    {
      id: "generalization",
      title: "Generalization, overfitting and regularization",
      body: `
**Generalization** is a model's ability to perform on relevant new examples, not just the examples used to fit it. **Overfitting** happens when a model captures accidental details or noise in its training data. A student who memorizes one practice test's answer order may score well on that sheet but fail to solve a new version; a model can do the same with patterns that do not repeat in real use.

Compare training and validation performance over time. If training loss keeps falling while validation loss starts rising, the model may be overfitting. Common responses include collecting more representative data, simplifying the model, stopping earlier, or applying **regularization**. L2 regularization adds a penalty related to the squared size of weights; dropout randomly disables some units during training; data augmentation creates valid variations; early stopping selects a checkpoint before validation performance degrades.

In an objective such as ` + "`data_loss + lambda * penalty`" + `, ` + "`lambda`" + ` controls how much the penalty matters. Larger regularization strength can reduce overfitting but, if too large, can prevent the model from fitting useful patterns. The value is a hyperparameter selected using validation, not a magic universal constant. Other techniques sometimes use different formulas and names, so always check what the particular training objective means.

Good generalization depends on the data representing the conditions where the model will be used. A random test split from last year's traffic may not predict behavior after user habits or policies change. Monitor for **distribution shift** and test relevant slices, languages, devices and edge cases. The connection to statistics is direct: evaluation is an estimate, with uncertainty, not a guarantee of future performance.
`
    },
    {
      id: "evaluation",
      title: "Evaluate the task, not just a headline score",
      body: `
Metrics summarize behavior, but the metric must match the cost of mistakes. For binary classification, a **confusion matrix** counts true positives, false positives, true negatives and false negatives. **Precision** asks, "Of the cases called positive, how many really were?" **Recall** asks, "Of the true positive cases, how many did we find?" A fraud detector may value catching more fraud, while a medical triage tool must also carefully manage false alarms and missed cases.

**Accuracy** is the fraction of all predictions that are correct. It can mislead on imbalanced data: if one event occurs 1% of the time, predicting "no event" always yields 99% accuracy while finding none of the events. F1 combines precision and recall using their harmonic mean, but it still hides the business costs and threshold choices. For regression, mean absolute error is an interpretable average absolute miss; root mean squared error weighs large misses more strongly.

A probability score is not necessarily a well-calibrated probability. If a model says "80% confidence" across many similar cases, roughly 80% should be correct for that confidence to be calibrated. A **threshold** converts scores into decisions and changes precision/recall. Select it based on validation data and the real consequences, not because 0.5 feels natural.

For generative AI, exact-match accuracy alone is often inadequate. Build task-specific test sets; check factual support, format, latency, cost and harmful failure modes; include human review when the consequences warrant it. Report results by meaningful subgroups and include sample sizes. Metrics are instruments for decisions, not proof that a model is safe or useful.
`
    },
    {
      id: "llm-tokens",
      title: "Language models, tokens and next-token prediction",
      body: `
A **large language model (LLM)** is a neural network trained on large amounts of text or mixed data to model language. Most chat-style LLMs generate by repeatedly predicting a next **token** from the tokens already in context. A tokenizer turns text into token IDs; a token can be a whole common word, a word fragment, punctuation, or another chunk. The model calculates scores for possible next tokens, converts them to probabilities, and a decoding method chooses what comes next.

An analogy is a very advanced autocomplete trained on a vast collection of examples. That analogy explains the training objective, but not the full capability: large models can combine patterns to perform tasks, follow instructions and use supplied context. It also warns us not to treat fluent language as evidence of verified facts. The model is predicting plausible continuations, not automatically checking a source.

The **context window** is the amount of tokenized input and output a model can handle in one request. It is not the same as long-term memory. A chat application usually sends relevant conversation history again; the model's parameters do not normally update during an ordinary chat. Tokenization affects prompt length, latency and cost, and different languages or code can use tokens at different rates.

Not every generative AI system is an LLM or uses next-token prediction. Image generation may use diffusion, transformer-based methods or combinations; speech systems have their own architectures and objectives. "Generative AI" describes a broad goal, while "LLM" refers to language-focused models. This distinction helps you choose the right evaluation and architecture instead of assuming one model family solves every task.
`
    },
    {
      id: "transformers-attention",
      title: "Transformers, embeddings and attention",
      body: `
Many prominent modern LLMs use **Transformer** architectures. A token ID is mapped to an **embedding**, a vector of numbers that gives the model a trainable representation. Position information is also added because order matters. Transformer blocks repeatedly let tokens exchange information through **self-attention**, then apply feed-forward computations.

An intuitive attention analogy is a student reading a paragraph and deciding which earlier words matter for interpreting the current word. For each token, the mechanism forms **query**, **key** and **value** vectors. Similarity between a query and keys determines weights; those weights combine the values into context-sensitive representations. The names come from information retrieval: the query seeks relevant keys, whose associated values contribute information. Multiple attention heads can learn different patterns.

Attention lets a representation for "it" draw on a relevant earlier noun, but it does not guarantee that the model resolves references correctly. The surrounding network learns patterns from training data. In a basic full self-attention layer, interactions grow roughly with the square of sequence length, so long contexts can be computationally expensive. Implementations use optimizations and alternate designs to manage memory and speed.

The original Transformer paper introduced an architecture based on attention rather than recurrence. It is foundational, but architecture families continue to evolve; "all AI is a Transformer" is false. Understanding embeddings and attention connects linear algebra, data representation, parallel computing and language processing. For a deeper practical treatment of tokenization, embeddings and transformer behavior, continue to the [AI engineering track](#/cs/ai-engineering).
`
    },
    {
      id: "llm-training",
      title: "How an LLM is trained and adapted",
      body: `
Training a modern language model is a pipeline, not one button. In **pretraining**, a model is optimized on a large corpus using an objective such as predicting missing or next tokens. This teaches broad language patterns and associations. Data filtering, deduplication, licensing, quality and mixture choices matter: the model can only learn from what enters the pipeline, and training data can contain errors or bias.

A base model may then receive **post-training** to make its behavior more useful for particular interactions. **Supervised fine-tuning (SFT)** uses examples of desired inputs and responses. Preference-based methods use comparisons or rankings. **RLHF** (reinforcement learning from human feedback) is one family of approaches that uses a learned preference signal and reinforcement-learning optimization. **DPO** is a different preference-optimization method that can train directly from preference pairs without the same explicit reward-model-plus-RL loop. These methods are not interchangeable, and no single recipe is used by every model provider.

Training a model from scratch is different from fine-tuning an existing model. Fine-tuning adjusts some or all parameters using a narrower dataset; parameter-efficient methods adapt a smaller set. **Distillation** trains a smaller model to reproduce behaviors from a larger one. Retrieval-augmented generation (RAG), by contrast, supplies relevant external content at request time and need not change model weights.

Post-training can shape style and instruction-following, but preference is not truth. A polished answer may still be wrong, and alignment claims should be tested for the intended use. The vocabulary helps you ask precise questions about a model's data, objective, adaptations and limitations without assuming proprietary details that providers may not disclose.
`
    },
    {
      id: "inference-decoding",
      title: "Inference, decoding and model behavior",
      body: `
**Inference** is using a trained model to produce an output for an input. In a text-generation system, the model calculates a distribution over next tokens; a decoding strategy chooses one, appends it to the context and repeats. **Greedy decoding** always chooses the highest-scoring token. **Temperature** changes how concentrated the sampling distribution is, and methods such as top-k or top-p restrict candidate tokens. These settings influence variation, not factual reliability: low temperature does not make an answer true.

During inference, model parameters are generally fixed. The system can still change its working context by adding user messages, retrieved documents or tool results. The **KV cache** stores intermediate attention values so the model need not recompute the entire prefix for every generated token; this can reduce repeated work but consumes memory. Batching requests can improve hardware utilization while also affecting latency.

**Hallucination** is a common name for generated content that is unsupported or incorrect. A language model can produce a plausible continuation even when it lacks reliable evidence. Mitigations depend on the task: retrieve trusted sources, ask the model to cite supplied passages, validate structured output, use deterministic code for calculations, abstain when uncertain, and evaluate against representative cases. None is a universal guarantee.

A practical system distinguishes the model from the application around it. The application assembles context, authenticates users, decides which tools can be called, validates outputs, handles retries and records diagnostics. When an answer is wrong, investigate all these layers rather than blaming or praising a model in isolation. This is where foundations connect to API design, databases, security and distributed systems.
`
    },
    {
      id: "lambda-meanings",
      title: "Lambda: three names that mean different things",
      body: `
The word **lambda** appears in several parts of computing. The shared letter does not make these concepts interchangeable; identifying the context prevents confusing a programming convenience, a mathematical idea and a cloud service.

1. A **Python lambda expression** creates a small anonymous function: ` + "`lambda x: x * 2`" + ` returns a function that doubles its argument. For example, ` + "`sorted(rows, key=lambda row: row[1])`" + ` sorts rows by their second item. Python lambdas are limited to a single expression; for multi-step logic, use ` + "`def`" + ` with a descriptive name. Named functions are usually clearer when reused or tested.
2. **Lambda calculus** is a formal system for expressing computation through function abstraction and application. The expression ` + "`(lambda x: x + 1)(4)`" + ` illustrates the notation informally and evaluates to 5. The mathematical theory is important in programming-language foundations; Python's ` + "`lambda`" + ` keyword is inspired by the notation but is not a full implementation of lambda calculus.
3. **AWS Lambda** is a cloud service that runs code in response to events without you managing a server directly. It can host a small API handler that calls an AI model, but it is not a neural-network layer or a training method. Its invocation limits, pricing and features can change, so check current AWS documentation before designing around them.

You may also see the Greek letter ` + "`λ`" + ` as a regularization coefficient in a machine-learning objective. There it is just a symbol for a chosen weight, not a function. These distinctions connect AI vocabulary to functional programming, theoretical CS, optimization and cloud architecture—four related areas with different meanings.
`
    },
    {
      id: "ai-product-systems",
      title: "From a model to an AI-powered product",
      body: `
A product feature is usually a **system** around a model, not just a model call. A common flow is: authenticate the user → fetch authorized data → prepare a prompt or structured input → call a model → validate the response → present it with context and controls. The model is one component; permissions, data access, retries, rate limits, logging, UI and fallback behavior are ordinary software responsibilities.

**Retrieval-augmented generation (RAG)** searches a knowledge source for relevant passages and includes them in the model's context. A typical pipeline chunks documents, creates embeddings, retrieves candidates, optionally reranks them, and asks the model to answer from the selected material. RAG can make private or changing information available without retraining the model, but retrieval errors, stale documents and access-control mistakes can still cause failures.

**Tool calling** lets the application offer named operations such as looking up an order or running a calculation. The model can request a tool call, but application code must validate the request, enforce authorization and execute only permitted operations. A model's generated arguments are untrusted input. Never treat a claimed tool result as proof that the action occurred; use the actual program result.

When choosing between an LLM, traditional ML, search, rules or ordinary code, define the task and compare options on accuracy, latency, cost, privacy and maintainability. Use an LLM where flexible language handling is valuable; use deterministic code for exact arithmetic and invariants. This systems view helps you build a dependable feature rather than a convincing demo.
`
    },
    {
      id: "compute-deployment",
      title: "Compute, hardware and serving trade-offs",
      body: `
Neural networks perform many matrix and vector operations. **GPUs** can execute large numbers of similar arithmetic operations in parallel, which makes them useful for training and serving deep-learning models. Specialized accelerators can be designed for these workloads too. The bottleneck is not always raw arithmetic: moving tensors between memory and processors can dominate, and model weights must fit in available memory.

Training generally requires many forward and backward passes over data, so it can be compute- and memory-intensive. Inference may need less total work, but serving a large model still requires memory for weights, intermediate activations and context. **Latency** is the time to respond; **throughput** is how much work is handled over time. Batching can increase throughput but may make an individual request wait longer. The right choice depends on user expectations and traffic.

**Quantization** stores or computes values at lower numerical precision to reduce memory use and sometimes improve speed. It can change output quality, so evaluate it on the target task. Other techniques include caching, smaller models, distillation, batching and routing simple requests to cheaper components. Do not assume one technique is free or universally beneficial.

For a deployed AI feature, measure end-to-end performance, not only model benchmark scores: prompt construction, retrieval, network calls and post-processing all add cost and delay. Decide whether work happens on-device or remotely based on privacy, connectivity, hardware and maintenance needs. These trade-offs connect AI to operating systems, parallel architecture, networking, reliability and cloud economics.
`
    },
    {
      id: "responsible-ai",
      title: "Reliability, privacy and responsible use",
      body: `
AI quality includes more than average accuracy. Check how errors affect people, which groups or edge cases perform worse, what data is collected, and whether users can understand or challenge important decisions. A system can reproduce patterns in its data that disadvantage a group; an overall score can hide that. Evaluate representative slices, document limitations, and add human review where an incorrect output could cause meaningful harm.

Treat model output as untrusted data. It can contain errors, unexpected formats or text intended to manipulate a connected tool. Apply least privilege, validate schemas, separate instructions from retrieved content, and keep sensitive data out of prompts unless the service and policy permit it. Do not grant a language model direct authority to perform irreversible actions without explicit application controls.

Privacy and copyright questions depend on data source, jurisdiction, provider terms and use case. Minimize retained data, respect access controls, and consult current organizational and legal guidance rather than assuming a model provider's training or retention behavior. Monitor live systems for distribution changes, latency, failure rates and misuse; create an incident path for disabling or rolling back a feature.

**A useful mental checklist:** What exact task is the model doing? What evidence supports its output? What happens when it is wrong or unavailable? Who can see the data? Can the user correct or appeal it? These questions turn AI from a fashionable label into an engineering decision.

**Reliable next steps:** Work through the [Google ML Crash Course](https://developers.google.com/machine-learning/crash-course), including its [backpropagation lesson](https://developers.google.com/machine-learning/crash-course/neural-networks/backpropagation); use the [Hugging Face LLM Course](https://huggingface.co/learn/llm-course) for hands-on language-model concepts; read the original [Transformer paper](https://arxiv.org/abs/1706.03762) when ready for the architecture; compare [RLHF](https://arxiv.org/abs/2203.02155) with [DPO](https://arxiv.org/abs/2305.18290); and consult the [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) for system-level risk. For the distinct lambda meanings, see the [Python lambda-expression tutorial](https://docs.python.org/3/tutorial/controlflow.html#lambda-expressions), the [Stanford Encyclopedia entry on lambda calculus](https://plato.stanford.edu/entries/lambda-calculus/), and [AWS Lambda documentation](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html). Model releases and service features change quickly; learn the durable ideas here, and verify version-specific claims in current official documentation.
`
    }
  ],
  quiz: [
    { q: "Which statement best describes the relationship between AI, ML and deep learning?", choices: ["ML is one approach within AI; deep learning is a kind of ML using neural networks.", "They are three names for exactly the same thing.", "Deep learning is a rule-based method that never uses data.", "Every AI system must generate text."], answer: 0, explain: "AI is the broad field, ML is one approach, and deep learning is ML built around neural networks with multiple layers." },
    { q: "In a supervised-learning example, what is a label?", choices: ["The target answer paired with an input example.", "The model's architecture.", "The GPU used to train the model.", "A validation metric."], answer: 0, explain: "A label or target is the expected output associated with a training input, such as a category or numeric value." },
    { q: "What is a model parameter?", choices: ["A value fitted or adjusted during training, such as a weight.", "A choice like batch size that is set around training.", "A row in the test dataset.", "A source-code comment."], answer: 0, explain: "Parameters are learned values; choices such as learning rate and batch size are hyperparameters." },
    { q: "What does a forward pass do?", choices: ["Computes an output from an input using the current model parameters.", "Updates all model weights by itself.", "Splits data into train and test sets.", "Calculates a model's license."], answer: 0, explain: "A forward pass applies the model's operations to produce predictions. Training then compares predictions with targets." },
    { q: "What is the role of a loss function?", choices: ["It scores prediction error according to a chosen training objective.", "It guarantees the model is fair.", "It chooses which GPU to buy.", "It stores long-term conversation memory."], answer: 0, explain: "Loss quantifies error for optimization, but a low loss alone does not prove the real-world task is solved." },
    { q: "Which pairing is correct?", choices: ["Backpropagation computes gradients; an optimizer uses them to update parameters.", "Backpropagation updates labels; an optimizer computes the forward pass.", "Backpropagation is the test set; an optimizer is the training set.", "They are both names for the loss function."], answer: 0, explain: "Backprop applies the chain rule to calculate gradients. SGD, Adam and other optimizers use gradients for updates." },
    { q: "What is a good reason to keep a test set separate until final evaluation?", choices: ["Repeated tuning to it makes it part of development and weakens its independent estimate.", "It makes training loss decrease faster.", "It prevents the model from using parameters.", "It removes the need for validation data."], answer: 0, explain: "Use training data to fit, validation data to make choices, and preserve test data for a final estimate." },
    { q: "A dataset is 99% negative. Why might accuracy be misleading?", choices: ["Always predicting negative can score 99% while detecting no positives.", "Accuracy cannot be calculated for classifiers.", "Accuracy always equals precision.", "The model will automatically rebalance the data."], answer: 0, explain: "On imbalanced data, a trivial majority-class prediction can look strong by accuracy while failing the important minority task." },
    { q: "What is the common next-token objective for many chat-style LLMs?", choices: ["Estimate a likely next token from the tokens in the current context.", "Search the internet after every word.", "Update all model weights after each user message.", "Convert every word to a database row."], answer: 0, explain: "Many LLMs generate token by token from context; their weights normally remain fixed during an ordinary inference call." },
    { q: "What does self-attention let a Transformer compute?", choices: ["Context-dependent combinations of information from token representations.", "A guarantee that every generated statement is true.", "A permanent memory of every previous chat.", "The exact hardware price of inference."], answer: 0, explain: "Attention weights information from other token positions, but the model can still make mistakes and has no automatic persistent chat memory." },
    { q: "Which statement about Python lambda and AWS Lambda is accurate?", choices: ["Python lambda creates a small anonymous function; AWS Lambda is an event-driven cloud compute service.", "They are two names for backpropagation.", "Python lambda is a neural-network architecture.", "AWS Lambda is the formal name for all generative AI."], answer: 0, explain: "The names appear in different contexts. Python lambdas are function expressions; AWS Lambda runs code in response to events." },
    { q: "What does RAG usually add to an LLM application?", choices: ["Relevant retrieved information in the request context, without necessarily changing model weights.", "A guarantee that retrieval results are correct.", "A replacement for access-control checks.", "An automatic training run after each query."], answer: 0, explain: "RAG retrieves external content at request time and supplies it to the model; relevance, freshness and permissions still need engineering." }
  ],
  cards: [
    { id: "ai-map", front: "How do AI, ML, deep learning and LLM relate?", back: "AI is the broad field; ML is one approach within AI; deep learning is ML using neural networks; an LLM is a language-focused deep-learning model." },
    { id: "supervised", front: "What is supervised learning?", back: "Fitting a model from examples paired with target labels or values." },
    { id: "parameters", front: "Parameters vs. hyperparameters?", back: "Parameters are learned from training data. Hyperparameters such as learning rate and batch size are choices made around training." },
    { id: "neuron", front: "What does a basic artificial neuron calculate?", back: "A weighted sum of inputs plus a bias, then an activation function." },
    { id: "forward", front: "What is a forward pass?", back: "Applying the model's operations to an input to calculate a prediction; it does not itself update parameters." },
    { id: "loss", front: "What is training loss?", back: "A numerical measure of prediction error under the selected objective; low loss is not proof of real-world usefulness." },
    { id: "gradient", front: "What does a gradient tell us?", back: "How a small parameter change affects the loss; gradient descent moves parameters in the negative-gradient direction." },
    { id: "backprop", front: "What does backpropagation do?", back: "Uses the chain rule to efficiently calculate loss gradients through a layered computation graph." },
    { id: "optimizer", front: "Backpropagation vs. optimizer?", back: "Backpropagation calculates gradients. An optimizer such as SGD or Adam uses them to update parameters." },
    { id: "splits", front: "What are train, validation and test data for?", back: "Train fits parameters; validation guides choices; test is held back for a final independent performance estimate." },
    { id: "overfit", front: "What is overfitting?", back: "Fitting details or noise in training data so performance does not generalize well to new examples." },
    { id: "precision-recall", front: "Precision vs. recall?", back: "Precision: of predicted positives, how many are correct? Recall: of actual positives, how many were found?" },
    { id: "tokens", front: "What is a token in an LLM?", back: "A tokenizer-produced unit such as a word, word piece or punctuation mark; models process token IDs, not raw words." },
    { id: "attention", front: "What is self-attention for?", back: "Building context-aware token representations by weighting information from other token positions." },
    { id: "pre-post", front: "Pretraining vs. post-training?", back: "Pretraining learns broad patterns from large datasets; post-training adapts behavior using methods such as supervised fine-tuning or preference optimization." },
    { id: "lambda", front: "Name three distinct meanings of lambda in computing.", back: "Python's anonymous function expression; lambda calculus in programming-language theory; AWS Lambda, an event-driven cloud service. In ML, λ may also denote a regularization coefficient." },
    { id: "rag", front: "What does RAG do?", back: "Retrieves relevant external content and supplies it in the model's context at request time; it does not inherently retrain the model." },
    { id: "quantization", front: "What is quantization in model serving?", back: "Using lower-precision representations to reduce memory or improve speed, with possible quality trade-offs that should be measured." }
  ]
});
