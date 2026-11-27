"use client";

import { useEffect, useState } from "react";
import { demoEvaluate } from "@/lib/demo";

type Question = {
  category: string;
  question: string;
};

type Feedback = any;
type Page = "dashboard" | "setup" | "interview" | "report" | "focus" | "blueprint" | "tracker" | "testing";

const navigation: { id: Page; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "setup", label: "New interview" },
  { id: "focus", label: "Focus practice" },
  { id: "blueprint", label: "PM Blueprint" },
  { id: "tracker", label: "Project tracker" },
  { id: "testing", label: "Test checklist" },
];

const skills = ["relevance", "clarity", "structure", "specificity", "communication"];

const drills = [
  "A key task is delayed and your deadline is close. What steps would you take?",
  "A stakeholder changes a requirement at the last minute. How do you respond?",
  "A team member isn't responding to updates. What would you do?",
  "You find a mistake shortly before a review. How do you handle it?",
];

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {children}
    </section>
  );
}

function Button({
  children,
  onClick,
  secondary = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
        secondary
          ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          : "bg-violet-600 text-white hover:bg-violet-700"
      }`}
    >
      {children}
    </button>
  );
}

function ScoreBars({ feedback }: { feedback: Feedback }) {
  const scores = feedback?.scores || feedback || {};

  return (
    <div className="space-y-3">
      {skills.map((skill) => {
        const value = Number(scores[skill] || 0);

        return (
          <div
            key={skill}
            className="grid grid-cols-[105px_1fr_32px] items-center gap-2 text-xs"
          >
            <span className="capitalize text-slate-600">{skill}</span>

            <div className="h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-violet-500"
                style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
              />
            </div>

            <b>{value}</b>
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  const [page, setPage] = useState<Page>("dashboard");

  const [role, setRole] = useState("Project Management Intern");
  const [level, setLevel] = useState("Student / Fresher");
  const [type, setType] = useState("Mixed interview");
  const [count, setCount] = useState(5);
  const [jd, setJd] = useState("");
  const [background, setBackground] = useState("");

  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [report, setReport] = useState<any[]>([]);

  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState("demo");

  const [sessions, setSessions] = useState<any[]>([]);
  const [checks, setChecks] = useState<boolean[]>([]);
  const [tasks, setTasks] = useState([
    "Done",
    "Done",
    "In progress",
    "Pending",
    "In progress",
    "Pending",
    "Pending",
  ]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ip_sessions");
      if (saved) setSessions(JSON.parse(saved));
    } catch {
      setSessions([]);
    }
  }, []);

  const startInterview = async () => {
    setBusy(true);
    setFeedback(null);
    setReport([]);
    setQuestions([]);

    try {
      const response = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          level,
          type,
          count,
          jobDescription: jd,
          background,
        }),
      });

      const responseText = await response.text();

      let data: any;
      
      try {
        data = JSON.parse(responseText);
      } catch (error) {
        console.error("Server returned HTML instead of JSON:", responseText);
      
        throw new Error(
          `API returned non-JSON response (${response.status}). Check /api/interview route.`
        );
      }
      if (!response.ok) {
        throw new Error(data.error || "Could not start interview");
      }

      setMode(data.mode || "demo");
      setQuestions(data.questions || []);
      setIndex(0);
      setAnswer("");
      setPage("interview");
    } catch (error: any) {
      alert(error.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const submitAnswer = async (skip = false) => {
    if (!skip && !answer.trim()) return;

    setBusy(true);

    try {
      let data: any;

      if (skip) {
        data = {
          mode: "demo",
          feedback: {
            ...demoEvaluate(""),
            overall: 0,
            tips: ["Try answering this question before skipping next time."],
          },
        };
      } else {
        const response = await fetch("/api/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: questions[index]?.question,
            answer,
            interviewType: type,
          }),
        });

        data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Evaluation failed");
        }
      }

      setMode(data.mode || "demo");
      setFeedback(data.feedback);

      setReport((previous) => [
        ...previous,
        {
          question: questions[index],
          answer: skip ? "Skipped" : answer,
          feedback: data.feedback,
          mode: data.mode,
        },
      ]);
    } catch (error: any) {
      alert(error.message || "Evaluation failed");
    } finally {
      setBusy(false);
    }
  };

  const nextQuestion = () => {
    if (index >= questions.length - 1) {
      const answered = report.filter((item) => item.answer !== "Skipped");

      const average = answered.length
        ? Math.round(
            answered.reduce(
              (sum, item) =>
                sum +
                (item.feedback?.scores?.overall ??
                  item.feedback?.overall ??
                  0),
              0
            ) / answered.length
          )
        : 0;

      const session = {
        role,
        type,
        date: new Date().toLocaleString(),
        score: average,
        report,
      };

      const updated = [session, ...sessions].slice(0, 20);

      setSessions(updated);

      try {
        localStorage.setItem("ip_sessions", JSON.stringify(updated));
      } catch {
        // Session remains available in the current UI.
      }

      setPage("report");
      return;
    }

    setIndex((previous) => previous + 1);
    setAnswer("");
    setFeedback(null);
  };

  const pageTitles: Record<Page, string> = {
    dashboard: "Dashboard",
    setup: "New interview",
    interview: "Interview session",
    report: "Practice report",
    focus: "Focus practice",
    blueprint: "PM Blueprint",
    tracker: "Project tracker",
    testing: "Test checklist",
  };

  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar */}
      <aside className="w-full bg-[#171b2b] p-4 text-white md:min-h-screen md:w-56 md:p-5">
        <div className="mb-1 text-xl font-extrabold tracking-tight">
          Interview<span className="text-violet-300">pilot</span> AI
        </div>

        <div className="mb-7 text-[10px] tracking-[2px] text-slate-400">
          PRACTICE WITH PURPOSE
        </div>

        <div className="mb-2 text-[10px] tracking-widest text-slate-400">
          WORKSPACE
        </div>

        <div className="space-y-1">
          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`block w-full rounded-xl px-3 py-2.5 text-left text-sm ${
                page === item.id
                  ? "bg-slate-700 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-7 rounded-xl bg-slate-800 p-3 text-xs leading-5 text-slate-300">
          <b>Demo / AI mode</b>
          <p className="mt-1">
            {mode === "ai"
              ? "Live AI evaluation connected"
              : "Demo evaluation active"}
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="w-full flex-1 p-4 md:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-4">
          <span className="text-xs text-slate-500">
            Workspace / {pageTitles[page]}
          </span>

          <span className="rounded-full border bg-white px-3 py-2 text-xs text-slate-600">
            Candidate workspace
          </span>
        </div>

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <>
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome to InterviewPilot 👋
            </h1>

            <p className="mb-6 mt-1 text-sm text-slate-500">
              Practice, improve, and build confidence for your next interview.
            </p>

            <Panel>
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                YOUR NEXT STEP
              </span>

              <h2 className="mt-3 text-xl font-bold">
                Ready for your next interview?
              </h2>

              <p className="mb-4 text-sm text-slate-500">
                Create a practice session tailored to your target role.
              </p>

              <Button onClick={() => setPage("setup")}>
                Start interview →
              </Button>
            </Panel>

            <div className="my-5 grid gap-4 md:grid-cols-3">
              <Panel>
                <small className="text-slate-500">Sessions completed</small>
                <div className="my-2 text-3xl font-bold">{sessions.length}</div>
                <p className="text-xs text-slate-500">Saved in this browser</p>
              </Panel>

              <Panel>
                <small className="text-slate-500">Average score</small>
                <div className="my-2 text-3xl font-bold">
                  {sessions.length
                    ? Math.round(
                        sessions.reduce((sum, item) => sum + item.score, 0) /
                          sessions.length
                      )
                    : "—"}
                </div>
                <p className="text-xs text-slate-500">Across practice sessions</p>
              </Panel>

              <Panel>
                <small className="text-slate-500">Practice focus</small>
                <div className="my-2 text-3xl">🎯</div>
                <p className="text-xs text-slate-500">
                  Answer structure & specific examples
                </p>
              </Panel>
            </div>

            <Panel>
              <h2 className="font-bold">How it works</h2>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <p className="text-sm text-slate-600">
                  <b>1. Practice</b>
                  <br />
                  Choose role, level and interview type.
                </p>

                <p className="text-sm text-slate-600">
                  <b>2. Reflect</b>
                  <br />
                  Review feedback and your strengths.
                </p>

                <p className="text-sm text-slate-600">
                  <b>3. Improve</b>
                  <br />
                  Find gaps and focus on weak areas.
                </p>

                <p className="text-sm text-slate-600">
                  <b>4. Repeat</b>
                  <br />
                  Practice again and track progress.
                </p>
              </div>
            </Panel>

            <div className="mt-5">
              <Panel>
                <h2 className="mb-3 font-bold">Recent sessions</h2>

                {sessions.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No sessions yet. Complete an interview to see it here.
                  </p>
                ) : (
                  sessions.slice(0, 5).map((session, i) => (
                    <div
                      key={i}
                      className="flex justify-between border-t py-3 text-sm"
                    >
                      <span>
                        {session.role}
                        <small className="ml-2 text-slate-400">
                          {session.date}
                        </small>
                      </span>
                      <b>{session.score}/100</b>
                    </div>
                  ))
                )}
              </Panel>
            </div>
          </>
        )}

        {/* INTERVIEW SETUP */}
        {page === "setup" && (
          <>
            <h1 className="text-2xl font-bold">Configure interview</h1>

            <p className="mb-5 text-sm text-slate-500">
              Personalize a session based on the job you are targeting.
            </p>

            <Panel>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600">
                  Target role
                  <input
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1 w-full rounded-lg border p-3 text-sm"
                    placeholder="e.g. Product Manager"
                  />
                </label>

                <label className="text-xs font-semibold text-slate-600">
                  Experience level
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="mt-1 w-full rounded-lg border p-3 text-sm"
                  >
                    <option>Student / Fresher</option>
                    <option>0–2 years</option>
                    <option>2–5 years</option>
                    <option>5+ years</option>
                  </select>
                </label>

                <label className="text-xs font-semibold text-slate-600">
                  Interview type
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="mt-1 w-full rounded-lg border p-3 text-sm"
                  >
                    {[
                      "Mixed interview",
                      "Behavioral",
                      "Situational",
                      "Technical",
                      "Project deep dive",
                    ].map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>

                <label className="text-xs font-semibold text-slate-600">
                  Number of questions
                  <select
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border p-3 text-sm"
                  >
                    {[3, 5, 10, 15].map((number) => (
                      <option key={number} value={number}>
                        {number}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="mt-4 block text-xs font-semibold text-slate-600">
                Job description / context
                <textarea
                  value={jd}
                  onChange={(e) => setJd(e.target.value)}
                  className="mt-1 min-h-28 w-full rounded-lg border p-3 text-sm"
                  placeholder="Paste the job description here..."
                />
              </label>

              <label className="mt-4 block text-xs font-semibold text-slate-600">
                Candidate background
                <textarea
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  className="mt-1 min-h-24 w-full rounded-lg border p-3 text-sm"
                  placeholder="Projects, skills, experience..."
                />
              </label>

              <div className="mt-5">
                <Button onClick={startInterview} disabled={busy}>
                  {busy ? "Generating..." : "Start practice →"}
                </Button>
              </div>
            </Panel>
          </>
        )}

        {/* INTERVIEW */}
        {page === "interview" && questions.length > 0 && (
          <>
            <div className="mb-3 flex justify-between">
              <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                {mode.toUpperCase()} SESSION
              </span>

              <span className="text-xs text-slate-500">
                Question {index + 1} / {questions.length}
              </span>
            </div>

            <div className="mb-5 h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-violet-500 transition-all"
                style={{ width: `${((index + 1) / questions.length) * 100}%` }}
              />
            </div>

            <Panel>
              <p className="text-xs text-slate-500">
                {questions[index]?.category}
              </p>

              <h2 className="my-4 text-xl font-semibold leading-7">
                {questions[index]?.question}
              </h2>

              <p className="text-xs text-slate-500">
                Tip: Use STAR for behavioral questions, or explain your reasoning
                step-by-step for situational questions.
              </p>

              <label className="mt-4 block text-sm font-semibold">
                Your answer
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={!!feedback}
                  className="mt-1 min-h-40 w-full rounded-xl border p-3 text-sm"
                  placeholder="Structure your answer. Explain your approach and actions..."
                />
              </label>

              <div className="mt-4 flex justify-between">
                <Button
                  secondary
                  onClick={() => submitAnswer(true)}
                  disabled={busy || !!feedback}
                >
                  Skip
                </Button>

                <Button
                  onClick={() => submitAnswer(false)}
                  disabled={busy || !!feedback || !answer.trim()}
                >
                  {busy ? "Evaluating..." : "Submit answer →"}
                </Button>
              </div>
            </Panel>

            {feedback && (
              <div className="mt-4">
                <Panel>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-bold">Feedback</h2>

                    <span className="rounded-full bg-amber-50 px-2 py-1 text-xs text-amber-700">
                      {mode === "ai" ? "AI evaluation" : "DEMO / HEURISTIC"}
                    </span>
                  </div>

                  <div className="mb-4 text-3xl font-extrabold text-violet-700">
                    {(feedback.scores?.overall ?? feedback.overall ?? 0)}/100
                  </div>

                  <ScoreBars feedback={feedback} />

                  <h3 className="mt-5 font-bold">Suggestions</h3>

                  <ul className="mt-2 list-disc pl-5 text-sm text-slate-600">
                    {(feedback.tips || feedback.improvements || []).map(
                      (tip: string, i: number) => (
                        <li key={i}>{tip}</li>
                      )
                    )}
                  </ul>

                  {feedback.suggestedFramework && (
                    <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                      {feedback.suggestedFramework}
                    </p>
                  )}

                  <div className="mt-4">
                    <Button onClick={nextQuestion}>
                      {index === questions.length - 1
                        ? "View report →"
                        : "Next question →"}
                    </Button>
                  </div>
                </Panel>
              </div>
            )}
          </>
        )}

        {/* REPORT */}
        {page === "report" && (
          <>
            <h1 className="text-2xl font-bold">Practice report</h1>

            <p className="mb-5 text-sm text-slate-500">
              Review this session and choose what to improve next.
            </p>

            <Panel>
              <div className="mb-2 text-xs text-slate-500">
                Session review · Feedback mode varies
              </div>

              <div className="text-4xl font-extrabold text-violet-700">
                {report.length
                  ? Math.round(
                      report
                        .filter((item) => item.answer !== "Skipped")
                        .reduce(
                          (sum, item) =>
                            sum +
                            (item.feedback?.scores?.overall ??
                              item.feedback?.overall ??
                              0),
                          0
                        ) /
                        Math.max(
                          1,
                          report.filter((item) => item.answer !== "Skipped").length
                        )
                    )
                  : 0}
                /100
              </div>

              <p className="text-xs text-slate-500">
                Average of answered questions. Demo scores are heuristic.
              </p>
            </Panel>

            <div className="my-4 grid gap-4 md:grid-cols-2">
              <Panel>
                <h2 className="mb-4 font-bold">Skill breakdown</h2>

                {report.length > 0 && (
                  <ScoreBars
                    feedback={{
                      scores: Object.fromEntries(
                        skills.map((skill) => [
                          skill,
                          Math.round(
                            report.reduce(
                              (sum, item) =>
                                sum +
                                (item.feedback?.scores?.[skill] ??
                                  item.feedback?.[skill] ??
                                  0),
                              0
                            ) / report.length
                          ),
                        ])
                      ),
                    }}
                  />
                )}
              </Panel>

              <Panel>
                <h2 className="mb-3 font-bold">Feedback summary</h2>

                <h3 className="mb-1 text-sm font-semibold text-emerald-700">
                  Strengths
                </h3>

                <ul className="mb-4 list-disc pl-5 text-sm text-slate-600">
                  {report
                    .flatMap((item) => item.feedback?.strengths || [])
                    .slice(0, 4)
                    .map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                </ul>

                <h3 className="mb-1 text-sm font-semibold">Improve next</h3>

                <ul className="list-disc pl-5 text-sm text-slate-600">
                  {report
                    .flatMap(
                      (item) =>
                        item.feedback?.improvements || item.feedback?.tips || []
                    )
                    .slice(0, 5)
                    .map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                </ul>
              </Panel>
            </div>

            <Panel>
              <h2 className="mb-3 font-bold">Question review</h2>

              {report.map((item, i) => (
                <div key={i} className="border-t py-3">
                  <b className="text-sm">
                    {i + 1}. {item.question?.question}
                  </b>

                  <p className="mt-1 text-xs text-slate-500">
                    Your answer: {item.answer.slice(0, 350) || "Skipped"}
                  </p>

                  <strong className="text-violet-700">
                    {item.feedback?.scores?.overall ??
                      item.feedback?.overall ??
                      0}
                    /100
                  </strong>
                </div>
              ))}
            </Panel>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button onClick={() => setPage("focus")}>
                Practice weak areas →
              </Button>

              <Button secondary onClick={() => setPage("setup")}>
                New interview
              </Button>

              <Button secondary onClick={() => setPage("dashboard")}>
                Dashboard
              </Button>
            </div>
          </>
        )}

        {/* FOCUS PRACTICE */}
        {page === "focus" && (
          <>
            <h1 className="text-2xl font-bold">Focus practice</h1>

            <p className="mb-5 text-sm text-slate-500">
              Target weak areas with short drills.
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              <Panel>
                <h2 className="font-bold">STAR method</h2>
                <p className="mt-2 text-sm text-slate-600">
                  <b>S</b>ituation — context
                  <br />
                  <b>T</b>ask — your responsibility
                  <br />
                  <b>A</b>ction — what you did
                  <br />
                  <b>R</b>esult — outcome or learning
                </p>
              </Panel>

              <Panel>
                <h2 className="font-bold">P.A.C.E. situational method</h2>
                <p className="mt-2 text-sm text-slate-600">
                  <b>P</b>roblem — clarify
                  <br />
                  <b>A</b>ssess — impact, urgency, dependency
                  <br />
                  <b>C</b>ommunicate — align
                  <br />
                  <b>E</b>xecute — track, validate, close
                </p>
              </Panel>
            </div>

            <QuickDrill />
          </>
        )}

        {/* PM BLUEPRINT */}
        {page === "blueprint" && (
          <>
            <h1 className="text-2xl font-bold">Product blueprint</h1>

            <p className="mb-5 text-sm text-slate-500">
              InterviewPilot AI — Product definition & MVP decision.
            </p>

            <Panel>
              <h2 className="font-bold">Problem statement</h2>
              <p className="mt-2 text-sm text-slate-600">
                Students and early-career candidates struggle to get personalized,
                structured interview practice with actionable feedback.
              </p>

              <h2 className="mt-5 font-bold">Target persona</h2>
              <p className="mt-2 text-sm text-slate-600">
                Student or fresher preparing for internship or placement interviews,
                with limited access to personalized coaching.
              </p>

              <h2 className="mt-5 font-bold">Product hypothesis</h2>
              <p className="mt-2 text-sm text-slate-600">
                If candidates practice role-specific interviews and receive
                structured feedback, they can identify gaps and improve answer
                quality.
              </p>
            </Panel>

            <div className="mt-4">
              <Panel>
                <h2 className="mb-3 font-bold">MVP prioritization</h2>

                <table className="w-full text-left text-sm">
                  <tbody>
                    {[
                      ["Interview setup", "P0", "Personalization"],
                      ["Question generation", "P0", "Core experience"],
                      ["Answer evaluation", "P0", "Value proposition"],
                      ["Results & retry", "P0", "Learning loop"],
                      ["Session history", "P1", "Retention"],
                      ["Voice / avatar", "P2", "Higher complexity"],
                    ].map((row, i) => (
                      <tr key={i} className="border-t">
                        <td className="py-2">{row[0]}</td>
                        <td>
                          <span className="rounded-full bg-violet-50 px-2 py-1 text-xs text-violet-700">
                            {row[1]}
                          </span>
                        </td>
                        <td className="text-slate-500">{row[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
            </div>

            <div className="mt-4">
              <Panel>
                <h2 className="font-bold">User journey</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Landing → Setup → Interview → Answer → Feedback → Report → Focus
                  practice → Retry
                </p>
              </Panel>
            </div>

            <div className="mt-4">
              <Panel>
                <h2 className="font-bold">Proposed product metrics</h2>

                <ul className="mt-2 list-disc pl-5 text-sm text-slate-600">
                  <li>Interview completion rate</li>
                  <li>Feedback helpfulness rating</li>
                  <li>Practice repeat rate</li>
                  <li>Weak-skill improvement across attempts</li>
                  <li>Time to complete a session</li>
                </ul>

                <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  These are proposed metrics only. No real user analytics have
                  been collected.
                </p>
              </Panel>
            </div>
          </>
        )}

        {/* PROJECT TRACKER */}
        {page === "tracker" && (
          <>
            <h1 className="text-2xl font-bold">Project tracker</h1>

            <p className="mb-5 text-sm text-slate-500">
              Sample build plan for InterviewPilot MVP. Update statuses to reflect
              actual work.
            </p>

            <Panel>
              <h2 className="mb-4 font-bold">Workstreams</h2>

              {[
                ["Product discovery", "Define persona and problem statement"],
                ["MVP scope", "Prioritize P0/P1/P2 features"],
                ["Frontend", "Build setup and interview UI"],
                ["AI integration", "Server-side API and evaluation prompt"],
                ["Results", "Report and focus practice"],
                ["QA", "Test key journeys and edge cases"],
                ["Deployment", "Deploy and configure environment variables"],
              ].map((task, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center justify-between gap-2 border-t py-3"
                >
                  <div>
                    <b className="text-sm">{task[0]}</b>
                    <p className="text-xs text-slate-500">{task[1]}</p>
                  </div>

                  <select
                    value={tasks[i]}
                    onChange={(e) =>
                      setTasks((previous) =>
                        previous.map((status, j) =>
                          j === i ? e.target.value : status
                        )
                      )
                    }
                    className="rounded-lg border px-3 py-2 text-xs"
                  >
                    <option>Pending</option>
                    <option>In progress</option>
                    <option>Done</option>
                  </select>
                </div>
              ))}
            </Panel>

            <div className="mt-4">
              <Panel>
                <h2 className="mb-3 font-bold">Risk register</h2>

                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
                  <li>AI API unavailable → demo fallback and retry handling.</li>
                  <li>Feedback inconsistency → rubric and prompt validation.</li>
                  <li>Scope creep → protect P0 scope.</li>
                  <li>Privacy → avoid storing sensitive candidate details.</li>
                  <li>Deployment errors → build test and environment checks.</li>
                </ul>
              </Panel>
            </div>
          </>
        )}

        {/* TEST CHECKLIST */}
        {page === "testing" && (
          <>
            <h1 className="text-2xl font-bold">Test checklist</h1>

            <p className="mb-5 text-sm text-slate-500">
              Mark checks only after you have actually tested them.
            </p>

            <Panel>
              {[
                "Setup form accepts role and interview type",
                "Questions display and progress updates",
                "Empty answer cannot be submitted",
                "Submit answer produces labeled demo/AI feedback",
                "Skip question flow works",
                "Report appears after final question",
                "Focus practice gives feedback",
                "Navigation works across tabs",
                "Demo mode is disclosed",
                "Mobile layout is readable",
              ].map((item, i) => (
                <label
                  key={i}
                  className="flex items-start gap-3 border-b py-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={!!checks[i]}
                    onChange={(e) =>
                      setChecks((previous) => {
                        const updated = [...previous];
                        updated[i] = e.target.checked;
                        return updated;
                      })
                    }
                    className="mt-1"
                  />
                  <span>{item}</span>
                </label>
              ))}

              <p className="mt-3 text-xs text-slate-500">
                {checks.filter(Boolean).length}/10 checks complete
              </p>

              <Button secondary onClick={() => setChecks([])}>
                Reset checklist
              </Button>
            </Panel>
          </>
        )}

        {/* FOOTER */}
        <footer className="mt-8 text-center text-xs text-slate-400">
          InterviewPilot AI · Prototype · Feedback is coaching guidance, not a
          hiring prediction.
        </footer>
      </main>
    </div>
  );
}

function QuickDrill() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<any>(null);

  return (
    <div className="mt-4">
      <Panel>
        <h2 className="font-bold">Quick drill</h2>

        <p className="mt-3 font-semibold text-slate-800">
          {drills[questionIndex]}
        </p>

        <textarea
          className="mt-3 min-h-32 w-full rounded-xl border p-3 text-sm"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Try answering in 5–7 sentences..."
        />

        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            onClick={() => {
              if (!answer.trim()) return;
              setResult(demoEvaluate(answer));
            }}
            disabled={!answer.trim()}
          >
            Get demo feedback
          </Button>

          <Button
            secondary
            onClick={() => {
              setQuestionIndex((previous) => (previous + 1) % drills.length);
              setAnswer("");
              setResult(null);
            }}
          >
            Next scenario
          </Button>
        </div>

        {result && (
          <div className="mt-4 rounded-xl bg-violet-50 p-4 text-sm">
            <b>Simulated score: {result.overall}/100</b>

            <ul className="mt-2 list-disc pl-5">
              {(result.tips || []).map((tip: string, i: number) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </Panel>
    </div>
  );
}