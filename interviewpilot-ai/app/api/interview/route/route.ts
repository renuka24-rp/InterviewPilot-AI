import { NextResponse } from "next/server";
import OpenAI from "openai";
import { questionBank } from "@/lib/demo";
export async function POST(req: Request) {
  const { role, level, type, count, jobDescription, background } = await req.json();
  if (!process.env.OPENAI_API_KEY) {
    const categories = type === "Mixed interview" ? ["Situational","Behavioral","Technical","Project deep dive"] : [type];
    const pool = categories.flatMap((c) => questionBank[c] || []);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const questions = Array.from({length:Math.min(Number(count)||5,15)}, (_,i) => shuffled[i % shuffled.length]);
    return NextResponse.json({mode:"demo", questions});
  }
  try {
    const client = new OpenAI({apiKey:process.env.OPENAI_API_KEY});
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.7,
      response_format: {type:"json_object"},
      messages: [
        {role:"system",content:"You are an interview coach. Generate realistic, fair interview questions tailored to role, experience, type and supplied job description. Return valid JSON only with shape {questions:[{category:string,question:string}]}. Avoid duplicate questions and avoid inventing facts about the candidate."},
        {role:"user",content:JSON.stringify({role,level,type,count,jobDescription,background})}
      ]
    });
    const parsed = JSON.parse(response.choices[0]?.message?.content || "{}");
    return NextResponse.json({mode:"ai",questions:parsed.questions || []});
  } catch (error) {
    console.error("Question generation failed", error);
    return NextResponse.json({error:"AI question generation failed. Please retry."},{status:500});
  }
}
