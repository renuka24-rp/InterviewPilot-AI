export type InterviewQuestion = { category: string; question: string };
export const questionBank: Record<string, InterviewQuestion[]> = {
  Situational: [
    {category:"Situational", question:"A project is behind schedule and a critical dependency is delayed. What steps would you take?"},
    {category:"Situational", question:"Two stakeholders give you conflicting priorities. How would you resolve them?"},
    {category:"Situational", question:"A teammate has not completed an assigned task and the deadline is tomorrow. How would you handle it?"},
    {category:"Situational", question:"A requirement changes halfway through execution. How would you assess and manage the change?"},
    {category:"Situational", question:"You discover an error in a status report shortly before a review. What is your next step?"}
  ],
  Behavioral: [
    {category:"Behavioral", question:"Tell me about a time you had to learn something quickly to complete a task."},
    {category:"Behavioral", question:"Describe a situation where you worked with someone who had a different approach."},
    {category:"Behavioral", question:"Tell me about a mistake you made and what you learned from it."},
    {category:"Behavioral", question:"Describe a time you had to manage multiple deadlines."},
    {category:"Behavioral", question:"Tell me about a time you took initiative to solve a problem."}
  ],
  Technical: [
    {category:"Technical", question:"Explain how you would break a complex project into manageable tasks."},
    {category:"Technical", question:"How do you track dependencies and identify project risks?"},
    {category:"Technical", question:"What is the difference between verification and validation?"},
    {category:"Technical", question:"Explain the purpose of milestones and how you would measure progress."},
    {category:"Technical", question:"How would you use a project tracker to communicate status?"}
  ],
  "Project deep dive": [
    {category:"Project deep dive", question:"Walk me through a project you worked on, from idea to completion."},
    {category:"Project deep dive", question:"How did you define scope and divide work in your project?"},
    {category:"Project deep dive", question:"What challenges did you face and how did you resolve them?"},
    {category:"Project deep dive", question:"How did you validate that your project worked as expected?"},
    {category:"Project deep dive", question:"If you restarted the project, what would you improve?"}
  ]
};
export function demoEvaluate(answer: string) {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const actions = ["planned","prioritized","communicated","tracked","identified","resolved","tested","completed","analyzed","created","coordinated","reviewed","implemented","I"];
  const structure = ["first","then","because","therefore","result","finally","next","impact","learned","outcome","situation","task","action"];
  const hits = actions.filter(w => new RegExp(`\\b${w}\\b`,"i").test(answer)).length;
  const structHits = structure.filter(w => new RegExp(`\\b${w}\\b`,"i").test(answer)).length;
  const clamp = (n:number) => Math.max(20, Math.min(100, Math.round(n)));
  const relevance = clamp(35 + Math.min(hits,5)*8 + Math.min(structHits,4)*4);
  const clarity = clamp(30 + Math.min(words,110)*.45);
  const structureScore = clamp(30 + Math.min(structHits,5)*12 + (words>45?10:0));
  const specificity = clamp(25 + Math.min(words,120)*.4 + Math.min(hits,5)*5);
  const communication = clamp(35 + Math.min(words,100)*.4);
  const overall = Math.round((relevance+clarity+structureScore+specificity+communication)/5);
  const tips:string[]=[];
  if(words<30) tips.push("Expand with context, steps you took, and a result or lesson learned.");
  if(structHits<2) tips.push("Use a clearer sequence: first, next, and finally.");
  if(hits<2) tips.push("Describe specific actions you personally took, not only general intentions.");
  if(!/\d|%|result|outcome|improv|learn/i.test(answer)) tips.push("Include a concrete outcome, measurable result, or takeaway where possible.");
  if(!tips.length) tips.push("Keep the answer focused and support your actions with a specific example.");
  return {overall,relevance,clarity,structure:structureScore,specificity,communication,wordCount:words,tips};
}
