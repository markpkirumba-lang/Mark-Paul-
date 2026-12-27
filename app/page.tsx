"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type MachineProject = {
  id: string; name: string; type: string; purpose: string; power: string;
  capacity: string; material: string; notes: string; created: string;
};

const machineTypes = [
  { name: "Agricultural machines", icon: "🌾", desc: "Planters, threshers, chaff cutters, irrigation pumps" },
  { name: "Workshop machines", icon: "⚙️", desc: "Lathes, presses, cutters, grinders and lifting tools" },
  { name: "Production machines", icon: "🏭", desc: "Mixers, conveyors, packaging and processing equipment" },
  { name: "Automotive machines", icon: "🚗", desc: "Vehicle tools, engine systems and workshop equipment" },
  { name: "Robotics & automation", icon: "🤖", desc: "Robotic arms, actuators, sensors and control systems" },
  { name: "Energy machines", icon: "⚡", desc: "Pumps, turbines, generators and power mechanisms" },
];

const initial: Omit<MachineProject, "id" | "created"> = {
  name: "", type: "Agricultural machines", purpose: "", power: "Electric motor",
  capacity: "", material: "Mild steel", notes: ""
};


function Machine3DViewport({ category, material }: { category: string; material: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modelRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const dragRef = useRef({ down: false, x: 0, y: 0 });
  const [width, setWidth] = useState(3.2);
  const [height, setHeight] = useState(2.2);
  const [depth, setDepth] = useState(2.1);
  const [wireframe, setWireframe] = useState(false);
  const [showDimensions, setShowDimensions] = useState(true);

  useEffect(() => {
    let renderer: any, scene: any, camera: any, frame = 0, resize: ResizeObserver | undefined;
    let disposed = false;
    import("three").then(THREE => {
      if (disposed || !canvasRef.current) return;
      scene = new THREE.Scene();
      scene.background = new THREE.Color("#04101c");
      scene.fog = new THREE.Fog("#04101c", 12, 28);
      camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(6.8, 5.1, 8.2);
      camera.lookAt(0, 1, 0);
      cameraRef.current = camera;
      renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, antialias: true, alpha: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;
      scene.add(new THREE.HemisphereLight(0x9eeeff, 0x172536, 2.1));
      const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(5, 9, 6); key.castShadow = true; scene.add(key);
      const rim = new THREE.PointLight(0x12cfff, 22, 18); rim.position.set(-5, 3, -3); scene.add(rim);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x061522, metalness: .35, roughness: .78 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -.06; floor.receiveShadow = true; scene.add(floor);
      const grid = new THREE.GridHelper(20, 40, 0x167b91, 0x12364a); grid.position.y = -.045; scene.add(grid);

      const model = new THREE.Group(); model.position.y = 0; scene.add(model); modelRef.current = model;
      const metalColor = material.toLowerCase().includes("aluminium") ? 0x9bb8c7 : material.toLowerCase().includes("stainless") ? 0xb9cbd1 : 0x55798a;
      const metal = new THREE.MeshStandardMaterial({ color: metalColor, metalness: .82, roughness: .28, wireframe });
      const dark = new THREE.MeshStandardMaterial({ color: 0x142a38, metalness: .68, roughness: .36, wireframe });
      const accent = new THREE.MeshStandardMaterial({ color: 0x08bcd8, emissive: 0x034b66, emissiveIntensity: .65, metalness: .65, roughness: .24, wireframe });
      const rubber = new THREE.MeshStandardMaterial({ color: 0x101820, roughness: .85, wireframe });
      const addBox = (x:number,y:number,z:number,sx:number,sy:number,sz:number,mat:any) => { const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;model.add(m);return m; };
      const addCylinder = (x:number,y:number,z:number,r1:number,r2:number,len:number,mat:any,axis="y") => { const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,32),mat);if(axis==="x")m.rotation.z=Math.PI/2;if(axis==="z")m.rotation.x=Math.PI/2;m.position.set(x,y,z);m.castShadow=true;model.add(m);return m; };
      const w=width, d=depth, h=height, baseY=.28;
      // Welded machine base, feet and cross-members
      addBox(0,baseY,-d/2,w,.16,.14,metal); addBox(0,baseY,d/2,w,.16,.14,metal);
      addBox(-w/2,baseY,0,.14,.16,d,metal); addBox(w/2,baseY,0,.14,.16,d,metal);
      for (const x of [-w*.42,w*.42]) for (const z of [-d*.4,d*.4]) { addBox(x,.12,z,.2,.28,.2,dark); addBox(x,.025,z,.3,.05,.3,accent); }
      addBox(0,baseY+.22,0,w*.78,.12,d*.72,dark);
      // Drive motor and coupling
      const motorX=-w*.28, motorY=baseY+.62;
      addCylinder(motorX,motorY,0,.42,.42,.9,dark,"x");
      addCylinder(motorX+.48,motorY,0,.17,.17,.16,accent,"x");
      addBox(motorX,motorY+.45,0,.85,.1,.55,metal);
      for(let i=0;i<7;i++) addBox(motorX-.28+i*.09,motorY,0,.025,.62,.48,metal);
      // Main working chamber
      const chamberX=w*.12, chamberY=baseY+.98;
      addBox(chamberX,chamberY,0,w*.42,.95,d*.58,metal);
      addBox(chamberX,chamberY+.5,0,w*.43,.08,d*.6,accent);
      addCylinder(chamberX,chamberY,0,.31,.31,d*.62,dark,"z");
      addCylinder(chamberX,chamberY,0,.19,.19,d*.67,accent,"z");
      // Hopper / feed throat
      const hopper = new THREE.Mesh(new THREE.CylinderGeometry(.18,.58,.72,4,1,false),metal);
      hopper.position.set(chamberX,h*.78,0); hopper.rotation.y=Math.PI/4; hopper.castShadow=true; model.add(hopper);
      addBox(chamberX,h*.78+.39,0,.78,.08,.78,accent);
      // Discharge chute
      const chute=addBox(chamberX+.38,chamberY-.38,d*.25,.55,.18,.38,dark);chute.rotation.z=-.35;
      // category-specific visible mechanisms
      if(category.includes("Robotics")) {
        addCylinder(0,baseY+.5,0,.55,.55,.22,accent);
        const arm1=addBox(.12,baseY+1.25,0,.3,1.25,.3,metal);arm1.rotation.z=-.28;
        const joint=addCylinder(.3,baseY+1.82,0,.23,.23,.28,accent,"z");
        const arm2=addBox(.65,baseY+2.05,0,.25,.95,.25,metal);arm2.rotation.z=.72;
        addCylinder(.98,baseY+2.42,0,.16,.16,.28,accent,"z");
        addBox(1.12,baseY+2.55,0,.45,.13,.22,dark);
      } else if(category.includes("Automotive")) {
        for(const x of [-w*.38,w*.38]) for(const z of [-d*.48,d*.48]) { addCylinder(x,.35,z,.48,.48,.24,rubber,"z"); addCylinder(x,.35,z+Math.sign(z)*.14,.22,.22,.04,accent,"z"); }
        addBox(0,baseY+.8,0,w*.66,.36,d*.52,accent);
        addBox(0,baseY+1.1,0,w*.34,.42,d*.4,metal);
      } else if(category.includes("Energy")) {
        addCylinder(chamberX,chamberY+.1,0,.62,.62,.36,accent,"z");
        for(let i=0;i<8;i++){const a=i*Math.PI/4;const blade=addBox(chamberX+Math.cos(a)*.34,chamberY+.1+Math.sin(a)*.34,0,.42,.07,.13,metal);blade.rotation.z=a;}
        addCylinder(chamberX+.72,chamberY+.05,0,.36,.36,.7,dark,"x");
      } else if(category.includes("Agricultural")) {
        for(let i=0;i<5;i++) addCylinder(chamberX-.38+i*.19,baseY+.7,d*.38,.1,.1,.18,accent,"z");
        addBox(chamberX+.5,baseY+.5,d*.38,.9,.12,.22,metal);
      } else if(category.includes("Production")) {
        for(let i=0;i<5;i++) addCylinder(-w*.25+i*.32,baseY+.52,d*.42,.12,.12,.16,dark,"z");
        addBox(0,baseY+.38,d*.42,w*.72,.12,.2,accent);
      } else {
        addCylinder(chamberX,chamberY,0,.42,.42,.8,accent,"x");
        addBox(chamberX, chamberY+.72,0,.75,.12,.75,dark);
      }
      // Fasteners and small details
      for(const x of [-w*.43,w*.43]) for(const z of [-d*.42,d*.42]) addCylinder(x,baseY+.1,z,.045,.045,.04,accent);
      model.traverse((obj:any)=>{if(obj.isMesh){obj.material=obj.material.clone();obj.material.wireframe=wireframe;}});
      const resizeCanvas=()=>{if(!canvasRef.current||!renderer)return;const box=canvasRef.current.getBoundingClientRect();renderer.setSize(Math.max(1,box.width),Math.max(1,box.height),false);camera.aspect=box.width/Math.max(1,box.height);camera.updateProjectionMatrix();};
      resize=new ResizeObserver(resizeCanvas);resize.observe(canvasRef.current);resizeCanvas();
      const animate=()=>{if(disposed)return;frame=requestAnimationFrame(animate);renderer.render(scene,camera);};animate();
    }).catch(()=>{});
    return ()=>{disposed=true;cancelAnimationFrame(frame);resize?.disconnect();renderer?.dispose();};
  }, [category, material, width, height, depth, wireframe]);

  const resetView=()=>{if(cameraRef.current){cameraRef.current.position.set(6.8,5.1,8.2);cameraRef.current.lookAt(0,1,0);}};
  const pointerDown=(e:React.PointerEvent<HTMLCanvasElement>)=>{dragRef.current={down:true,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);};
  const pointerMove=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(!dragRef.current.down||!modelRef.current)return;const dx=e.clientX-dragRef.current.x,dy=e.clientY-dragRef.current.y;modelRef.current.rotation.y+=dx*.009;modelRef.current.rotation.x=Math.max(-.45,Math.min(.45,modelRef.current.rotation.x+dy*.006));dragRef.current.x=e.clientX;dragRef.current.y=e.clientY;};
  const pointerUp=()=>{dragRef.current.down=false;};
  const zoom=(e:React.WheelEvent<HTMLCanvasElement>)=>{if(!cameraRef.current)return;cameraRef.current.position.multiplyScalar(e.deltaY>0?1.08:.92);cameraRef.current.position.clampLength(4,18);};
  return <div className="cad-workspace">
    <div className="cad-toolbar"><span><i/> LIVE 3D MODEL</span><span>DRAG TO ORBIT · SCROLL TO ZOOM</span><button onClick={resetView}>RESET VIEW</button><button onClick={()=>setWireframe(v=>!v)}>{wireframe?"SOLID VIEW":"WIREFRAME"}</button></div>
    <canvas ref={canvasRef} className="cad-canvas" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onWheel={zoom}/>
    <div className="cad-dimension-panel"><div className="cad-dimension-title"><b>MODEL DIMENSIONS</b><button onClick={()=>setShowDimensions(v=>!v)}>{showDimensions?"HIDE":"EDIT"}</button></div>{showDimensions&&<div className="cad-sliders">
      <label>WIDTH <strong>{width.toFixed(1)} m</strong><input type="range" min="1.5" max="5" step=".1" value={width} onChange={e=>setWidth(Number(e.target.value))}/></label>
      <label>HEIGHT <strong>{height.toFixed(1)} m</strong><input type="range" min="1" max="4" step=".1" value={height} onChange={e=>setHeight(Number(e.target.value))}/></label>
      <label>DEPTH <strong>{depth.toFixed(1)} m</strong><input type="range" min="1" max="4" step=".1" value={depth} onChange={e=>setDepth(Number(e.target.value))}/></label>
    </div>}
    <div className="cad-hint">CONCEPT MODEL · Dimensions update the 3D assembly. Validate engineering tolerances before manufacture.</div></div>
  </div>;
}

export default function Home() {
  const [form, setForm] = useState(initial);
  const [projects, setProjects] = useState<MachineProject[]>([]);
  const [active, setActive] = useState<MachineProject | null>(null);
  const [tab, setTab] = useState<"builder" | "projects" | "library">("builder");
  const [generated, setGenerated] = useState(false);
  const [hudMode, setHudMode] = useState(true);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  const [voiceReply, setVoiceReply] = useState("");
  const [voiceBusy, setVoiceBusy] = useState(false);
  const recognitionRef = useRef<any>(null);
  function startVoiceInput() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { setVoiceReply("Voice input is not supported here. Try Chrome on Android."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-KE"; recognition.interimResults = false; recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
    recognition.onstart = () => setVoiceListening(true);
    recognition.onend = () => setVoiceListening(false);
    recognition.onerror = () => { setVoiceListening(false); setVoiceReply("Microphone unavailable. Check browser microphone permission."); };
    recognition.onresult = async (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      setVoiceText(transcript); if (!transcript.trim()) return;
      setVoiceBusy(true); setVoiceReply("");
      try {
        const response = await fetch("/api/chat", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({messages:[{role:"user",content:transcript}]}) });
        const data = await response.json(); const reply = data.reply || data.error || "I could not complete that request.";
        setVoiceReply(reply);
        if ("speechSynthesis" in window) { window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(reply); utterance.lang="en-KE"; window.speechSynthesis.speak(utterance); }
      } catch { setVoiceReply("Connection problem. Please try again."); } finally { setVoiceBusy(false); }
    };
    recognition.start();
  }
  function closeVoice() { recognitionRef.current?.stop?.(); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setVoiceListening(false); setVoiceOpen(false); }


  useEffect(() => {
    try { setProjects(JSON.parse(localStorage.getItem("mp-machine-projects") || "[]")); } catch { setProjects([]); }
  }, []);

  useEffect(() => {
    localStorage.setItem("mp-machine-projects", JSON.stringify(projects));
  }, [projects]);

  const selectedType = machineTypes.find(x => x.name === (active?.type || form.type)) || machineTypes[0];
  const project = active || form;
  const parts = useMemo(() => {
    const t = project.type;
    if (t.includes("Agricultural")) return ["Main frame and support structure", "Drive motor / power unit", "Transmission: belt, chain or gearbox", "Working tool / cutting or feeding assembly", "Bearings, shafts and guards", "Controls, emergency stop and fasteners"];
    if (t.includes("Robotics")) return ["Structural base and arm links", "Servo motors / actuators", "Bearings and joint assemblies", "Controller and motor drivers", "Sensors and limit switches", "Power supply, enclosure and safety guards"];
    if (t.includes("Automotive")) return ["Main chassis / mounting frame", "Powertrain or drive assembly", "Shafts, bearings and couplings", "Braking and safety components", "Electrical controls and sensors", "Fasteners, guards and service parts"];
    if (t.includes("Energy")) return ["Machine base and housing", "Prime mover / motor", "Rotor, impeller or turbine assembly", "Shaft, bearings and coupling", "Electrical generator / controls", "Piping, valves and protective guards"];
    if (t.includes("Production")) return ["Machine frame and enclosure", "Feed hopper / input mechanism", "Drive motor and transmission", "Processing or mixing assembly", "Discharge / conveyor assembly", "Controls, sensors and guarding"];
    return ["Machine bed and structural frame", "Motor and transmission", "Spindle / working head", "Tooling and work holding", "Bearings, shafts and couplings", "Controls, guards and emergency stop"];
  }, [project.type]);

  function update(key: keyof typeof initial, value: string) {
    setForm(prev => {
      const next = { ...prev, [key]: value };
      if (active) {
        const revised = { ...active, ...next };
        setActive(revised);
        setProjects(items => items.map(item => item.id === active.id ? revised : item));
      }
      return next;
    });
  }

  function buildProject() {
    if (!form.name.trim() || !form.purpose.trim()) return;
    if (active) {
      const revised = { ...active, ...form };
      setActive(revised);
      setProjects(items => items.map(item => item.id === active.id ? revised : item));
    } else {
      const item: MachineProject = { ...form, id: crypto.randomUUID(), created: new Date().toISOString() };
      setProjects(prev => [item, ...prev]); setActive(item);
    }
    setGenerated(true); setTab("builder");
  }

  function openProject(item: MachineProject) {
    setActive(item); setForm(item); setGenerated(true); setTab("builder");
  }

  function newDesign() {
    setActive(null); setForm(initial); setGenerated(false); setTab("builder");
  }

  function deleteProject(id: string) {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (active?.id === id) newDesign();
  }

  const updateForm = (key: keyof typeof initial, value: string) => update(key, value);

  return (
    <main className={hudMode ? "machine-app hud-active" : "machine-app"}>
      <aside className="machine-sidebar">
        <div className="machine-brand"><div className="machine-logo">MP</div><div><b>MARK PAUL</b><small>MECHANICAL SYSTEMS</small></div></div>
        <div className="machine-side-caption">ENGINEERING WORKSPACE</div>
        <button className={tab === "builder" ? "machine-nav active" : "machine-nav"} onClick={() => setTab("builder")}><span>▦</span> Machine builder</button>
        <button className={tab === "projects" ? "machine-nav active" : "machine-nav"} onClick={() => setTab("projects")}><span>▤</span> My projects <i>{projects.length}</i></button>
        <button className={tab === "library" ? "machine-nav active" : "machine-nav"} onClick={() => setTab("library")}><span>⚙</span> Machine library</button>
        <div className="machine-side-caption">DESIGN PROCESS</div>
        <div className="machine-process"><b>01</b><span>Define requirements</span></div>
        <div className="machine-process"><b>02</b><span>Configure machine</span></div>
        <div className="machine-process"><b>03</b><span>Review concept</span></div>
        <div className="machine-process"><b>04</b><span>Plan fabrication</span></div>
        <div className="machine-sidebar-foot"><span className="live-led"/> DESIGN SYSTEM ONLINE<small>MP / ENGINEERING SUITE 1.0</small></div>
      </aside>

      <section className="machine-main">
        <header className="machine-topbar">
          <div className="machine-mobile-brand"><span className="machine-logo mini">MP</span> MARK PAUL MECHANICAL</div>
          <div className="machine-top-status"><span className="live-led"/> ENGINEERING CONTROL SYSTEM</div>
          <button className="machine-new" onClick={newDesign}>＋ NEW MACHINE</button>
        </header>

        {hudMode ? <div className="jarvis-hud-screen">
          <div className="hud-topline"><div className="hud-brand"><span className="hud-brand-mark">MP</span><span>MARK PAUL<small>MECHANICAL INTELLIGENCE</small></span></div><div className="hud-top-center"><i/> SYSTEM ONLINE <span> / </span> ENGINEERING CORE</div><div className="hud-clock"><b>21:09</b><small>LOCAL SYSTEM TIME</small></div></div>
          <div className="hud-layout">
            <aside className="hud-left">
              <div className="hud-date"><small>APRIL</small><b>27</b><span>MONDAY</span></div>
              <div className="hud-data-block"><small>01 / MACHINE TELEMETRY</small><div className="hud-data-line"><span>Power reserve</span><b>98.6%</b></div><div className="hud-meter"><i style={{width:"88%"}}/></div><div className="hud-data-line"><span>Core efficiency</span><b>92.4%</b></div><div className="hud-meter"><i style={{width:"92%"}}/></div><div className="hud-data-line"><span>System load</span><b>18.2%</b></div><div className="hud-meter"><i style={{width:"18%"}}/></div></div>
              <div className="hud-mini-reactor"><div className="hud-mini-ring"><b>100</b><small>POWER</small></div><span>POWER UNIT</span></div>
              <div className="hud-data-block lower"><small>02 / WORKSHOP STATUS</small><div className="hud-data-line"><span>Projects</span><b>{projects.length.toString().padStart(2,"0")}</b></div><div className="hud-data-line"><span>Design modules</span><b>06</b></div><div className="hud-data-line"><span>CAD engine</span><b className="hud-green">READY</b></div></div>
            </aside>
            <section className="hud-center">
              <div className="hud-center-meta"><span>MARK PAUL / CENTRAL PROCESSOR</span><span>MP–01 · V 1.0</span></div>
              <div className="hud-reactor-wrap"><div className="hud-orbit orbit-a"/><div className="hud-orbit orbit-b"/><div className="hud-orbit orbit-c"/><button className="hud-reactor-core" onClick={()=>setVoiceOpen(true)} aria-label="Open MARK voice conversation"><div className="hud-core-glow"/><b>M</b><small>VOICE LINK<br/>TAP TO TALK</small></button><span className="hud-orbit-label label-top">SYSTEM CORE</span><span className="hud-orbit-label label-bottom">ENGINEERING ACTIVE</span></div>
              <div className="hud-center-status"><i/> ALL SYSTEMS OPERATIONAL <span>DESIGN ENGINE READY</span></div>
              <div className="hud-center-tiny"><span>◈ PRECISION CONTROL</span><span>◈ 3D MODELLING</span><span>◈ MACHINE SYSTEMS</span></div>
            </section>
            <aside className="hud-right">
              <div className="hud-right-head"><small>03 / MECHANICAL AVATAR</small><b>MARK / SUIT SYSTEM</b></div>
              <div className="hud-armor-art">
                <div className="armor-halo"/>
                <svg viewBox="0 0 280 390" role="img" aria-label="Full body industrial humanoid robot">
                  <defs>
                    <linearGradient id="botSteel" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#e4f1f4"/><stop offset=".22" stopColor="#718d9b"/><stop offset=".48" stopColor="#263b4a"/><stop offset=".73" stopColor="#9fb6bd"/><stop offset="1" stopColor="#172733"/></linearGradient>
                    <linearGradient id="botDark" x1="0" x2="1"><stop stopColor="#263b49"/><stop offset=".5" stopColor="#101e2b"/><stop offset="1" stopColor="#58717c"/></linearGradient>
                    <linearGradient id="botBlue" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#c9ffff"/><stop offset=".4" stopColor="#28dfff"/><stop offset="1" stopColor="#08709c"/></linearGradient>
                    <radialGradient id="botGlow"><stop stopColor="#baffff" stopOpacity=".9"/><stop offset="1" stopColor="#00bce8" stopOpacity="0"/></radialGradient>
                  </defs>
                  <ellipse cx="140" cy="371" rx="84" ry="10" fill="#10d8ee" opacity=".18"/>
                  <path d="M104 39Q104 12 140 10Q176 12 176 39L171 84Q163 101 140 103Q117 101 109 84Z" fill="url(#botSteel)" stroke="#b4d9df" strokeWidth="2"/>
                  <path d="M111 48Q140 27 169 48L165 72Q140 87 115 72Z" fill="#071b2b" stroke="#5eafc4" strokeWidth="2"/>
                  <path d="M119 57L136 54 134 65 119 68Z M144 54L161 57 161 68 146 65Z" fill="url(#botBlue)"/>
                  <path d="M126 90L154 90 158 116 140 129 122 116Z" fill="url(#botDark)" stroke="#8aaeb8" strokeWidth="2"/>
                  <path d="M94 117L119 105 140 117 161 105 186 117 204 171 188 224 92 224 76 171Z" fill="url(#botSteel)" stroke="#a8cbd1" strokeWidth="2"/>
                  <path d="M105 124L140 139 175 124 182 177 140 199 98 177Z" fill="url(#botDark)" stroke="#668b9a" strokeWidth="2"/>
                  <path d="M120 143L140 133 160 143 155 173 140 183 125 173Z" fill="#071b2b" stroke="#6e9aa9" strokeWidth="2"/>
                  <circle cx="140" cy="157" r="17" fill="url(#botBlue)"/><circle cx="140" cy="157" r="29" fill="url(#botGlow)"/>
                  <path d="M82 126L55 143 39 203 53 221 72 208 85 166Z M198 126L225 143 241 203 227 221 208 208 195 166Z" fill="url(#botSteel)" stroke="#8eb6c2" strokeWidth="2"/>
                  <path d="M43 198L32 239 46 260 66 251 66 218Z M237 198L248 239 234 260 214 251 214 218Z" fill="url(#botDark)" stroke="#8eb6c2" strokeWidth="2"/>
                  <circle cx="51" cy="213" r="13" fill="#152b3a" stroke="#52d9ef" strokeWidth="3"/><circle cx="229" cy="213" r="13" fill="#152b3a" stroke="#52d9ef" strokeWidth="3"/>
                  <path d="M103 219L177 219 183 271 162 291 118 291 97 271Z" fill="url(#botDark)" stroke="#8eafb8" strokeWidth="2"/>
                  <path d="M111 230L169 230 164 266 140 278 116 266Z" fill="url(#botSteel)" stroke="#7d9eaa" strokeWidth="2"/>
                  <path d="M109 283L137 287 132 333 111 347 93 332 98 300Z M171 283L143 287 148 333 169 347 187 332 182 300Z" fill="url(#botSteel)" stroke="#9ab9c2" strokeWidth="2"/>
                  <path d="M96 323L126 332 123 365 81 369 74 359Z M184 323L154 332 157 365 199 369 206 359Z" fill="url(#botDark)" stroke="#7ea5b2" strokeWidth="2"/>
                  <path d="M113 294L130 299 126 328 108 335Z M167 294L150 299 154 328 172 335Z" fill="#102a39" stroke="#3e9aaa" strokeWidth="2"/>
                  <path d="M118 115L140 123 162 115 M95 174L116 187 M185 174L164 187" stroke="#d4e9ed" strokeWidth="2" fill="none" opacity=".65"/>
                  <path d="M112 204L168 204 M122 212L158 212" stroke="#24dff2" strokeWidth="3" opacity=".85"/>
                  <g fill="#61eaff"><circle cx="107" cy="135" r="3"/><circle cx="173" cy="135" r="3"/><circle cx="105" cy="244" r="3"/><circle cx="175" cy="244" r="3"/></g>
                </svg>
                <div className="hud-armor-caption">MARK / INDUSTRIAL ASSIST SYSTEM</div>
              </div>
              <div className="hud-right-stats"><div><small>POWER</small><b>100%</b></div><div><small>CORE</small><b>ACTIVE</b></div><div><small>MODE</small><b>DESIGN</b></div></div>
            </aside>
          </div>
          {voiceOpen && <div className="voice-console-backdrop" onClick={closeVoice}><div className="voice-console" onClick={e=>e.stopPropagation()}>
            <div className="voice-console-head"><span><i/> MARK / VOICE LINK</span><button onClick={closeVoice}>×</button></div>
            <div className="voice-reactor"><div className="voice-reactor-ring"/><div className="voice-reactor-core">M</div></div>
            <div className="voice-state">{voiceListening?"LISTENING — SPEAK NOW":voiceBusy?"PROCESSING YOUR REQUEST":"VOICE SYSTEM READY"}</div>
            {voiceText && <div className="voice-transcript"><small>YOU SAID</small>{voiceText}</div>}
            {voiceReply && <div className="voice-transcript reply"><small>MARK REPLIED</small>{voiceReply}</div>}
            <button className={voiceListening?"voice-mic listening":"voice-mic"} onClick={startVoiceInput} disabled={voiceListening||voiceBusy}>{voiceListening?"LISTENING…":"●  TAP TO SPEAK"}</button>
            <p>Allow microphone access when your browser asks. MARK will answer aloud.</p>
          </div></div>}
          <div className="hud-bottom"><div className="hud-bottom-label">SYSTEM MODULES <small>SELECT A WORKSPACE</small></div><div className="hud-module-row">
            <button onClick={()=>{setHudMode(false);setTab("builder");}}><b>◉</b><span>3D DESIGN LAB</span></button>
            <button onClick={()=>{setHudMode(false);setTab("projects");}}><b>▤</b><span>PROJECTS</span></button>
            <button onClick={()=>{setHudMode(false);setTab("library");}}><b>⚙</b><span>MACHINE LIBRARY</span></button>
            <button onClick={()=>{setHudMode(false);setTab("builder");newDesign();}}><b>＋</b><span>NEW MACHINE</span></button>
            <button onClick={()=>{setHudMode(false);setTab("builder");}}><b>⌘</b><span>ENGINEERING</span></button>
          </div></div>
          <div className="hud-footer"><span>MARK PAUL MECHANICAL SYSTEMS</span><span>SECURE LOCAL SESSION / 2026</span><span><i/> ALL SYSTEMS OPERATIONAL</span></div>
        </div> : <>
        <header className="machine-topbar">
          <div className="machine-mobile-brand"><span className="machine-logo mini">MP</span> MARK PAUL MECHANICAL</div>
          <div className="machine-top-status"><span className="live-led"/> ENGINEERING CONTROL SYSTEM</div>
          <button className="machine-new" onClick={()=>setHudMode(true)}>⌂ HUD HOME</button>
          <button className="machine-new" onClick={newDesign}>＋ NEW MACHINE</button>
        </header>
        {tab === "builder" && <div className="machine-content">
          <div className="machine-heading"><div className="machine-kicker">MECHANICAL DESIGN & DEVELOPMENT / 01</div><h1>Build a machine.<br/><em>Bring an idea to life.</em></h1><p>Set the machine specifications once. MARK PAUL creates a concept layout, component overview and fabrication notes without a back-and-forth chat.</p></div>
          <div className="machine-builder-grid">
            <section className="machine-panel machine-form-panel">
              <div className="machine-panel-head"><div><small>PROJECT CONFIGURATION</small><h2>Machine specifications</h2></div><span className="step-pill">{active ? "EDITING DESIGN" : "DESIGN INPUT"}</span></div>
              <label>Machine name<input value={form.name} onChange={e => updateForm("name", e.target.value)} placeholder="e.g. Multi-purpose maize sheller"/></label>
              <label>Machine category<select value={form.type} onChange={e => updateForm("type", e.target.value)}>{machineTypes.map(t => <option key={t.name}>{t.name}</option>)}</select></label>
              <label>Machine function<textarea rows={3} value={form.purpose} onChange={e => updateForm("purpose", e.target.value)} placeholder="Describe its purpose, material handled and intended output..."/></label>
              <div className="machine-two-fields"><label>Power source<select value={form.power} onChange={e => updateForm("power", e.target.value)}><option>Electric motor</option><option>Petrol engine</option><option>Diesel engine</option><option>Manual / human powered</option><option>Solar powered</option><option>Hydraulic system</option><option>Pneumatic system</option></select></label><label>Target capacity<input value={form.capacity} onChange={e => updateForm("capacity", e.target.value)} placeholder="e.g. 200 kg/hour"/></label></div>
              <label>Preferred main material<select value={form.material} onChange={e => updateForm("material", e.target.value)}><option>Mild steel</option><option>Stainless steel</option><option>Aluminium</option><option>Cast iron</option><option>Mixed materials</option><option>Not decided</option></select></label>
              <label>Design constraints and notes<textarea rows={2} value={form.notes} onChange={e => updateForm("notes", e.target.value)} placeholder="Budget, size limits, local availability, safety requirements..."/></label>
              <button className="machine-primary" onClick={buildProject} disabled={!form.name.trim() || !form.purpose.trim()}>{active ? "SAVE DESIGN CHANGES" : "CREATE MACHINE DESIGN"} <span>↗</span></button>
              <p className="machine-form-note">Creates a preliminary concept workspace. Engineering calculations and safety validation are required before fabrication.</p>
            </section>

            <section className="machine-preview-column">
              <div className="machine-panel machine-visual-panel">
                <div className="machine-panel-head"><div><small>LIVE DESIGN VIEWPORT</small><h2>{active?.name || "Machine concept preview"}</h2></div><span className="viewport-live">● PREVIEW</span></div>
                <Machine3DViewport category={project.type} material={project.material}/>

              </div>
              <div className="machine-panel machine-spec-panel"><div className="machine-panel-head"><div><small>SELECTED MACHINE CLASS</small><h2>{selectedType.icon} {selectedType.name}</h2></div></div><p>{selectedType.desc}</p><div className="spec-tags"><span>{project.power}</span><span>{project.material}</span><span>{project.capacity || "Capacity not set"}</span></div></div>
            </section>
          </div>
          {generated && active && <section className="machine-panel generated-panel">
            <div className="machine-panel-head"><div><small>PROJECT WORKSPACE / {active.id.slice(0,8).toUpperCase()}</small><h2>{active.name} — design overview</h2></div><span className="step-pill">CONCEPT READY</span></div>
            <div className="design-explanation"><b>DESIGN EXPLANATION</b><p>This is a preliminary {active.type.toLowerCase()} concept using {active.power.toLowerCase()} and {active.material.toLowerCase()} as the selected main material. The machine is arranged around a supporting frame, a power and transmission section, and a working assembly that performs the stated function: {active.purpose}</p><p>{active.capacity ? `Target capacity: ${active.capacity}.` : "Capacity has not been specified yet."} The assembly list below identifies the main systems to develop into detailed drawings.</p></div><div className="generated-grid"><div><h3>01 / Main assemblies</h3>{parts.map((part,i)=><div className="part-row" key={part}><b>{String(i+1).padStart(2,"0")}</b><span>{part}</span><small>TO DESIGN</small></div>)}</div><div><h3>02 / Fabrication sequence</h3><ol className="fabrication-list"><li>Confirm operating requirements and target output.</li><li>Prepare dimensioned drawings and calculate loads.</li><li>Select components, material grades and suppliers.</li><li>Build a safe prototype and inspect all assemblies.</li><li>Test under controlled conditions and document results.</li></ol><div className="safety-note">SAFETY GATE — Have a qualified mechanical engineer verify loads, rotating parts, guarding, electrical systems and emergency stops before fabrication or operation.</div></div></div>
            <div className="machine-work-actions"><button onClick={()=>{setForm(active);setTab("builder");window.scrollTo({top:0,behavior:"smooth"});}}>✎ EDIT MACHINE DESIGN</button><button onClick={()=>window.print()}>⤓ PRINT DESIGN BRIEF</button><button onClick={()=>setTab("projects")}>OPEN PROJECT FILES ↗</button></div>
          </section>}
        </div>}

        {tab === "projects" && <div className="machine-content"><div className="machine-heading"><div className="machine-kicker">ENGINEERING ARCHIVE / 02</div><h1>My machine <em>projects.</em></h1><p>Your saved machine concepts and engineering workspaces.</p></div><div className="project-list">{projects.length===0?<div className="machine-panel empty-projects"><div className="empty-icon">▤</div><h2>No machine projects yet</h2><p>Start a new design and save your first machine concept here.</p><button className="machine-primary" onClick={newDesign}>＋ CREATE A MACHINE</button></div>:projects.map(item=><article className="machine-panel project-card" key={item.id}><div className="project-card-icon">⚙</div><div className="project-card-info"><small>{item.type.toUpperCase()} · {new Date(item.created).toLocaleDateString()}</small><h2>{item.name}</h2><p>{item.purpose}</p><div className="spec-tags"><span>{item.power}</span><span>{item.material}</span><span>{item.capacity||"Capacity TBD"}</span></div></div><div className="project-card-actions"><button onClick={()=>openProject(item)}>OPEN DESIGN ↗</button><button className="delete-project" onClick={()=>deleteProject(item.id)}>DELETE</button></div></article>)}</div></div>}

        {tab === "library" && <div className="machine-content"><div className="machine-heading"><div className="machine-kicker">REFERENCE CATALOGUE / 03</div><h1>Machine <em>library.</em></h1><p>Choose a machine family to start a new engineering design.</p></div><div className="machine-library-grid">{machineTypes.map((t,i)=><button className="machine-library-card" key={t.name} onClick={()=>{newDesign();setForm(prev=>({...prev,type:t.name}));}}><div className="library-card-number">0{i+1} / MACHINE FAMILY</div><div className="library-card-icon">{t.icon}</div><h2>{t.name}</h2><p>{t.desc}</p><span>START DESIGN ↗</span></button>)}</div></div>}
        </>}
      </section>
    </main>
  );
}
