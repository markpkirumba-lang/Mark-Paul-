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
  { icon: "⚙️", title: "Mechanical design & CAD", tag: "DESIGN OFFICE", prompt: "Act as the mechanical design department. Help me develop a real machine or mechanical product from requirements through engineering calculations, materials, dimensions, CAD workflow, drawings, safety checks and prototype planning." },
  { icon: "🤖", title: "Robotics & automation", tag: "AUTOMATION DIVISION", prompt: "Act as the industrial automation department. Develop a practical robotics or automation project including sensors, motors, actuators, control logic, wiring concept, safety and implementation stages." },
  { icon: "🏭", title: "Manufacturing & fabrication", tag: "PRODUCTION WORKSHOP", prompt: "Act as the manufacturing department. Plan a real fabrication or production project with process selection, workshop layout, machinery, tools, materials, quality checks, labour and cost estimate." },
  { icon: "🚗", title: "Automotive engineering", tag: "MOBILITY SYSTEMS", prompt: "Act as the automotive engineering department. Help me design, inspect, improve or troubleshoot a vehicle system with clear engineering principles, components, safety and practical steps." },
  { icon: "🔩", title: "Maintenance & repair", tag: "SERVICE DEPARTMENT", prompt: "Act as the mechanical maintenance department. Help diagnose equipment faults safely, identify likely causes, create an inspection checklist, recommend repair steps and preventive maintenance." },
  { icon: "⚡", title: "Energy & power systems", tag: "ENERGY SYSTEMS", prompt: "Act as the energy engineering department. Develop a practical mechanical energy project such as a pump, turbine, generator drive or solar tracking mechanism, including calculations, components, materials and testing." }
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
      if (!response.ok) throw new Error(data.error || "Unable to reach MARK PAUL MECHANICAL.");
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
          <div><strong>MARK PAUL AI</strong><span>MECHANICAL ENGINEERING • DESIGN • BUILD</span></div>
        </div>
        <button className="new-chat" onClick={newChat}>＋ <span>New conversation</span></button>
        <div className="side-label">COMPANY DEPARTMENTS</div>
        <div className="side-link active"><span>▦</span> Operations dashboard <small>Company overview</small></div>
        <div className="side-link"><span>⚙</span> Mechanical design <small>CAD · Drawings · Prototypes</small></div>
        <div className="side-link"><span>⌁</span> Robotics & automation <small>Controls · Sensors · Robotics</small></div>
        <div className="side-link"><span>▤</span> Production workshop <small>Fabrication · Manufacturing</small></div>
        <div className="side-link"><span>◇</span> Automotive systems <small>Mobility · Engines · Machines</small></div>
        <div className="side-link"><span>ϟ</span> Energy engineering <small>Power · Pumps · Turbines</small></div>
        <div className="side-link"><span>⌕</span> Maintenance services <small>Inspection · Repair</small></div>
        <div className="side-footer"><span className="status-dot" /> Your ideas start here.<br /><span className="muted">MARK PAUL AI · Preview 0.1</span></div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-mark small">MP</div><strong>MARK PAUL AI</strong></div>
          <div className="topbar-tag"><span className="status-dot" /> MECHANICAL SYSTEMS CONTROL</div>
          <button className="voice-toggle" onClick={() => { setVoiceEnabled(!voiceEnabled); if (voiceEnabled) window.speechSynthesis?.cancel(); }} title="Toggle spoken replies">
            {voiceEnabled ? "◖)) Voice on" : "◖ Voice off"}
          </button>
        </header>

        <div className="conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="eyebrow"><span className="eyebrow-line" /> MARK PAUL MECHANICAL SYSTEMS</div>
              <h1>Engineering ideas.<br /><span>Built for the real world.</span></h1>
              <p className="welcome-copy">An engineering and technology company workspace for mechanical design, industrial automation, product development, and practical innovation. Select a department or brief the engineering team on your next project.</p>
              <div className="company-metrics"><div><small>ENGINEERING DIVISIONS</small><strong>06</strong><span>DESIGN · BUILD · SERVICE</span></div><div><small>ENGINEERING DESK</small><strong className="live-state">● ONLINE</strong><span>READY TO RECEIVE PROJECTS</span></div><div><small>COMPANY CAPABILITIES</small><strong>END-TO-END</strong><span>CONCEPT · DESIGN · PRODUCTION</span></div></div><div className="division-heading"><div><strong>ENGINEERING DIVISIONS</strong><span>SELECT A DEPARTMENT TO OPEN ITS PROJECT WORKSPACE</span></div><span className="division-code">MP / ENG-06</span></div><div className="starter-grid">
                {starters.map((item) => <button className="starter-card" key={item.title} onClick={() => void sendMessage(item.prompt)}>
                  <span className="starter-icon">{item.icon}</span><span className="starter-copy"><small>{item.tag}</small><strong>{item.title}</strong></span><span className="starter-arrow">OPEN ↗</span>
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
              {busy && <div className="thinking"><span /><span /><span /> Engineering team is processing your brief</div>}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="composer-wrap">
          {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}
          {speaking && <div className="speaking-indicator">♫ Speaking your answer <button onClick={() => { window.speechSynthesis.cancel(); setSpeaking(false); }}>Stop</button></div>}
          <form className="composer" onSubmit={handleSubmit}>
            <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} placeholder="Describe a machine, product, mechanism or engineering challenge..." rows={1} aria-label="Message MARK PAUL AI" />
            <div className="composer-actions">
              <span className="composer-hint">Enter to send · Shift + Enter for a new line</span>
              <div className="action-buttons">
                <button type="button" className={`mic-button ${listening ? "listening" : ""}`} onClick={toggleListening} aria-label={listening ? "Stop voice input" : "Start voice input"}>{listening ? "■" : "🎙"}</button>
                <button type="submit" className="send-button" disabled={busy || !input.trim()} aria-label="Send message">{busy ? "…" : "↑"}</button>
              </div>
            </div>
          </form>
          <p className="disclaimer">MARK PAUL MECHANICAL SYSTEMS · ENGINEERING • DESIGN • PROTOTYPING • AUTOMATION</p>
        </div>
      </section>
    </main>
  );
}
