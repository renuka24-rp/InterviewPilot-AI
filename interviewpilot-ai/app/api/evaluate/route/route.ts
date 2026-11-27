import { NextResponse } from "next/server";
import OpenAI from "openai";
import { demoEvaluate } from "@/lib/demo";
export async function POST(req: Request) {
  const { question, answer, interviewType } = await req.json();
  if (!answer || !String(answer).trim()) return NextResponse.json({error:"Answer is required."},{status:400});
  if (!process.env.OPENAI_API_KEY) return NextResponse.json({mode:"demo", feedback:demoEvaluate(answer)});
  try {
    const client = new OpenAI({apiKey:process.env.OPENAI_API_KEY});
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature:0.3,
      response_format:{type:"json_object"},
      messages:[
        {role:"system",content:"You are a supportive, evidence-based interview coach. Evaluate only the answer text, never infer unstated candidate facts. Scores 0-100 for relevance, clarity, structure, specificity, communication. Give 2 strengths, 2 improvements, and one suggested answer framework (do not fabricate personal experiences; use placeholders when needed). For behavioral questions consider STAR. For situational questions assess reasoning, prioritization, communication, follow-through. Return JSON: {scores:{relevance:number,clarity:number,structure:number,specificity:number,communication:number,overall:number},strengths:string[],improvements:string[],suggestedFramework:string}. Be calibrated; scores are coaching estimates, not hiring predictions."},
        {role:"user",content:JSON.stringify({question,answer,interviewType})}
      ]
    });
    const feedback=JSON.parse(response.choices[0]?.message?.content||"{}");
    return NextResponse.json({mode:"ai",feedback});
  } catch (err) {
    console.error("Evaluation error",err);
    return NextResponse.json({error:"Evaluation failed. Please retry."},{status:500});
  }
}
