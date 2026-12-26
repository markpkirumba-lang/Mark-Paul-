# MARK PAUL AI

A responsive voice-and-text AI workspace focused on technology, mechanical engineering, robotics, invention, coding, and medical engineering education.

## Stack

- Next.js App Router and React
- TypeScript for application and API types
- CSS for responsive interface styling
- Browser Speech Recognition for voice input (browser support varies)
- Browser Speech Synthesis for spoken AI replies
- OpenAI API called from a server-side route; the API key is never exposed to the browser

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your OpenAI API key.
4. Run `npm run dev` and open http://localhost:3000.

## Deploy on Vercel

1. Import `markpkirumba-lang/Mark-Paul-` into Vercel.
2. Keep the framework preset as Next.js.
3. Add `OPENAI_API_KEY` in Project Settings → Environment Variables.
4. Deploy (or redeploy after adding the key).

Do not commit real API keys. Voice input requires microphone permission and a supported browser; Chrome on Android is a good option.

## Safety

MARK PAUL AI is an educational assistant. Engineering plans require appropriate testing and qualified review. Medical content is informational and is not a diagnosis or medical care.
