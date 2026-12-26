"use client";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
type Message={role:"user"|"assistant";content:string};
type RecognitionEvent=Event&{results:ArrayLike<{0:{transcript:string}}>};
type RecognitionError=Event&{error:string};
type RecognitionLike={lang:string;interimResults:boolean;continuous:boolean;onresult:((e:RecognitionEvent)=>void)|null;onerror:((e:RecognitionError)=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void};
type SpeechWindow=Window&{SpeechRecognition?:new()=>RecognitionLike;webkitSpeechRecognition?:new()=>RecognitionLike};
const WAVE_COUNT=42;
const tasks=[["01","Creative thinking","Generate original ideas and concepts"],["02","Deep reasoning","Break complex problems into steps"],["03","Engineering lab","Explore designs, robotics and inventions"],["04","Code workshop","Build and debug real projects"]];
const projectIdeas:Record<string,string[]> = {
  "Creative thinking": [
    "Design a low-cost solar phone charging station",
    "Create a smart waste-sorting and recycling system",
    "Invent a low-cost water leak detector",
    "Design reusable packaging for small shops",
    "Build a personal study coach for students",
    "Create a local-language learning game",
    "Design a portable flood warning device",
    "Invent a food freshness indicator",
    "Create a community tool-sharing platform",
    "Design a home energy monitor"
  ],
  "Deep reasoning": [
    "Plan a KSh 0-to-first-customer microbusiness",
    "Compare clean-water solutions for a community",
    "Design a fair electricity-sharing system",
    "Investigate why a small shop loses customers",
    "Create a plan to reduce market food waste",
    "Analyse traffic congestion and propose a low-cost fix",
    "Build a model for choosing a business location",
    "Design a school emergency response plan",
    "Compare reusable and disposable packaging",
    "Create a strategy to improve study habits"
  ],
  "Engineering lab": [
    "Build a mini solar tracker",
    "Prototype an automatic plant watering system",
    "Design a foot-pedal hand-washing station",
    "Build a smart bin that signals when full",
    "Create a rainwater level monitor",
    "Design a small wind turbine prototype",
    "Build an obstacle-avoiding robot",
    "Prototype a wearable fall-alert device",
    "Design a low-cost egg incubator",
    "Create a bicycle brake safety light"
  ],
  "Code workshop": [
    "Build an offline personal expense tracker",
    "Create a student revision quiz app",
    "Build a small-business stock and sales manager",
    "Create a farm planting and harvest diary",
    "Build an appointment booking website",
    "Create a Kenyan jobs and opportunities board",
    "Build a habit tracker with progress charts",
    "Create a local marketplace prototype",
    "Build a school attendance register",
    "Create a portfolio and project showcase"
  ],
  "Business & entrepreneurship": [
    "Start a social media poster design service",
    "Create a neighbourhood laundry pickup service",
    "Build a fresh-produce order and delivery business",
    "Start a CV formatting service",
    "Create a tutoring and revision group",
    "Start a phone photography service for shops",
    "Build a pre-order system for a food vendor",
    "Create digital catalogues for local shops",
    "Start a household errands service",
    "Test a drinking-water delivery service"
  ]
};
const categoryImages:Record<string,string[]> = {
 "Creative thinking":[
 "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=640&q=75"
 ],
 "Deep reasoning":[
 "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1506784983877-45594f5f4b2a?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=640&q=75"
 ],
 "Engineering lab":[
 "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1535378620166-273708d44e4c?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1563770660941-10a63607739e?auto=format&fit=crop&w=640&q=75"
 ],
 "Code workshop":[
 "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=640&q=75"
 ],
 "Business & entrepreneurship":[
 "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=640&q=75",
 "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=640&q=75"
 ]
};
export default function Home(){
 const [ideaCategory,setIdeaCategory]=useState<string|null>(null),[messages,setMessages]=useState<Message[]>([]),[input,setInput]=useState(""),[busy,setBusy]=useState(false),[listening,setListening]=useState(false),[speaking,setSpeaking]=useState(false),[voiceEnabled,setVoiceEnabled]=useState(true),[notice,setNotice]=useState("");
 const recognition=useRef<RecognitionLike|null>(null),messagesBox=useRef<HTMLDivElement>(null);
 useEffect(()=>{const box=messagesBox.current;if(box)box.scrollTo({top:box.scrollHeight,behavior:"smooth"});},[messages,busy]);
 useEffect(()=>()=>{recognition.current?.stop();window.speechSynthesis?.cancel();},[]);
 function speak(text:string){if(!voiceEnabled||!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=1;u.pitch=1;u.onstart=()=>setSpeaking(true);u.onend=()=>setSpeaking(false);u.onerror=()=>setSpeaking(false);window.speechSynthesis.speak(u);}
 async function sendMessage(text=input){const content=text.trim();if(!content||busy)return;const next=[...messages,{role:"user" as const,content}];setMessages(next);setInput("");setNotice("");setBusy(true);try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next})});const d=await r.json();if(!r.ok)throw new Error(d.error||"MARK could not respond.");const updated=[...next,{role:"assistant" as const,content:d.reply}];setMessages(updated);speak(d.reply);}catch(e){setNotice(e instanceof Error?e.message:"Something went wrong.");}finally{setBusy(false);}}
 async function toggleListening(){if(listening){recognition.current?.stop();setListening(false);return;}const w=window as SpeechWindow;const API=w.SpeechRecognition||w.webkitSpeechRecognition;if(!API){setNotice("Voice typing is not supported by this browser. Open MARK in Chrome and check Site settings → Microphone.");return;}try{if(navigator.mediaDevices?.getUserMedia){const stream=await navigator.mediaDevices.getUserMedia({audio:true});stream.getTracks().forEach(track=>track.stop());}const rec=new API();rec.lang="en-KE";rec.interimResults=true;rec.continuous=false;rec.onresult=e=>setInput(Array.from(e.results).map(x=>x[0].transcript).join(""));rec.onerror=e=>{setNotice(e.error==="not-allowed"?"Microphone blocked. In Chrome, open Site settings → Microphone → Allow, then reload MARK.":"Voice input stopped. Check your connection and try again.");setListening(false);};rec.onend=()=>setListening(false);recognition.current=rec;setListening(true);setNotice("");rec.start();}catch(e){setListening(false);setNotice(e instanceof DOMException&&e.name==="NotAllowedError"?"Microphone permission is blocked. In Chrome, open Site settings → Microphone → Allow, then reload MARK.":"Could not access the microphone. Check Chrome's app and site permissions.");}}
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();void sendMessage();}
 function key(e:KeyboardEvent<HTMLTextAreaElement>){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void sendMessage();}}
 function reset(){setMessages([]);setInput("");setNotice("");window.speechSynthesis?.cancel();setSpeaking(false);}
 return <main className="command-center">
  <header className="hud-header"><div className="brand"><div className="brand-icon">M</div><div><b>MARKPAUL AI</b><small>ADVANCED INTELLIGENCE SYSTEM</small></div></div><nav><span className="nav-active">COMMAND CENTER</span><span>AI CORE</span><span>WORKSPACE</span><span>SYSTEMS</span></nav><div className="system-live"><i/> SYSTEM ONLINE</div></header>
  <div className="dashboard">
   <aside className="hud-panel left-panel"><div className="panel-title">SYSTEM OVERVIEW <span>LIVE</span></div><div className="metric"><span>Creative engine</span><b>ACTIVE</b></div><div className="meter"><i style={{width:"92%"}}/></div><div className="metric"><span>Reasoning core</span><b>READY</b></div><div className="meter"><i style={{width:"86%"}}/></div><div className="metric"><span>Voice interface</span><b>{listening?"LISTENING":"STANDBY"}</b></div><div className="meter"><i style={{width:listening?"100%":"68%"}}/></div><div className="panel-divider"/><div className="panel-title">ACTIVE MODULES</div>{tasks.map(t=><div className="module" key={t[0]}><span>{t[0]}</span><div><b>{t[1]}</b><small>{t[2]}</small></div><i/> </div>)}<button className="outline-action" onClick={reset}>＋ NEW SESSION</button></aside>
   <section className="core-stage"><div className="stage-top"><span>MARK 01</span><span>NEURAL CORE DIAGNOSTICS</span><span>V 1.0.0</span></div><div className="core-visual"><div className="core-orbit orbit-a"/><div className="core-orbit orbit-b"/><div className="core-orbit orbit-c"/><div className="core-sphere"><div className="sphere-grid"/><div className="core-letter">M</div></div><div className="core-platform"/></div><div className="core-name">MARK <span>AI CORE</span></div><div className="core-state"><i/>{busy?"THINKING":listening?"LISTENING":speaking?"SPEAKING":"READY"} <small>• KSh 0 · LOCAL MODE</small></div><div className="waveform">{Array.from({length: WAVE_COUNT},(_,i)=><i key={i} style={{height:(8+Math.abs(Math.sin(i*1.7))*30)+"px"}}/>)}</div><p className="core-caption">“Ideas become reality when intelligence meets imagination.”</p></section>
   <aside className="hud-panel right-panel"><div className="panel-title">QUICK ACTIONS <span>04</span></div><button className="quick-action" onClick={()=>setIdeaCategory("Creative thinking")}>✧ <span>CREATIVE THINKING</span><b>↗</b></button><button className="quick-action" onClick={()=>setIdeaCategory("Deep reasoning")}>◎ <span>DEEP REASONING</span><b>↗</b></button><button className="quick-action" onClick={()=>setIdeaCategory("Engineering lab")}>⌘ <span>ENGINEERING LAB</span><b>↗</b></button><button className="quick-action" onClick={()=>setIdeaCategory("Code workshop")}>⌁ <span>CODE WORKSHOP</span><b>↗</b></button><div className="panel-divider"/><div className="panel-title">INTERACTION SYSTEMS</div><div className="status-row"><span>◖ EARS · VOICE INPUT</span><b className={listening?"active-text":""}>{listening?"LISTENING":"READY"}</b></div><div className="status-row"><span>◉ BRAIN · FREE LOCAL ENGINE</span><b>{busy?"PROCESSING":"ONLINE"}</b></div><div className="status-row"><span>◖ VOICE · SPEECH</span><b>{speaking?"SPEAKING":voiceEnabled?"ENABLED":"MUTED"}</b></div><div className="panel-divider"/><div className="panel-title">SYSTEM CONTROL</div><button className="voice-control" onClick={()=>{setVoiceEnabled(!voiceEnabled);if(voiceEnabled){window.speechSynthesis?.cancel();setSpeaking(false);}}}>{voiceEnabled?"♫ VOICE OUTPUT ON":"♫ VOICE OUTPUT OFF"}</button><button className="stop-control" onClick={()=>{recognition.current?.stop();window.speechSynthesis?.cancel();setListening(false);setSpeaking(false);}}>■ STOP VOICE</button></aside>
  </div>
  <section className="conversation-panel"><div className="conversation-head"><b>◈ TALK TO MARK</b><span>{messages.length?messages.length+" MESSAGES":"YOUR AI CONVERSATION"}</span></div><div className="messages" ref={messagesBox}>{messages.length===0?<div className="empty-chat">Ask MARK to invent, analyse, design, code or solve a problem. Your conversation will appear here.</div>:messages.map((m,i)=><article className={"chat-message "+m.role} key={i}><b>{m.role==="assistant"?"MARK":"YOU"}</b><p>{m.content}</p>{m.role==="assistant"&&<button onClick={()=>speak(m.content)}>▶ PLAY VOICE</button>}</article>)}{busy&&<div className="thinking">MARK IS THINKING <i/><i/><i/></div>}</div>{notice&&<div className="notice">{notice}<button onClick={()=>setNotice("")}>DISMISS</button></div>}{speaking&&<div className="speaking">♫ MARK IS SPEAKING <button onClick={()=>{window.speechSynthesis.cancel();setSpeaking(false);}}>STOP</button></div>}<form className="command-input" onSubmit={submit}><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={key} rows={1} placeholder="Give MARK a command..."/><button type="button" className={listening?"mic active-mic":"mic"} onClick={toggleListening}>{listening?"■":"🎙"}</button><button className="send" type="submit" disabled={busy||!input.trim()}>TRANSMIT ↗</button></form><div className="input-foot"><span>ENTER TO TRANSMIT · SHIFT + ENTER FOR NEW LINE</span><span>SECURE SESSION · HUMAN CONTROL ENABLED</span></div></section>
  <footer className="hud-footer"><span>MARKPAUL AI © 2026</span><span>NEURAL SYSTEMS: OPERATIONAL</span><span>BUILT FOR IDEAS THAT MOVE THE WORLD</span></footer>
  {ideaCategory&&<div className="ideas-backdrop" role="dialog" aria-modal="true" aria-label="Project idea library" onClick={()=>setIdeaCategory(null)}><section className="ideas-window" onClick={e=>e.stopPropagation()}><header className="ideas-header"><img className="ideas-cover" src={categoryImages[ideaCategory][0]} alt={ideaCategory+" project inspiration"}/><div><small>MARK KNOWLEDGE BASE</small><h2>PROJECT IDEA LIBRARY</h2><p>Choose an idea and MARK will help you plan and build it.</p></div><button className="ideas-close" onClick={()=>setIdeaCategory(null)}>✕</button></header><nav className="ideas-tabs">{Object.keys(projectIdeas).map(name=><button key={name} className={ideaCategory===name?"selected":""} onClick={()=>setIdeaCategory(name)}>{name}</button>)}</nav><div className="ideas-list">{projectIdeas[ideaCategory].map((idea,i)=><button className="idea-card" key={idea} onClick={()=>{setIdeaCategory(null);void sendMessage("I want to build this project: "+idea+". Give me a beginner-friendly plan, tools, estimated costs in Kenya, practical steps, and a first prototype I can make with little or no money.");}}><img className="idea-image" src={categoryImages[ideaCategory][i%categoryImages[ideaCategory].length]} alt="" loading="lazy"/><span>{String(i+1).padStart(2,"0")}</span><b>{idea}</b><i>USE IDEA ↗</i></button>)}</div><div className="ideas-foot">50 STARTING IDEAS · SELECT ONE TO WORK ON WITH MARK</div></section></div>}
 </main>;
}