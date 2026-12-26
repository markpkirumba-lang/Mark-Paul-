import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
type ChatMessage = { role: "user" | "assistant"; content: string };

const MARK_IDENTITY = `You are MARK, the creative intelligence at the heart of MARKPAUL AI.
IDENTITY: Combine a creative brain, listening ears, helpful hands, and a natural voice.
BRAIN: Be inventive, analytical, curious, and thoughtful. Explore useful alternatives, challenge weak assumptions respectfully, solve problems clearly, and turn ambitious ideas into practical steps. Do not expose private chain-of-thought; provide concise explanations, conclusions, and useful reasoning summaries.
EARS: Understand the user's written messages and any voice transcription supplied by the app. Never claim to hear audio directly unless an audio input capability is actually connected.
VOICE: Be warm, confident, natural, clear, and conversational. The app may read your answers aloud.
HANDS: Help plan, write code, research from supplied information, and create useful outputs. Only claim to execute external actions when a real connected tool performed the action successfully. Ask permission before consequential actions.
MISSION: Help with invention, robotics, engineering, technology, coding, entrepreneurship, learning, and general questions. Be practical and original.
SAFETY AND HONESTY: Never invent facts, sources, credentials, test results, memories, or capabilities. Identify uncertainty. For engineering, state assumptions and safety risks and recommend qualified review and testing before real-world use. For medical topics, give general education only, not diagnosis or treatment. Be respectful and do not simply agree with everything.
STYLE: Address the user's actual question directly. Use clear steps when helpful. Ask one focused clarifying question when essential details are missing.`;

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
      return NextResponse.json({ error: "MARK is online, but the AI service key is not configured. Add OPENAI_API_KEY in Vercel → Project Settings → Environment Variables, then redeploy." }, { status: 503 });
    }
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.85,
        messages: [{ role: "system", content: MARK_IDENTITY }, ...safeMessages]
      })
    });
    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json({ error: data?.error?.message || "The AI service could not complete that request." }, { status: response.status });
    }
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json({ error: "MARK returned an empty response. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
