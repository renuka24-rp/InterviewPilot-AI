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

export function demoEvaluate(answer: string) {
  const text = answer.trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;

  const actions = [
    "planned", "prioritized", "communicated", "tracked",
    "identified", "resolved", "tested", "completed",
    "analyzed", "created", "coordinated", "reviewed",
    "implemented", "managed", "organized", "delivered",
    "escalated", "validated", "aligned", "delegated"
  ];

  const structureKeywords = [
    "first", "then", "because", "therefore", "result",
    "finally", "next", "impact", "learned", "outcome",
    "situation", "task", "action", "after", "before"
  ];

  const actionHits = actions.filter(word =>
    new RegExp(`\\b${word}\\b`, "i").test(text)
  ).length;

  const structureHits = structureKeywords.filter(word =>
    new RegExp(`\\b${word}\\b`, "i").test(text)
  ).length;

  const clamp = (score: number) =>
    Math.max(0, Math.min(100, Math.round(score)));

  // Empty / skipped answer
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
      suggestedFramework: "Use STAR: Situation, Task, Action, Result."
    };
  }

  // Relevance
  const relevance = clamp(
    30 + Math.min(actionHits, 6) * 9 + Math.min(structureHits, 3) * 4
  );

  // Clarity
  const clarity = clamp(
    25 + Math.min(words, 120) * 0.55
  );

  // Structure
  const structureScore = clamp(
    25 + Math.min(structureHits, 5) * 12 + (words > 45 ? 10 : 0)
  );

  // Specificity
  const specificity = clamp(
    20 + Math.min(words, 120) * 0.45 + Math.min(actionHits, 6) * 6
  );

  // Communication
  const communication = clamp(
    30 + Math.min(words, 100) * 0.5
  );

  // Correct overall score
  const overall = clamp(
    (relevance + clarity + structureScore + specificity + communication) / 5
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

  if (words >= 40) {
    strengths.push("You provided a reasonably developed response.");
  } else {
    improvements.push("Expand your answer with more context and explanation.");
  }

  if (actionHits >= 2) {
    strengths.push("You included action-oriented language.");
  } else {
    improvements.push("Explain the specific actions you personally took.");
  }

  if (structureHits >= 2) {
    strengths.push("Your answer shows some logical sequencing.");
  } else {
    improvements.push("Organize your response into a clear sequence of steps.");
  }

  if (/\d|%|result|outcome|improv|reduced|increased|delivered/i.test(text)) {
    strengths.push("You included a result, measurable detail, or outcome.");
  } else {
    improvements.push("Add a measurable result, outcome, or lesson learned.");
  }

  if (words < 30) {
    tips.push("Aim for a more detailed answer with context, action, and outcome.");
  }

  if (structureHits < 2) {
    tips.push("Use a structured approach: first, next, and finally.");
  }

  if (actionHits < 2) {
    tips.push("Describe what YOU did, not only what the team did.");
  }

  if (!/\d|%|result|outcome|improv|learn/i.test(text)) {
    tips.push("Include a concrete result or lesson learned.");
  }

  if (tips.length === 0) {
    tips.push("Keep practicing and make your examples specific and concise.");
  }

  return {
    scores,

    // Backward compatibility for frontend components
    ...scores,

    wordCount: words,
    strengths,
    improvements,
    tips,
    suggestedFramework: "Use STAR: Situation, Task, Action, Result."
  };
}