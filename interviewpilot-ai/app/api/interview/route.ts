
import { NextResponse } from "next/server";
import OpenAI from "openai";
import { questionBank } from "@/lib/demo";

function getDemoQuestions(type: string, count: number) {
  const categories =
    type === "Mixed interview"
      ? ["Situational", "Behavioral", "Technical", "Project deep dive"]
      : [type];

  const pool = categories.flatMap(
    (category) => questionBank[category] || []
  );

  if (!pool.length) {
    return [];
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const total = Math.min(Number(count) || 5, 15);

  return Array.from(
    { length: total },
    (_, index) => shuffled[index % shuffled.length]
  );
}

export async function POST(req: Request) {
  try {
    const {
      role,
      level,
      type,
      count,
      jobDescription,
      background,
    } = await req.json();

    // Validate required input
    if (!role || !String(role).trim()) {
      return NextResponse.json(
        { error: "Please enter a target role." },
        { status: 400 }
      );
    }

    // No API key: use Demo mode
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        mode: "demo",
        questions: getDemoQuestions(type, count),
      });
    }

    try {
      const client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });

      const response = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are an interview coach. Generate realistic, fair interview questions tailored to the role, experience level, interview type, and supplied job description. Return valid JSON only with this shape: { questions: [{ category: string, question: string }] }. Avoid duplicates and do not invent candidate facts.",
          },
          {
            role: "user",
            content: JSON.stringify({
              role,
              level,
              type,
              count,
              jobDescription,
              background,
            }),
          },
        ],
      });

      const parsed = JSON.parse(
        response.choices[0]?.message?.content || "{}"
      );

      if (parsed.questions?.length) {
        return NextResponse.json({
          mode: "ai",
          questions: parsed.questions,
        });
      }

      // AI returned no usable questions: fallback
      return NextResponse.json({
        mode: "demo",
        fallback: true,
        questions: getDemoQuestions(type, count),
      });
    } catch (aiError) {
      console.error("AI question generation failed. Using Demo fallback.", aiError);

      // API error, credits exhausted, or other AI failure
      return NextResponse.json({
        mode: "demo",
        fallback: true,
        message: "AI unavailable. Demo questions are being used.",
        questions: getDemoQuestions(type, count),
      });
    }
  } catch (error) {
    console.error("Interview route error:", error);

    return NextResponse.json(
      { error: "Unable to start interview. Please try again." },
      { status: 500 }
    );
  }
}
