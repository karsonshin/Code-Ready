/* Offer Ready: Machine learning and MLOps (CS track). Complements AI foundations (neural network basics), AI engineering (LLMs, RAG) and Data science essentials (statistics, regression, trees).
   Covers classic model choice, unsupervised learning, vision, sequences, generative models, reinforcement learning, recommenders, MLOps, drift and responsible ML. Concepts only; no product versions or benchmark rankings. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.cs = OR.cs || [];
  var md = function (s) { return s.raw[0].replace(/~/g, '`'); };
  OR.cs.push({
    id: 'machine-learning', order: 28, title: 'Machine learning and MLOps', tag: 'AI & ML', minutes: 110,
    blurb: 'The end-to-end ML workflow, picking a model, unsupervised learning, convolutional and sequence networks, generative models, reinforcement learning, recommenders, and taking models to production: serving, monitoring, drift, fairness and system-design answers.',
    sections: [
      { id: 'workflow', title: 'The ML workflow, end to end', body: md`Machine learning (ML) means a program **learns a pattern from data** instead of following hand-written rules. Real projects are mostly *not* model training. The loop is:

1. **Frame the problem.** What decision will the prediction change? Is it classification (a category), regression (a number), ranking, clustering, or generation? Define a metric tied to the business cost of mistakes.
2. **Get and understand data.** Where do labels come from, and are they trustworthy? Check missing values, duplicates, class balance and whether the data matches what you will see in production.
3. **Split honestly.** Train (fit), validation (tune) and test (final check, touched once). For time-based data split by time, not randomly.
4. **Baseline first.** A rule, the majority class or a linear model. If a complex model barely beats it, the complexity is not paying off.
5. **Train, evaluate, iterate** on features and models, using the validation set.
6. **Deploy and monitor.** The world changes; models decay (see the MLOps sections).

~~~python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score

X, y = load_breast_cancer(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, stratify=y, random_state=0)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(Xtr, ytr)
pred = model.predict(Xte)
print(round(precision_score(yte, pred), 3), round(recall_score(yte, pred), 3))   # 0.973 1.0
~~~

Putting the scaler **inside the pipeline** means it is fitted on training data only; scaling before splitting leaks test information (*data leakage*).

**Analogy:** ML is like teaching a new hire by showing past cases, then testing on cases they have never seen. If you let them see the test answers, you learn nothing about how they will do on the job.

**Trade-off and tip:** simple models are cheaper to build, explain and monitor. Move up in complexity only when the validation metric justifies it. Most failures come from bad data, a wrong metric or leakage, not from the algorithm.` },
      { id: 'choosing', title: 'Choosing a model: a decision table', body: md`There is no best model, only a best fit for your data size, data type, need for explanation and latency budget.

| Model | Learns | Strengths | Weaknesses | Reach for it when |
| --- | --- | --- | --- | --- |
| Linear / logistic regression | A weighted sum of features | Fast, explainable, strong baseline | Cannot capture complex interactions on its own | First baseline; need coefficients |
| Decision tree | If/else splits | Very interpretable | Overfits when deep | Explaining decisions to humans |
| Random forest | Many trees, averaged (bagging) | Robust, little tuning | Larger, slower than one tree | Strong default on tabular data |
| Gradient boosting | Trees built one after another, each fixing the last errors | Often the best on tabular data | More tuning; can overfit | Accuracy matters on tables |
| k-nearest neighbours | Nothing: it stores the data | Simple, no training | Slow prediction, needs scaling | Small data, quick experiments |
| SVM | The widest-margin boundary (kernels for curves) | Good on small, high-dimensional data | Scales poorly to large data | Medium data, clear margins |
| Naive Bayes | Per-feature probabilities, assuming independence | Tiny, fast, works with little data | Independence assumption is false | Text baselines |
| Neural network | Layers of learned features | Best on images, audio, text; scales with data | Needs lots of data and compute; hard to explain | Unstructured data |

**Rules of thumb:**
- **Tabular data** (rows and columns): try a linear baseline, then random forest or gradient boosting. Deep learning rarely wins here unless data is huge.
- **Images, audio, text:** neural networks, usually starting from a pretrained model.
- **Small data:** simple models with regularization; more complex models memorize.
- **Must explain every decision** (credit, medical): interpretable models or well-tested explanation tools.

**Bias–variance** frames the choice: a too-simple model has high bias (underfits); a too-flexible one has high variance (overfits). Use validation error to find the middle.

**Tip:** feature engineering (good inputs) often beats swapping algorithms. Tune **hyperparameters** (settings you choose, such as tree depth) with cross-validation, never on the test set.

**Interview angle:** when asked "which model would you use?", ask about data size, features, label quality, latency and explainability, then propose a baseline and a stronger candidate with a reason for each.` },
      { id: 'unsupervised', title: 'Unsupervised learning: clusters, components and outliers', body: md`**Unsupervised learning** finds structure in data that has **no labels**. Three jobs matter most.

**1. Clustering** groups similar points.
- **k-means:** choose k; repeat (assign each point to the nearest centre, move each centre to the mean of its points) until stable. Fast; assumes round, similar-sized clusters; needs you to pick k; results depend on the starting centres (run several starts); scale features first.
- **Hierarchical clustering:** builds a tree of merges; you cut it at a level. No k up front; slower on large data.
- **DBSCAN:** groups points in dense regions and labels isolated points as noise. Finds odd shapes and needs no k, but struggles when densities differ.

**Choosing k.** Plot the within-cluster error (*inertia*) against k and look for an "elbow" where improvement slows. For three obvious blobs this run gave:

~~~python
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
X, _ = make_blobs(n_samples=300, centers=3, random_state=0)
for k in range(1, 6):
    print(k, round(KMeans(n_clusters=k, n_init=10, random_state=0).fit(X).inertia_, 1))
# 1 1924.5   2 1010.1   3 536.4   4 448.6   5 372.2
~~~

The big drops stop after k = 3, which is the elbow. Inertia always falls as k rises, so the elbow is a judgment, not a rule.

**2. Dimensionality reduction.** **PCA** finds new axes (principal components) ordered by how much variance they capture, so you can keep the first few. Uses: visualisation, noise reduction, speed. Trade-off: the new axes are mixtures of the originals and harder to interpret.

**3. Anomaly detection** finds the unusual: points far from clusters, rare under a fitted distribution, or isolated quickly by random splits (isolation forest). Labels for anomalies are scarce, so evaluate with whatever examples you have and with human review.

**Analogy:** clustering is sorting a box of mixed buttons into piles without being told the categories.

**Pitfalls:** clusters are not guaranteed to be meaningful, since the algorithm will always return k groups. Check them against domain knowledge and stability across runs.

**Tip:** cluster *embeddings* (see the concept index) to group text or images by meaning.` },
      { id: 'metrics', title: 'Metrics, thresholds and imbalanced data', body: md`The right metric depends on the cost of each kind of mistake.

| Metric | Formula | Question it answers |
| --- | --- | --- |
| Accuracy | (TP + TN) / all | How often is it right overall? |
| Precision | TP / (TP + FP) | Of the items flagged, how many were right? |
| Recall | TP / (TP + FN) | Of the real positives, how many did we find? |
| F1 | 2PR / (P + R) | Balance of precision and recall |
| AUC | Area under the ROC curve | How well does it rank positives above negatives? |
| RMSE / MAE | Typical size of the error | How far off are number predictions? |

TP, FP, FN, TN are true/false positives/negatives from the confusion matrix.

**Imbalance.** If 1 in 1,000 transactions is fraud, a model that always says "not fraud" is 99.9% accurate and useless. Use precision, recall, F1 or precision–recall curves, and consider class weights, resampling or more positive examples.

**Thresholds.** A classifier outputs a probability; you choose the cut-off.
- Raise it: fewer flags, **higher precision, lower recall**.
- Lower it: more flags, **higher recall, lower precision**.
Pick the threshold from the business costs: missing a cancer is worse than a false alarm (favour recall); wrongly blocking a real customer is costly (favour precision).

**Calibration.** A model that says "70%" should be right about 70% of the time. Check this if the probabilities themselves drive decisions.

**Cross-validation** (k-fold) trains k times, each time testing on a different slice, and averages the results for a steadier estimate than one split. For time series use forward-chaining splits, never shuffled ones.

**Analogy:** a smoke alarm. Too sensitive (high recall, low precision) and it shrieks over toast; too insensitive and it misses the fire.

**Interview angle:** always state the metric *and* why: "For fraud I'd optimise recall at a fixed precision, because each missed fraud is expensive but analysts can only review so many alerts."` },
      { id: 'cnn', title: 'Convolutional networks and computer vision', body: md`A photo is a grid of numbers. A plain neural network would connect every pixel to every neuron, ignoring that nearby pixels belong together and that a cat is a cat wherever it appears. A **convolutional neural network (CNN)** builds those two ideas in:

- **Local filters.** A small grid of weights (a *kernel*, such as 3×3) slides across the image. At each position it multiplies and sums, producing a *feature map* that shows where a pattern appears.
- **Shared weights.** The same filter is reused everywhere, so the network needs far fewer parameters and finds a pattern wherever it is.
- **Stacking.** Early layers learn edges, middle layers textures and shapes, later layers object parts.
- **Pooling / striding** shrinks the map, keeping the strongest signals and adding small shift-tolerance.

A hand-made vertical-edge filter on a tiny image shows the idea (numpy):

~~~python
import numpy as np
img = np.array([[0,0,1,1]] * 4)           # dark left half, bright right half
f = np.array([[-1, 1], [-1, 1]])           # responds to dark-to-bright going right
out = [[(img[i:i+2, j:j+2] * f).sum() for j in range(3)] for i in range(3)]
# [[0, 2, 0], [0, 2, 0], [0, 2, 0]]   the 2s mark the edge column
~~~

A CNN **learns** such filters by backpropagation instead of you writing them.

**Typical tasks:** classification (what is in the image), detection (where, with boxes), segmentation (label every pixel), and embeddings for similarity search.

**In practice you rarely train from scratch.** Use **transfer learning**: start from a model pretrained on a huge image set, replace the final layer, and fine-tune on your data. That works with hundreds to thousands of labelled images.

**Data augmentation** (flips, crops, colour jitter) multiplies your data and reduces overfitting. Make sure augmentations keep the label true (do not flip a "6" into a "9").

**Trade-offs:** CNNs are efficient and well understood for images. Vision transformers handle long-range relationships and scale well with data and compute, and modern systems use both families.

**Analogy:** scanning a page with a small magnifying glass looking for one shape, then using the results to look for bigger shapes made from the small ones.` },
      { id: 'sequence', title: 'Sequence models: RNNs, LSTMs and why transformers won', body: md`Text, audio, sensor streams and time series are **sequences**: order matters.

**Recurrent neural network (RNN).** Reads one step at a time and carries a *hidden state* forward as memory: the output at step t depends on the input at t and the state from t−1. Problems:
- Training is **sequential**: you cannot process step 5 before step 4, so it uses hardware poorly.
- **Vanishing gradients:** the learning signal shrinks over long distances, so early parts of a long sequence are forgotten.

**LSTM and GRU** add *gates* that decide what to keep, write and forget, which eases the vanishing-gradient problem and handles longer spans. They were the standard for language and speech for years.

**Transformer.** Instead of passing state along, **attention** lets every position look directly at every other position and weigh how relevant each is. Benefits:
- **Parallel training:** all positions are processed at once, which uses GPUs well and made very large models practical.
- **Long-range links** are one step away, not hundreds.
Cost: attention compares all pairs, so compute and memory grow with the **square of the sequence length**, which is why context windows have limits and long-context methods are active work.

| | RNN / LSTM | Transformer |
| --- | --- | --- |
| Processes | Step by step | All positions at once |
| Long-range context | Weak to moderate | Strong |
| Training parallelism | Poor | Excellent |
| Cost with length n | Linear in n, but sequential | Quadratic in n |
| Typical use today | Small streaming or embedded tasks | Language models, translation, many other modalities |

**Time series** tip: begin with strong simple baselines (last value, seasonal average, linear or tree models with lag features) before reaching for deep sequence models, and validate with time-ordered splits.

**Analogy:** an RNN is reading a book while keeping notes on one sticky note; a transformer lays all pages on a table and can glance at any two at once.

See **AI foundations** and **AI engineering** for tokens, embeddings and how LLMs use these ideas.` },
      { id: 'generative', title: 'Generative models: autoencoders, GANs and diffusion', body: md`Most models so far are **discriminative**: given x, predict y. **Generative** models learn the distribution of the data itself so they can **create** new samples.

**Autoencoder.** Two networks: an *encoder* compresses the input to a small vector (the *latent* code) and a *decoder* rebuilds the input. Trained to reconstruct, it learns a compact representation. Uses: compression, denoising, anomaly detection (high reconstruction error means unusual). A **variational autoencoder (VAE)** makes the latent space smooth so you can sample new items.

**GAN (generative adversarial network).** A *generator* makes fakes from random noise; a *discriminator* tries to tell fakes from real. Each improves against the other. Strengths: sharp samples and one-pass generation. Weaknesses: unstable training, and *mode collapse* (the generator produces only a few kinds of output).

**Diffusion models.** Training adds noise to real images step by step; the model learns to **remove a little noise at each step**. To generate, start from pure noise and denoise repeatedly, optionally guided by a text prompt. Strengths: high quality, diverse and stable to train. Weakness: many steps make generation slower (methods exist to cut the number of steps).

**Autoregressive models** (large language models) generate one token at a time, each conditioned on those before it. The same idea works for images and audio when they are turned into tokens.

| Family | How it generates | Main strength | Main weakness |
| --- | --- | --- | --- |
| VAE | Decode a sampled latent | Smooth, structured latent space | Often blurrier output |
| GAN | Generator network, one pass | Fast, sharp | Unstable training, mode collapse |
| Diffusion | Iterative denoising | Quality and diversity | Slower sampling |
| Autoregressive | Next-token prediction | Flexible, scales well | Sequential generation |

**Evaluating generation is hard.** Automatic scores correlate only loosely with human judgment, so include human review and task-based tests.

**Cautions:** generated content can be wrong, biased or plagiarised, and there are privacy and copyright questions. Disclose and filter appropriately.

**Analogy:** diffusion is a sculptor revealing a statue from rough stone one careful pass at a time; a GAN is a forger and a detective sharpening each other.` },
      { id: 'rl', title: 'Reinforcement learning basics', body: md`In **reinforcement learning (RL)** an **agent** acts in an **environment**. At each step it observes a **state**, picks an **action**, receives a **reward** and lands in a new state. The goal is a **policy** (a way of choosing actions) that maximises the **total reward over time**.

Key ideas:
- **Return and discount.** Future reward counts less than immediate reward, by a discount factor γ between 0 and 1.
- **Value.** V(s) is the expected return from a state under a policy; Q(s, a) is the expected return from taking action a in s.
- **Exploration vs exploitation.** Try new actions to learn, or use what looks best now? A common simple rule is *ε-greedy*: with probability ε act randomly, otherwise take the best known action.

**Q-learning** learns Q from experience with one update rule:

~~~python
# after taking action a in state s, seeing reward r and next state s2
Q[s][a] += alpha * (r + gamma * max(Q[s2]) - Q[s][a])
~~~

alpha is the learning rate. The term in brackets is the **error** between what was predicted and what was just observed. **Deep RL** replaces the table with a neural network so states can be large (such as screen pixels).

**Families:** *value-based* (learn Q, act greedily), *policy-gradient* (adjust the policy directly), *actor–critic* (both), and *model-based* (learn a model of the environment and plan with it).

**Why it is hard:** rewards are often sparse and delayed (credit assignment: which earlier action caused the result?), training is data-hungry and unstable, and agents can exploit loopholes in the reward ("reward hacking").

**Where it is used:** games, robotics and control, resource scheduling and, in language models, **RLHF** (reinforcement learning from human feedback) to align outputs with human preferences.

| | Supervised | Reinforcement |
| --- | --- | --- |
| Feedback | The correct answer for each example | A reward, often delayed |
| Data | Fixed dataset | Generated by the agent's own actions |
| Main challenge | Labels | Exploration and credit assignment |

**Analogy:** training a dog with treats: it is never told the correct action, only whether the outcome earned a reward.

**Tip:** if you can frame a problem as supervised learning with logged decisions, that is almost always simpler and safer than RL.` },
      { id: 'recsys', title: 'Recommender systems', body: md`A **recommender** suggests items a user is likely to want. Two core approaches, usually combined:

**Content-based:** recommend items similar to ones the user liked, using item features (genre, text embeddings). Needs no other users, so it handles new users with some history and niche items, but tends to recommend more of the same.

**Collaborative filtering:** use patterns across **many users**: people who liked what you liked also liked X. No item features required, but it struggles with the **cold start** (a brand-new user or item has no history).

A tiny item-based example: rows are users, columns are items, entries are ratings (0 = not rated).

~~~python
import numpy as np
R = np.array([[5,4,0,1],[4,5,1,0],[0,1,5,4],[1,0,4,5]], float)
def cos(a, b): return a @ b / np.sqrt((a @ a) * (b @ b))
print([round(cos(R[:, 0], R[:, j]), 2) for j in range(4)])   # [1.0, 0.95, 0.19, 0.24]
~~~

Item 1 is very similar to item 0 (0.95) because the same users like both, so someone who liked item 0 should be shown item 1.

**Matrix factorization** compresses the user–item matrix into small user and item vectors; their dot product predicts a rating. Modern systems use neural networks and embeddings for the same purpose.

**Production pattern:** two stages. **Candidate generation** quickly narrows millions of items to hundreds (approximate nearest neighbour search over embeddings). A **ranking model** scores those with richer features, then business rules adjust the final list (diversity, freshness, policies).

**Evaluation:**
- *Offline:* precision@k, recall@k, NDCG (rewards putting relevant items near the top).
- *Online:* A/B tests on real behaviour such as clicks and retention. Offline gains do not always translate.

**Pitfalls:** feedback loops (recommending what is popular makes it more popular), popularity bias, filter bubbles, and optimising clicks at the expense of long-term satisfaction. Log what was shown, not just what was clicked, to correct for position bias.

**Analogy:** a friend with a good memory of everyone's taste: "people like you enjoyed this".` },
      { id: 'mlops', title: 'MLOps: from notebook to production', body: md`**MLOps** is the set of practices for running ML reliably, borrowing from DevOps. A model is **code plus data plus parameters**, and all three change, so all three need versioning.

**Building blocks**
- **Data and feature pipelines:** reproducible, tested jobs. A **feature store** serves the same feature definitions to training and to live prediction, preventing *training–serving skew* (data prepared one way in training, another in production).
- **Experiment tracking:** record code version, data version, parameters and metrics for every run so results can be reproduced and compared.
- **Model registry:** versioned models with stages (staging, production) and approvals.
- **Automated training pipeline:** data checks, train, evaluate against a threshold *and* against the current production model, then register.
- **CI/CD for ML:** tests for code *and* data, plus automated model-quality gates.

**Serving patterns**

| Pattern | How | Good for | Cost |
| --- | --- | --- | --- |
| Batch | Score many rows on a schedule, store results | Nightly recommendations, risk scores | Cheap, but stale |
| Online (real-time) | A service answers each request | Fraud checks, search ranking | Latency and uptime requirements |
| Streaming | Score events as they flow | Alerts on live events | More complex infrastructure |
| On-device / edge | Run inside the app | Privacy, offline use | Small models only |

**Safe release techniques:** *shadow mode* (run the new model silently and compare), *canary* (a small share of traffic), *A/B test*, and quick **rollback**. Keep the previous model ready.

**Latency and cost tools:** batching requests, caching repeated predictions, smaller or **quantized** models (fewer bits per weight), distillation (train a small model to imitate a large one), and autoscaling.

**Tip:** start with the simplest pipeline that is reproducible: scripts in version control, a tracked dataset snapshot, a scheduled batch job. Add a registry and feature store when a second model or team makes the pain real.

**Analogy:** DevOps is a restaurant's kitchen process; MLOps adds that the ingredients (data) change daily and can spoil.` },
      { id: 'monitoring', title: 'Monitoring and drift', body: md`A deployed model starts decaying the day it ships, because the world keeps moving. Without monitoring you find out from angry users.

**Kinds of change**
- **Data drift (covariate shift):** the inputs change (a new customer segment, a new sensor, a changed upstream format).
- **Concept drift:** the relationship between inputs and the right answer changes (fraudsters adapt; a pandemic changes buying patterns).
- **Label shift:** the share of each class changes.
- **Pipeline breakage:** a missing field, a unit change, or a value that is silently null. The most common real cause.

**What to monitor**
1. **System health:** latency, errors, throughput, cost.
2. **Input data quality:** missing rates, ranges, categories never seen before, and distribution distance versus the training data (for example population stability index or a statistical test).
3. **Prediction distribution:** has the share of "high risk" suddenly changed?
4. **Outcome quality:** the real metric, once true labels arrive. Labels often come late (a loan defaults months later), so use proxies and delayed evaluation.

**Responding**
- Alert with sensible thresholds (avoid alert fatigue), investigate the pipeline first, then the model.
- **Retrain** on a schedule or when drift triggers, then evaluate against the current model before replacing it.
- Keep a rollback path and a fallback (a simple rule or the previous model).

**Feedback loops:** if the model's decisions change future data (it denies loans, so you never see who would have repaid), later training data is biased. Consider exploration traffic or holdout groups.

**Skew vs drift:** *training–serving skew* appears immediately because training and serving handle data differently; *drift* appears gradually because the world changed. Different causes, different fixes.

**Analogy:** a map that was accurate when printed. Roads change; you need a way to notice and reprint.

**Interview tip:** when asked "how do you know the model is still good?", list input monitoring, output monitoring, delayed ground truth and a retraining plan.` },
      { id: 'responsible', title: 'Fairness, explainability and privacy', body: md`Models learn from historical data, so they can copy and amplify its problems. Treating this as engineering, not an afterthought, is part of the job.

**Where bias comes from**
- **Sampling:** some groups are under-represented in the data.
- **Labels:** past human decisions were biased, and the model learns to imitate them.
- **Proxies:** removing a sensitive column does not help if other features (postcode) stand in for it.
- **Measurement and feedback loops:** the data reflects who was observed or served.

**Measure it.** Compare error rates (false positives, false negatives) and outcomes across groups. Different fairness definitions (equal selection rates, equal error rates, calibration within groups) can **conflict**, so choose with stakeholders and document why. There is no single score that proves "fair".

**Explainability**
- *Interpretable by design:* linear models, small trees, rule lists.
- *Post-hoc explanations:* feature importance, partial dependence plots, local methods such as SHAP or LIME, which approximate why one prediction happened. They explain the model, not the real world, and can mislead if over-trusted.
- Explanations matter most for high-stakes decisions and for debugging (spotting that a model keys on a watermark rather than the object).

**Privacy and security**
- Collect the minimum, protect and delete on schedule, and respect consent and regulation.
- Models can **memorise** training data; large models may reproduce fragments. Techniques include differential privacy and careful data curation.
- **Adversarial inputs** (tiny perturbations that flip a prediction) and **prompt injection** for language-model apps are real attack surfaces; see AI engineering.

**Documentation:** write down what the model is for, what data it used, how it was evaluated (including by subgroup), its known limits and who owns it (sometimes called a model card).

**Human oversight:** for consequential decisions, keep a person in the loop, give a way to appeal and monitor outcomes after launch.

**Tip:** raise these in interviews by tying them to a concrete risk: "I'd check the false-negative rate by group before launch."` },
      { id: 'design', title: 'Designing an ML system: an interview framework', body: md`Questions such as "design a fraud detector" or "design a recommendation feed" reward a clear, repeatable structure. Use these steps and say them aloud.

1. **Clarify the goal and constraints.** What decision does it support? Who are the users? Scale (requests per second, items), latency budget, and the cost of each type of error.
2. **Define success.** A business metric (revenue, fraud loss) and a model metric (precision at a fixed recall). Name the guardrails (no more than X false blocks).
3. **Data.** Sources, labels (how, how delayed, how noisy), features (and which are available *at prediction time*), volume, privacy. Watch for leakage.
4. **Baseline.** A rule or simple model, so you can show lift.
5. **Model.** Pick based on data type and needs (the decision table earlier). Mention a second-stage idea if useful (candidate generation then ranking).
6. **Evaluation.** Offline split strategy (time-based if the data is temporal), metrics, then online A/B test.
7. **Serving.** Batch, online or streaming; latency, caching, fallbacks; feature freshness.
8. **Monitoring and iteration.** Drift, delayed labels, retraining cadence, rollback.
9. **Risks.** Bias, feedback loops, abuse, privacy.

**Worked sketch: card fraud**
- *Goal:* block fraudulent payments without annoying real customers. Labels arrive late (chargebacks), and fraud is rare (heavy imbalance).
- *Features:* amount, merchant, time since last transaction, distance from the usual location, device. Aggregates like "spend in the last hour" need a real-time feature store.
- *Model:* gradient boosting for fast, strong tabular predictions; a rules layer for known patterns.
- *Decision:* a threshold with three outcomes: approve, step-up verification, decline.
- *Evaluation:* precision–recall at the operating point; time-based splits; shadow mode before launch.
- *Monitoring:* drift in features, alert volume, chargeback rate; frequent retraining because attackers adapt.

**Trade-offs to voice:** accuracy versus latency, complexity versus maintainability, freshness versus cost, and precision versus recall in terms of dollars and user experience.

**Tip:** state assumptions, start simple, and say what you would build second. Interviewers care about reasoning more than naming exotic models.` }
    ],
    quiz: [
      { kind: 'concept', q: 'Why should a feature scaler be placed inside the training pipeline rather than fitted on the whole dataset first?', choices: ['Fitting it on all data leaks information from the test set into training', 'Scaling only works on training data', 'It makes the model train faster', 'Scalers cannot be applied to the test set'], answer: 0, explain: 'A scaler fitted on all data uses test-set statistics, which is data leakage. In a pipeline it is fitted on the training data only and then applied to the test data.' },
      { kind: 'concept', q: 'In k-means, what does the "elbow" in the inertia plot suggest?', choices: ['A reasonable number of clusters, where extra clusters stop helping much', 'The exact true number of clusters', 'The model has converged', 'The data contains outliers'], answer: 0, explain: 'Inertia always decreases as k grows. The elbow is where the gain slows sharply, a judgment call for choosing k, not proof.' },
      { kind: 'concept', q: 'A model flags fraud. Raising its decision threshold will most likely…', choices: ['Increase precision and decrease recall', 'Increase recall and decrease precision', 'Increase both', 'Change neither'], answer: 0, explain: 'A higher threshold flags fewer items, so the ones flagged are more often right (precision up) but more real cases are missed (recall down).' },
      { kind: 'concept', q: 'Only 0.1% of transactions are fraud. A model that always predicts "not fraud" has 99.9% accuracy. What does this show?', choices: ['Accuracy is misleading on imbalanced data', 'The model is excellent', 'Recall is 100%', 'The classes are balanced'], answer: 0, explain: 'The model never finds any fraud (recall 0). Use precision, recall, F1 or precision–recall curves instead.' },
      { kind: 'concept', q: 'What two ideas make a CNN efficient for images?', choices: ['Local filters and shared weights', 'Recurrent state and gates', 'Attention over all positions and positional encoding', 'Large lookup tables and hashing'], answer: 0, explain: 'A small filter slides across the image (local patterns) and the same weights are reused at every position, so far fewer parameters are needed.' },
      { kind: 'concept', q: 'What is a main weakness of vanilla RNNs that LSTMs and transformers address?', choices: ['Vanishing gradients and difficulty with long-range dependencies', 'They cannot process text', 'They need labels for every word', 'They cannot be trained with gradient descent'], answer: 0, explain: 'The learning signal fades over long sequences. LSTM gates help; transformers connect any two positions directly through attention.' },
      { kind: 'complexity', q: 'How does the cost of transformer self-attention grow with sequence length n?', choices: ['Quadratically, roughly n²', 'Linearly, n', 'Logarithmically, log n', 'It does not depend on n'], answer: 0, explain: 'Every position is compared with every other, so compute and memory grow with the square of the length, one reason context windows are limited.' },
      { kind: 'concept', q: 'Which generative family is trained by pitting two networks against each other?', choices: ['GAN', 'Diffusion model', 'Autoregressive language model', 'k-means'], answer: 0, explain: 'A GAN trains a generator against a discriminator. Diffusion models learn to remove noise step by step.' },
      { kind: 'concept', q: 'In reinforcement learning, what is the exploration–exploitation trade-off?', choices: ['Trying new actions to learn versus using the best action known so far', 'Training versus testing data', 'Speed versus memory', 'Precision versus recall'], answer: 0, explain: 'An agent that only exploits may never discover better actions; one that only explores never profits from what it knows. ε-greedy mixes both.' },
      { kind: 'concept', q: 'A new user has no history. Which recommender weakness is this?', choices: ['The cold-start problem', 'Mode collapse', 'Vanishing gradients', 'Data leakage'], answer: 0, explain: 'Collaborative filtering needs interaction history. For new users or items, use content features, popularity or a quick onboarding questionnaire.' },
      { kind: 'concept', q: 'A model performed well at launch but is now worse, and the input distributions have shifted. What is this called?', choices: ['Data drift', 'Training–serving skew', 'Overfitting', 'Underfitting'], answer: 0, explain: 'Data drift is a gradual change in inputs after deployment. Skew would show up from the start because training and serving prepare data differently.' },
      { kind: 'concept', q: 'What problem does a feature store mainly help prevent?', choices: ['Training–serving skew', 'Vanishing gradients', 'Exploding costs of labels', 'Mode collapse'], answer: 0, explain: 'It provides the same feature definitions to training and to live prediction, so the model sees consistently prepared inputs.' },
      { kind: 'pattern', q: 'You want to try a new model on live traffic with no risk to users. Which technique fits best first?', choices: ['Shadow mode: run it silently and compare its outputs', 'Replace the old model for everyone', 'Retrain on the test set', 'Turn off monitoring'], answer: 0, explain: 'Shadow mode scores real requests without acting on them, so you can compare against the production model safely before a canary or A/B test.' },
      { kind: 'concept', q: 'Why is removing the "gender" column not enough to make a model fair?', choices: ['Other features can act as proxies for it', 'Models cannot use categorical data', 'Fairness only depends on the learning rate', 'Removing it always lowers accuracy'], answer: 0, explain: 'Features like postcode or purchase history can correlate with sensitive attributes, so bias can persist. Measure outcomes by group.' }
    ],
    cards: [
      { id: 'ml-def', front: 'What is machine learning?', back: 'A program learning patterns from data to make predictions, instead of following hand-written rules.' },
      { id: 'workflow', front: 'The ML workflow in order?', back: 'Frame the problem, understand the data, split honestly, baseline, train and evaluate, deploy, monitor.' },
      { id: 'baseline', front: 'Why start with a baseline?', back: 'It shows whether a complex model adds real lift, and it is cheap to build, explain and monitor.' },
      { id: 'leakage-pipe', front: 'How do pipelines prevent leakage?', back: 'Preprocessing steps are fitted on training data only, then applied to validation and test data.' },
      { id: 'tabular', front: 'Best first models for tabular data?', back: 'A linear baseline, then random forest or gradient boosting. Deep learning rarely wins on tables unless data is huge.' },
      { id: 'forest-vs-boost', front: 'Random forest vs gradient boosting?', back: 'Forest averages many independent trees (reduces variance); boosting builds trees in sequence, each fixing the last errors (often more accurate, needs tuning).' },
      { id: 'kmeans-how', front: 'How does k-means work?', back: 'Assign each point to its nearest centre, move each centre to the mean of its points, repeat until stable. You choose k.' },
      { id: 'elbow', front: 'What is the elbow method?', back: 'Plot inertia against k and choose the k where improvement slows sharply. It is a judgment, not proof.' },
      { id: 'dbscan', front: 'What is special about DBSCAN?', back: 'It groups dense regions, finds odd shapes, marks outliers as noise and needs no k, but struggles with varied densities.' },
      { id: 'pca-what', front: 'What does PCA do?', back: 'Finds new axes capturing the most variance so you can keep fewer dimensions, at the cost of interpretability.' },
      { id: 'threshold', front: 'Effect of raising a classification threshold?', back: 'Fewer flags: precision rises, recall falls. Lowering does the reverse.' },
      { id: 'imbalance', front: 'How to handle imbalanced classes?', back: 'Use precision, recall, F1 or PR curves; add class weights, resampling or more positive data. Never rely on accuracy.' },
      { id: 'cnn-two', front: 'Why do CNNs suit images?', back: 'Small filters detect local patterns and the same weights are reused everywhere, so there are far fewer parameters.' },
      { id: 'transfer', front: 'What is transfer learning?', back: 'Start from a pretrained model and fine-tune it on your smaller dataset, saving data and compute.' },
      { id: 'rnn-problem', front: 'Main problem of vanilla RNNs?', back: 'Sequential training and vanishing gradients, so long-range context is lost.' },
      { id: 'attn-cost', front: 'Cost of self-attention?', back: 'Quadratic in sequence length, which limits context windows but allows parallel training.' },
      { id: 'gan-how', front: 'How does a GAN train?', back: 'A generator makes fakes and a discriminator spots them; each improves against the other. Can be unstable.' },
      { id: 'diffusion-how', front: 'How does diffusion generate?', back: 'Starts from noise and removes a little noise at each step, learned from training on gradually noised real data.' },
      { id: 'rl-loop', front: 'The reinforcement learning loop?', back: 'Agent observes a state, takes an action, receives a reward and a new state; it learns a policy that maximises total reward.' },
      { id: 'q-update', front: 'The Q-learning update?', back: 'Q(s,a) += alpha * (r + gamma * max Q(s2) - Q(s,a)): move the estimate toward reward plus discounted best future value.' },
      { id: 'cold-start', front: 'What is the cold-start problem?', back: 'New users or items have no history, so collaborative filtering cannot recommend well; use content features or popularity.' },
      { id: 'two-stage', front: 'Two-stage recommender design?', back: 'Candidate generation narrows millions to hundreds quickly; a ranking model scores them with richer features.' },
      { id: 'skew-drift', front: 'Training–serving skew vs drift?', back: 'Skew: training and serving prepare data differently (appears at once). Drift: the world changes over time (appears gradually).' },
      { id: 'serving-modes', front: 'Batch vs online serving?', back: 'Batch scores many rows on a schedule (cheap, stale); online answers each request in real time (fresh, needs low latency and high uptime).' },
      { id: 'release', front: 'Safe model release techniques?', back: 'Shadow mode, canary traffic, A/B test, and a ready rollback to the previous model.' },
      { id: 'proxy-bias', front: 'Why is dropping a sensitive column not enough?', back: 'Other features can be proxies for it. Measure error rates and outcomes by group.' }
    ],
    related: { label: 'AI engineering', href: '#/cs/ai-engineering', note: 'LLMs, embeddings, retrieval and evaluating language-model features build on these foundations.' }
  });
})();
