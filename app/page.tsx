"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
type SpeechRecognitionResultEvent = Event & { results: SpeechRecognitionResultList };
type SpeechRecognitionErrorEvent = Event & { error: string };
type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const starters = [
  { icon: "⚙️", title: "Mechanical engineering", prompt: "Help me plan a mechanical engineering project. Ask me about the problem, size, materials, and budget." },
  { icon: "🤖", title: "Robotics & invention", prompt: "I want to invent a useful robot. Help me develop the idea step by step." },
  { icon: "🧬", title: "Medical engineering", prompt: "Explain an exciting medical engineering technology and how it works." },
  { icon: "💻", title: "Technology & coding", prompt: "Help me design and build a technology project from beginner level." }
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [notice, setNotice] = useState("");
  const recognition = useRef<SpeechRecognitionLike | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => () => {
    recognition.current?.stop();
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  }, []);

  function speak(text: string) {
    if (!voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || busy) return;
    const nextMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setNotice("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to reach MARK PAUL AI.");
      const updated = [...nextMessages, { role: "assistant" as const, content: data.reply }];
      setMessages(updated);
      speak(data.reply);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function toggleListening() {
    if (listening) {
      recognition.current?.stop();
      setListening(false);
      return;
    }
    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice("Voice typing is not supported by this browser. Try Chrome on Android, or type your message.");
      return;
    }
    const instance = new Recognition();
    instance.lang = "en-KE";
    instance.interimResults = true;
    instance.continuous = false;
    instance.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0].transcript).join("");
      setInput(transcript);
    };
    instance.onerror = (event) => {
      setNotice(event.error === "not-allowed" ? "Please allow microphone access in your browser." : "Voice input stopped. Please try again.");
      setListening(false);
    };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    setNotice("");
    setListening(true);
    try { instance.start(); } catch { setListening(false); setNotice("Could not start the microphone. Please try again."); }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function newChat() {
    setMessages([]);
    setNotice("");
    setInput("");
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">MP</div>
          <div><strong>MARK PAUL AI</strong><span>INVENT • ENGINEER • DISCOVER</span></div>
        </div>
        <button className="new-chat" onClick={newChat}>＋ <span>New conversation</span></button>
        <div className="side-label">YOUR WORKSPACE</div>
        <div className="side-link active"><span>✳</span> AI Assistant</div>
        <div className="side-link"><span>⚙</span> Engineering lab <small>Coming soon</small></div>
        <div className="side-link"><span>◇</span> Invention studio <small>Coming soon</small></div>
        <div className="side-link"><span>⌘</span> Code workshop <small>Coming soon</small></div>
        <div className="side-footer"><span className="status-dot" /> Your ideas start here.<br /><span className="muted">MARK PAUL AI · Preview 0.1</span></div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-mark small">MP</div><strong>MARK PAUL AI</strong></div>
          <div className="topbar-tag"><span className="status-dot" /> AI WORKSPACE</div>
          <button className="voice-toggle" onClick={() => { setVoiceEnabled(!voiceEnabled); if (voiceEnabled) window.speechSynthesis?.cancel(); }} title="Toggle spoken replies">
            {voiceEnabled ? "◖)) Voice on" : "◖ Voice off"}
          </button>
        </header>

        <div className="conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="eyebrow"><span className="eyebrow-line" /> YOUR IDEAS. YOUR NEXT BREAKTHROUGH.</div>
              <h1>Think beyond.<br /><span>Build what matters.</span></h1>
              <p className="welcome-copy">I'm MARK PAUL AI — your partner for engineering, invention, technology, and discovery. What shall we create today?</p>
              <div className="starter-grid">
                {starters.map((item) => <button className="starter-card" key={item.title} onClick={() => void sendMessage(item.prompt)}>
                  <span className="starter-icon">{item.icon}</span><strong>{item.title}</strong><span className="starter-arrow">↗</span>
                </button>)}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((message, index) => <article className={`message ${message.role}`} key={index}>
                <div className="message-avatar">{message.role === "assistant" ? "MP" : "YOU"}</div>
                <div className="message-body"><div className="message-author">{message.role === "assistant" ? "MARK PAUL AI" : "YOU"}</div><p>{message.content}</p>
                  {message.role === "assistant" && <button className="speak-button" onClick={() => speak(message.content)}>▶ Listen to reply</button>}
                </div>
              </article>)}
              {busy && <div className="thinking"><span /><span /><span /> MARK PAUL AI is thinking</div>}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="composer-wrap">
          {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}
          {speaking && <div className="speaking-indicator">♫ Speaking your answer <button onClick={() => { window.speechSynthesis.cancel(); setSpeaking(false); }}>Stop</button></div>}
          <form className="composer" onSubmit={handleSubmit}>
            <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} placeholder="Ask MARK PAUL AI anything..." rows={1} aria-label="Message MARK PAUL AI" />
            <div className="composer-actions">
              <span className="composer-hint">Enter to send · Shift + Enter for a new line</span>
              <div className="action-buttons">
                <button type="button" className={`mic-button ${listening ? "listening" : ""}`} onClick={toggleListening} aria-label={listening ? "Stop voice input" : "Start voice input"}>{listening ? "■" : "🎙"}</button>
                <button type="submit" className="send-button" disabled={busy || !input.trim()} aria-label="Send message">{busy ? "…" : "↑"}</button>
              </div>
            </div>
          </form>
          <p className="disclaimer">MARK PAUL AI can make mistakes. Verify important engineering and medical information with qualified professionals.</p>
        </div>
      </section>
    </main>
  );
}
