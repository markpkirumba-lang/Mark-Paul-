"use client";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
type Message={role:"user"|"assistant";content:string};
type SavedProject={name:string;category:string;problem:string;goal:string;notes:string;stage:number;checks:boolean[];messages:Message[];updated:string};
type RecognitionEvent=Event&{results:ArrayLike<{0:{transcript:string}}>};
type RecognitionError=Event&{error:string};
type RecognitionLike={lang:string;interimResults:boolean;continuous:boolean;onresult:((e:RecognitionEvent)=>void)|null;onerror:((e:RecognitionError)=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void};
type SpeechWindow=Window&{SpeechRecognition?:new()=>RecognitionLike;webkitSpeechRecognition?:new()=>RecognitionLike};
const WAVE_COUNT=42;
const tasks=[["01","Creative thinking","Generate original ideas and concepts"],["02","Deep reasoning","Break complex problems into steps"],["03","Engineering lab","Explore designs, robotics and inventions"],["04","Code workshop","Build and debug real projects"],["05","Business studio","Validate and launch practical ventures"]];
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
 const [ideaCategory,setIdeaCategory]=useState<string|null>(null),[activeProject,setActiveProject]=useState<string|null>(null),[projectNotes,setProjectNotes]=useState(""),[projectProblem,setProjectProblem]=useState(""),[projectGoal,setProjectGoal]=useState(""),[customProject,setCustomProject]=useState(""),[projectQuestion,setProjectQuestion]=useState(""),[projectImage,setProjectImage]=useState(""),[imageLabel,setImageLabel]=useState(""),[messages,setMessages]=useState<Message[]>([]),[input,setInput]=useState(""),[busy,setBusy]=useState(false),[listening,setListening]=useState(false),[speaking,setSpeaking]=useState(false),[voiceEnabled,setVoiceEnabled]=useState(true),[notice,setNotice]=useState(""),[projectStage,setProjectStage]=useState(0),[projectChecks,setProjectChecks]=useState<boolean[]>([false,false,false,false,false,false]),[savedProjects,setSavedProjects]=useState<SavedProject[]>([]);
 const recognition=useRef<RecognitionLike|null>(null),messagesBox=useRef<HTMLDivElement>(null),designCanvas=useRef<HTMLCanvasElement>(null),drawing=useRef(false);
 useEffect(()=>{const box=messagesBox.current;if(box)box.scrollTo({top:box.scrollHeight,behavior:"smooth"});},[messages,busy]);
 useEffect(()=>{try{const raw=localStorage.getItem("markpaul-projects-v1");if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))setSavedProjects(parsed.map((p:any)=>({...p,checks:Array.isArray(p.checks)?p.checks:[false,false,false,false,false,false],messages:Array.isArray(p.messages)?p.messages:[]})));}}catch{}},[]);\n useEffect(()=>{if(!activeProject)return;const record:SavedProject={name:activeProject,category:ideaCategory||"Independent project",problem:projectProblem,goal:projectGoal,notes:projectNotes,stage:projectStage,checks:projectChecks,messages,updated:new Date().toLocaleString()};const next=[record,...savedProjects.filter(x=>x.name!==activeProject)];setSavedProjects(next);try{localStorage.setItem("markpaul-projects-v1",JSON.stringify(next));}catch{setNotice("Storage is full. Export or remove an older project to save more.");}},[activeProject,ideaCategory,projectProblem,projectGoal,projectNotes,projectStage,projectChecks,messages]);
 useEffect(()=>()=>{recognition.current?.stop();window.speechSynthesis?.cancel();},[]);
 function speak(text:string){if(!voiceEnabled||!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(`MARK: ${text}`);u.lang="en-KE";u.rate=0.96;u.pitch=0.9;u.onstart=()=>setSpeaking(true);u.onend=()=>setSpeaking(false);u.onerror=()=>setSpeaking(false);window.speechSynthesis.speak(u);}
 function categoryForIdea(value:string){const v=value.toLowerCase();if(/business|shop|sell|customer|profit|startup|farm|service|income/.test(v))return "Business & entrepreneurship";if(/code|app|website|software|python|program/.test(v))return "Code workshop";if(/robot|machine|engineering|sensor|motor|circuit|device|prototype/.test(v))return "Engineering lab";if(/analyse|compare|strategy|reason|plan|problem|system/.test(v))return "Deep reasoning";return "Creative thinking";}
 function isIdeaSubmission(value:string){return /\b(my idea|an idea|idea is|i have an idea|i want to build|i want to create|what if we|invent|design a|create a|build a|start a business|project idea)\b/i.test(value);}
 async function sendMessage(text=input){const raw=text.trim();const ideaSubmission=!activeProject&&isIdeaSubmission(raw);if(ideaSubmission){const category=categoryForIdea(raw);setIdeaCategory(category);setActiveProject(raw);setProjectProblem("What problem does this idea solve? MARK will help define the user, need and constraints.");setProjectGoal("Turn this idea into a practical concept, visual design and step-by-step prototype.");setProjectNotes("IDEA SHARED: "+raw+"\n\nDEVELOPMENT NOTES\n- Core concept\n- Intended users\n- Main features\n- Materials or tools\n- First prototype\n- Testing and improvements");}const content=activeProject?`PROJECT WORKSPACE: ${activeProject}\nSECTION: ${ideaCategory||"Independent project"}\nPROJECT PROBLEM: ${projectProblem||"Not defined yet"}\nPROJECT GOAL: ${projectGoal||"Not defined yet"}\nDESIGN NOTES: ${projectNotes||"Not defined yet"}\nUSER REQUEST: ${raw}`:raw;if(!content||busy)return;const next=[...messages,{role:"user" as const,content}];setMessages(next);setInput("");setNotice("");setBusy(true);try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next})});const d=await r.json();if(!r.ok)throw new Error(d.error||"MARK could not respond.");const updated=[...next,{role:"assistant" as const,content:d.reply}];setMessages(updated);if(!ideaSubmission&&!activeProject)speak(d.reply);}catch(e){setNotice(e instanceof Error?e.message:"Something went wrong.");}finally{setBusy(false);}}
 async function toggleListening(){if(listening){recognition.current?.stop();setListening(false);return;}const w=window as SpeechWindow;const API=w.SpeechRecognition||w.webkitSpeechRecognition;if(!API){setNotice("Voice typing is not supported by this browser. Open MARK in Chrome and check Site settings → Microphone.");return;}try{if(navigator.mediaDevices?.getUserMedia){const stream=await navigator.mediaDevices.getUserMedia({audio:true});stream.getTracks().forEach(track=>track.stop());}const rec=new API();rec.lang="en-KE";rec.interimResults=true;rec.continuous=false;rec.onresult=e=>setInput(Array.from(e.results).map(x=>x[0].transcript).join(""));rec.onerror=e=>{setNotice(e.error==="not-allowed"?"Microphone blocked. In Chrome, open Site settings → Microphone → Allow, then reload MARK.":"Voice input stopped. Check your connection and try again.");setListening(false);};rec.onend=()=>setListening(false);recognition.current=rec;setListening(true);setNotice("");rec.start();}catch(e){setListening(false);setNotice(e instanceof DOMException&&e.name==="NotAllowedError"?"Microphone permission is blocked. In Chrome, open Site settings → Microphone → Allow, then reload MARK.":"Could not access the microphone. Check Chrome's app and site permissions.");}}
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();void sendMessage();}
 function key(e:KeyboardEvent<HTMLTextAreaElement>){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void sendMessage();}}
 function saveCurrentProject(){if(!activeProject)return;const record:SavedProject={name:activeProject,category:ideaCategory||"Independent project",problem:projectProblem,goal:projectGoal,notes:projectNotes,stage:projectStage,checks:projectChecks,messages,updated:new Date().toLocaleString()};const next=[record,...savedProjects.filter(x=>x.name!==activeProject)];setSavedProjects(next);try{localStorage.setItem("markpaul-projects-v1",JSON.stringify(next));setNotice("PROJECT SAVED ON THIS DEVICE");}catch{setNotice("Could not save. This device may be out of storage.");}}
 function openSavedProject(item:SavedProject){setIdeaCategory(item.category);setActiveProject(item.name);setProjectProblem(item.problem);setProjectGoal(item.goal);setProjectNotes(item.notes);setProjectStage(item.stage||0);setProjectChecks(item.checks||[false,false,false,false,false,false]);setProjectImage("");setMessages(item.messages||[]);}
 function reset(){setMessages([]);setInput("");setNotice("");setActiveProject(null);setProjectNotes("");setProjectProblem("");setProjectGoal("");setProjectImage("");setImageLabel("");setProjectStage(0);setProjectChecks([false,false,false,false,false,false]);window.speechSynthesis?.cancel();setSpeaking(false);}
 return <main className="command-center">
  <header className="hud-header"><div className="brand"><div className="brand-icon">M</div><div><b>MARKPAUL AI</b><small>ADVANCED INTELLIGENCE SYSTEM</small></div></div><nav><span className="nav-active">COMMAND CENTER</span><span>AI CORE</span><span>PROJECT LAB</span><span>ENGINEERING</span><span>SYSTEMS</span></nav><div className="system-live"><i/> SYSTEM ONLINE</div></header>
  <section className="classic-actions" aria-label="MARK navigation">
   <button onClick={reset}>＋ New chat</button>
   <button onClick={()=>setIdeaCategory("Creative thinking")}>Project library</button>
   <button onClick={()=>setIdeaCategory("Engineering lab")}>Engineering</button>
   <button onClick={()=>setIdeaCategory("Code workshop")}>Code workshop</button>
   <button onClick={()=>setIdeaCategory("Business & entrepreneurship")}>Business studio</button>
   <button onClick={()=>setIdeaCategory("Deep reasoning")}>Deep reasoning</button>
   <span>{savedProjects.length} saved projects</span>
  </section>
  <div className="dashboard">
   <aside className="hud-panel left-panel"><div className="panel-title">SYSTEM OVERVIEW <span>LIVE</span></div><div className="metric"><span>Creative engine</span><b>ACTIVE</b></div><div className="meter"><i style={{width:"92%"}}/></div><div className="metric"><span>Reasoning core</span><b>READY</b></div><div className="meter"><i style={{width:"86%"}}/></div><div className="metric"><span>Voice interface</span><b>{listening?"LISTENING":"STANDBY"}</b></div><div className="meter"><i style={{width:listening?"100%":"68%"}}/></div><div className="panel-divider"/><div className="panel-title">ACTIVE MODULES</div>{tasks.map(t=><div className="module" key={t[0]}><span>{t[0]}</span><div><b>{t[1]}</b><small>{t[2]}</small></div><i/> </div>)}<button className="outline-action" onClick={reset}>＋ NEW SESSION</button></aside>
   <section className="core-stage"><div className="stage-top"><span>MARK 01</span><span>NEURAL CORE DIAGNOSTICS</span><span>V 1.0.0</span></div><div className="core-visual"><div className="core-orbit orbit-a"/><div className="core-orbit orbit-b"/><div className="core-orbit orbit-c"/><div className="core-sphere"><div className="sphere-grid"/><div className="core-letter">M</div></div><div className="core-platform"/></div><div className="core-name">MARK <span>AI CORE</span></div><div className="core-state"><i/>{busy?"THINKING":listening?"LISTENING":speaking?"SPEAKING":"READY"} <small>• KSh 0 · LOCAL MODE</small></div><div className="waveform">{Array.from({length: WAVE_COUNT},(_,i)=><i key={i} style={{height:(8+Math.abs(Math.sin(i*1.7))*30)+"px"}}/>)}</div><p className="core-caption">“Ideas become reality when intelligence meets imagination.”</p></section>
   <aside className="hud-panel right-panel"><div className="panel-title">QUICK ACTIONS <span>04</span></div><button className="quick-action" onClick={()=>setIdeaCategory("Creative thinking")}>✧ <span>CREATIVE THINKING</span><b>↗</b></button><button className="quick-action" onClick={()=>setIdeaCategory("Deep reasoning")}>◎ <span>DEEP REASONING</span><b>↗</b></button><button className="quick-action" onClick={()=>setIdeaCategory("Engineering lab")}>⌘ <span>ENGINEERING LAB</span><b>↗</b></button><button className="quick-action" onClick={()=>setIdeaCategory("Code workshop")}>⌁ <span>CODE WORKSHOP</span><b>↗</b></button><button className="quick-action" onClick={()=>setIdeaCategory("Business & entrepreneurship")}>▤ <span>BUSINESS STUDIO</span><b>↗</b></button><div className="panel-divider"/><div className="panel-title">PROJECT MEMORY <span>{savedProjects.length.toString().padStart(2,"0")}</span></div><div className="saved-project-mini">{savedProjects.length?savedProjects.slice(0,3).map(item=><button key={item.name} onClick={()=>openSavedProject(item)}><b>{item.name}</b><small>{item.category} · PHASE {item.stage+1}</small></button>):<small className="no-saved">SAVED BUILDS WILL APPEAR HERE</small>}</div><button className="outline-action" onClick={()=>setIdeaCategory("Creative thinking")}>＋ OPEN PROJECT LIBRARY</button><div className="panel-divider"/><div className="panel-title">INTERACTION SYSTEMS</div><div className="status-row"><span>◖ EARS · VOICE INPUT</span><b className={listening?"active-text":""}>{listening?"LISTENING":"READY"}</b></div><div className="status-row"><span>◉ BRAIN · FREE LOCAL ENGINE</span><b>{busy?"PROCESSING":"ONLINE"}</b></div><div className="status-row"><span>◖ VOICE · SPEECH</span><b>{speaking?"SPEAKING":voiceEnabled?"ENABLED":"MUTED"}</b></div><div className="panel-divider"/><div className="panel-title">SYSTEM CONTROL</div><button className="voice-control" onClick={()=>{setVoiceEnabled(!voiceEnabled);if(voiceEnabled){window.speechSynthesis?.cancel();setSpeaking(false);}}}>{voiceEnabled?"♫ VOICE OUTPUT ON":"♫ VOICE OUTPUT OFF"}</button><button className="stop-control" onClick={()=>{recognition.current?.stop();window.speechSynthesis?.cancel();setListening(false);setSpeaking(false);}}>■ STOP VOICE</button></aside>
  </div>
  <section className="conversation-panel"><div className="conversation-head"><b>◈ TALK TO MARK</b><span>{messages.length?messages.length+" MESSAGES":"YOUR AI CONVERSATION"}</span></div><div className="messages" ref={messagesBox}>{messages.length===0?<div className="empty-chat">Ask MARK to invent, analyse, design, code or solve a problem. Your conversation will appear here.</div>:messages.map((m,i)=><article className={"chat-message "+m.role} key={i}><b>{m.role==="assistant"?"MARK":"YOU"}</b><p>{m.content}</p>{m.role==="assistant"&&<button onClick={()=>speak(m.content)}>▶ PLAY VOICE</button>}</article>)}{busy&&<div className="thinking">MARK IS THINKING <i/><i/><i/></div>}</div>{notice&&<div className="notice">{notice}<button onClick={()=>setNotice("")}>DISMISS</button></div>}{speaking&&<div className="speaking">♫ MARK IS SPEAKING <button onClick={()=>{window.speechSynthesis.cancel();setSpeaking(false);}}>STOP</button></div>}<form className="command-input" onSubmit={submit}><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={key} rows={1} placeholder="Give MARK a command..."/><button type="button" className={listening?"mic active-mic":"mic"} onClick={toggleListening}>{listening?"■":"🎙"}</button><button className="send" type="submit" disabled={busy||!input.trim()}>TRANSMIT ↗</button></form><div className="input-foot"><span>ENTER TO TRANSMIT · SHIFT + ENTER FOR NEW LINE</span><span>SECURE SESSION · HUMAN CONTROL ENABLED</span></div></section>
  <footer className="hud-footer"><span>MARKPAUL AI © 2026</span><span>NEURAL SYSTEMS: OPERATIONAL</span><span>BUILT FOR IDEAS THAT MOVE THE WORLD</span></footer>
  {ideaCategory&&<div className="ideas-backdrop project-backdrop" role="dialog" aria-modal="true" aria-label={activeProject?"Project development workspace":"MARK project studio"} onClick={()=>{setIdeaCategory(null);setActiveProject(null);}}><section className="ideas-window project-window" onClick={e=>e.stopPropagation()}>
   {!activeProject?<><header className="ideas-header"><img className="ideas-cover" src={categoryImages[ideaCategory][0]} alt={ideaCategory+" project inspiration"}/><div><small>MARK KNOWLEDGE BASE · PROJECT STUDIO</small><h2>{ideaCategory.toUpperCase()}</h2><p>A complete workspace to explore ideas, choose a project and develop it with MARK.</p></div><button className="ideas-close" onClick={()=>setIdeaCategory(null)}>✕</button></header>
    <nav className="ideas-tabs">{Object.keys(projectIdeas).map(name=><button key={name} className={ideaCategory===name?"selected":""} onClick={()=>setIdeaCategory(name)}>{name}</button>)}</nav>
    <div className="project-studio-intro"><b>PROJECT LIBRARY / {savedProjects.length} SAVED BUILDS</b><span>Launch a real project workspace with a build pipeline, blueprint canvas, tools and saved progress. Choose a starter or create your own.</span></div>{savedProjects.length>0&&<div className="saved-projects-grid">{savedProjects.slice(0,6).map(item=><button key={item.name} onClick={()=>openSavedProject(item)}><b>{item.name}</b><small>{item.category} · UPDATED {item.updated}</small><span>RESUME BUILD ↗</span></button>)}</div>}
    <div className="custom-project-row"><input value={customProject} onChange={e=>setCustomProject(e.target.value)} placeholder="Name your own project..."/><button onClick={()=>{if(customProject.trim()){setActiveProject(customProject.trim());setCustomProject("");setProjectProblem("");setProjectGoal("");setProjectNotes("");}}}>＋ CREATE PROJECT</button></div>
    <div className="ideas-list">{projectIdeas[ideaCategory].map((idea,i)=><button className="idea-card" key={idea} onClick={()=>{setActiveProject(idea);setProjectProblem("");setProjectGoal("");setProjectNotes("");}}><img className="idea-image" src={categoryImages[ideaCategory][i%categoryImages[ideaCategory].length]} alt="" loading="lazy"/><span>{String(i+1).padStart(2,"0")}</span><b>{idea}</b><i>OPEN PROJECT STUDIO ↗</i></button>)}</div>
    <div className="ideas-foot">IDEAS ARE STARTING POINTS · YOU CAN CHANGE OR EXPAND ANY PROJECT</div></>:<>
    <header className="workspace-header"><div className="workspace-brand"><small>MARK PROJECT STUDIO / {ideaCategory}</small><h2>{activeProject}</h2><p>Dedicated design, planning, building and problem-solving workspace</p></div><div className="workspace-head-actions"><button onClick={()=>setActiveProject(null)}>← PROJECT LIBRARY</button><button className="ideas-close" onClick={()=>{setIdeaCategory(null);setActiveProject(null);}}>✕</button></div></header>
    <div className="workspace-toolbar"><span>◉ PROJECT ACTIVE</span>{["DEFINE","DESIGN","BUILD","TEST"].map((stage,i)=><button key={stage} className={projectStage===i?"stage-selected":""} onClick={()=>setProjectStage(i)}>{String(i+1).padStart(2,"0")} · {stage}</button>)}<button className="save-project-button" onClick={saveCurrentProject}>▣ SAVE BUILD</button></div><section className="project-build-board"><div className="build-board-heading"><div><small>DEVELOPMENT PIPELINE / LIVE PROJECT</small><b>{["01 DEFINE THE PROBLEM","02 CREATE THE DESIGN","03 BUILD THE PROTOTYPE","04 TEST & IMPROVE"][projectStage]}</b></div><span>{projectChecks.filter(Boolean).length}/6 TASKS COMPLETE</span></div><div className="build-progress"><i style={{width:(projectChecks.filter(Boolean).length/6*100)+"%"}}/></div><div className="build-checks">{["Define target users and the problem","Write measurable project goals","Prepare a design or blueprint","List tools, materials and components","Build the first working prototype","Test, document results and improve"].map((task,i)=><label key={task}><input type="checkbox" checked={projectChecks[i]} onChange={e=>setProjectChecks(old=>old.map((v,j)=>i===j?e.target.checked:v))}/><span>{task}</span></label>)}</div></section>
    <div className="project-workspace">
     <section className="project-canvas"><div className="workspace-section-title"><b>◈ PROJECT CANVAS</b><small>YOUR DESIGN SPACE</small></div>
      <label>THE PROBLEM YOU WANT TO SOLVE<textarea value={projectProblem} onChange={e=>setProjectProblem(e.target.value)} placeholder="Describe the problem, who experiences it and why it matters..."/></label>
      <label>YOUR PROJECT GOAL<textarea value={projectGoal} onChange={e=>setProjectGoal(e.target.value)} placeholder="What should your project achieve? Describe the result you want..."/></label>
      <label>DESIGN NOTES & IDEAS<textarea className="design-notes" value={projectNotes} onChange={e=>setProjectNotes(e.target.value)} placeholder="Sketch the concept in words. Add features, materials, dimensions, colours, components or anything you imagine..."/></label>
      <div className="canvas-actions"><button onClick={()=>void sendMessage("Help me define this project's requirements, users, key features and success criteria.")}>DEFINE REQUIREMENTS ↗</button><button onClick={()=>void sendMessage("Create three different design concepts for this project. Compare their advantages, limitations and KSh costs.")}>GENERATE DESIGN CONCEPTS ↗</button></div>
      <div className="project-tools"><b>PROJECT TOOLS</b><div><button onClick={()=>void sendMessage("Create a step-by-step prototype and build plan for this project.")}>⚙ BUILD PLAN</button><button onClick={()=>void sendMessage("Estimate the materials, tools and realistic costs in Kenya for this project. Include a KSh 0 starting option.")}>▤ COST ESTIMATE</button><button onClick={()=>void sendMessage("Create a testing checklist, identify risks and explain how to improve this project.")}>✓ TEST & IMPROVE</button></div></div>
     </section>
     <section className="project-image-studio"><div className="workspace-section-title"><b>▧ VISUAL DESIGN STUDIO</b><small>PROJECT IMAGE WORKBENCH</small></div>
      <p className="ask-description">Every project starts with a visual reference. Upload a picture, sketch your own concept, then save it to this project workspace.</p>
      <div className="project-image-preview">{projectImage?<img src={projectImage} alt="Your project design"/>:<img src={categoryImages[ideaCategory||"Creative thinking"][projectIdeas[ideaCategory||"Creative thinking"].indexOf(activeProject||"")%5]||categoryImages[ideaCategory||"Creative thinking"][0]} alt="Project visual reference"/>}<span>{imageLabel||"PROJECT CONCEPT PREVIEW"}</span></div><div className="idea-reference-strip">{(categoryImages[ideaCategory||"Creative thinking"]||categoryImages["Creative thinking"]).map((src,i)=><button type="button" key={src} onClick={()=>{setProjectImage(src);setImageLabel("Idea reference "+(i+1));}} aria-label={"Use idea reference image "+(i+1)}><img src={src} alt={"Idea reference "+(i+1)}/></button>)}</div>
      <label className="image-upload-button">＋ UPLOAD PROJECT IMAGE<input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(file){const reader=new FileReader();reader.onload=()=>{setProjectImage(String(reader.result));setImageLabel(file.name);};reader.readAsDataURL(file);}}}/></label>
      <div className="canvas-label">DRAW YOUR OWN PROJECT CONCEPT</div><canvas ref={designCanvas} className="project-drawing-canvas" width={640} height={360} onPointerDown={e=>{const c=designCanvas.current;if(!c)return;drawing.current=true;c.setPointerCapture(e.pointerId);const r=c.getBoundingClientRect();const x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;const ctx=c.getContext("2d");if(ctx){ctx.strokeStyle="#20cfff";ctx.lineWidth=5;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1,y+1);ctx.stroke();}}} onPointerMove={e=>{if(!drawing.current)return;const c=designCanvas.current;if(!c)return;const r=c.getBoundingClientRect();const ctx=c.getContext("2d");if(ctx){ctx.strokeStyle="#20cfff";ctx.lineWidth=5;ctx.lineCap="round";ctx.lineTo((e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height);ctx.stroke();}}} onPointerUp={()=>{drawing.current=false;const c=designCanvas.current;if(c){setProjectImage(c.toDataURL("image/png"));setImageLabel("My hand-drawn project concept");}}} onPointerCancel={()=>{drawing.current=false;}}/>
      <div className="image-studio-actions"><button onClick={()=>{const c=designCanvas.current;const ctx=c?.getContext("2d");if(c&&ctx){ctx.clearRect(0,0,c.width,c.height);setProjectImage("");setImageLabel("");}}}>CLEAR SKETCH</button><button onClick={()=>{const c=designCanvas.current;if(c){setProjectImage(c.toDataURL("image/png"));setImageLabel("My project sketch");}}}>SAVE SKETCH TO PROJECT</button><button onClick={()=>void sendMessage("Help me improve the visual design of this project. Give me a detailed visual specification, shape, materials, colours and layout. My current visual notes are: "+projectNotes)}>ASK MARK TO IMPROVE DESIGN ↗</button></div>
      <p className="image-studio-note">Image generation from a text prompt needs an image-generation service. This free workspace lets you upload and draw concepts without a paid API.</p>
     </section>
     <section className="project-ask"><div className="workspace-section-title"><b>✧ ASK MARK ANYTHING</b><small>PROJECT-FOCUSED ASSISTANT</small></div><p className="ask-description">Ask questions, request changes, explore alternatives, solve problems or get help at any stage. MARK will receive this project's details with your request.</p>
      <div className="project-chat-history">{messages.length===0?<div className="project-chat-empty"><div>Ｍ</div><b>YOUR PROJECT PARTNER IS READY</b><span>Start by asking MARK to design, explain or improve something.</span></div>:messages.slice(-12).map((m,i)=><article className={"chat-message "+m.role} key={i}><b>{m.role==="assistant"?"MARK":"YOU"}</b><p>{m.content.replace(/^PROJECT WORKSPACE:[\\s\\S]*?USER REQUEST: /,"")}</p>{m.role==="assistant"&&<button onClick={()=>speak(m.content)}>▶ PLAY VOICE</button>}</article>)}{busy&&<div className="thinking">MARK IS THINKING <i/><i/><i/></div>}</div>
      <form className="project-question-form" onSubmit={e=>{e.preventDefault();const q=projectQuestion.trim();if(q&&!busy){void sendMessage(q);setProjectQuestion("");}}}><textarea value={projectQuestion} onChange={e=>setProjectQuestion(e.target.value)} placeholder="Ask anything about this project..." rows={2}/><button type="submit" disabled={busy||!projectQuestion.trim()}>ASK MARK ↗</button></form>
      <div className="quick-prompts"><button onClick={()=>void sendMessage("What is the best first step to start this project?")}>First step</button><button onClick={()=>void sendMessage("Explain this project in simple beginner-friendly language.")}>Explain simply</button><button onClick={()=>void sendMessage("What can I build first with materials I can find locally?")}>First prototype</button></div>
     </section>
    </div><div className="ideas-foot">YOUR PROJECT · YOUR DECISIONS · MARK HELPS YOU DEVELOP IT STEP BY STEP</div>
   </>}
  </section></div>}
 </main>;
}