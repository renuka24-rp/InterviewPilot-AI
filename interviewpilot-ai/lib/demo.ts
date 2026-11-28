
export type InterviewQuestion = {
  category: string;
  question: string;
};

export const questionBank: Record<string, InterviewQuestion[]> = {
  Situational: [
    { category: "Situational", question: "A project is behind schedule and a critical dependency is delayed. What steps would you take?" },
    { category: "Situational", question: "Two stakeholders give you conflicting priorities. How would you resolve them?" },
    { category: "Situational", question: "A teammate has not completed an assigned task and the deadline is tomorrow. How would you handle it?" },
    { category: "Situational", question: "A requirement changes halfway through execution. How would you assess and manage the change?" },
    { category: "Situational", question: "You discover an error in a status report shortly before a review. What is your next step?" }
  ],

  Behavioral: [
    { category: "Behavioral", question: "Tell me about a time you had to learn something quickly to complete a task." },
    { category: "Behavioral", question: "Describe a situation where you worked with someone who had a different approach." },
    { category: "Behavioral", question: "Tell me about a mistake you made and what you learned from it." },
    { category: "Behavioral", question: "Describe a time you had to manage multiple deadlines." },
    { category: "Behavioral", question: "Tell me about a time you took initiative to solve a problem." }
  ],

  Technical: [
    { category: "Technical", question: "Explain how you would break a complex project into manageable tasks." },
    { category: "Technical", question: "How do you track dependencies and identify project risks?" },
    { category: "Technical", question: "What is the difference between verification and validation?" },
    { category: "Technical", question: "Explain the purpose of milestones and how you would measure progress." },
    { category: "Technical", question: "How would you use a project tracker to communicate status?" }
  ],

  "Project deep dive": [
    { category: "Project deep dive", question: "Walk me through a project you worked on, from idea to completion." },
    { category: "Project deep dive", question: "How did you define scope and divide work in your project?" },
    { category: "Project deep dive", question: "What challenges did you face and how did you resolve them?" },
    { category: "Project deep dive", question: "How did you validate that your project worked as expected?" },
    { category: "Project deep dive", question: "If you restarted the project, what would you improve?" }
  ]
};

const stopWords = new Set([
  "a", "an", "the", "and", "or", "but", "to", "of", "in", "on", "for",
  "with", "by", "at", "from", "is", "are", "was", "were", "be", "been",
  "being", "how", "what", "when", "where", "why", "who", "you", "your",
  "they", "them", "their", "this", "that", "it", "as", "if", "would",
  "could", "should", "do", "does", "did", "have", "has", "had", "can",
  "will", "about", "into", "through", "after", "before", "during", "while",
  "describe", "tell", "explain", "walk", "me", "time", "take", "steps"
]);

const synonymGroups = [
  ["dependency", "dependencies", "blocker", "blocked", "blocking"],
  ["risk", "risks", "issue", "issues", "problem", "problems"],
  ["deadline", "deadlines", "timeline", "schedule", "scheduling"],
  ["stakeholder", "stakeholders", "team", "teams", "colleague"],
  ["communication", "communicate", "communicated", "update", "updates"],
  ["priority", "priorities", "prioritize", "prioritization"],
  ["track", "tracking", "tracker", "monitor", "monitoring"],
  ["resolve", "resolved", "resolution", "fix", "fixed", "mitigate"],
  ["test", "testing", "tested", "validate", "validation", "verify"],
  ["plan", "planning", "planned", "organize", "organized"],
  ["result", "results", "outcome", "outcomes", "impact"],
  ["learn", "learning", "learned", "improve", "improvement"],
  ["task", "tasks", "work", "activity", "activities"],
  ["report", "reports", "status", "progress"],
  ["scope", "requirement", "requirements", "change", "changes"]
];

function normalizeTokens(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopWords.has(word));
}

function expandSynonyms(tokens: string[]) {
  const expanded = new Set(tokens);

  for (const group of synonymGroups) {
    if (group.some((word) => tokens.includes(word))) {
      group.forEach((word => expanded.add(word)));
    }
  }

  return expanded;
}

function clamp(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function getFramework(question: string, category = "") {
  const q = question.toLowerCase();

  if (category === "Behavioral" || /tell me about a time|describe a situation/.test(q)) {
    return "Use STAR: Situation, Task, Action, Result. Focus most of your answer on your own actions and finish with the outcome or lesson.";
  }

  if (/risk|delay|dependency|conflict|priority|problem|issue|change/.test(q)) {
    return "Use: Identify the problem → Assess impact and urgency → Take action → Communicate → Follow up on the outcome.";
  }

  if (/project|scope|task|milestone|progress/.test(q)) {
    return "Use: Objective → Plan and breakdown → Execution → Tracking → Outcome.";
  }

  return "Use: Context → Your approach → Actions taken → Result or learning.";
}

export function demoEvaluate(question: string, answer: string) {
  const text = answer.trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;

  if (words === 0) {
    const scores = {
      relevance: 0,
      clarity: 0,
      structure: 0,
      specificity: 0,
      communication: 0,
      overall: 0
    };

    return {
      scores,
      ...scores,
      wordCount: 0,
      tips: ["Try answering the question before skipping next time."],
      improvements: ["Attempt the question using a structured approach."],
      strengths: [],
      suggestedFramework: getFramework(question)
    };
  }

  const answerTokens = normalizeTokens(text);
  const questionTokens = normalizeTokens(question);

  const expandedAnswer = expandSynonyms(answerTokens);
  const expandedQuestion = expandSynonyms(questionTokens);

  // Relevance: compare the answer with the key concepts in the question
  const matchedTopics = [...expandedQuestion].filter((word =>
    expandedAnswer.has(word)
  ));

  const uniqueQuestionTopics = [...expandedQuestion].filter(
    (word) => word.length > 3
  );

  const topicCoverage = uniqueQuestionTopics.length
    ? matchedTopics.length / uniqueQuestionTopics.length
    : 0;

  const relevance = clamp(
    25 + topicCoverage * 65 + Math.min(matchedTopics.length, 4) * 2
  );

  // Action-oriented language
  const actionWords = [
    "analyzed", "assessed", "planned", "prioritized", "communicated",
    "tracked", "identified", "resolved", "tested", "completed",
    "created", "coordinated", "reviewed", "implemented", "managed",
    "organized", "delivered", "escalated", "validated", "aligned",
    "followed", "monitored", "checked", "discussed", "informed",
    "worked", "prepared", "investigated", "documented"
  ];

  const actionHits = actionWords.filter((word =>
    new RegExp(`\\b${word}\\b`, "i").test(text)
  )).length;

  // Structure indicators
  const structureWords = [
    "first", "then", "next", "finally", "because", "therefore",
    "after", "before", "while", "once", "result", "outcome"
  ];

  const structureHits = structureWords.filter((word =>
    new RegExp(`\\b${word}\\b`, "i").test(text)
  )).length;

  const hasSequence = /\b(first|initially|step 1|then|next|finally|after that)\b/i.test(text);
  const hasOutcome = /\b(result|outcome|impact|improved|reduced|increased|completed|successfully|learned)\b/i.test(text);
  const hasConcreteDetail = /\b\d+\b|%|hours|days|weeks|months|ticket|incident|release|deployment|customer/i.test(text);
  const hasPersonalOwnership = /\b(i|my|me)\b/i.test(text);

  // Clarity
  const clarity = clamp(
    35 +
    Math.min(words, 100) * 0.35 +
    (text.split(/[.!?]/).filter(Boolean).length >= 2 ? 10 : 0) -
    (words > 180 ? 8 : 0)
  );

  // Structure
  const structureScore = clamp(
    30 +
    Math.min(structureHits, 4) * 8 +
    (hasSequence ? 15 : 0) +
    (hasOutcome ? 10 : 0)
  );

  // Specificity
  const specificity = clamp(
    30 +
    Math.min(actionHits, 5) * 6 +
    (hasConcreteDetail ? 15 : 0) +
    (hasOutcome ? 10 : 0) +
    (hasPersonalOwnership ? 5 : 0)
  );

  // Communication
  const communication = clamp(
    40 +
    Math.min(words, 100) * 0.35 +
    (text.split(/[.!?]/).filter(Boolean).length >= 2 ? 10 : 0) -
    (words > 180 ? 10 : 0)
  );

  const overall = clamp(
    relevance * 0.30 +
    clarity * 0.20 +
    structureScore * 0.20 +
    specificity * 0.20 +
    communication * 0.10
  );

  const scores = {
    relevance,
    clarity,
    structure: structureScore,
    specificity,
    communication,
    overall
  };

  const strengths: string[] = [];
  const improvements: string[] = [];
  const tips: string[] = [];

  if (topicCoverage >= 0.35) {
    strengths.push("Your answer addresses concepts related to the question.");
  } else {
    improvements.push("Connect your answer more directly to the specific question asked.");
  }

  if (actionHits >= 2) {
    strengths.push("You described actions and steps instead of only general intentions.");
  } else {
    improvements.push("Include specific actions you personally took or would take.");
  }

  if (hasSequence || structureHits >= 2) {
    strengths.push("Your answer shows a logical sequence of thought.");
  } else {
    improvements.push("Organize your answer into clear steps so the interviewer can follow your approach.");
  }

  if (hasOutcome) {
    strengths.push("You included an outcome, impact, or learning point.");
  } else {
    improvements.push("End with the outcome, expected result, or lesson learned.");
  }

  if (hasConcreteDetail) {
    strengths.push("You included a concrete detail to make the answer more credible.");
  } else {
    improvements.push("Add a specific example, tool, timeline, or measurable detail where possible.");
  }

  if (words < 25) {
    tips.push("Your answer is very short. Add context, actions, and an outcome.");
  } else if (words > 160) {
    tips.push("Try to make your answer more concise and focus on the most important points.");
  } else {
    tips.push("Aim for a concise answer with context, actions, and a clear conclusion.");
  }

  if (relevance < 60) {
    tips.push("Use the key topic from the question in your opening sentence to stay focused.");
  }

  if (!hasOutcome) {
    tips.push("Close with what happened, what you expect to happen, or what you learned.");
  }

  return {
    scores,

    // Backward compatibility for frontend components
    ...scores,

    wordCount: words,
    strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
    tips: tips.slice(0, 3),
    suggestedFramework: getFramework(question)
  };
}
