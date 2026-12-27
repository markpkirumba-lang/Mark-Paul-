"use client";

import { useEffect, useMemo, useState } from "react";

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

export default function Home() {
  const [form, setForm] = useState(initial);
  const [projects, setProjects] = useState<MachineProject[]>([]);
  const [active, setActive] = useState<MachineProject | null>(null);
  const [tab, setTab] = useState<"builder" | "projects" | "library">("builder");
  const [generated, setGenerated] = useState(false);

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
    <main className="machine-app">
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
                <div className="machine-blueprint">
                  <div className="blueprint-label top-left">MP / CAD VIEW 01</div><div className="blueprint-label top-right">ORTHOGRAPHIC / CONCEPT</div>
                  <svg viewBox="0 0 620 370" role="img" aria-label="Illustrative mechanical machine concept drawing">
                    <defs><linearGradient id="metal" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#4bdcf2" stopOpacity=".35"/><stop offset="1" stopColor="#0c344c" stopOpacity=".65"/></linearGradient><filter id="machineGlow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
                    <g stroke="#1c7188" strokeWidth="1" opacity=".35">{Array.from({length:18},(_,i)=><path key={"v"+i} d={`M${i*36} 0V370`}/>)}{Array.from({length:11},(_,i)=><path key={"h"+i} d={`M0 ${i*36}H620`}/>)}</g>
                    <g fill="none" stroke="#55eaff" strokeWidth="2" filter="url(#machineGlow)">
                      <path d="M145 260L175 220H440L475 260V300H145Z" fill="url(#metal)"/><path d="M175 220V145H420V220M195 145L220 115H390L420 145" fill="url(#metal)"/><path d="M220 115V85H390V115"/><path d="M250 85V55H360V85"/>
                      <circle cx="305" cy="180" r="55" fill="#06273a" strokeWidth="4"/><circle cx="305" cy="180" r="38" strokeDasharray="5 5"/><circle cx="305" cy="180" r="15" fill="#1a9db8" fillOpacity=".35"/>
                      <path d="M145 280H475M175 300V320M445 300V320M205 220V260M405 220V260"/>
                      <path d="M110 320H510M110 314V326M510 314V326M110 320L120 315M110 320L120 325M510 320L500 315M510 320L500 325" strokeDasharray="none"/>
                      <path d="M145 125H95V260H145M475 125H525V260H475" strokeDasharray="4 5" opacity=".6"/>
                    </g>
                    <g fill="#9af5ff" fontSize="10" fontFamily="monospace"><text x="120" y="108">DRIVE UNIT</text><text x="325" y="174">CORE</text><text x="325" y="188">ASSEMBLY</text><text x="245" y="344">BASE FRAME / CONCEPT DIMENSION</text><text x="20" y="355">NOT FOR MANUFACTURE</text></g>
                    <g stroke="#36d8ed" fill="none" opacity=".7"><path d="M120 112L170 145M390 110L440 145M470 280L530 300"/></g>
                  </svg>
                  <div className="blueprint-bottom"><span>DESIGN STATUS: {generated ? "CONCEPT GENERATED" : "AWAITING INPUT"}</span><span>3D VIEW / SCHEMATIC</span></div>
                </div>
                <div className="viewport-tools"><span>⌖ PAN</span><span>＋ ZOOM</span><span>◇ ISOMETRIC</span><span>▱ BLUEPRINT</span></div>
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
      </section>
    </main>
  );
}
