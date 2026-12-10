function analyzeContent(text) {
  if (!text || !text.trim()) {
    throw new Error("No content available for analysis.");
  }

  const content = text.trim();

  // -----------------------------
  // Basic metrics
  // -----------------------------

  const words = content.match(/\b[\w'-]+\b/g) || [];
  const wordCount = words.length;

  const sentences =
    content
      .split(/[.!?]+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);

  const sentenceCount = sentences.length;

  const hashtags = content.match(/#[a-zA-Z0-9_]+/g) || [];
  const hashtagCount = hashtags.length;

  const mentions = content.match(/@[a-zA-Z0-9_.]+/g) || [];
  const mentionCount = mentions.length;

  // -----------------------------
  // Hook score
  // -----------------------------

  const firstSentence =
    sentences[0] || content.slice(0, 120);

  let hookScore = 55;

  if (firstSentence.length >= 20 && firstSentence.length <= 140) {
    hookScore += 10;
  }

  if (/[?!]/.test(firstSentence)) {
    hookScore += 10;
  }

  const hookWords = [
    "how",
    "why",
    "what",
    "discover",
    "learn",
    "secret",
    "mistake",
    "important",
    "you",
    "here",
    "today",
    "stop",
    "never",
    "best",
  ];

  const lowerHook = firstSentence.toLowerCase();

  if (hookWords.some((word) => lowerHook.includes(word))) {
    hookScore += 10;
  }

  if (/\d+/.test(firstSentence)) {
    hookScore += 8;
  }

  hookScore = Math.min(100, hookScore);

  // -----------------------------
  // CTA score
  // -----------------------------

  const ctaPatterns = [
    "comment",
    "share",
    "follow",
    "subscribe",
    "click",
    "learn more",
    "sign up",
    "download",
    "visit",
    "tell us",
    "let us know",
    "what do you think",
    "try",
    "check out",
    "save this",
    "send",
    "dm",
  ];

  const lowerContent = content.toLowerCase();

  const ctaMatches = ctaPatterns.filter((phrase) =>
    lowerContent.includes(phrase)
  );

  let ctaScore = 35;

  if (ctaMatches.length >= 1) {
    ctaScore += 25;
  }

  if (ctaMatches.length >= 2) {
    ctaScore += 15;
  }

  if (/[?!]/.test(content)) {
    ctaScore += 10;
  }

  if (/\b(you|your)\b/i.test(content)) {
    ctaScore += 5;
  }

  ctaScore = Math.min(100, ctaScore);

  // -----------------------------
  // Readability score
  // -----------------------------

  const averageWordsPerSentence =
    sentenceCount > 0
      ? wordCount / sentenceCount
      : wordCount;

  let readabilityScore = 90;

  if (averageWordsPerSentence > 20) {
    readabilityScore -= 10;
  }

  if (averageWordsPerSentence > 30) {
    readabilityScore -= 15;
  }

  if (averageWordsPerSentence > 40) {
    readabilityScore -= 15;
  }

  if (averageWordsPerSentence < 5) {
    readabilityScore -= 5;
  }

  readabilityScore = Math.max(
    25,
    Math.min(100, readabilityScore)
  );

  // -----------------------------
  // Structure score
  // -----------------------------

  let structureScore = 50;

  if (sentenceCount >= 2) {
    structureScore += 10;
  }

  if (sentenceCount >= 4) {
    structureScore += 10;
  }

  if (content.includes("\n")) {
    structureScore += 10;
  }

  if (/[.!?]/.test(content)) {
    structureScore += 5;
  }

  if (wordCount >= 40) {
    structureScore += 5;
  }

  if (wordCount >= 100) {
    structureScore += 5;
  }

  structureScore = Math.min(100, structureScore);

  // -----------------------------
  // Discoverability score
  // -----------------------------

  let discoverabilityScore = 25;

  if (hashtagCount >= 1) {
    discoverabilityScore += 20;
  }

  if (hashtagCount >= 3) {
    discoverabilityScore += 20;
  }

  if (hashtagCount >= 5) {
    discoverabilityScore += 15;
  }

  if (mentionCount >= 1) {
    discoverabilityScore += 10;
  }

  if (wordCount >= 50) {
    discoverabilityScore += 10;
  }

  discoverabilityScore = Math.min(
    100,
    discoverabilityScore
  );

  // -----------------------------
  // Content depth score
  // -----------------------------

  let depthScore = 40;

  if (wordCount >= 50) {
    depthScore += 10;
  }

  if (wordCount >= 100) {
    depthScore += 10;
  }

  if (wordCount >= 200) {
    depthScore += 10;
  }

  if (/\d+/.test(content)) {
    depthScore += 10;
  }

  if (
    /\b(why|because|therefore|however|example|including|such as)\b/i.test(
      content
    )
  ) {
    depthScore += 10;
  }

  depthScore = Math.min(100, depthScore);

  // -----------------------------
  // Overall score
  // -----------------------------

  const score = Math.round(
    hookScore * 0.2 +
      ctaScore * 0.15 +
      readabilityScore * 0.15 +
      structureScore * 0.15 +
      discoverabilityScore * 0.15 +
      depthScore * 0.2
  );

  let rating = "Needs improvement";

  if (score >= 85) {
    rating = "Excellent";
  } else if (score >= 70) {
    rating = "Good";
  } else if (score >= 55) {
    rating = "Fair";
  }

  // -----------------------------
  // Strengths
  // -----------------------------

  const strengths = [];

  if (hookScore >= 75) {
    strengths.push(
      "The opening provides a strong hook."
    );
  }

  if (ctaScore >= 75) {
    strengths.push(
      "The content includes a clear call-to-action."
    );
  }

  if (readabilityScore >= 80) {
    strengths.push(
      "The content is easy to read with relatively concise sentences."
    );
  }

  if (structureScore >= 75) {
    strengths.push(
      "The content has a clear and organized structure."
    );
  }

  if (discoverabilityScore >= 75) {
    strengths.push(
      "The content contains useful discoverability signals such as hashtags or mentions."
    );
  }

  if (depthScore >= 70) {
    strengths.push(
      "The content provides useful supporting detail."
    );
  }

  if (strengths.length === 0) {
    strengths.push(
      "The content provides a foundation that can be improved with stronger engagement signals."
    );
  }

  // -----------------------------
  // Suggestions
  // -----------------------------

  const suggestions = [];

  if (hookScore < 70) {
    suggestions.push(
      "Strengthen the opening with a question, surprising fact, benefit, or attention-grabbing statement."
    );
  }

  if (ctaScore < 70) {
    suggestions.push(
      "Add a clear call-to-action such as asking readers to comment, share, follow, or learn more."
    );
  }

  if (readabilityScore < 75) {
    suggestions.push(
      "Break long sentences into shorter sections to make the content easier to scan."
    );
  }

  if (structureScore < 70) {
    suggestions.push(
      "Improve the structure by separating ideas into clearer sections or shorter paragraphs."
    );
  }

  if (discoverabilityScore < 70) {
    suggestions.push(
      "Consider adding a few relevant hashtags or mentions to improve discoverability."
    );
  }

  if (depthScore < 70) {
    suggestions.push(
      "Add a useful example, statistic, explanation, or supporting detail to increase content depth."
    );
  }

  if (suggestions.length === 0) {
    suggestions.push(
      "The text meets the current heuristic criteria. Experiment with hooks and calls to action, and measure actual audience response separately."
    );
  }

  return {
    score,
    rating,

    metrics: {
      wordCount,
      sentenceCount,
      hashtagCount,
      mentionCount,
    },

    signals: {
      hook: hookScore,
      cta: ctaScore,
      readability: readabilityScore,
      structure: structureScore,
      discoverability: discoverabilityScore,
      depth: depthScore,
    },

    strengths,
    suggestions,
  };
}

module.exports = {
  analyzeContent,
};