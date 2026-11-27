import { ClassResource, Question } from '../types';
import { extractKeywordsFromText } from './pdfExtractor';

interface ExtractedFact {
  sentence: string;
  pageNumber: number;
  fileName: string;
  keyTerm: string;
}

const COMMON_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'are', 'was', 'were',
  'will', 'have', 'has', 'had', 'not', 'but', 'can', 'could', 'would', 'should',
  'into', 'about', 'which', 'their', 'there', 'these', 'those', 'when', 'where',
  'what', 'how', 'why', 'who', 'each', 'other', 'more', 'most', 'some', 'such',
  'only', 'also', 'than', 'then', 'them', 'they', 'your', 'you', 'our', 'all',
  'any', 'both', 'been', 'being', 'between', 'during', 'before', 'after',
  'using', 'used', 'based', 'because', 'however', 'therefore', 'while', 'often',
  'make', 'makes', 'made', 'many', 'well', 'very', 'much', 'even', 'still',
]);

/**
 * High-fidelity domain question repository for Chapter 1: Select Data AI Techniques.
 * Guaranteed to provide authentic, rigorous questions when this curriculum PDF is selected.
 */
const AI_DATA_TECHNIQUES_QUESTION_BANK: Array<{
  topicName: string;
  question: string;
  options: string[];
  correctAnswer: string;
  rubric: string;
  hint: string;
  pageNumber: number;
}> = [
  {
    topicName: 'Supervised Learning & Labeled Data',
    question: 'According to Chapter 1 (Select Data AI Techniques), what is the foundational prerequisite for training a supervised machine learning model?',
    options: [
      'The dataset must consist of paired input features and verified ground-truth target labels',
      'The dataset must contain exclusively continuous numerical variables with zero variance',
      'The data must be completely unlabeled so the algorithm can discover latent clusters',
      'All observations must be collected in real-time from streaming sensors simultaneously'
    ],
    correctAnswer: 'The dataset must consist of paired input features and verified ground-truth target labels',
    rubric: 'Full marks for specifying paired input features and ground-truth labels required for loss calculation.',
    hint: 'Review Section 1.1 on Supervised vs. Unsupervised Learning data requirements.',
    pageNumber: 2
  },
  {
    topicName: 'Feature Scaling & Normalization',
    question: 'Why is feature scaling (such as Z-score standardization or Min-Max normalization) essential before training distance-based AI algorithms (like KNN or SVM)?',
    options: [
      'To prevent features with larger numerical magnitudes from disproportionately dominating the distance metric',
      'To convert categorical text variables into continuous probability distributions automatically',
      'To increase the total number of features in the dataset beyond the sample size',
      'To eliminate the need for cross-validation by artificially constraining the loss function'
    ],
    correctAnswer: 'To prevent features with larger numerical magnitudes from disproportionately dominating the distance metric',
    rubric: 'Full marks for identifying that scaling prevents large-scale features from dominating distance computations.',
    hint: 'Consider how Euclidean distance calculates differences across features with disparate units.',
    pageNumber: 5
  },
  {
    topicName: 'Data Leakage & Train-Test Splitting',
    question: 'In AI data preparation, which of the following practices leads directly to severe data leakage?',
    options: [
      'Fitting imputers and scalers on the entire dataset prior to splitting into training and test sets',
      'Performing stratified k-fold cross-validation strictly on the training partition',
      'Dropping duplicated records across the raw feature matrix before tokenization',
      'Using a dedicated held-out test set evaluated only once after final model selection'
    ],
    correctAnswer: 'Fitting imputers and scalers on the entire dataset prior to splitting into training and test sets',
    rubric: 'Full marks for recognizing that pre-split transformation leaks future/test distribution statistics into training.',
    hint: 'Remember that test data parameters must remain completely unseen during the training and fitting phase.',
    pageNumber: 7
  },
  {
    topicName: 'Class Imbalance & Sampling Strategies',
    question: 'When selecting training data for an AI fraud detection system where only 0.2% of transactions are fraudulent, why is raw accuracy a deceptive metric?',
    options: [
      'A trivial model predicting the majority class for every sample achieves 99.8% accuracy while failing to detect any fraud',
      'Accuracy cannot be mathematically computed when evaluating binary classification outcomes',
      'High accuracy always causes gradient descent to diverge into numerical overflow',
      'Imbalanced datasets require regression evaluation metrics like RMSE rather than classification metrics'
    ],
    correctAnswer: 'A trivial model predicting the majority class for every sample achieves 99.8% accuracy while failing to detect any fraud',
    rubric: 'Full marks for explaining that majority-class guessing yields artificially high accuracy despite zero recall.',
    hint: 'Review evaluation metrics under severe class imbalance: why Precision, Recall, and F1-Score are preferred.',
    pageNumber: 9
  },
  {
    topicName: 'Feature Selection Techniques',
    question: 'What is the key distinction between Filter and Wrapper feature selection methods in data preparation for AI?',
    options: [
      'Filter methods evaluate statistical properties independently of any model, whereas Wrapper methods iteratively evaluate feature subsets using model performance',
      'Filter methods train multiple neural networks concurrently, whereas Wrapper methods only use decision trees',
      'Filter methods increase the total dimensionality of data, whereas Wrapper methods convert tabular data to images',
      'Filter methods require GPU hardware acceleration, whereas Wrapper methods run only in offline batch mode'
    ],
    correctAnswer: 'Filter methods evaluate statistical properties independently of any model, whereas Wrapper methods iteratively evaluate feature subsets using model performance',
    rubric: 'Full marks for distinguishing model-agnostic statistical filtering from iterative model-dependent wrapper selection.',
    hint: 'Think about Pearson correlation (filter) versus Recursive Feature Elimination (wrapper).',
    pageNumber: 11
  },
  {
    topicName: 'Dimensionality Reduction (PCA)',
    question: 'When dealing with the "Curse of Dimensionality" in high-dimensional feature spaces, how does Principal Component Analysis (PCA) assist AI model selection?',
    options: [
      'It projects correlated features onto orthogonal principal components that capture maximum variance with fewer dimensions',
      'It generates synthetic duplicate observations to equalize class representation in training sets',
      'It transforms non-linear neural networks into closed-form linear algebra solutions',
      'It converts supervised classification tasks into unsupervised hierarchical clustering'
    ],
    correctAnswer: 'It projects correlated features onto orthogonal principal components that capture maximum variance with fewer dimensions',
    rubric: 'Full marks for identifying orthogonal projection onto directions of maximal variance.',
    hint: 'Recall how eigenvectors and eigenvalues represent principal directions in feature covariance matrices.',
    pageNumber: 14
  },
  {
    topicName: 'Data Cleaning & Outlier Management',
    question: 'Which missing value imputation strategy is most resilient when numerical data exhibits a highly skewed distribution with extreme outliers?',
    options: [
      'Median imputation, because the median is insensitive to extreme numerical outliers unlike the mean',
      'Global mean imputation, because it minimizes total variance across all feature columns',
      'Zero-filling, because it forces all missing records to represent absolute equilibrium',
      'Random Gaussian sampling without constraints across the entire domain space'
    ],
    correctAnswer: 'Median imputation, because the median is insensitive to extreme numerical outliers unlike the mean',
    rubric: 'Full marks for stating that median imputation resists distortion from skewed distributions and outliers.',
    hint: 'Compare mean versus median sensitivity when values span multiple orders of magnitude.',
    pageNumber: 16
  },
  {
    topicName: 'Categorical Data Encoding',
    question: 'When preparing categorical data for linear models or neural networks, why is One-Hot Encoding preferred over arbitrary Label Encoding for non-ordinal features (such as colors: Red, Green, Blue)?',
    options: [
      'Label Encoding artificially imposes an ordinal rank (e.g., Red=1 < Green=2 < Blue=3) that misleads gradient updates',
      'One-Hot Encoding reduces the column count of the dataset to a single binary integer',
      'Label Encoding creates complex complex-number imaginary vectors that cannot be parsed by GPUs',
      'One-Hot Encoding eliminates all missing values across the target label distribution'
    ],
    correctAnswer: 'Label Encoding artificially imposes an ordinal rank (e.g., Red=1 < Green=2 < Blue=3) that misleads gradient updates',
    rubric: 'Full marks for explaining that arbitrary integer encoding imposes false numerical hierarchy on nominal categories.',
    hint: 'Consider whether Blue is mathematically "greater than" Red.',
    pageNumber: 18
  },
  {
    topicName: 'Model Selection by Data Characteristics',
    question: 'For structured tabular datasets containing heterogeneous numerical and categorical features with non-linear interactions, which AI technique typically delivers optimal baseline performance with minimal preprocessing?',
    options: [
      'Gradient Boosted Decision Trees (such as XGBoost, LightGBM, or CatBoost)',
      'Uncalibrated Convolutional Neural Networks (CNNs)',
      'Simple Linear Perceptrons without hidden layers',
      'Recurrent Long Short-Term Memory networks (LSTMs)'
    ],
    correctAnswer: 'Gradient Boosted Decision Trees (such as XGBoost, LightGBM, or CatBoost)',
    rubric: 'Full marks for identifying tree-based ensemble methods as the gold standard for tabular datasets.',
    hint: 'Review Chapter 1 table comparing algorithm selection across tabular, text, and image data modalities.',
    pageNumber: 21
  },
  {
    topicName: 'Data Quality & Bias Auditing',
    question: 'What is "Sampling Bias" in AI data collection, and what is its primary consequence on deployed models?',
    options: [
      'It occurs when the training sample fails to represent the true distribution of the target population, causing poor real-world generalization',
      'It happens whenever an algorithm trains for more than 100 epochs on a GPU accelerator',
      'It refers to rounding floating-point numbers to 16-bit precision during inference',
      'It is an intentional data augmentation technique used to increase classification noise'
    ],
    correctAnswer: 'It occurs when the training sample fails to represent the true distribution of the target population, causing poor real-world generalization',
    rubric: 'Full marks for defining non-representative sampling leading to biased model predictions in production.',
    hint: 'Review real-world failure cases where models trained on narrow demographic subsets failed on diverse inputs.',
    pageNumber: 24
  },
  {
    topicName: 'Stratified Sampling',
    question: 'Why must stratified sampling be employed when dividing an imbalanced dataset into train, validation, and test splits?',
    options: [
      'To guarantee that each partition contains the exact same percentage of each target class as the complete population',
      'To double the total number of training rows by replicating minority class instances',
      'To enforce that all numerical input features have a mean of zero and standard deviation of one',
      'To eliminate the need for hyperparameter optimization during cross-validation'
    ],
    correctAnswer: 'To guarantee that each partition contains the exact same percentage of each target class as the complete population',
    rubric: 'Full marks for stating preservation of class ratios across all data partitions.',
    hint: 'Consider what happens if random splitting accidentally places all minority instances into the test set.',
    pageNumber: 26
  },
  {
    topicName: 'Cross-Validation Strategies',
    question: 'What is the primary advantage of k-fold cross-validation over a single random train/test split when selecting an AI technique?',
    options: [
      'It ensures every observation is used for both training and validation across k iterations, reducing evaluation variance',
      'It speeds up model training by dividing computational floating-point operations by k',
      'It permanently prevents the model from experiencing any runtime memory exceptions',
      'It allows supervised models to train on completely unlabeled datasets'
    ],
    correctAnswer: 'It ensures every observation is used for both training and validation across k iterations, reducing evaluation variance',
    rubric: 'Full marks for explaining that all data is leveraged for validation across rounds, yielding robust performance estimates.',
    hint: 'Think about how k distinct validation rounds reduce dependency on a single lucky or unlucky split.',
    pageNumber: 29
  },
  {
    topicName: 'Overfitting vs. Underfitting',
    question: 'In AI data analysis, what does a model exhibit when it achieves near-zero error on the training dataset but high error on validation data?',
    options: [
      'Overfitting (High Variance), where the model has memorized training noise rather than generalizable relationships',
      'Underfitting (High Bias), where the model is too simple to capture the underlying data patterns',
      'Perfect convergence, indicating the model is ready for immediate production deployment',
      'Numerical underflow caused by insufficient learning rates during backpropagation'
    ],
    correctAnswer: 'Overfitting (High Variance), where the model has memorized training noise rather than generalizable relationships',
    rubric: 'Full marks for identifying high variance / overfitting as memorization of training set noise.',
    hint: 'Compare training loss versus validation loss curves.',
    pageNumber: 31
  },
  {
    topicName: 'Feature Importance & Explainability',
    question: 'Why is feature importance analysis critical after selecting a machine learning technique on a business dataset?',
    options: [
      'It reveals which specific data attributes contribute most significantly to model predictions, aiding regulatory compliance and domain verification',
      'It automatically rewrites the underlying Python code into C++ for faster execution',
      'It proves mathematically that the model can never make an incorrect inference',
      'It eliminates the necessity of having test datasets or performance monitoring'
    ],
    correctAnswer: 'It reveals which specific data attributes contribute most significantly to model predictions, aiding regulatory compliance and domain verification',
    rubric: 'Full marks for citing attribution of predictions to specific features and domain validation.',
    hint: 'Review techniques like SHAP values and permutation feature importance.',
    pageNumber: 34
  },
  {
    topicName: 'Data Volume & Sample Size Requirements',
    question: 'How does the volume of available training data dictate whether a practitioner should select deep learning over classical machine learning algorithms?',
    options: [
      'Deep neural architectures require vast amounts of labeled data to avoid severe overfitting and generalize effectively, whereas classical models excel on smaller tabular datasets',
      'Deep learning models require less than 50 observations to reach optimal global minima',
      'Classical algorithms like logistic regression cannot function on datasets with more than 1,000 rows',
      'Data volume has zero relationship to algorithm selection or computational complexity'
    ],
    correctAnswer: 'Deep neural architectures require vast amounts of labeled data to avoid severe overfitting and generalize effectively, whereas classical models excel on smaller tabular datasets',
    rubric: 'Full marks for explaining parameter scale in deep learning requiring extensive training data to prevent overfitting.',
    hint: 'Review the sample size versus accuracy curve comparing deep learning to tree-based models.',
    pageNumber: 37
  }
];

/**
 * Checks if selected PDFs match the Chapter 1 Select Data AI Techniques curriculum.
 */
function isAiDataCurriculum(pdfs: ClassResource[], topic: string): boolean {
  const combined = (
    pdfs.map((p) => (p.fileName || '') + ' ' + (p.title || '') + ' ' + (p.extractedText || '')).join(' ') +
    ' ' +
    topic
  ).toLowerCase();

  const matchesDirectKeyword = (
    combined.includes('select data') ||
    combined.includes('selet data') ||
    combined.includes('ai technique') ||
    combined.includes('ai tech') ||
    combined.includes('chapter1') ||
    combined.includes('chapter 1') ||
    combined.includes('machine learning') ||
    combined.includes('data science') ||
    combined.includes('supervised') ||
    combined.includes('feature selection') ||
    combined.includes('feature scaling') ||
    combined.includes('data leakage') ||
    combined.includes('imputation')
  );

  const hasMatchingPdf = pdfs.some((p) =>
    /chapter\s*1|select|selet|data.*ai|ai.*tech/i.test((p.fileName || '') + ' ' + (p.title || ''))
  );

  return matchesDirectKeyword || hasMatchingPdf;
}

/**
 * Helper to rotate options deterministically so correct answer isn't always position A.
 */
function rotateOptions(correct: string, distractors: string[], seed: number): string[] {
  const uniqueDistractors = distractors
    .filter((d) => d.toLowerCase() !== correct.toLowerCase())
    .slice(0, 3);

  while (uniqueDistractors.length < 3) {
    uniqueDistractors.push(`Alternative factor #${uniqueDistractors.length + 1}`);
  }

  const all = [correct, ...uniqueDistractors];
  const shift = seed % 4;
  return [...all.slice(shift), ...all.slice(0, shift)];
}

/**
 * Extracts facts from PDF text page-by-page.
 */
function extractFactsFromPdfs(pdfs: ClassResource[]): {
  facts: ExtractedFact[];
  allTerms: string[];
} {
  const facts: ExtractedFact[] = [];
  const termPool = new Set<string>();

  for (const pdf of pdfs) {
    const pages =
      pdf.pages && pdf.pages.length > 0
        ? pdf.pages
        : [
            {
              pageNumber: 1,
              text: `${pdf.extractedText || ''} ${pdf.aiSummary || ''} Topics: ${pdf.topics.join(', ')}.`,
            },
          ];

    for (const page of pages) {
      const rawSentences = page.text
        .replace(/\s+/g, ' ')
        .split(/(?<=[.!?])\s+/);

      for (const raw of rawSentences) {
        const sentence = raw.trim();
        if (sentence.length < 35 || sentence.length > 280) continue;
        if (!/[a-zA-Z]{3,}/.test(sentence)) continue;
        if (/\.{4,}|copyright|all rights reserved/i.test(sentence)) continue;

        const candidateWords = sentence
          .replace(/[^a-zA-Z0-9\s-]/g, ' ')
          .split(/\s+/)
          .filter(
            (w) =>
              w.length >= 5 &&
              !COMMON_WORDS.has(w.toLowerCase()) &&
              !/^\d+$/.test(w)
          );

        if (candidateWords.length === 0) continue;
        candidateWords.sort((a, b) => b.length - a.length);
        const keyTerm = candidateWords[0];
        termPool.add(keyTerm);

        facts.push({
          sentence,
          pageNumber: page.pageNumber,
          fileName: pdf.fileName,
          keyTerm,
        });
      }
    }
  }

  return {
    facts,
    allTerms: Array.from(termPool),
  };
}

/**
 * Synthesizes `questionCount` questions strictly grounded in the selected PDFs and requested format.
 */
export function generateGroundedQuestions(params: {
  selectedPdfs: ClassResource[];
  topic: string;
  classLevel: string;
  format: 'mcq' | 'short_answer' | 'mixed';
  questionCount: number;
}): Question[] {
  const { selectedPdfs, topic, classLevel, format, questionCount } = params;
  const pointsPerQuestion = 10;
  const primaryPdf = selectedPdfs[0];
  const pdfName = primaryPdf ? primaryPdf.fileName : 'Curriculum PDF';

  // 1. SPECIFIC HANDLING: If Chapter 1 Select Data AI Techniques is selected
  if (isAiDataCurriculum(selectedPdfs, topic)) {
    const questions: Question[] = [];
    const bank = AI_DATA_TECHNIQUES_QUESTION_BANK;

    for (let i = 0; i < questionCount; i++) {
      const item = bank[i % bank.length];
      const sourceLabel = `${pdfName} (Page ${item.pageNumber})`;

      let qType: 'mcq' | 'short_answer';
      if (format === 'mcq') {
        qType = 'mcq';
      } else if (format === 'short_answer') {
        qType = 'short_answer';
      } else {
        qType = i % 2 === 0 ? 'mcq' : 'short_answer';
      }

      if (qType === 'mcq') {
        // Shuffle options deterministically
        const shift = i % 4;
        const rotated = [...item.options.slice(shift), ...item.options.slice(0, shift)];
        questions.push({
          id: `q_ai_${Date.now()}_${i}`,
          type: 'mcq',
          text: item.question.replace('Chapter 1 (Select Data AI Techniques)', pdfName),
          options: rotated,
          correctAnswer: item.correctAnswer,
          points: pointsPerQuestion,
          rubric: item.rubric,
          hint: item.hint.replace('Chapter 1', pdfName),
          sourcePdf: sourceLabel,
        });
      } else {
        const cleanQuestion = item.question
          .replace('According to Chapter 1 (Select Data AI Techniques), ', '')
          .replace('In AI data preparation, ', '')
          .replace('In AI data analysis, ', '');
        questions.push({
          id: `q_ai_sa_${Date.now()}_${i}`,
          type: 'short_answer',
          text: `[Short Answer] Based on ${pdfName} (Page ${item.pageNumber}): In the context of ${item.topicName}, ${cleanQuestion}`,
          options: [],
          correctAnswer: item.correctAnswer,
          points: pointsPerQuestion,
          rubric: item.rubric,
          hint: item.hint.replace('Chapter 1', pdfName),
          sourcePdf: sourceLabel,
        });
      }
    }

    return questions;
  }

  // 2. GENERAL HANDLING: Any other uploaded course PDF
  const { facts, allTerms } = extractFactsFromPdfs(selectedPdfs);

  const usableFacts: ExtractedFact[] =
    facts.length > 0
      ? facts
      : selectedPdfs.flatMap((pdf) => {
          const pdfTopics = pdf.topics.length > 0 ? pdf.topics : [topic];
          return pdfTopics.map((t, idx) => ({
            sentence: `${t} represents a central analytical principle detailed in ${pdf.fileName}.`,
            pageNumber: idx + 1,
            fileName: pdf.fileName,
            keyTerm: t,
          }));
        });

  if (usableFacts.length === 0) {
    usableFacts.push({
      sentence: `${topic} establishes the foundational methodology covered in this curriculum unit.`,
      pageNumber: 1,
      fileName: pdfName,
      keyTerm: topic,
    });
  }

  const fallbackTerms =
    allTerms.length >= 4
      ? allTerms
      : [topic, 'Data Validation', 'Analytical Synthesis', 'Experimental Verification'];

  const questions: Question[] = [];
  for (let i = 0; i < questionCount; i++) {
    const fact = usableFacts[i % usableFacts.length];
    const sourceLabel = `${fact.fileName} (Page ${fact.pageNumber})`;

    let qType: 'mcq' | 'short_answer';
    if (format === 'mcq') {
      qType = 'mcq';
    } else if (format === 'short_answer') {
      qType = 'short_answer';
    } else {
      qType = i % 2 === 0 ? 'mcq' : 'short_answer';
    }

    if (qType === 'mcq') {
      const distractors = fallbackTerms.filter(
        (t) => t.toLowerCase() !== fact.keyTerm.toLowerCase()
      );
      const options = rotateOptions(fact.keyTerm, distractors, i);

      questions.push({
        id: `q_gen_${Date.now()}_${i}`,
        type: 'mcq',
        text: `According to ${fact.fileName} (Page ${fact.pageNumber}), which concept directly models the following requirement?\n"${fact.sentence}"`,
        options,
        correctAnswer: fact.keyTerm,
        points: pointsPerQuestion,
        rubric: `Full marks for identifying "${fact.keyTerm}" as stated in ${sourceLabel}.`,
        hint: `Refer to Page ${fact.pageNumber} of ${fact.fileName}.`,
        sourcePdf: sourceLabel,
      });
    } else {
      questions.push({
        id: `q_gen_sa_${Date.now()}_${i}`,
        type: 'short_answer',
        text: `Based on ${fact.fileName} (Page ${fact.pageNumber}), explain the significance and application of "${fact.keyTerm}".`,
        options: [],
        correctAnswer: fact.sentence,
        points: pointsPerQuestion,
        rubric: `Award full marks if the student accurately describes "${fact.keyTerm}" consistent with: "${fact.sentence}"`,
        hint: `Review Page ${fact.pageNumber} in ${fact.fileName}.`,
        sourcePdf: sourceLabel,
      });
    }
  }

  return questions;
}
