/* Comparisons, part 3: AI, machine learning and MLOps. */
(function () {
  var OR = (window.OR = window.OR || {}); OR.compare = OR.compare || [];
  OR.compare.push(
    ['ai-ml-dl', 'AI vs Machine learning vs Deep learning', ['ai', 'ml', 'deep-learning'], [
      ['Scope', 'Any technique that makes machines act intelligently', 'Learning patterns from data', 'Neural networks with many layers'],
      ['Relationship', 'The widest field', 'A subset of AI', 'A subset of ML'],
      ['Needs data', 'Not always (rules and search count)', 'Yes', 'Usually a lot'],
      ['Example', 'A rule-based chess program', 'A spam filter trained on emails', 'Image recognition, large language models']],
      ['You mean the whole goal of smart machines.', 'You learn from examples instead of coding rules.', 'The input is raw images, audio or text and you have lots of data.'],
      "Nested circles: deep learning inside machine learning inside AI."],
    ['sup-unsup-rl', 'Supervised vs Unsupervised vs Reinforcement learning', ['supervised', 'unsupervised', 'reinforcement'], [
      ['Learns from', 'Labelled examples', 'Unlabelled data', 'Rewards from interaction'],
      ['Goal', 'Predict a label or number', 'Find structure (groups, patterns)', 'Choose actions that maximise reward'],
      ['Examples', 'Spam detection, price prediction', 'Customer segments, anomaly detection', 'Game agents, robotics'],
      ['Main requirement', 'Labels (costly to obtain)', 'Just data', 'A simulator or environment']],
      ['You have inputs paired with correct answers.', 'You have data and want to discover its shape.', 'An agent must make a sequence of decisions.'],
      "Most business ML is supervised; RL is rare and hard to deploy."],
    ['class-reg', 'Classification vs Regression', ['classification', 'regression'], [
      ['Predicts', 'A category', 'A number'],
      ['Output', 'Class label or probability', 'Continuous value'],
      ['Metrics', 'Accuracy, precision, recall, F1, AUC', 'MAE, MSE, RMSE, R²'],
      ['Example', 'Will this customer churn? yes/no', 'How much will this customer spend?']],
      ['The answer is one of a fixed set of options.', 'The answer is a quantity.'],
      "Logistic regression is a classification model despite its name."],
    ['over-under', 'Overfitting vs Underfitting', ['overfitting', 'underfitting', 'bias-variance'], [
      ['Training error', 'Very low', 'High', 'Trade-off between the two'],
      ['Test error', 'High (large gap from training)', 'High', 'Total error combines bias and variance'],
      ['Cause', 'Model too complex or too little data', 'Model too simple or too little training', 'Bias from simplicity, variance from sensitivity'],
      ['Fix', 'More data, regularization, simpler model, early stopping', 'More features, bigger model, train longer', 'Tune complexity with validation']],
      ['Train score is great and validation score is poor.', 'Both scores are poor.', 'You tune model complexity.'],
      "Compare training and validation error: a big gap means overfitting; both bad means underfitting."],
    ['prec-rec-f1', 'Precision vs Recall vs F1', ['precision', 'recall', 'f1', 'accuracy'], [
      ['Question answered', 'Of the flagged, how many are right?', 'Of the real ones, how many did we find?', 'Is the balance of both good?', 'How many were right overall?'],
      ['Formula', 'TP / (TP + FP)', 'TP / (TP + FN)', '2PR / (P + R)', '(TP + TN) / all'],
      ['Penalises', 'False alarms', 'Misses', 'Either', 'Any error (hides imbalance)'],
      ['Example priority', 'Spam filter: do not lose real mail', 'Cancer screening: do not miss cases', 'Both matter', 'Balanced classes']],
      ['False positives are costly.', 'False negatives are costly.', 'You need one number for imbalanced classes.', 'Classes are roughly balanced and errors cost the same.'],
      "Raising the threshold raises precision and lowers recall; lowering does the reverse."],
    ['tree-forest-boost', 'Decision tree vs Random forest vs Gradient boosting', ['decision-tree', 'random-forest', 'boosting'], [
      ['Idea', 'One set of if/else questions', 'Many independent trees averaged', 'Trees built in sequence, each fixing the last errors'],
      ['Interpretability', 'High', 'Lower', 'Lower'],
      ['Overfitting', 'Prone', 'Resists (reduces variance)', 'Can overfit; needs tuning'],
      ['Accuracy on tabular data', 'Modest', 'Good', 'Often best'],
      ['Training', 'Fast', 'Parallel and fairly easy', 'Sequential, more tuning']],
      ['You must explain every decision.', 'You want a strong, low-fuss baseline.', 'You want maximum accuracy on tabular data and can tune.'],
      "Baseline with a random forest, then try gradient boosting."],
    ['kmeans-knn', 'k-means vs k-nearest neighbours', ['kmeans', 'knn'], [
      ['Type', 'Unsupervised clustering', 'Supervised prediction'],
      ['The k means', 'Number of clusters', 'Number of neighbours'],
      ['Needs labels', 'No', 'Yes'],
      ['Training', 'Iterative centre updates', 'None: stores the data'],
      ['Prediction cost', 'Cheap', 'Slow on large data']],
      ['You want to discover groups.', 'You want to predict from similar known examples.'],
      "The k in each is unrelated; one groups data, the other classifies new points."],
    ['cnn-rnn-transformer', 'CNN vs RNN vs Transformer', ['cnn', 'rnn', 'transformer'], [
      ['Built for', 'Grid data such as images', 'Sequences, one step at a time', 'Sequences, all positions at once'],
      ['Key idea', 'Sliding filters', 'Hidden state memory', 'Attention between all positions'],
      ['Parallel training', 'Yes', 'Poor (sequential)', 'Yes'],
      ['Long-range context', 'Limited by receptive field', 'Weak (vanishing gradients)', 'Strong'],
      ['Today', 'Vision (also used with transformers)', 'Largely replaced', 'Language models and more']],
      ['Spatial patterns dominate.', 'Small streaming sequence tasks with limited data.', 'Language, long sequences, large-scale pretraining.'],
      "Transformers dominate language; CNNs and transformers both appear in vision."],
    ['prompt-rag-ft', 'Prompting vs RAG vs Fine-tuning', ['prompt-engineering', 'rag', 'fine-tuning'], [
      ['Changes', 'The instructions you send', 'The context you supply per question', "The model's weights"],
      ['Best for', 'Format, tone, simple tasks', 'Fresh or private facts, citations', 'Consistent style, specialised behaviour, shorter prompts'],
      ['Cost to start', 'Lowest', 'Medium (index and retrieval)', 'Highest (data, training, evaluation)'],
      ['Updating knowledge', 'Edit the prompt', 'Update the documents', 'Retrain'],
      ['Reduces hallucination', 'Somewhat', 'Yes, when grounded in sources', 'Not reliably for facts']],
      ['You try this first, always.', 'Answers must come from your own, changing documents.', 'You need a behaviour or style that prompting cannot deliver.'],
      "Order of attack: prompt, then RAG for knowledge, then fine-tuning for behaviour."],
    ['embed-vector-token', 'Token vs Embedding vs Context window', ['token', 'embedding', 'context-window'], [
      ['Is', 'A chunk of text the model reads', 'A vector of numbers capturing meaning', 'The limit on tokens the model can consider at once'],
      ['Used for', 'Input, output and billing', 'Search, clustering, retrieval', 'Deciding how much text fits in a request'],
      ['Example', '"unbelievable" → 3 tokens', 'A 768-number vector for a sentence', '200,000 tokens']],
      ['You count cost and length.', 'You compare meaning.', 'You decide how much to put in a prompt.'],
      "Text becomes tokens, tokens become embeddings inside the model, and the window caps how many tokens fit."],
    ['gan-diffusion', 'GAN vs Diffusion model', ['gan', 'diffusion'], [
      ['Idea', 'Generator and discriminator compete', 'Learn to remove noise step by step'],
      ['Training', 'Unstable, can collapse', 'More stable'],
      ['Generation speed', 'Fast: one pass', 'Slower: many steps'],
      ['Quality and diversity', 'Good, can lack diversity', 'High quality and diverse']],
      ['You need very fast generation.', 'You want quality and training stability.'],
      "Diffusion is the dominant approach for image generation today."],
    ['mlops-cicd', 'MLOps vs DevOps / CI-CD', ['mlops', 'ci-cd', 'model-drift'], [
      ['Versions', 'Models, data and code', 'Code', 'Not applicable'],
      ['Testing', 'Also data checks and model quality', 'Code tests', 'Monitored in production'],
      ['After release', 'Monitor drift and retrain', 'Monitor errors and performance', 'Performance quietly decays as the world changes']],
      ['You ship models, not only code.', 'You ship software changes.', 'You ask why a live model got worse.'],
      "A model is code plus data: both change, so both need versioning and monitoring."],
    ['drift-skew', 'Model drift vs Training–serving skew', ['model-drift', 'training-serving-skew'], [
      ['What changes', 'The real world over time', 'Data handling between training and production'],
      ['Appears', 'Gradually after deployment', 'Immediately or from day one'],
      ['Fix', 'Monitor, retrain, update features', 'Share feature code; use a feature store; add data checks']],
      ['Performance fades with time.', 'Live performance is poor from the start.'],
      "Same code path for features in training and serving prevents skew."]
  );
})();
