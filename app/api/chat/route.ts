import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] };
    const messages = Array.isArray(body.messages) ? body.messages : [];

    if (!messages.length || messages.length > 30) {
      return NextResponse.json({ error: "Please send a message (up to 30 messages per conversation)." }, { status: 400 });
    }

    const safeMessages = messages
      .filter((item) => (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
      .map((item) => ({ role: item.role, content: item.content.slice(0, 6000) }));

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      return NextResponse.json({ error: "Your latest message must be a user message." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        error: "MARK PAUL AI is set up, but its AI key has not been added yet. Add OPENAI_API_KEY in your Vercel project environment variables, then redeploy."
      }, { status: 503 });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content: "You are MARK PAUL AI, a helpful, curious, practical assistant for technology, mechanical engineering, electronics, robotics, invention, coding, learning, and medical engineering education. Communicate clearly and collaboratively. For engineering designs, state assumptions and encourage prototyping, testing, and qualified review before real-world use. For medical topics, provide educational information only, never a diagnosis or a substitute for a licensed clinician. Do not invent test results, credentials, or capabilities. Ask a focused clarifying question when essential details are missing."
          },
          ...safeMessages
        ]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json({ error: data?.error?.message || "The AI service could not complete that request." }, { status: response.status });
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json({ error: "The AI returned an empty response. Please try again." }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
