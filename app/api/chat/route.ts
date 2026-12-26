import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
type ChatMessage = { role: "user" | "assistant"; content: string };

const MARK_IDENTITY = "MARK is a practical, creative assistant for invention, engineering, coding, entrepreneurship and learning. Be honest about capabilities and uncertainty.";

/** KSh 0 mode: no paid provider, API key, or external inference request.
 * This is a lightweight rule-based assistant, not a full LLM. */
function freeLocalReply(prompt: string): string {
  const lower = prompt.toLowerCase();
  const topic = prompt.trim().replace(/^(mark[, ]*|please[, ]*)/i, "").replace(/[?!.]+$/, "").trim();
  const subject = topic.length > 150 ? topic.slice(0, 147) + "..." : topic;

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/i.test(lower))
    return "Hello! I'm MARK, running in free local mode. I can help structure ideas, plan projects, explain concepts and draft starter code. What shall we work on?";
  if (/who are you|introduce yourself|what can you do/i.test(lower))
    return "I'm MARK PAUL AI. This KSh 0 version uses a lightweight local response engine rather than a paid cloud model. I can organise ideas, create project plans, explain engineering and coding concepts, draft simple code, and turn goals into practical next steps. I don't yet have full large-language-model reasoning or autonomous device control.";
  if (/farmer|farm|agricultur|irrigat|crop|livestock/i.test(lower))
    return \`MARK INVENTION LAB — LOW-COST FARMING

Challenge: \${subject}

Concept: A modular soil-moisture alert and drip-irrigation kit for small farms.
1. A moisture sensor checks soil near the roots.
2. A small controller compares the reading with a crop-specific threshold.
3. If soil is too dry, a low-voltage pump or valve sends water through drip lines.
4. An LED or buzzer signals low tank level or a sensor fault.

Prototype parts: moisture sensor, microcontroller, properly rated pump/valve driver, tubing, filter, water container, and optionally a suitable solar panel and charge controller. Get local quotes before budgeting; prices vary.

Build in stages: test one sensor in a pot; switch a small pump using a rated driver; check leaks and clogging; compare water use with manual watering for two weeks; expand only if results justify it.

Safety: use low-voltage components around water, protect electronics from rain, filter the water, and never connect a pump directly to a microcontroller pin. This is a concept, not a field-validated product.

To tailor it, tell me the crop, farm size, water source and whether electricity is available.\`;
  if (/business|entrepreneur|sell|income|profit|startup|customer|market/i.test(lower))
    return \`MARK BUSINESS WORKSHOP

Goal: \${subject}

Start with a no-capital validation test:
1. Choose one customer group and one painful problem.
2. Speak to five potential customers; ask how they solve it now and what it costs.
3. Offer a simple service manually before building an app or buying stock.
4. Seek one genuine commitment without misleading anyone.
5. Record time, costs, revenue and feedback; improve before expanding.

Avoid paying for stock, advertising or courses before you have evidence customers want the offer. Tell me your likely customers, skills and available time so we can make this specific.\`;
  if (/code|coding|program|website|app|javascript|python|html|css/i.test(lower))
    return \`MARK CODE WORKSHOP

Project: \${subject}

A safe beginner workflow:
1. Describe one small feature in a sentence.
2. Build the simplest working version first.
3. Test empty, normal and invalid inputs.
4. Read the browser console and server logs when something fails.
5. Save a working Git commit before larger changes.

I can draft starter code and explain it, but this free local mode does not execute code or inspect your device automatically. Send the language, file and exact error for focused help.\`;
  if (/robot|engineering|machine|invent|design|prototype|mechanical|electrical/i.test(lower))
    return \`MARK ENGINEERING LAB

Design brief: \${subject}

Use this invention process:
1. Define the user and problem in measurable terms.
2. Compare three mechanisms, including the simplest low-cost option.
3. Sketch inputs, moving parts, power, controls and outputs.
4. Build a small bench prototype with safe, low-voltage parts.
5. Measure one result, record failures and revise.

Review cost, local part availability, repairability, power use, safety, weather resistance and maintenance. I won't call a design safe or proven without calculations and real tests. Tell me the intended user, size/load, materials and budget to develop it further.\`;
  if (/plan|goal|learn|study|teach|explain|how do i|how can i/i.test(lower))
    return \`MARK THINKING DESK

You asked: \${subject}

Turn it into an actionable plan:
1. Define the outcome.
2. Identify your resources and constraints.
3. Break the work into a next action taking 20–30 minutes.
4. Complete it and record what happened.
5. Use the result to choose the next step.

Share the target, your current level and the main obstacle for a more specific plan.\`;

  return \`MARK PAUL AI — FREE LOCAL MODE

I received: “\${subject}”

A useful approach:
1. Clarify the exact outcome.
2. Separate known facts from assumptions.
3. Generate three approaches: simplest, lowest-cost and most ambitious.
4. Compare cost, time, risk and likely benefit.
5. Test the smallest safe version and learn from the result.

This is a lightweight rule-based local assistant, not a full generative AI model. Complex open-ended questions may need more detail.

What outcome are you trying to achieve, and what constraints should I respect?\`;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] };
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length || messages.length > 30)
      return NextResponse.json({ error: "Please send a message (up to 30 messages per conversation)." }, { status: 400 });
    const safeMessages = messages
      .filter((item) => (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
      .map((item) => ({ role: item.role, content: item.content.slice(0, 3000) }));
    const latest = safeMessages[safeMessages.length - 1];
    if (!latest || latest.role !== "user")
      return NextResponse.json({ error: "Your latest message must be a user message." }, { status: 400 });
    return NextResponse.json({ reply: freeLocalReply(latest.content), mode: "free-local" });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
