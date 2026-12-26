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

  if (/\b(system architecture|what language|programming language|what is mark built|how is mark built|how does mark work|python|node\.js|javascript|typescript|jarvis)\b/i.test(lower)) {
    return `MARK SYSTEM ARCHITECTURE — TECHNICAL BLUEPRINT

CURRENT DEPLOYED FOUNDATION
• User interface: React + Next.js, written in TypeScript.
• Server/API: Next.js route handlers running on Node.js.
• Hosting: Vercel deployment connected to the GitHub repository.
• Voice input: browser SpeechRecognition / Web Speech API when the browser supports it and microphone permission is granted.
• Voice output: browser speechSynthesis. The app requests the en-KE voice locale, but the actual voice depends on voices installed on the device.
• Project memory: currently stored in this browser's localStorage on this device. It is not yet a cloud database or cross-device sync.
• Current intelligence: a lightweight rule-based response engine. It is not yet a connected large language model, autonomous agent or general-purpose reasoning engine.

LANGUAGES AND THEIR JOBS
1. TypeScript / JavaScript — the live app interface, interactions and current server routes.
2. Node.js — runs the current server-side API logic.
3. Python — a strong next choice for a dedicated intelligence and automation service, for example with FastAPI, data analysis, engineering calculations and specialist tools. Python is not currently connected to this deployment.
4. HTML and CSS — structure, layout, responsive design and holographic visual effects.
5. SQL — a future database layer for secure accounts, shared project storage and searchable project history.
6. Other languages such as C#, Java or PHP should only be added when a real platform requirement calls for them; they are not currently part of MARK's deployed stack.

HOW TO MAKE MARK MORE CAPABLE
PHASE 1 — Reliable core: keep the Next.js + TypeScript interface and Node.js API.
PHASE 2 — Python intelligence service: create a separate FastAPI service for Python execution in a restricted environment, calculations and specialist project tools. Do not execute arbitrary user code directly on the production server.
PHASE 3 — Real AI model: connect an approved model provider through a protected server-side API key. The browser must never receive secret keys.
PHASE 4 — Memory: add authenticated database storage so projects can be saved securely and accessed across devices.
PHASE 5 — Tools and actions: add permission-controlled tools for project files, calculations, code testing and integrations. MARK must ask before consequential external actions.

SPOKEN AND WRITTEN LANGUAGES
• The interface and default responses are in English.
• Voice recognition and spoken output depend on browser/device language support. en-KE is requested for speech output, but a Kenyan English voice is not guaranteed to exist on every phone.
• Additional languages such as Kiswahili can be added deliberately and tested; they should not be claimed as active until implemented.

ENGINEERING RULE
MARK reports what is installed, what is planned and what has been tested separately. A design or code suggestion is not the same as a working, tested feature.

This is the actual status of the current build, not a claim that every planned module already exists.`;
  }
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/i.test(lower))
    return "Hello! I'm MARK, running in free local mode. I can help structure ideas, plan projects, explain concepts and draft starter code. What shall we work on?";
  if (/who are you|introduce yourself|what can you do/i.test(lower))
    return "I'm MARK PAUL AI. This KSh 0 version uses a lightweight local response engine rather than a paid cloud model. I can organise ideas, create project plans, explain engineering and coding concepts, draft simple code, and turn goals into practical next steps. I don't yet have full large-language-model reasoning or autonomous device control.";
  if (/farmer|farm|agricultur|irrigat|crop|livestock/i.test(lower))
    return `MARK INVENTION LAB — LOW-COST FARMING

Challenge: ${subject}

Concept: A modular soil-moisture alert and drip-irrigation kit for small farms.
1. A moisture sensor checks soil near the roots.
2. A small controller compares the reading with a crop-specific threshold.
3. If soil is too dry, a low-voltage pump or valve sends water through drip lines.
4. An LED or buzzer signals low tank level or a sensor fault.

Prototype parts: moisture sensor, microcontroller, properly rated pump/valve driver, tubing, filter, water container, and optionally a suitable solar panel and charge controller. Get local quotes before budgeting; prices vary.

Build in stages: test one sensor in a pot; switch a small pump using a rated driver; check leaks and clogging; compare water use with manual watering for two weeks; expand only if results justify it.

Safety: use low-voltage components around water, protect electronics from rain, filter the water, and never connect a pump directly to a microcontroller pin. This is a concept, not a field-validated product.

To tailor it, tell me the crop, farm size, water source and whether electricity is available.`;
  if (/business|entrepreneur|sell|income|profit|startup|customer|market/i.test(lower))
    return `MARK BUSINESS WORKSHOP

Goal: ${subject}

Start with a no-capital validation test:
1. Choose one customer group and one painful problem.
2. Speak to five potential customers; ask how they solve it now and what it costs.
3. Offer a simple service manually before building an app or buying stock.
4. Seek one genuine commitment without misleading anyone.
5. Record time, costs, revenue and feedback; improve before expanding.

Avoid paying for stock, advertising or courses before you have evidence customers want the offer. Tell me your likely customers, skills and available time so we can make this specific.`;
  if (/code|coding|program|website|app|javascript|python|html|css/i.test(lower))
    return `MARK CODE WORKSHOP

Project: ${subject}

A safe beginner workflow:
1. Describe one small feature in a sentence.
2. Build the simplest working version first.
3. Test empty, normal and invalid inputs.
4. Read the browser console and server logs when something fails.
5. Save a working Git commit before larger changes.

I can draft starter code and explain it, but this free local mode does not execute code or inspect your device automatically. Send the language, file and exact error for focused help.`;
  if (/robot|engineering|machine|invent|design|prototype|mechanical|electrical/i.test(lower))
    return `MARK ENGINEERING LAB

Design brief: ${subject}

Use this invention process:
1. Define the user and problem in measurable terms.
2. Compare three mechanisms, including the simplest low-cost option.
3. Sketch inputs, moving parts, power, controls and outputs.
4. Build a small bench prototype with safe, low-voltage parts.
5. Measure one result, record failures and revise.

Review cost, local part availability, repairability, power use, safety, weather resistance and maintenance. I won't call a design safe or proven without calculations and real tests. Tell me the intended user, size/load, materials and budget to develop it further.`;
  if (/plan|goal|learn|study|teach|explain|how do i|how can i/i.test(lower))
    return `MARK THINKING DESK

You asked: ${subject}

Turn it into an actionable plan:
1. Define the outcome.
2. Identify your resources and constraints.
3. Break the work into a next action taking 20–30 minutes.
4. Complete it and record what happened.
5. Use the result to choose the next step.

Share the target, your current level and the main obstacle for a more specific plan.`;

  return `MARK PAUL AI — FREE LOCAL MODE

I received: “${subject}”

A useful approach:
1. Clarify the exact outcome.
2. Separate known facts from assumptions.
3. Generate three approaches: simplest, lowest-cost and most ambitious.
4. Compare cost, time, risk and likely benefit.
5. Test the smallest safe version and learn from the result.

This is a lightweight rule-based local assistant, not a full generative AI model. Complex open-ended questions may need more detail.

What outcome are you trying to achieve, and what constraints should I respect?`;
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
