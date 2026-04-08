import { useState, useEffect, useRef } from "react";

// ══════════════════════════════════════════════════════════════════════════════
// DESIGN TOKENS — HYPO BRAND SYSTEM
// ══════════════════════════════════════════════════════════════════════════════
const C = {
  bg:          "#0B0B0B",
  bgCard:      "#111111",
  bgCardHover: "#161616",
  bgSurface:   "rgba(255,255,255,0.04)",
  border:      "#222222",
  borderHover: "#333333",
  borderSoft:  "rgba(255,255,255,0.06)",
  accent:      "#EEFF2D",
  accentDim:   "rgba(238,255,45,0.1)",
  accentBorder:"rgba(238,255,45,0.28)",
  text:        "#FFFFFF",
  textMuted:   "#A1A1AA",
  textDim:     "#52525B",
  red:         "#F05252",
  redDim:      "rgba(240,82,82,0.1)",
  redBorder:   "rgba(240,82,82,0.25)",
  amber:       "#F59E0B",
  amberDim:    "rgba(245,158,11,0.1)",
  amberBorder: "rgba(245,158,11,0.25)",
  green:       "#22C55E",
  greenDim:    "rgba(34,197,94,0.1)",
  greenBorder: "rgba(34,197,94,0.25)",
  blue:        "#60A5FA",
  blueDim:     "rgba(96,165,250,0.1)",
};

const S = {
  app: { minHeight:"100vh", background:C.bg, color:C.text, fontFamily:"'Inter','Helvetica Neue',sans-serif", position:"relative" },
  nav: { position:"fixed",top:0,left:0,right:0,zIndex:100, background:"rgba(11,11,11,0.94)", backdropFilter:"blur(20px)", borderBottom:`1px solid ${C.border}`, padding:"0 1.75rem", height:58, display:"flex", alignItems:"center", justifyContent:"space-between" },
  logo: { fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:800, letterSpacing:"-1.2px", color:C.accent, cursor:"pointer", textTransform:"lowercase", lineHeight:1 },
  btn: (v="primary",sz="md") => {
    const pad = sz==="sm"?"6px 14px":sz==="lg"?"13px 30px":"10px 22px";
    const fs  = sz==="sm"?12:sz==="lg"?14:13;
    return {
      padding:pad, borderRadius:3, fontSize:fs, fontWeight:700, cursor:"pointer",
      transition:"all 0.15s", fontFamily:"inherit", letterSpacing:"0.4px", textTransform:"uppercase",
      border: v==="outline"?`1px solid ${C.border}`:v==="ghost"?`1px solid ${C.borderSoft}`:v==="danger"?`1px solid ${C.redBorder}`:"none",
      background: v==="primary"?C.accent:v==="danger"?C.redDim:"transparent",
      color: v==="primary"?"#0B0B0B":v==="danger"?C.red:C.textMuted,
    };
  },
  card: (glow=false) => ({ background:C.bgCard, border:`1px solid ${glow?C.accentBorder:C.border}`, borderRadius:4, padding:"1.5rem", transition:"border-color 0.15s", position:"relative" }),
  badge: (col="default") => {
    const map = { accent:[C.accentDim,C.accent,C.accentBorder], red:[C.redDim,C.red,C.redBorder], amber:[C.amberDim,C.amber,C.amberBorder], green:[C.greenDim,C.green,C.greenBorder], blue:[C.blueDim,C.blue,"rgba(96,165,250,0.25)"], default:["rgba(255,255,255,0.04)",C.textMuted,C.borderSoft] };
    const [bg,fg,bd] = map[col]||map.default;
    return { display:"inline-flex",alignItems:"center",gap:5,padding:"3px 9px",borderRadius:2,fontSize:10,fontWeight:700,letterSpacing:"0.8px",background:bg,color:fg,border:`1px solid ${bd}`,textTransform:"uppercase" };
  },
  section: { padding:"5rem 2rem", maxWidth:1180, margin:"0 auto" },
  h1: { fontFamily:"'Sora',sans-serif", fontSize:"clamp(2.6rem,6vw,4.8rem)", fontWeight:800, lineHeight:1.0, letterSpacing:"-2.5px", margin:0 },
  h2: { fontFamily:"'Sora',sans-serif", fontSize:"clamp(1.8rem,4vw,3rem)", fontWeight:800, letterSpacing:"-1.5px", margin:0, lineHeight:1.05 },
  h3: { fontFamily:"'Sora',sans-serif", fontSize:17, fontWeight:700, letterSpacing:"-0.3px", margin:"0 0 0.4rem" },
  eyebrow: { fontSize:10, fontWeight:700, letterSpacing:"2.5px", textTransform:"uppercase", color:C.accent, marginBottom:"0.8rem", display:"block" },
  input: { background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, borderRadius:3, padding:"10px 14px", color:C.text, fontSize:14, fontFamily:"inherit", outline:"none", transition:"border-color 0.15s", boxSizing:"border-box" },
  select: { background:"rgba(255,255,255,0.04)", border:`1px solid ${C.border}`, borderRadius:3, padding:"10px 14px", color:C.text, fontSize:14, fontFamily:"inherit", outline:"none", width:"100%", boxSizing:"border-box", appearance:"none", cursor:"pointer" },
  sidebarItem: (active) => ({ display:"flex",alignItems:"center",gap:10,padding:"9px 14px",borderRadius:3,cursor:"pointer",transition:"all 0.12s",background:active?"rgba(238,255,45,0.08)":"transparent",borderLeft:active?`2px solid ${C.accent}`:"2px solid transparent",color:active?C.text:C.textMuted,fontSize:13,fontWeight:active?600:400 }),
};

// ══════════════════════════════════════════════════════════════════════════════
// MOCK DATA
// ══════════════════════════════════════════════════════════════════════════════
const MOCK_EMPLOYEES = [
  { id:1, name:"Priya Sharma",   email:"p.sharma@acme.com",   role:"Senior Engineer",       homeCountry:"India",   hostCountry:"Canada",        startDate:"2024-09-01", endDate:"2025-09-01", status:"active",    riskLevel:"medium", visaType:"LMIA Work Permit",   visaExpiry:"2025-09-01", daysInHost:198, taxYear:2025, peTrigger:false, alerts:["183-day threshold crossed","Permit renewal due in 90 days"] },
  { id:2, name:"James Okafor",   email:"j.okafor@acme.com",   role:"Product Manager",       homeCountry:"Nigeria", hostCountry:"United Kingdom", startDate:"2024-11-15", endDate:"2025-05-15", status:"active",    riskLevel:"low",    visaType:"Business Visitor",   visaExpiry:"2025-05-15", daysInHost:89,  taxYear:2025, peTrigger:false, alerts:[] },
  { id:3, name:"Chen Wei",       email:"c.wei@acme.com",       role:"Finance Director",      homeCountry:"China",   hostCountry:"Germany",       startDate:"2023-07-01", endDate:"2026-07-01", status:"active",    riskLevel:"high",   visaType:"ICT Permit",         visaExpiry:"2026-07-01", daysInHost:580, taxYear:2025, peTrigger:true,  alerts:["PE risk flagged","Tax equalisation review overdue"] },
  { id:4, name:"Sofia Martinez", email:"s.martinez@acme.com", role:"Marketing Lead",         homeCountry:"Spain",   hostCountry:"USA",           startDate:"2025-01-10", endDate:"2025-04-10", status:"review",    riskLevel:"medium", visaType:"B-1 Business Visa",  visaExpiry:"2025-04-10", daysInHost:45,  taxYear:2025, peTrigger:false, alerts:["Visa expires in 32 days"] },
  { id:5, name:"Luca Rossi",     email:"l.rossi@acme.com",     role:"Sales Executive",       homeCountry:"Italy",   hostCountry:"Singapore",     startDate:"2024-03-01", endDate:"2026-03-01", status:"active",    riskLevel:"low",    visaType:"EP (Employment Pass)",visaExpiry:"2026-03-01", daysInHost:311, taxYear:2025, peTrigger:false, alerts:[] },
  { id:6, name:"Aisha Khan",     email:"a.khan@acme.com",      role:"UX Designer",           homeCountry:"Pakistan",hostCountry:"UAE",           startDate:"2025-02-01", endDate:"2025-08-01", status:"active",    riskLevel:"low",    visaType:"Work Permit",        visaExpiry:"2025-08-01", daysInHost:60,  taxYear:2025, peTrigger:false, alerts:[] },
  { id:7, name:"Tom Baker",      email:"t.baker@acme.com",     role:"VP Engineering",        homeCountry:"USA",     hostCountry:"Canada",        startDate:"2024-06-01", endDate:"2025-06-01", status:"completed", riskLevel:"low",    visaType:"TN Permit",          visaExpiry:"2025-06-01", daysInHost:244, taxYear:2024, peTrigger:false, alerts:[] },
  { id:8, name:"Yuki Tanaka",    email:"y.tanaka@acme.com",    role:"Data Analyst",          homeCountry:"Japan",   hostCountry:"Canada",        startDate:"2025-03-15", endDate:"2025-09-15", status:"review",    riskLevel:"medium", visaType:"Awaiting permit",    visaExpiry:"—",          daysInHost:18,  taxYear:2025, peTrigger:false, alerts:["Immigration approval pending"] },
];

const MOCK_ALERTS = [
  { id:1, type:"urgent", icon:"⚠", title:"PE Risk — Chen Wei", desc:"580 days in Germany. Corporate tax exposure possible. Director-level review recommended.", employee:"Chen Wei", action:"Schedule advisory" },
  { id:2, type:"warning", icon:"📅", title:"Visa Expiry — Sofia Martinez", desc:"B-1 Business Visa expires April 10. Extension or change of status required.", employee:"Sofia Martinez", action:"Review options" },
  { id:3, type:"warning", icon:"⏰", title:"183-Day Threshold — Priya Sharma", desc:"Canadian day-count crossed 183. Personal tax residency triggered for 2025.", employee:"Priya Sharma", action:"Tax equalisation review" },
  { id:4, type:"info", icon:"📋", title:"Immigration Pending — Yuki Tanaka", desc:"Work permit application submitted. Awaiting IRCC decision. ETA 6–8 weeks.", employee:"Yuki Tanaka", action:"Track application" },
];

const DTA_DATA = [
  { from:"Canada",  to:"USA",           treaty:true,  signed:"1980", mechanism:"Tax credits & exemptions",   keyNote:"183-day rule applies to employment income. Most employment income taxed in work country." },
  { from:"Canada",  to:"UK",            treaty:true,  signed:"1978", mechanism:"Tax credits",                keyNote:"Pensions taxed in country of residence. Dividends: 15% WHT max." },
  { from:"Canada",  to:"India",         treaty:true,  signed:"1996", mechanism:"Exemption + tax credits",    keyNote:"Technical services: 15% WHT. Residency tiebreaker applies." },
  { from:"Canada",  to:"Germany",       treaty:true,  signed:"2001", mechanism:"Exemption method",           keyNote:"Employment income: taxed where work performed. 183-day rule." },
  { from:"Canada",  to:"France",        treaty:true,  signed:"1975", mechanism:"Tax credits",                keyNote:"Dividends 15% WHT. Capital gains: country of residence." },
  { from:"Canada",  to:"Australia",     treaty:true,  signed:"1980", mechanism:"Tax credits",                keyNote:"183-day rule. Pensions: source country taxation." },
  { from:"Canada",  to:"Mexico",        treaty:true,  signed:"2006", mechanism:"Tax credits",                keyNote:"Employment: work-country taxation. 183-day threshold." },
  { from:"Canada",  to:"Netherlands",   treaty:true,  signed:"1986", mechanism:"Exemption method",           keyNote:"Dividends: 15% WHT. Pension income: residence country." },
  { from:"Canada",  to:"Japan",         treaty:true,  signed:"1999", mechanism:"Tax credits",                keyNote:"Employment: 183-day rule. Technical fees: 10% WHT." },
  { from:"Canada",  to:"Singapore",     treaty:false, signed:"—",    mechanism:"—",                         keyNote:"No DTA. Unilateral tax credit relief may be available." },
  { from:"Canada",  to:"China",         treaty:true,  signed:"1986", mechanism:"Tax credits",                keyNote:"Dividends 15% WHT. Employment: work-country taxation." },
  { from:"Canada",  to:"Ireland",       treaty:true,  signed:"2019", mechanism:"Exemption + credits",        keyNote:"Replaces 1967 convention. Modern OECD standard provisions." },
  { from:"Canada",  to:"Spain",         treaty:true,  signed:"1976", mechanism:"Tax credits",                keyNote:"183-day rule. Under renegotiation as of 2024." },
  { from:"Canada",  to:"UAE",           treaty:false, signed:"—",    mechanism:"—",                         keyNote:"No DTA. UAE has no personal income tax — limited double-tax risk." },
  { from:"Canada",  to:"Brazil",        treaty:false, signed:"—",    mechanism:"—",                         keyNote:"No DTA. Brazil taxes on worldwide income after 183 days." },
  { from:"USA",     to:"UK",            treaty:true,  signed:"2001", mechanism:"Tax credits + exemptions",   keyNote:"Savings clause: US taxes citizens regardless. Employment: work-country." },
  { from:"USA",     to:"Germany",       treaty:true,  signed:"1989", mechanism:"Exemption + credits",        keyNote:"US citizens taxed worldwide. 183-day rule for non-residents." },
  { from:"USA",     to:"France",        treaty:true,  signed:"1994", mechanism:"Tax credits",                keyNote:"Dividends 15% WHT (5% for corporates). 183-day rule." },
  { from:"USA",     to:"Japan",         treaty:true,  signed:"2003", mechanism:"Tax credits",                keyNote:"Pensions taxed in country of residence. Employment: work-country." },
  { from:"USA",     to:"Australia",     treaty:true,  signed:"1982", mechanism:"Tax credits",                keyNote:"Dividends 15% WHT. 183-day rule for employment income." },
  { from:"USA",     to:"India",         treaty:true,  signed:"1989", mechanism:"Tax credits",                keyNote:"Technical services: 15% WHT. 183-day rule for employment." },
  { from:"USA",     to:"Canada",        treaty:true,  signed:"1980", mechanism:"Tax credits & exemptions",   keyNote:"Same treaty as Canada→USA. Comprehensive OECD-model." },
  { from:"USA",     to:"China",         treaty:true,  signed:"1984", mechanism:"Tax credits",                keyNote:"Older treaty — limited scope. Technical services: 10% WHT." },
  { from:"USA",     to:"Singapore",     treaty:false, signed:"—",    mechanism:"—",                         keyNote:"No comprehensive DTA. Tax Information Exchange Agreement only." },
  { from:"UK",      to:"Germany",       treaty:true,  signed:"2010", mechanism:"Exemption method",           keyNote:"OECD-model. Employment income: work-country. Dividends exempt." },
  { from:"UK",      to:"Australia",     treaty:true,  signed:"1967", mechanism:"Tax credits",                keyNote:"Under renegotiation. Pensions: residence-country taxation." },
  { from:"UK",      to:"India",         treaty:true,  signed:"1993", mechanism:"Tax credits",                keyNote:"Technical services 15% WHT. Employment: 183-day rule." },
  { from:"UK",      to:"UAE",           treaty:false, signed:"—",    mechanism:"—",                         keyNote:"No DTA. UAE's lack of income tax limits practical risk." },
  { from:"UK",      to:"Singapore",     treaty:true,  signed:"1997", mechanism:"Exemption method",           keyNote:"Dividends: exempt. Employment: work-country. 183-day rule." },
  { from:"Germany", to:"USA",           treaty:true,  signed:"1989", mechanism:"Exemption + credits",        keyNote:"Progressive exemption for German-source income of US persons." },
  { from:"Germany", to:"UAE",           treaty:false, signed:"—",    mechanism:"—",                         keyNote:"No DTA. UAE corporate tax introduced 2023 — risk increasing." },
  { from:"Australia","to":"Singapore",  treaty:true,  signed:"2009", mechanism:"Tax credits",                keyNote:"Dividends 15% WHT. Employment: work-country taxation." },
];

const COUNTRIES = [...new Set(DTA_DATA.flatMap(d=>[d.from,d.to]))].sort();

// ══════════════════════════════════════════════════════════════════════════════
// FONT LOADER
// ══════════════════════════════════════════════════════════════════════════════
function FontLoader() {
  useEffect(()=>{
    const l = document.createElement("link"); l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap";
    document.head.appendChild(l);
  },[]);
  return null;
}

// ══════════════════════════════════════════════════════════════════════════════
// GRID BACKGROUND
// ══════════════════════════════════════════════════════════════════════════════
function GridBg() {
  return (
    <div style={{ position:"fixed",inset:0,zIndex:0,pointerEvents:"none",overflow:"hidden" }}>
      <svg width="100%" height="100%" style={{ position:"absolute",inset:0 }}>
        <defs>
          <pattern id="g" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M 56 0 L 0 0 0 56" fill="none" stroke="rgba(238,255,45,0.028)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#g)" />
      </svg>
      <div style={{ position:"absolute",top:"10%",right:"0",width:600,height:600,background:"radial-gradient(circle,rgba(238,255,45,0.04) 0%,transparent 70%)",filter:"blur(60px)" }} />
      <div style={{ position:"absolute",bottom:"15%",left:"0",width:400,height:400,background:"radial-gradient(circle,rgba(238,255,45,0.02) 0%,transparent 70%)",filter:"blur(50px)" }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PUBLIC NAV
// ══════════════════════════════════════════════════════════════════════════════
function PublicNav({ page, setPage, user, onLogin }) {
  const links = [
    {id:"home",label:"Home"},{id:"services",label:"Services"},{id:"visas",label:"Visa Tracker"},
    {id:"dta",label:"DTA Lookup"},{id:"pricing",label:"Pricing"},{id:"about",label:"About"},
  ];
  return (
    <nav style={S.nav}>
      <div style={{ display:"flex",alignItems:"center",gap:"2.5rem" }}>
        <div style={S.logo} onClick={()=>setPage("home")}>hypo</div>
        <div style={{ display:"flex",gap:"1.5rem" }}>
          {links.map(l=>(
            <span key={l.id} style={{ fontSize:13,color:page===l.id?C.text:C.textMuted,cursor:"pointer",transition:"color 0.15s",fontWeight:page===l.id?600:400 }} onClick={()=>setPage(l.id)}>{l.label}</span>
          ))}
        </div>
      </div>
      <div style={{ display:"flex",gap:8,alignItems:"center" }}>
        {user ? (
          <button style={S.btn("primary","sm")} onClick={()=>setPage("dashboard")}>Dashboard →</button>
        ) : (
          <>
            <button style={S.btn("ghost","sm")} onClick={()=>onLogin("login")}>Log In</button>
            <button style={S.btn("primary","sm")} onClick={()=>setPage("assessment")}>Free Assessment →</button>
          </>
        )}
      </div>
    </nav>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// APP NAV (authenticated)
// ══════════════════════════════════════════════════════════════════════════════
function AppNav({ user, onLogout, setAppView }) {
  return (
    <nav style={{ ...S.nav, background:"rgba(11,11,11,0.97)" }}>
      <div style={{ display:"flex",alignItems:"center",gap:"2rem" }}>
        <div style={S.logo} onClick={()=>setAppView("hr-dash")}>hypo</div>
        <span style={{ fontSize:11,color:C.textDim,letterSpacing:"1.5px",textTransform:"uppercase",borderLeft:`1px solid ${C.border}`,paddingLeft:"1.5rem" }}>
          {user?.role==="employee"?"Employee Portal":"HR Dashboard"}
        </span>
      </div>
      <div style={{ display:"flex",alignItems:"center",gap:12 }}>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:13,fontWeight:600,color:C.text }}>{user?.name}</div>
          <div style={{ fontSize:11,color:C.textDim }}>{user?.company}</div>
        </div>
        <div style={{ width:32,height:32,borderRadius:2,background:C.accentDim,border:`1px solid ${C.accentBorder}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:C.accent,fontFamily:"'Sora',sans-serif" }}>
          {user?.name?.[0]||"U"}
        </div>
        <button style={S.btn("ghost","sm")} onClick={onLogout}>Exit</button>
      </div>
    </nav>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// AUTH PAGES
// ══════════════════════════════════════════════════════════════════════════════
function AuthPage({ mode, onSuccess, setPage }) {
  const [tab, setTab] = useState(mode||"login");
  const [form, setForm] = useState({ email:"", password:"", name:"", company:"", role:"hr" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const DEMO_ACCOUNTS = [
    { email:"hr@acme.com",     password:"demo123", name:"Alex Chen",     company:"Acme Corp",      role:"hr" },
    { email:"employee@acme.com",password:"demo123", name:"Priya Sharma", company:"Acme Corp",      role:"employee" },
  ];

  const submit = () => {
    setLoading(true); setError("");
    setTimeout(()=>{
      if (tab==="login") {
        const u = DEMO_ACCOUNTS.find(a=>a.email===form.email&&a.password===form.password);
        if (u) onSuccess(u);
        else setError("Invalid credentials. Try hr@acme.com / demo123");
      } else {
        if (!form.email||!form.name||!form.company) { setError("All fields required."); setLoading(false); return; }
        onSuccess({ email:form.email, name:form.name, company:form.company, role:form.role });
      }
      setLoading(false);
    },800);
  };

  return (
    <div style={{ ...S.section, paddingTop:"8rem", display:"flex", justifyContent:"center" }}>
      <div style={{ width:"100%", maxWidth:440 }}>
        <div style={{ marginBottom:"2rem", textAlign:"center" }}>
          <div style={S.logo} onClick={()=>setPage("home")} >hypo</div>
          <div style={{ fontSize:13,color:C.textMuted,marginTop:8 }}>Global Mobility Platform</div>
        </div>

        <div style={{ ...S.card(), padding:"2.5rem" }}>
          {/* Tab toggle */}
          <div style={{ display:"flex",borderBottom:`1px solid ${C.border}`,marginBottom:"2rem" }}>
            {["login","signup"].map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{ flex:1, background:"transparent", border:"none", borderBottom:`2px solid ${tab===t?C.accent:"transparent"}`, padding:"0 0 12px", color:tab===t?C.text:C.textMuted, fontSize:13, fontWeight:700, cursor:"pointer", letterSpacing:"0.5px", textTransform:"uppercase", transition:"all 0.15s" }}>
                {t==="login"?"Log In":"Create Account"}
              </button>
            ))}
          </div>

          {/* Demo hint */}
          <div style={{ background:C.accentDim,border:`1px solid ${C.accentBorder}`,borderRadius:3,padding:"10px 14px",marginBottom:"1.5rem",fontSize:12,color:C.textMuted,lineHeight:1.7 }}>
            <strong style={{ color:C.accent }}>Demo:</strong> hr@acme.com · demo123 (HR Dashboard)<br/>
            employee@acme.com · demo123 (Employee View)
          </div>

          <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
            {tab==="signup" && (
              <>
                <div>
                  <label style={{ fontSize:12,fontWeight:600,color:C.textMuted,display:"block",marginBottom:6 }}>Full Name</label>
                  <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Your name" style={{ ...S.input,width:"100%" }} />
                </div>
                <div>
                  <label style={{ fontSize:12,fontWeight:600,color:C.textMuted,display:"block",marginBottom:6 }}>Company</label>
                  <input value={form.company} onChange={e=>setForm(p=>({...p,company:e.target.value}))} placeholder="Your company" style={{ ...S.input,width:"100%" }} />
                </div>
                <div>
                  <label style={{ fontSize:12,fontWeight:600,color:C.textMuted,display:"block",marginBottom:6 }}>I am a…</label>
                  <select value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))} style={{ ...S.select }}>
                    <option value="hr">HR / People / Mobility Lead</option>
                    <option value="employee">Employee / Assignee</option>
                    <option value="finance">Finance / Legal</option>
                  </select>
                </div>
              </>
            )}
            <div>
              <label style={{ fontSize:12,fontWeight:600,color:C.textMuted,display:"block",marginBottom:6 }}>Work Email</label>
              <input value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} placeholder="you@company.com" type="email" style={{ ...S.input,width:"100%" }} />
            </div>
            <div>
              <label style={{ fontSize:12,fontWeight:600,color:C.textMuted,display:"block",marginBottom:6 }}>Password</label>
              <input value={form.password} onChange={e=>setForm(p=>({...p,password:e.target.value}))} placeholder="••••••••" type="password" style={{ ...S.input,width:"100%" }} />
            </div>
          </div>

          {error && <div style={{ color:C.red,fontSize:12,marginTop:12 }}>{error}</div>}

          <button onClick={submit} disabled={loading} style={{ ...S.btn("primary","lg"),width:"100%",marginTop:"1.5rem",textAlign:"center" }}>
            {loading?"Please wait…":tab==="login"?"Log In →":"Create Account →"}
          </button>
        </div>

        <div style={{ textAlign:"center",marginTop:"1.5rem",fontSize:13,color:C.textDim }}>
          {tab==="login"?(
            <>No account? <span onClick={()=>setTab("signup")} style={{ color:C.accent,cursor:"pointer" }}>Create one free →</span></>
          ):(
            <>Already have one? <span onClick={()=>setTab("login")} style={{ color:C.accent,cursor:"pointer" }}>Log in →</span></>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HR DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
function HRDashboard({ user, setAppView }) {
  const [view, setView] = useState("overview");
  const [employees, setEmployees] = useState(MOCK_EMPLOYEES);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [newEmp, setNewEmp] = useState({ name:"", email:"", role:"", homeCountry:"", hostCountry:"", visaType:"", endDate:"" });

  const filtered = employees.filter(e=>{
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.hostCountry.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter==="all" || e.status===statusFilter;
    return matchSearch && matchStatus;
  });

  const stats = [
    { label:"Active Employees",   value:employees.filter(e=>e.status==="active").length,    color:C.green,  icon:"◉" },
    { label:"In Review",          value:employees.filter(e=>e.status==="review").length,    color:C.amber,  icon:"◎" },
    { label:"Open Alerts",        value:MOCK_ALERTS.length,                                 color:C.red,    icon:"⚠" },
    { label:"High Risk Cases",    value:employees.filter(e=>e.riskLevel==="high").length,   color:C.red,    icon:"◈" },
  ];

  const riskColor = r => r==="high"?C.red:r==="medium"?C.amber:C.green;
  const riskBadge = r => r==="high"?"red":r==="medium"?"amber":"green";
  const statusBadge = s => s==="active"?"green":s==="review"?"amber":s==="completed"?"default":"red";

  const addEmployee = () => {
    if(!newEmp.name||!newEmp.email) return;
    setEmployees(prev=>[...prev,{ ...newEmp, id:Date.now(), status:"review", riskLevel:"low", daysInHost:0, taxYear:2025, peTrigger:false, alerts:["New case — assessment pending"], startDate:new Date().toISOString().slice(0,10), visaExpiry:newEmp.endDate||"—" }]);
    setNewEmp({ name:"",email:"",role:"",homeCountry:"",hostCountry:"",visaType:"",endDate:"" });
    setShowAdd(false);
  };

  const sidebarItems = [
    { id:"overview",  label:"Overview",       icon:"◉" },
    { id:"employees", label:"All Employees",  icon:"◎" },
    { id:"alerts",    label:"Alerts",         icon:"⚠", badge:MOCK_ALERTS.length },
    { id:"reports",   label:"Reports",        icon:"◈" },
  ];

  return (
    <div style={{ display:"flex", height:"calc(100vh - 58px)", overflow:"hidden" }}>
      {/* Sidebar */}
      <div style={{ width:220,flexShrink:0,borderRight:`1px solid ${C.border}`,padding:"1.5rem 0",display:"flex",flexDirection:"column" }}>
        <div style={{ padding:"0 14px 1rem",fontSize:10,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",color:C.textDim }}>Navigation</div>
        {sidebarItems.map(item=>(
          <div key={item.id} style={S.sidebarItem(view===item.id)} onClick={()=>setView(item.id)}>
            <span style={{ color:view===item.id?C.accent:C.textDim,fontSize:14 }}>{item.icon}</span>
            <span style={{ flex:1 }}>{item.label}</span>
            {item.badge&&<span style={{ ...S.badge("red"),fontSize:9,padding:"1px 6px" }}>{item.badge}</span>}
          </div>
        ))}
        <div style={{ flex:1 }} />
        <div style={{ padding:"1rem 14px",borderTop:`1px solid ${C.border}`,fontSize:12,color:C.textDim }}>
          GPHR · GMS · Ex-KPMG<br/>
          <span style={{ color:C.accent,cursor:"pointer",fontSize:11 }} onClick={()=>setAppView("assessment")}>Run new assessment →</span>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex:1,overflow:"auto",padding:"2rem 2.5rem" }}>

        {/* Overview */}
        {view==="overview" && (
          <div>
            <div style={{ marginBottom:"1.75rem" }}>
              <h2 style={{ ...S.h3,fontSize:22,marginBottom:4 }}>Good morning, {user.name.split(" ")[0]}.</h2>
              <div style={{ fontSize:13,color:C.textMuted }}>{employees.filter(e=>e.status==="active").length} active assignments · {MOCK_ALERTS.length} alerts require attention</div>
            </div>

            {/* Stats row */}
            <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:"1.75rem" }}>
              {stats.map(s=>(
                <div key={s.label} style={{ ...S.card(),padding:"1.25rem" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                    <div style={{ fontSize:28,fontFamily:"'Sora',sans-serif",fontWeight:800,color:s.color,letterSpacing:"-1px" }}>{s.value}</div>
                    <span style={{ color:C.textDim,fontSize:16 }}>{s.icon}</span>
                  </div>
                  <div style={{ fontSize:12,color:C.textMuted,marginTop:8 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Alerts */}
            <div style={{ marginBottom:"1.75rem" }}>
              <div style={{ fontSize:13,fontWeight:700,color:C.text,marginBottom:12,display:"flex",alignItems:"center",gap:8 }}>
                Active Alerts <span style={{ ...S.badge("red") }}>{MOCK_ALERTS.length}</span>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
                {MOCK_ALERTS.map(a=>(
                  <div key={a.id} style={{ ...S.card(),padding:"1rem 1.25rem",borderLeft:`3px solid ${a.type==="urgent"?C.red:a.type==="warning"?C.amber:C.blue}`,display:"flex",alignItems:"center",gap:"1rem",justifyContent:"space-between" }}>
                    <div style={{ display:"flex",alignItems:"center",gap:12 }}>
                      <span style={{ fontSize:18 }}>{a.icon}</span>
                      <div>
                        <div style={{ fontSize:13,fontWeight:600,color:C.text,marginBottom:2 }}>{a.title}</div>
                        <div style={{ fontSize:12,color:C.textMuted }}>{a.desc}</div>
                      </div>
                    </div>
                    <button onClick={()=>{ setView("employees"); setSelectedEmp(employees.find(e=>e.name===a.employee)); }} style={{ ...S.btn("outline","sm"),whiteSpace:"nowrap" }}>{a.action}</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent employees table preview */}
            <div>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12 }}>
                <div style={{ fontSize:13,fontWeight:700,color:C.text }}>Recent Cases</div>
                <button onClick={()=>setView("employees")} style={S.btn("ghost","sm")}>View all →</button>
              </div>
              <div style={{ ...S.card(),padding:0,overflow:"hidden" }}>
                <table style={{ width:"100%",borderCollapse:"collapse" }}>
                  <thead>
                    <tr style={{ borderBottom:`1px solid ${C.border}` }}>
                      {["Employee","Route","Days","Risk","Status","Alerts"].map(h=>(
                        <th key={h} style={{ textAlign:"left",padding:"10px 16px",fontSize:11,fontWeight:700,color:C.textDim,letterSpacing:"0.8px",textTransform:"uppercase" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {employees.slice(0,5).map(e=>(
                      <tr key={e.id} onClick={()=>{ setSelectedEmp(e); setView("employees"); }} style={{ borderBottom:`1px solid ${C.border}`,cursor:"pointer",transition:"background 0.12s" }}
                        onMouseEnter={ev=>ev.currentTarget.style.background=C.bgCardHover}
                        onMouseLeave={ev=>ev.currentTarget.style.background="transparent"}>
                        <td style={{ padding:"12px 16px" }}>
                          <div style={{ fontSize:13,fontWeight:600 }}>{e.name}</div>
                          <div style={{ fontSize:11,color:C.textDim }}>{e.role}</div>
                        </td>
                        <td style={{ padding:"12px 16px",fontSize:12,color:C.textMuted }}>{e.homeCountry} → {e.hostCountry}</td>
                        <td style={{ padding:"12px 16px",fontSize:13,fontWeight:600,color:e.daysInHost>180?C.amber:C.text }}>{e.daysInHost}</td>
                        <td style={{ padding:"12px 16px" }}><span style={S.badge(riskBadge(e.riskLevel))}>{e.riskLevel}</span></td>
                        <td style={{ padding:"12px 16px" }}><span style={S.badge(statusBadge(e.status))}>{e.status}</span></td>
                        <td style={{ padding:"12px 16px",fontSize:12,color:e.alerts.length>0?C.amber:C.textDim }}>{e.alerts.length>0?`${e.alerts.length} alert${e.alerts.length>1?"s":""}`:"—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Employees full view */}
        {view==="employees" && !selectedEmp && (
          <div>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"1.75rem" }}>
              <div>
                <h2 style={{ ...S.h3,fontSize:22,marginBottom:4 }}>All Employees</h2>
                <div style={{ fontSize:13,color:C.textMuted }}>{employees.length} cases · {employees.filter(e=>e.status==="active").length} active</div>
              </div>
              <button onClick={()=>setShowAdd(true)} style={S.btn("primary","sm")}>+ Add Employee</button>
            </div>

            {/* Filters */}
            <div style={{ display:"flex",gap:10,marginBottom:"1.25rem" }}>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or country…" style={{ ...S.input,width:280 }} />
              <div style={{ display:"flex",gap:6 }}>
                {["all","active","review","completed"].map(s=>(
                  <button key={s} onClick={()=>setStatusFilter(s)} style={{ ...S.btn(statusFilter===s?"accent":"ghost","sm"),textTransform:"capitalize" }}>{s}</button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div style={{ ...S.card(),padding:0,overflow:"hidden" }}>
              <table style={{ width:"100%",borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ borderBottom:`1px solid ${C.border}` }}>
                    {["Employee","Home→Host","Visa / Permit","Expiry","Days","Risk","Status",""].map(h=>(
                      <th key={h} style={{ textAlign:"left",padding:"10px 16px",fontSize:11,fontWeight:700,color:C.textDim,letterSpacing:"0.8px",textTransform:"uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(e=>(
                    <tr key={e.id} style={{ borderBottom:`1px solid ${C.border}`,cursor:"pointer",transition:"background 0.12s" }}
                      onMouseEnter={ev=>ev.currentTarget.style.background=C.bgCardHover}
                      onMouseLeave={ev=>ev.currentTarget.style.background="transparent"}>
                      <td style={{ padding:"12px 16px" }} onClick={()=>setSelectedEmp(e)}>
                        <div style={{ fontSize:13,fontWeight:600 }}>{e.name}</div>
                        <div style={{ fontSize:11,color:C.textDim }}>{e.email}</div>
                      </td>
                      <td style={{ padding:"12px 16px",fontSize:12,color:C.textMuted }} onClick={()=>setSelectedEmp(e)}>{e.homeCountry} → {e.hostCountry}</td>
                      <td style={{ padding:"12px 16px",fontSize:12,color:C.textMuted }} onClick={()=>setSelectedEmp(e)}>{e.visaType}</td>
                      <td style={{ padding:"12px 16px",fontSize:12,color:e.visaExpiry!=="—"&&new Date(e.visaExpiry)<new Date(Date.now()+90*86400000)?C.amber:C.textMuted }} onClick={()=>setSelectedEmp(e)}>{e.visaExpiry}</td>
                      <td style={{ padding:"12px 16px",fontSize:13,fontWeight:600,color:e.daysInHost>180?C.amber:C.text }} onClick={()=>setSelectedEmp(e)}>{e.daysInHost}</td>
                      <td style={{ padding:"12px 16px" }} onClick={()=>setSelectedEmp(e)}><span style={S.badge(riskBadge(e.riskLevel))}>{e.riskLevel}</span></td>
                      <td style={{ padding:"12px 16px" }} onClick={()=>setSelectedEmp(e)}><span style={S.badge(statusBadge(e.status))}>{e.status}</span></td>
                      <td style={{ padding:"12px 16px" }}>
                        {e.alerts.length>0&&<span style={{ ...S.badge("amber"),fontSize:9 }}>{e.alerts.length}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length===0&&<div style={{ padding:"3rem",textAlign:"center",color:C.textDim,fontSize:13 }}>No employees match your filters.</div>}
            </div>
          </div>
        )}

        {/* Employee detail */}
        {view==="employees" && selectedEmp && (
          <EmployeeDetail emp={selectedEmp} onBack={()=>setSelectedEmp(null)} setAppView={setAppView} />
        )}

        {/* Alerts view */}
        {view==="alerts" && (
          <div>
            <h2 style={{ ...S.h3,fontSize:22,marginBottom:"1.5rem" }}>Active Alerts</h2>
            <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
              {MOCK_ALERTS.map(a=>(
                <div key={a.id} style={{ ...S.card(),borderLeft:`4px solid ${a.type==="urgent"?C.red:a.type==="warning"?C.amber:C.blue}`,padding:"1.25rem" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                    <div style={{ display:"flex",gap:12,alignItems:"flex-start" }}>
                      <span style={{ fontSize:22,marginTop:2 }}>{a.icon}</span>
                      <div>
                        <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:4 }}>
                          <div style={{ fontSize:15,fontWeight:700,color:C.text }}>{a.title}</div>
                          <span style={S.badge(a.type==="urgent"?"red":a.type==="warning"?"amber":"blue")}>{a.type}</span>
                        </div>
                        <div style={{ fontSize:13,color:C.textMuted,lineHeight:1.6 }}>{a.desc}</div>
                        <div style={{ fontSize:11,color:C.textDim,marginTop:6 }}>Employee: {a.employee}</div>
                      </div>
                    </div>
                    <button onClick={()=>{ setSelectedEmp(employees.find(e=>e.name===a.employee)); setView("employees"); }} style={S.btn("primary","sm")}>{a.action}</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reports view */}
        {view==="reports" && (
          <div>
            <h2 style={{ ...S.h3,fontSize:22,marginBottom:"1.5rem" }}>Reports</h2>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:16 }}>
              {[
                { title:"Active Assignment Summary",   desc:"Export all active cases with risk levels and visa status.",   btn:"Export CSV" },
                { title:"Day-Count Tracker",           desc:"183-day thresholds by employee for the current tax year.",    btn:"Generate Report" },
                { title:"Visa Expiry Calendar",        desc:"All permit and visa expiry dates in the next 180 days.",      btn:"View Calendar" },
                { title:"PE Risk Register",            desc:"Employees flagged for potential permanent establishment risk.", btn:"View Register" },
                { title:"Monthly Mobility Report",     desc:"Summary dashboard for your CFO and legal team.",              btn:"Generate PDF" },
              ].map(r=>(
                <div key={r.title} style={S.card()}>
                  <h3 style={{ ...S.h3,fontSize:14,marginBottom:8 }}>{r.title}</h3>
                  <p style={{ fontSize:12,color:C.textMuted,lineHeight:1.6,marginBottom:"1.25rem" }}>{r.desc}</p>
                  <button style={S.btn("outline","sm")}>{r.btn}</button>
                </div>
              ))}
              <div style={{ ...S.card(true),display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",minHeight:160 }}>
                <div style={{ fontSize:22,marginBottom:8 }}>⚡</div>
                <div style={{ fontSize:13,fontWeight:700,marginBottom:6,color:C.accent }}>AI-Powered Reports</div>
                <div style={{ fontSize:12,color:C.textMuted,marginBottom:12 }}>Generate a custom compliance brief for any employee scenario.</div>
                <button style={S.btn("primary","sm")} onClick={()=>setAppView("assessment")}>Run Assessment</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add employee modal */}
      {showAdd && (
        <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center" }}>
          <div style={{ ...S.card(true),width:"100%",maxWidth:500,padding:"2rem" }}>
            <div style={{ display:"flex",justifyContent:"space-between",marginBottom:"1.5rem" }}>
              <h3 style={{ ...S.h3,fontSize:18,margin:0 }}>Add Employee Case</h3>
              <button onClick={()=>setShowAdd(false)} style={{ background:"transparent",border:"none",color:C.textMuted,fontSize:20,cursor:"pointer" }}>✕</button>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
              {[
                { id:"name",         label:"Full Name",      placeholder:"Jane Smith" },
                { id:"email",        label:"Work Email",     placeholder:"jane@company.com" },
                { id:"role",         label:"Job Title",      placeholder:"Software Engineer" },
                { id:"homeCountry",  label:"Home Country",   placeholder:"India" },
                { id:"hostCountry",  label:"Host Country",   placeholder:"Canada" },
                { id:"visaType",     label:"Visa / Permit",  placeholder:"Work Permit" },
                { id:"endDate",      label:"End Date",       placeholder:"2025-12-31" },
              ].map(f=>(
                <div key={f.id} style={f.id==="name"||f.id==="email"?{ gridColumn:"1/-1" }:{}}>
                  <label style={{ fontSize:12,fontWeight:600,color:C.textMuted,display:"block",marginBottom:5 }}>{f.label}</label>
                  <input value={newEmp[f.id]} onChange={e=>setNewEmp(p=>({...p,[f.id]:e.target.value}))} placeholder={f.placeholder} style={{ ...S.input,width:"100%" }} />
                </div>
              ))}
            </div>
            <div style={{ display:"flex",gap:8,marginTop:"1.5rem",justifyContent:"flex-end" }}>
              <button onClick={()=>setShowAdd(false)} style={S.btn("ghost","sm")}>Cancel</button>
              <button onClick={addEmployee} style={S.btn("primary","sm")}>Add Case →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// EMPLOYEE DETAIL PANEL
// ══════════════════════════════════════════════════════════════════════════════
function EmployeeDetail({ emp, onBack, setAppView }) {
  const riskBadge = r => r==="high"?"red":r==="medium"?"amber":"green";
  const checklist = [
    { label:"Work permit / visa confirmed",        done:emp.visaType!=="Awaiting permit" },
    { label:"Home country tax advice obtained",    done:emp.daysInHost>30 },
    { label:"Host country tax registration",       done:emp.daysInHost>90 },
    { label:"Payroll split reviewed",             done:emp.daysInHost>60 },
    { label:"PE risk assessment completed",       done:!emp.peTrigger },
    { label:"Assignment letter signed",           done:emp.status==="active" },
    { label:"Emergency contact updated",          done:true },
  ];
  return (
    <div>
      <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:"1.75rem" }}>
        <button onClick={onBack} style={{ ...S.btn("ghost","sm"),padding:"6px 10px" }}>← Back</button>
        <div style={{ borderLeft:`1px solid ${C.border}`,paddingLeft:12 }}>
          <h2 style={{ ...S.h3,fontSize:20,margin:0 }}>{emp.name}</h2>
          <div style={{ fontSize:12,color:C.textMuted }}>{emp.role} · {emp.email}</div>
        </div>
        <div style={{ marginLeft:"auto",display:"flex",gap:8 }}>
          <span style={S.badge(riskBadge(emp.riskLevel))}>{emp.riskLevel} risk</span>
          <span style={S.badge(emp.status==="active"?"green":emp.status==="review"?"amber":"default")}>{emp.status}</span>
        </div>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.25rem",marginBottom:"1.25rem" }}>
        {/* Assignment info */}
        <div style={S.card()}>
          <span style={S.eyebrow}>Assignment Details</span>
          {[
            { label:"Route",         value:`${emp.homeCountry} → ${emp.hostCountry}` },
            { label:"Start Date",    value:emp.startDate },
            { label:"End Date",      value:emp.endDate },
            { label:"Days in Host",  value:`${emp.daysInHost} days`, highlight:emp.daysInHost>180 },
            { label:"Visa / Permit", value:emp.visaType },
            { label:"Visa Expiry",   value:emp.visaExpiry },
            { label:"Tax Year",      value:emp.taxYear },
            { label:"PE Trigger",    value:emp.peTrigger?"⚠ Flagged":"Clear" },
          ].map(f=>(
            <div key={f.label} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${C.border}`,padding:"8px 0",fontSize:13 }}>
              <span style={{ color:C.textMuted }}>{f.label}</span>
              <span style={{ fontWeight:600,color:f.highlight?C.amber:f.value==="⚠ Flagged"?C.red:C.text }}>{f.value}</span>
            </div>
          ))}
        </div>

        {/* Alerts & Checklist */}
        <div style={{ display:"flex",flexDirection:"column",gap:"1.25rem" }}>
          <div style={S.card()}>
            <span style={S.eyebrow}>Active Alerts</span>
            {emp.alerts.length===0 ? (
              <div style={{ fontSize:13,color:C.textDim,padding:"0.5rem 0" }}>No active alerts</div>
            ) : (
              emp.alerts.map((a,i)=>(
                <div key={i} style={{ display:"flex",gap:8,alignItems:"flex-start",padding:"8px 0",borderBottom:i<emp.alerts.length-1?`1px solid ${C.border}`:"none",fontSize:12 }}>
                  <span style={{ color:C.amber,flexShrink:0 }}>⚠</span>
                  <span style={{ color:C.textMuted }}>{a}</span>
                </div>
              ))
            )}
          </div>
          <div style={S.card()}>
            <span style={S.eyebrow}>Compliance Checklist</span>
            {checklist.map((c,i)=>(
              <div key={i} style={{ display:"flex",gap:8,alignItems:"center",padding:"7px 0",borderBottom:i<checklist.length-1?`1px solid ${C.border}`:"none",fontSize:12 }}>
                <span style={{ color:c.done?C.green:C.textDim,flexShrink:0,fontSize:14 }}>{c.done?"✓":"○"}</span>
                <span style={{ color:c.done?C.textMuted:C.text }}>{c.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display:"flex",gap:10 }}>
        <button style={S.btn("primary","sm")} onClick={()=>setAppView("assessment")}>Run Risk Assessment →</button>
        <button style={S.btn("outline","sm")}>Download Report</button>
        <button style={S.btn("ghost","sm")}>Edit Record</button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// EMPLOYEE DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
function EmployeeDashboard({ user }) {
  const emp = MOCK_EMPLOYEES[0]; // Priya as demo
  const [view, setView] = useState("overview");
  const checklist = [
    { label:"Work permit received",            done:true,  date:"2024-08-28", icon:"🛂" },
    { label:"Tax ID registered in Canada",     done:true,  date:"2024-09-15", icon:"🏦" },
    { label:"Home country tax advice obtained",done:true,  date:"2024-09-20", icon:"📋" },
    { label:"183-day threshold — warning",     done:true,  date:"2025-03-22", icon:"⚠",  urgent:true },
    { label:"Tax equalisation review",         done:false, date:"Due April 30",icon:"💰",  urgent:true },
    { label:"Permit renewal application",      done:false, date:"Due July 1",  icon:"📄",  urgent:false },
    { label:"Repatriation briefing",           done:false, date:"Due Aug 15",  icon:"✈",  urgent:false },
  ];
  const docs = [
    { name:"Work Permit (Canada)",            type:"Immigration", expiry:"2025-09-01",status:"Valid" },
    { name:"Assignment Letter",               type:"HR",          expiry:"2025-09-01",status:"Signed" },
    { name:"Tax Equalisation Agreement",      type:"Tax",         expiry:"—",         status:"Pending" },
    { name:"Relocation Policy Acknowledgement",type:"HR",         expiry:"—",         status:"Signed" },
  ];
  const sidebarItems=[{id:"overview",label:"My Assignment",icon:"◉"},{id:"docs",label:"Documents",icon:"📄"},{id:"checklist",label:"Action Checklist",icon:"✓"},{id:"ask",label:"Ask Hypo AI",icon:"⚡"}];
  const [aiQ,setAiQ]=useState("");const [aiA,setAiA]=useState("");const [aiLoading,setAiLoading]=useState(false);

  const askHypo = async () => {
    if(!aiQ.trim()) return;
    setAiLoading(true); setAiA("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:600, messages:[{ role:"user", content:`You are Hypo, an expert global mobility advisor (ex-KPMG, GPHR, GMS certified). Answer this question from ${emp.name}, a ${emp.role} on assignment from ${emp.homeCountry} to ${emp.hostCountry} (${emp.daysInHost} days in-country): "${aiQ}". Give a clear, practical answer in 3-4 sentences. Be specific to their situation.` }] }) });
      const data = await res.json();
      setAiA(data.content?.[0]?.text||"Unable to get a response. Please try again.");
    } catch(e){ setAiA("Connection error. Please try again."); }
    setAiLoading(false);
  };

  return (
    <div style={{ display:"flex",height:"calc(100vh - 58px)",overflow:"hidden" }}>
      <div style={{ width:220,flexShrink:0,borderRight:`1px solid ${C.border}`,padding:"1.5rem 0",display:"flex",flexDirection:"column" }}>
        <div style={{ padding:"0 14px 1rem",fontSize:10,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",color:C.textDim }}>My Portal</div>
        {sidebarItems.map(item=>(
          <div key={item.id} style={S.sidebarItem(view===item.id)} onClick={()=>setView(item.id)}>
            <span style={{ color:view===item.id?C.accent:C.textDim,fontSize:13 }}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
        <div style={{ flex:1 }} />
        <div style={{ padding:"1rem 14px",borderTop:`1px solid ${C.border}` }}>
          <div style={{ fontSize:11,color:C.textDim }}>Assignment ends</div>
          <div style={{ fontSize:14,fontWeight:600,color:C.amber }}>Sep 1, 2025</div>
        </div>
      </div>

      <div style={{ flex:1,overflow:"auto",padding:"2rem 2.5rem" }}>
        {view==="overview" && (
          <div>
            <div style={{ marginBottom:"1.75rem" }}>
              <h2 style={{ ...S.h3,fontSize:22,marginBottom:4 }}>Welcome back, {emp.name.split(" ")[0]}.</h2>
              <div style={{ fontSize:13,color:C.textMuted }}>{emp.homeCountry} → {emp.hostCountry} · {emp.role}</div>
            </div>

            <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:"1.75rem" }}>
              {[
                { label:"Days in Canada",     value:emp.daysInHost,  note:"183-day threshold passed",color:C.amber },
                { label:"Assignment ends",    value:"Sep 1",         note:"2025",                    color:C.text },
                { label:"Open action items",  value:checklist.filter(c=>!c.done).length, note:"Need attention", color:C.red },
              ].map(s=>(
                <div key={s.label} style={{ ...S.card(),padding:"1.25rem" }}>
                  <div style={{ fontSize:30,fontFamily:"'Sora',sans-serif",fontWeight:800,color:s.color,letterSpacing:"-1px",marginBottom:4 }}>{s.value}</div>
                  <div style={{ fontSize:13,fontWeight:600,color:C.text,marginBottom:2 }}>{s.label}</div>
                  <div style={{ fontSize:11,color:C.textMuted }}>{s.note}</div>
                </div>
              ))}
            </div>

            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1.25rem" }}>
              <div style={S.card()}>
                <span style={S.eyebrow}>Assignment Status</span>
                {[
                  { label:"Work Permit",    status:"✓ Valid",     color:C.green },
                  { label:"Tax Residency",  status:"⚠ Triggered", color:C.amber },
                  { label:"PE Risk",        status:"✓ Clear",     color:C.green },
                  { label:"Payroll Split",  status:"✓ In place",  color:C.green },
                  { label:"Equalisation",   status:"⏳ Pending",   color:C.amber },
                ].map(s=>(
                  <div key={s.label} style={{ display:"flex",justifyContent:"space-between",borderBottom:`1px solid ${C.border}`,padding:"9px 0",fontSize:13 }}>
                    <span style={{ color:C.textMuted }}>{s.label}</span>
                    <span style={{ fontWeight:700,color:s.color }}>{s.status}</span>
                  </div>
                ))}
              </div>

              <div style={S.card()}>
                <span style={S.eyebrow}>Upcoming Actions</span>
                {checklist.filter(c=>!c.done).map((c,i)=>(
                  <div key={i} style={{ display:"flex",gap:10,padding:"9px 0",borderBottom:`1px solid ${C.border}`,fontSize:12,alignItems:"flex-start" }}>
                    <span style={{ fontSize:16,flexShrink:0 }}>{c.icon}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600,color:c.urgent?C.amber:C.text }}>{c.label}</div>
                      <div style={{ color:C.textDim,marginTop:2 }}>{c.date}</div>
                    </div>
                    {c.urgent&&<span style={S.badge("amber")}>Urgent</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view==="docs" && (
          <div>
            <h2 style={{ ...S.h3,fontSize:22,marginBottom:"1.5rem" }}>My Documents</h2>
            <div style={{ ...S.card(),padding:0,overflow:"hidden" }}>
              <table style={{ width:"100%",borderCollapse:"collapse" }}>
                <thead>
                  <tr style={{ borderBottom:`1px solid ${C.border}` }}>
                    {["Document","Category","Expiry","Status",""].map(h=>(
                      <th key={h} style={{ textAlign:"left",padding:"10px 16px",fontSize:11,fontWeight:700,color:C.textDim,letterSpacing:"0.8px",textTransform:"uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {docs.map((d,i)=>(
                    <tr key={i} style={{ borderBottom:`1px solid ${C.border}` }}>
                      <td style={{ padding:"12px 16px",fontSize:13,fontWeight:600 }}>{d.name}</td>
                      <td style={{ padding:"12px 16px",fontSize:12,color:C.textMuted }}>{d.type}</td>
                      <td style={{ padding:"12px 16px",fontSize:12,color:C.textMuted }}>{d.expiry}</td>
                      <td style={{ padding:"12px 16px" }}><span style={S.badge(d.status==="Valid"||d.status==="Signed"?"green":d.status==="Pending"?"amber":"default")}>{d.status}</span></td>
                      <td style={{ padding:"12px 16px" }}><button style={S.btn("ghost","sm")}>Download</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view==="checklist" && (
          <div>
            <h2 style={{ ...S.h3,fontSize:22,marginBottom:"1.5rem" }}>Action Checklist</h2>
            <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
              {checklist.map((c,i)=>(
                <div key={i} style={{ ...S.card(),padding:"1rem 1.25rem",borderLeft:`3px solid ${c.done?C.green:c.urgent?C.amber:C.border}`,display:"flex",alignItems:"center",gap:14 }}>
                  <span style={{ fontSize:22 }}>{c.icon}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14,fontWeight:600,color:c.done?C.textMuted:C.text,textDecoration:c.done?"line-through":"none" }}>{c.label}</div>
                    <div style={{ fontSize:11,color:C.textDim,marginTop:2 }}>{c.date}</div>
                  </div>
                  {c.done ? <span style={S.badge("green")}>Done</span> : c.urgent ? <span style={S.badge("amber")}>Action needed</span> : <span style={S.badge("default")}>Upcoming</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {view==="ask" && (
          <div>
            <div style={{ marginBottom:"1.75rem" }}>
              <h2 style={{ ...S.h3,fontSize:22,marginBottom:4 }}>Ask Hypo AI</h2>
              <div style={{ fontSize:13,color:C.textMuted }}>Get plain-English answers to your assignment questions — based on your specific situation.</div>
            </div>
            <div style={{ display:"flex",gap:8,marginBottom:aiA?"1.5rem":"0" }}>
              <input value={aiQ} onChange={e=>setAiQ(e.target.value)} onKeyDown={e=>e.key==="Enter"&&askHypo()} placeholder={`Ask anything about your ${emp.homeCountry} → ${emp.hostCountry} assignment…`} style={{ ...S.input,flex:1 }} />
              <button onClick={askHypo} disabled={aiLoading||!aiQ.trim()} style={S.btn("primary")}>
                {aiLoading?"…":"Ask →"}
              </button>
            </div>
            {aiA && (
              <div style={{ ...S.card(true),padding:"1.25rem" }}>
                <div style={{ fontSize:11,fontWeight:700,letterSpacing:"1.5px",textTransform:"uppercase",color:C.accent,marginBottom:10 }}>Hypo AI Response</div>
                <div style={{ fontSize:14,color:C.textMuted,lineHeight:1.75 }}>{aiA}</div>
                <div style={{ fontSize:11,color:C.textDim,marginTop:12,borderTop:`1px solid ${C.border}`,paddingTop:10 }}>
                  This is AI-generated guidance based on your assignment details. Always confirm with a certified mobility advisor for decisions with legal or financial consequences.
                </div>
              </div>
            )}
            {!aiA && (
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginTop:"1.5rem" }}>
                {[
                  "Will I owe Canadian taxes this year?",
                  "Do I need to file in India as well?",
                  "What happens after I hit 183 days?",
                  "When should I apply for permit renewal?",
                ].map(q=>(
                  <div key={q} onClick={()=>setAiQ(q)} style={{ ...S.card(),padding:"0.75rem 1rem",cursor:"pointer",fontSize:13,color:C.textMuted }}
                    onMouseEnter={e=>{ e.currentTarget.style.borderColor=C.accentBorder; e.currentTarget.style.background=C.bgCardHover; }}
                    onMouseLeave={e=>{ e.currentTarget.style.borderColor=C.border; e.currentTarget.style.background=C.bgCard; }}>
                    "{q}"
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ASSESSMENT TOOL (with email gate)
// ══════════════════════════════════════════════════════════════════════════════
function AssessmentTool({ setPage }) {
  const [step, setStep] = useState("form"); // form | result | gate | full
  const [form, setForm] = useState({ home:"", host:"", duration:"", work:"", entity:"" });
  const [result, setResult] = useState(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const COUNTRIES_LIST = ["Argentina","Australia","Austria","Barbados","Belgium","Brazil","Canada","Chile","China","Colombia","Costa Rica","Croatia","Czech Republic","Denmark","Estonia","Finland","France","Germany","Greece","Hungary","Iceland","India","Indonesia","Ireland","Italy","Japan","Latvia","Malaysia","Malta","Mexico","Montenegro","Morocco","Netherlands","New Zealand","Nigeria","Norway","Panama","Poland","Portugal","Romania","Singapore","South Korea","Spain","Sri Lanka","Sweden","Switzerland","Taiwan","Thailand","Turkey","UAE","Ukraine","UK","Uruguay","USA"];
  const DURATIONS = ["1–7 days","8–30 days","31–90 days","91–182 days","183+ days"];
  const WORK_TYPES = ["Client meetings / business development","Project-based deliverables","Management / director oversight","Technical / engineering work","Training or conference","Full-time remote work for home employer"];
  const ENTITIES = ["No local entity in host country","We have a branch / rep office","We have a subsidiary","Unsure"];

  const runAssessment = async () => {
    if(!form.home||!form.host||!form.duration||!form.work||!form.entity) return;
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{ method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1200, messages:[{ role:"user", content:`You are Hypo's AI compliance engine (ex-KPMG, GPHR/GMS certified). Assess this cross-border work scenario and return ONLY valid JSON. No explanation outside the JSON.

Scenario:
- Home country: ${form.home}
- Host country: ${form.host}
- Duration: ${form.duration}
- Work type: ${form.work}
- Local entity: ${form.entity}

Return exactly this JSON structure:
{
  "overallRisk": "Low|Medium|High",
  "summary": "2 sentence plain-English summary of the overall situation",
  "categories": [
    {"name":"Corporate Tax / Permanent Establishment","risk":"Low|Medium|High","score":1-10,"finding":"specific finding for this scenario"},
    {"name":"Personal Income Tax","risk":"Low|Medium|High","score":1-10,"finding":"specific finding"},
    {"name":"Immigration / Right to Work","risk":"Low|Medium|High","score":1-10,"finding":"specific finding"},
    {"name":"Payroll & Social Security","risk":"Low|Medium|High","score":1-10,"finding":"specific finding"},
    {"name":"Employment Law","risk":"Low|Medium|High","score":1-10,"finding":"specific finding"}
  ],
  "topActions": ["action 1","action 2","action 3"],
  "fullActions": ["action 1","action 2","action 3","action 4","action 5","action 6"]
}` }] }) });
      const data = await res.json();
      const text = data.content?.[0]?.text||"{}";
      const parsed = JSON.parse(text.replace(/```json\n?/g,"").replace(/```\n?/g,"").trim());
      setResult(parsed);
      setStep("result");
    } catch(e){ setResult({ overallRisk:"Medium", summary:"Unable to run automated assessment. Please contact Hypo for a manual review.", categories:[], topActions:[], fullActions:[] }); setStep("result"); }
    setLoading(false);
  };

  const riskColor = r => r==="High"?C.red:r==="Medium"?C.amber:C.green;
  const riskBadgeColor = r => r==="High"?"red":r==="Medium"?"amber":"green";

  return (
    <div style={{ paddingTop:58 }}>
      <div style={{ ...S.section, paddingTop:"4rem", maxWidth:760 }}>

        {/* Header */}
        <div style={{ marginBottom:"2.5rem",textAlign:"center" }}>
          <span style={S.eyebrow}>Free Risk Assessment</span>
          <h1 style={{ ...S.h2, fontSize:"clamp(1.8rem,4vw,2.8rem)", marginBottom:"1rem" }}>Remote Work Risk Assessment</h1>
          <p style={{ fontSize:15, color:C.textMuted, maxWidth:520, margin:"0 auto", lineHeight:1.7 }}>
            Answer 5 questions. Get an instant compliance risk assessment across 5 categories — corporate tax, personal tax, immigration, payroll, and employment law.
          </p>
        </div>

        {step==="form" && (
          <div style={S.card()}>
            <div style={{ display:"flex",flexDirection:"column",gap:22 }}>
              {[
                { id:"home",     label:"Employee's Home Country",   items:COUNTRIES_LIST, type:"select" },
                { id:"host",     label:"Destination / Host Country", items:COUNTRIES_LIST, type:"select" },
                { id:"duration", label:"Duration of Stay",           items:DURATIONS,      type:"select" },
                { id:"work",     label:"Nature of Work",             items:WORK_TYPES,     type:"select" },
                { id:"entity",   label:"Do you have a local entity in the host country?", items:ENTITIES, type:"select" },
              ].map(f=>(
                <div key={f.id}>
                  <label style={{ fontSize:12,fontWeight:700,color:C.textMuted,display:"block",marginBottom:8,letterSpacing:"0.5px",textTransform:"uppercase" }}>{f.label}</label>
                  <div style={{ position:"relative" }}>
                    <select value={form[f.id]} onChange={e=>setForm(p=>({...p,[f.id]:e.target.value}))} style={{ ...S.select, color:form[f.id]?C.text:C.textDim }}>
                      <option value="" disabled>Select…</option>
                      {f.items.map(opt=><option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <span style={{ position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",color:C.textDim,pointerEvents:"none",fontSize:10 }}>▼</span>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop:"2rem",display:"flex",justifyContent:"center" }}>
              <button onClick={runAssessment} disabled={loading||!form.home||!form.host||!form.duration||!form.work||!form.entity} style={{ ...S.btn("primary","lg"),minWidth:240 }}>
                {loading?"Analysing scenario…":"Run Assessment →"}
              </button>
            </div>
            <div style={{ fontSize:11,color:C.textDim,textAlign:"center",marginTop:12 }}>
              Free preview · Full report requires email
            </div>
          </div>
        )}

        {step==="result" && result && (
          <div>
            {/* Overall */}
            <div style={{ ...S.card(true), marginBottom:"1.25rem", display:"flex", alignItems:"center", gap:"1.5rem", padding:"1.5rem 2rem" }}>
              <div style={{ textAlign:"center", flexShrink:0 }}>
                <div style={{ fontSize:42, fontFamily:"'Sora',sans-serif", fontWeight:800, color:riskColor(result.overallRisk), letterSpacing:"-2px", lineHeight:1 }}>{result.overallRisk}</div>
                <div style={{ fontSize:11, color:C.textDim, marginTop:4, letterSpacing:"1px", textTransform:"uppercase" }}>Overall Risk</div>
              </div>
              <div>
                <div style={{ fontSize:13,fontWeight:600,color:C.text,marginBottom:6 }}>{form.home} → {form.host} · {form.duration}</div>
                <p style={{ fontSize:13, color:C.textMuted, lineHeight:1.7, margin:0 }}>{result.summary}</p>
              </div>
            </div>

            {/* Categories */}
            <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:"1.25rem" }}>
              {(result.categories||[]).slice(0,3).map((cat,i)=>(
                <div key={i} style={{ ...S.card(), padding:"1rem 1.25rem" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8 }}>
                    <div style={{ fontSize:13,fontWeight:700 }}>{cat.name}</div>
                    <span style={S.badge(riskBadgeColor(cat.risk))}>{cat.risk}</span>
                  </div>
                  <div style={{ height:4,background:C.border,borderRadius:2,marginBottom:10,overflow:"hidden" }}>
                    <div style={{ height:"100%",width:`${cat.score*10}%`,background:riskColor(cat.risk),borderRadius:2,transition:"width 0.6s" }} />
                  </div>
                  <div style={{ fontSize:12,color:C.textMuted }}>{cat.finding}</div>
                </div>
              ))}
            </div>

            {/* Blurred categories (2 remaining) */}
            <div style={{ position:"relative",marginBottom:"1.5rem" }}>
              <div style={{ filter:"blur(6px)",pointerEvents:"none",display:"flex",flexDirection:"column",gap:10 }}>
                {(result.categories||[]).slice(3).map((cat,i)=>(
                  <div key={i} style={{ ...S.card(),padding:"1rem 1.25rem" }}>
                    <div style={{ display:"flex",justifyContent:"space-between",marginBottom:8 }}>
                      <div style={{ fontSize:13,fontWeight:700 }}>{cat.name}</div>
                      <span style={S.badge(riskBadgeColor(cat.risk))}>{cat.risk}</span>
                    </div>
                    <div style={{ fontSize:12,color:C.textMuted }}>{cat.finding}</div>
                  </div>
                ))}
              </div>
              <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12 }}>
                <div style={{ fontSize:13,fontWeight:700,color:C.text }}>2 more risk categories + full action plan</div>
                <button onClick={()=>setStep("gate")} style={S.btn("primary")}>Unlock Full Report →</button>
              </div>
            </div>

            {/* Preview actions */}
            <div style={{ ...S.card(), marginBottom:"1.5rem" }}>
              <div style={{ fontSize:11,fontWeight:700,letterSpacing:"1.5px",textTransform:"uppercase",color:C.accent,marginBottom:12 }}>Top Recommended Actions</div>
              {(result.topActions||[]).map((a,i)=>(
                <div key={i} style={{ display:"flex",gap:10,padding:"7px 0",borderBottom:i<result.topActions.length-1?`1px solid ${C.border}`:"none",fontSize:13,color:C.textMuted }}>
                  <span style={{ color:C.accent,fontWeight:700,flexShrink:0 }}>{i+1}.</span>{a}
                </div>
              ))}
              <div style={{ filter:"blur(4px)",marginTop:8 }}>
                {[3,4,5,6].map(n=><div key={n} style={{ display:"flex",gap:10,padding:"7px 0",fontSize:13,color:C.textMuted }}><span style={{ color:C.accent }}>●</span> Detailed recommendation...</div>)}
              </div>
            </div>

            <div style={{ display:"flex",gap:10,justifyContent:"center" }}>
              <button onClick={()=>setStep("gate")} style={S.btn("primary","lg")}>Unlock Full Report →</button>
              <button onClick={()=>setStep("form")} style={S.btn("outline","lg")}>New Assessment</button>
            </div>
          </div>
        )}

        {step==="gate" && (
          <div style={{ ...S.card(true), padding:"2.5rem", textAlign:"center", maxWidth:480, margin:"0 auto" }}>
            <div style={{ fontSize:32,marginBottom:12 }}>📊</div>
            <h3 style={{ ...S.h3,fontSize:20,marginBottom:10 }}>Get your full report</h3>
            <p style={{ fontSize:14,color:C.textMuted,lineHeight:1.7,marginBottom:"1.75rem" }}>
              Enter your email to unlock all 5 risk categories, your full action plan, and a copy of this report.
            </p>
            <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:"1rem" }}>
              <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="your@company.com" type="email" style={{ ...S.input,textAlign:"center" }} />
              <button onClick={()=>email&&setStep("full")} style={S.btn("primary","lg")}>Send My Report →</button>
            </div>
            <div style={{ fontSize:11,color:C.textDim }}>No spam. Used to send your report only. Unsubscribe anytime.</div>
          </div>
        )}

        {step==="full" && result && (
          <div>
            <div style={{ ...S.badge("green"),marginBottom:"1.5rem",display:"inline-flex" }}>✓ Full report unlocked</div>
            <div style={{ ...S.card(true), marginBottom:"1.25rem", display:"flex", alignItems:"center", gap:"1.5rem", padding:"1.5rem 2rem" }}>
              <div style={{ textAlign:"center", flexShrink:0 }}>
                <div style={{ fontSize:42, fontFamily:"'Sora',sans-serif", fontWeight:800, color:riskColor(result.overallRisk), letterSpacing:"-2px", lineHeight:1 }}>{result.overallRisk}</div>
                <div style={{ fontSize:11, color:C.textDim, marginTop:4, letterSpacing:"1px", textTransform:"uppercase" }}>Overall Risk</div>
              </div>
              <div>
                <div style={{ fontSize:13,fontWeight:600,color:C.text,marginBottom:6 }}>{form.home} → {form.host} · {form.duration}</div>
                <p style={{ fontSize:13, color:C.textMuted, lineHeight:1.7, margin:0 }}>{result.summary}</p>
              </div>
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:"1.25rem" }}>
              {(result.categories||[]).map((cat,i)=>(
                <div key={i} style={{ ...S.card(), padding:"1rem 1.25rem" }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8 }}>
                    <div style={{ fontSize:13,fontWeight:700 }}>{cat.name}</div>
                    <span style={S.badge(riskBadgeColor(cat.risk))}>{cat.risk}</span>
                  </div>
                  <div style={{ height:4,background:C.border,borderRadius:2,marginBottom:10,overflow:"hidden" }}>
                    <div style={{ height:"100%",width:`${cat.score*10}%`,background:riskColor(cat.risk),borderRadius:2 }} />
                  </div>
                  <div style={{ fontSize:12,color:C.textMuted }}>{cat.finding}</div>
                </div>
              ))}
            </div>
            <div style={{ ...S.card(true), marginBottom:"1.5rem" }}>
              <div style={{ fontSize:11,fontWeight:700,letterSpacing:"1.5px",textTransform:"uppercase",color:C.accent,marginBottom:12 }}>Full Action Plan</div>
              {(result.fullActions||result.topActions||[]).map((a,i)=>(
                <div key={i} style={{ display:"flex",gap:10,padding:"9px 0",borderBottom:i<(result.fullActions||result.topActions).length-1?`1px solid ${C.border}`:"none",fontSize:13,color:C.textMuted,alignItems:"flex-start" }}>
                  <span style={{ color:C.accent,fontWeight:700,flexShrink:0,minWidth:18 }}>{i+1}.</span><span>{a}</span>
                </div>
              ))}
            </div>
            <div style={{ ...S.card(),padding:"1.25rem 1.5rem",marginBottom:"1.5rem",background:C.accentDim,border:`1px solid ${C.accentBorder}` }}>
              <div style={{ fontSize:13,fontWeight:700,color:C.accent,marginBottom:6 }}>Need expert advice on this scenario?</div>
              <div style={{ fontSize:12,color:C.textMuted,lineHeight:1.6 }}>
                Hypo's certified practitioners (GPHR, GMS, ex-KPMG) can review this assessment and provide binding guidance — from CAD $75 for a detailed report or part of an advisory retainer.
              </div>
              <button style={{ ...S.btn("primary","sm"),marginTop:12 }} onClick={()=>setPage("pricing")}>View Advisory Options →</button>
            </div>
            <div style={{ display:"flex",gap:10,justifyContent:"center" }}>
              <button onClick={()=>setStep("form")} style={S.btn("outline")}>New Assessment</button>
              <button onClick={()=>setPage("pricing")} style={S.btn("ghost")}>Talk to an Advisor</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// DTA TRACKER
// ══════════════════════════════════════════════════════════════════════════════
function DTATracker() {
  const [from, setFrom] = useState("");
  const [to,   setTo]   = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const search = () => {
    if(!from||!to) return;
    const r = DTA_DATA.find(d=>(d.from===from&&d.to===to)||(d.from===to&&d.to===from));
    setResult(r||{ from, to, treaty:null });
    setSearched(true);
  };

  return (
    <div style={{ paddingTop:58 }}>
      <div style={{ ...S.section, paddingTop:"4rem" }}>
        <div style={{ textAlign:"center", marginBottom:"2.5rem" }}>
          <span style={S.eyebrow}>Free Tool</span>
          <h2 style={{ ...S.h2, marginBottom:"1rem" }}>Double Taxation Agreement Lookup</h2>
          <p style={{ fontSize:15, color:C.textMuted, maxWidth:560, margin:"0 auto", lineHeight:1.7 }}>
            Quickly check whether a DTA exists between two countries and understand its key provisions for cross-border workers.
          </p>
        </div>

        <div style={{ maxWidth:640, margin:"0 auto" }}>
          <div style={{ ...S.card(), padding:"2rem", marginBottom:"1.5rem" }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr auto 1fr", gap:16, alignItems:"end", marginBottom:"1.5rem" }}>
              <div>
                <label style={{ fontSize:11,fontWeight:700,color:C.textMuted,display:"block",marginBottom:8,letterSpacing:"0.5px",textTransform:"uppercase" }}>Home Country</label>
                <div style={{ position:"relative" }}>
                  <select value={from} onChange={e=>setFrom(e.target.value)} style={{ ...S.select, color:from?C.text:C.textDim }}>
                    <option value="" disabled>Select…</option>
                    {COUNTRIES.map(c=><option key={c} value={c}>{c}</option>)}
                  </select>
                  <span style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",color:C.textDim,pointerEvents:"none",fontSize:10 }}>▼</span>
                </div>
              </div>
              <div style={{ textAlign:"center",paddingBottom:14,color:C.textDim,fontSize:18 }}>→</div>
              <div>
                <label style={{ fontSize:11,fontWeight:700,color:C.textMuted,display:"block",marginBottom:8,letterSpacing:"0.5px",textTransform:"uppercase" }}>Host Country</label>
                <div style={{ position:"relative" }}>
                  <select value={to} onChange={e=>setTo(e.target.value)} style={{ ...S.select, color:to?C.text:C.textDim }}>
                    <option value="" disabled>Select…</option>
                    {COUNTRIES.filter(c=>c!==from).map(c=><option key={c} value={c}>{c}</option>)}
                  </select>
                  <span style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",color:C.textDim,pointerEvents:"none",fontSize:10 }}>▼</span>
                </div>
              </div>
            </div>
            <button onClick={search} disabled={!from||!to} style={{ ...S.btn("primary","lg"),width:"100%" }}>Check DTA Status →</button>
          </div>

          {searched && result && (
            <div style={S.card(result.treaty===true)}>
              <div style={{ display:"flex",alignItems:"center",gap:16,marginBottom:"1.5rem" }}>
                <div style={{ width:52,height:52,borderRadius:3,background:result.treaty===true?C.greenDim:result.treaty===false?C.redDim:C.amberDim,border:`1px solid ${result.treaty===true?C.greenBorder:result.treaty===false?C.redBorder:C.amberBorder}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0 }}>
                  {result.treaty===true?"✓":result.treaty===false?"✗":"?"}
                </div>
                <div>
                  <div style={{ fontFamily:"'Sora',sans-serif",fontSize:18,fontWeight:800,color:result.treaty===true?C.green:result.treaty===false?C.red:C.amber,marginBottom:2 }}>
                    {result.treaty===true?"DTA in Force":result.treaty===false?"No DTA":"Unknown"}
                  </div>
                  <div style={{ fontSize:13,color:C.textMuted }}>{result.from} ↔ {result.to}</div>
                </div>
              </div>

              {result.treaty===true && (
                <div style={{ display:"flex",flexDirection:"column",gap:0 }}>
                  {[
                    { label:"Treaty signed", value:result.signed },
                    { label:"Relief mechanism", value:result.mechanism },
                    { label:"Key note for cross-border workers", value:result.keyNote },
                  ].map(f=>(
                    <div key={f.label} style={{ display:"flex",gap:16,padding:"10px 0",borderBottom:`1px solid ${C.border}`,fontSize:13 }}>
                      <div style={{ color:C.textDim,width:200,flexShrink:0 }}>{f.label}</div>
                      <div style={{ color:C.textMuted,fontWeight:500 }}>{f.value}</div>
                    </div>
                  ))}
                </div>
              )}

              {result.treaty===false && (
                <div style={{ fontSize:13,color:C.textMuted,lineHeight:1.7 }}>
                  <strong style={{ color:C.red }}>No DTA exists</strong> between {result.from} and {result.to}. {result.keyNote}
                  <div style={{ marginTop:12,padding:"10px 14px",background:C.amberDim,border:`1px solid ${C.amberBorder}`,borderRadius:3,color:C.amber,fontSize:12 }}>
                    ⚠ Without a DTA, income may be taxed in both countries. Unilateral relief (tax credits) may be available — confirm with a qualified advisor.
                  </div>
                </div>
              )}

              {result.treaty===null && (
                <div style={{ fontSize:13,color:C.textMuted }}>This country combination isn't in our current dataset. Contact Hypo for a manual check.</div>
              )}

              <div style={{ marginTop:"1.5rem",paddingTop:"1.25rem",borderTop:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <div style={{ fontSize:11,color:C.textDim }}>Data compiled from OECD and government sources. Verify before acting.</div>
                <button onClick={()=>setSearched(false)||setFrom("")||setTo("")} style={S.btn("ghost","sm")}>New lookup</button>
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div style={{ ...S.card(),padding:"1rem 1.25rem",marginTop:"1.5rem" }}>
            <div style={{ fontSize:11,color:C.textDim,lineHeight:1.7 }}>
              <strong style={{ color:C.textMuted }}>Disclaimer:</strong> This tool provides a general reference only and is not legal or tax advice. DTA interpretation is complex and fact-specific. Always consult a certified tax advisor or Hypo's advisory team for decisions with financial or legal consequences.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// VISA TRACKER (full KPMG dataset)
// ══════════════════════════════════════════════════════════════════════════════
const VISA_DATA = [
  { country:"Antigua & Barbuda",flag:"🇦🇬",region:"Americas",visaName:"Nomad Digital Residence (NDR) Visa",fees:"US$1,500 individual / US$2,000 couple",minIncome:"US$50,000/yr",duration:"2 years",taxFree:true,taxNote:"No personal income tax for up to 2 years",dtaAvailable:false,criminalCheck:true,workRestriction:"Remote only — outside Antigua & Barbuda" },
  { country:"Argentina",flag:"🇦🇷",region:"Americas",visaName:"Digital Nomad Visa",fees:"US$200",minIncome:"None",duration:"6 months (renewable once)",taxFree:true,taxNote:"No income tax",dtaAvailable:true,criminalCheck:true,workRestriction:"Must earn income only from outside Argentina" },
  { country:"Barbados",flag:"🇧🇧",region:"Americas",visaName:"Welcome Stamp Visa",fees:"US$2,000 individual / US$3,000 family",minIncome:"US$50,000/yr",duration:"1 year",taxFree:true,taxNote:"No income tax, no social security",dtaAvailable:true,criminalCheck:true,workRestriction:"Remote only — for companies outside Barbados" },
  { country:"Belize",flag:"🇧🇿",region:"Americas",visaName:"Work Where You Vacation",fees:"~US$250 adult",minIncome:"US$75,000/yr individual",duration:"6 months",taxFree:true,taxNote:"Likely no tax (below 183-day threshold)",dtaAvailable:false,criminalCheck:true,workRestriction:"Must earn income from outside Belize" },
  { country:"Bermuda",flag:"🇧🇲",region:"Americas",visaName:"Work from Bermuda",fees:"US$275/person",minIncome:"Substantial means required",duration:"1 year (renewable)",taxFree:true,taxNote:"No personal income tax",dtaAvailable:false,criminalCheck:true,workRestriction:"Must be employed outside Bermuda" },
  { country:"Brazil",flag:"🇧🇷",region:"Americas",visaName:"Digital Nomad Temporary Visa",fees:"Varies by consulate",minIncome:"US$1,500/mo or US$18,000 bank",duration:"1 year (renewable once)",taxFree:false,taxNote:"Tax resident after 183 days — worldwide income taxable",dtaAvailable:true,criminalCheck:true,workRestriction:"Must be employed by foreign entity" },
  { country:"Canada",flag:"🇨🇦",region:"Americas",visaName:"Visitor Status (Digital Nomad)",fees:"CAD$100",minIncome:"CAD$7,000–$10,000 suggested",duration:"6 months (extendable)",taxFree:null,taxNote:"Complex — withholding may apply depending on treaty",dtaAvailable:true,criminalCheck:false,workRestriction:"Must work for foreign employer only — no services to Canadian entities" },
  { country:"Colombia",flag:"🇨🇴",region:"Americas",visaName:"Visa V — Digital Nomad",fees:"US$232 total",minIncome:"~US$900/mo",duration:"Up to 2 years",taxFree:false,taxNote:"Tax resident if 183+ days in a 365-day period",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot provide services to local Colombian markets" },
  { country:"Costa Rica",flag:"🇨🇷",region:"Americas",visaName:"Remote Worker Visa",fees:"US$100",minIncome:"US$3,000/mo",duration:"1 year (renewable once)",taxFree:true,taxNote:"Income tax exempt under this visa",dtaAvailable:false,criminalCheck:false,workRestriction:"Cannot work for a Costa Rican employer or contractor" },
  { country:"Dominica",flag:"🇩🇲",region:"Americas",visaName:"WIN Extended Stay Visa",fees:"US$800 individual",minIncome:"US$50,000/yr",duration:"Up to 18 months",taxFree:true,taxNote:"No income tax",dtaAvailable:true,criminalCheck:true,workRestriction:"Must earn income only from outside Dominica" },
  { country:"Ecuador",flag:"🇪🇨",region:"Americas",visaName:"Digital Nomad Visa",fees:"~US$460",minIncome:"~US$1,275/mo",duration:"Up to 2 years",taxFree:null,taxNote:"Not specified",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot provide services to local Ecuadorian markets" },
  { country:"Mexico",flag:"🇲🇽",region:"Americas",visaName:"FMME / Temporary Resident Visa",fees:"Free at entry / US$53+",minIncome:"~US$4,400/mo (Temp Resident)",duration:"180 days / 1 year+",taxFree:false,taxNote:"Tax residency depends on place of abode",dtaAvailable:true,criminalCheck:false,workRestriction:"Cannot work for a Mexican company under either permit" },
  { country:"Panama",flag:"🇵🇦",region:"Americas",visaName:"Short Stay Visa — Executive Decree 198",fees:"US$300",minIncome:"US$36,000/yr",duration:"9 months (renewable once)",taxFree:true,taxNote:"No income tax if income is international",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot provide services to any Panamanian employer" },
  { country:"Saint Lucia",flag:"🇱🇨",region:"Americas",visaName:"Live it (Multiple-entry Visa)",fees:"US$75",minIncome:"None",duration:"12 months",taxFree:true,taxNote:"No income tax",dtaAvailable:false,criminalCheck:true,workRestriction:"Cannot provide services in local markets" },
  { country:"Uruguay",flag:"🇺🇾",region:"Americas",visaName:"Provisional Identity Sheet for Digital Nomads",fees:"Nominal",minIncome:"None stated",duration:"180 days (renewable once)",taxFree:null,taxNote:"Not specified",dtaAvailable:true,criminalCheck:true,workRestriction:"Must be employed by company not registered in Uruguay" },
  { country:"Albania",flag:"🇦🇱",region:"Europe",visaName:"Digital Nomad Visa D/LD",fees:"EUR10–EUR100",minIncome:"None stated",duration:"90–180 days (up to 1 year)",taxFree:true,taxNote:"Not tax resident for 12 months",dtaAvailable:true,criminalCheck:false,workRestriction:"Must work for non-Albanian employer via IT" },
  { country:"Croatia",flag:"🇭🇷",region:"Europe",visaName:"Digital Nomad Visa",fees:"EUR60–EUR135",minIncome:"~EUR2,400/mo",duration:"1 year",taxFree:true,taxNote:"No income tax or social security on foreign employer earnings",dtaAvailable:true,criminalCheck:true,workRestriction:"Must work for company registered abroad, not in Croatia" },
  { country:"Cyprus",flag:"🇨🇾",region:"Europe",visaName:"Digital Nomad Visa (applications closed)",fees:"EUR140",minIncome:"EUR3,500/mo net",duration:"1 year (renewable up to 2 years)",taxFree:false,taxNote:"Tax resident if 183+ days",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot provide services to employers or clients in Cyprus" },
  { country:"Czech Republic",flag:"🇨🇿",region:"Europe",visaName:"Digital Nomad Program (IT only)",fees:"EUR102–EUR204",minIncome:"1.5× avg gross salary",duration:"90 days to 1 year (renewable)",taxFree:false,taxNote:"Tax resident if 183+ days. Limited nationalities eligible.",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot work in Czech domestic market" },
  { country:"Estonia",flag:"🇪🇪",region:"Europe",visaName:"Digital Nomad Visa",fees:"EUR80–EUR100",minIncome:"EUR4,500 gross/mo",duration:"12 months",taxFree:false,taxNote:"Tax and social security after 183 days",dtaAvailable:true,criminalCheck:true,workRestriction:"Must work for foreign employer or freelance for foreign clients" },
  { country:"Germany",flag:"🇩🇪",region:"Europe",visaName:"Freelance 'Freiberufler' Visa",fees:"EUR75–EUR100",minIncome:"Labour market test",duration:"3 months to 1 year",taxFree:false,taxNote:"Progressive income tax up to 45% if residing 3+ months",dtaAvailable:true,criminalCheck:false,workRestriction:"Freelance profession must fall within approved 'Freiberufler' list" },
  { country:"Greece",flag:"🇬🇷",region:"Europe",visaName:"Digital Nomad Visa",fees:"EUR225",minIncome:"EUR3,500/mo",duration:"12 months (2-year residence permit available)",taxFree:null,taxNote:"Tax-free under DTA Article 15 if conditions met; otherwise taxable if 183+ days",dtaAvailable:true,criminalCheck:true,workRestriction:"No access to Greek employment market" },
  { country:"Hungary",flag:"🇭🇺",region:"Europe",visaName:"White Card",fees:"EUR110",minIncome:"EUR3,000/mo net",duration:"91 days to 1 year (renewable once)",taxFree:null,taxNote:"Case-by-case. Tax and social security may apply.",dtaAvailable:true,criminalCheck:false,workRestriction:"Must have employment/ownership in foreign company; cannot work locally" },
  { country:"Iceland",flag:"🇮🇸",region:"Europe",visaName:"Long-term Visa for Remote Work",fees:"ISK12,200",minIncome:"ISK1,000,000/mo",duration:"Up to 180 days",taxFree:true,taxNote:"Not tax resident as stay is under 183 days",dtaAvailable:true,criminalCheck:true,workRestriction:"Must work remotely for foreign employer or be self-employed" },
  { country:"Italy",flag:"🇮🇹",region:"Europe",visaName:"Digital Nomad and Remote Work Visa",fees:"Set by consulate",minIncome:"3× healthcare exemption threshold",duration:"Up to 1 year (renewable)",taxFree:null,taxNote:"Existing income tax provisions apply",dtaAvailable:true,criminalCheck:true,workRestriction:"Must work for employer registered outside Italy" },
  { country:"Latvia",flag:"🇱🇻",region:"Europe",visaName:"Digital Nomad Visa (OECD nationals only)",fees:"EUR60",minIncome:"EUR3,843/mo",duration:"1 year (renewable once)",taxFree:false,taxNote:"May elect 15% flat tax on OECD-sourced income",dtaAvailable:true,criminalCheck:false,workRestriction:"Must be employed by OECD-member company; no local employment" },
  { country:"Malta",flag:"🇲🇹",region:"Europe",visaName:"Nomad Residence Permit",fees:"EUR300/person",minIncome:"EUR3,500/mo (EUR42,000/yr)",duration:"1 year (up to 4 years total)",taxFree:false,taxNote:"Tax-exempt first 12 months; then 10% on authorised work income",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot provide services to Maltese employers" },
  { country:"Montenegro",flag:"🇲🇪",region:"Europe",visaName:"Temporary Residence Permit for Digital Nomads",fees:"EUR67",minIncome:"EUR1,800–EUR2,400/mo",duration:"2 years (renewable 2 years)",taxFree:true,taxNote:"Exempt from personal income tax if earning as freelancer serving abroad",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot work on a local employment basis" },
  { country:"Portugal",flag:"🇵🇹",region:"Europe",visaName:"Residency or Temporary Nomad Visa",fees:"EUR75–EUR90",minIncome:"~EUR2,820/mo",duration:"91 days (Temp) or converts to residence permit",taxFree:false,taxNote:"Tax resident if 183+ days in a year",dtaAvailable:true,criminalCheck:true,workRestriction:"Must remain employed abroad" },
  { country:"Romania",flag:"🇷🇴",region:"Europe",visaName:"Digital Nomad Visa",fees:"EUR120",minIncome:"~EUR1,700/mo",duration:"6 months (renewable once)",taxFree:true,taxNote:"No income tax or social security if under 183 days",dtaAvailable:true,criminalCheck:true,workRestriction:"Company must be registered outside Romania; 3+ years history required" },
  { country:"Spain",flag:"🇪🇸",region:"Europe",visaName:"International Teleworkers Visa (Startup Act)",fees:"Varies by consulate",minIncome:"~EUR2,820/mo",duration:"1 year; up to 3-year residence permit",taxFree:false,taxNote:"Special Tax Regime: 24% flat rate up to EUR600k",dtaAvailable:true,criminalCheck:true,workRestriction:"Freelancers must earn 80%+ from outside Spain. Qualified professionals only." },
  { country:"Cabo Verde",flag:"🇨🇻",region:"Africa & Middle East",visaName:"Remote Working Program",fees:"~EUR59",minIncome:"EUR1,500/mo avg balance",duration:"6 months",taxFree:true,taxNote:"No income tax",dtaAvailable:true,criminalCheck:true,workRestriction:"Must earn income only from outside Cabo Verde" },
  { country:"Mauritius",flag:"🇲🇺",region:"Africa & Middle East",visaName:"Premium Visa",fees:"No fee",minIncome:"US$1,500/mo",duration:"1 year (renewable)",taxFree:false,taxNote:"Foreign income taxed on remittance basis",dtaAvailable:true,criminalCheck:false,workRestriction:"Cannot work in Mauritius labour market" },
  { country:"Morocco",flag:"🇲🇦",region:"Africa & Middle East",visaName:"Visitor Visa (no dedicated digital nomad visa)",fees:"EUR21–EUR32",minIncome:"Sufficient funds required",duration:"Up to 90 days",taxFree:null,taxNote:"Individual analysis required — 183-day rule",dtaAvailable:true,criminalCheck:false,workRestriction:"No professional activity allowed in Morocco" },
  { country:"Namibia",flag:"🇳🇦",region:"Africa & Middle East",visaName:"Digital Nomad Visa",fees:"~US$124",minIncome:"US$2,000/mo",duration:"Up to 6 months",taxFree:null,taxNote:"No specific guidance",dtaAvailable:true,criminalCheck:true,workRestriction:"Likely prohibited from working in local Namibian markets" },
  { country:"Seychelles",flag:"🇸🇨",region:"Africa & Middle East",visaName:"Workcation Retreat Program",fees:"EUR45",minIncome:"None stated",duration:"30 days to 1 year",taxFree:null,taxNote:"No specific guidance",dtaAvailable:true,criminalCheck:false,workRestriction:"Cannot render services to local businesses" },
  { country:"Turkey",flag:"🇹🇷",region:"Africa & Middle East",visaName:"Digital Nomad Visa",fees:"US$160–US$190",minIncome:"US$3,000/mo",duration:"6 months+",taxFree:false,taxNote:"Tax-free if salary deposited outside Turkey",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot obtain local Turkish employment. Age 21–55. Limited nationalities." },
  { country:"UAE",flag:"🇦🇪",region:"Africa & Middle East",visaName:"Virtual Working Programme",fees:"US$611 all-inclusive",minIncome:"US$5,000/mo",duration:"1 year (renewable)",taxFree:true,taxNote:"No personal income tax. Note: corporate tax introduced 2023.",dtaAvailable:true,criminalCheck:false,workRestriction:"Cannot work for local Dubai employer" },
  { country:"Indonesia",flag:"🇮🇩",region:"ASPAC",visaName:"Remote Worker Visa (E33G)",fees:"~US$150",minIncome:"US$60,000/yr",duration:"1 year (renewable once)",taxFree:null,taxNote:"No specific guidance",dtaAvailable:true,criminalCheck:false,workRestriction:"Must be employed by foreign company; cannot work for any Indonesian entity" },
  { country:"Japan",flag:"🇯🇵",region:"ASPAC",visaName:"Digital Nomad Visa",fees:"Not specified",minIncome:"JPY10M/yr (~US$65,000)",duration:"6 months (non-renewable)",taxFree:true,taxNote:"No income tax or social security. Tax treaty nationals only.",dtaAvailable:true,criminalCheck:true,workRestriction:"Must be employed outside Japan; limited eligible nationalities" },
  { country:"Malaysia",flag:"🇲🇾",region:"ASPAC",visaName:"DE Rantau Nomad Pass",fees:"MYR1,000+",minIncome:"US$24,000/yr (tech) / US$60,000/yr (non-tech)",duration:"3–12 months (up to 24 months)",taxFree:false,taxNote:"Tax applies unless exempt under DTA",dtaAvailable:true,criminalCheck:true,workRestriction:"Foreign remote workers must be employed by non-Malaysian company" },
  { country:"South Korea",flag:"🇰🇷",region:"ASPAC",visaName:"Digital Nomad (Workation) Visa — pilot",fees:"~EUR81",minIncome:"~US$64,000/yr",duration:"1 year (renewable once)",taxFree:null,taxNote:"Tax and social security apply — case dependent",dtaAvailable:true,criminalCheck:true,workRestriction:"Cannot work in Korea; must be employed overseas" },
  { country:"Taiwan",flag:"🇹🇼",region:"ASPAC",visaName:"Employment Gold Card (4-in-1)",fees:"NT$3,700–NT$9,420",minIncome:"TWD160,000/mo (most fields)",duration:"Up to 3 years",taxFree:false,taxNote:"50% tax exemption on income above TWD3M if qualifying",dtaAvailable:true,criminalCheck:false,workRestriction:"For specialists in approved professional fields only" },
  { country:"Thailand",flag:"🇹🇭",region:"ASPAC",visaName:"Destination Thailand Visa (DTV)",fees:"THB10,000",minIncome:"THB500,000 in assets",duration:"5 years / 180 days per stay",taxFree:null,taxNote:"Income tax if DTA conditions not met",dtaAvailable:true,criminalCheck:false,workRestriction:"Cannot work for Thai companies or obtain Thai work permit" },
];

function VisaTrackerPage({ setPage }) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");
  const [taxFilter, setTaxFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const regions = ["All","Americas","Europe","Africa & Middle East","ASPAC"];
  const filtered = VISA_DATA.filter(v=>{
    const ms = !search||v.country.toLowerCase().includes(search.toLowerCase())||v.visaName.toLowerCase().includes(search.toLowerCase());
    const mr = region==="All"||v.region===region;
    const mt = taxFilter==="All"||(taxFilter==="Tax-free"&&v.taxFree===true)||(taxFilter==="Taxable"&&v.taxFree===false)||(taxFilter==="Unclear"&&v.taxFree===null);
    return ms&&mr&&mt;
  });
  const taxCol = t => t===true?"green":t===false?"red":"amber";
  const taxLabel = t => t===true?"Tax-free":t===false?"Taxable":"Depends";

  return (
    <div style={{ paddingTop:58 }}>
      <div style={{ ...S.section, paddingTop:"4rem" }}>
        <div style={{ textAlign:"center",marginBottom:"2.5rem" }}>
          <span style={S.eyebrow}>Sourced from KPMG Nov 2024</span>
          <h2 style={{ ...S.h2,marginBottom:"1rem" }}>Digital Nomad Visa Tracker</h2>
          <p style={{ fontSize:15,color:C.textMuted,maxWidth:560,margin:"0 auto",lineHeight:1.7 }}>
            {VISA_DATA.length} countries with non-employer-sponsored digital nomad visas. All listed options allow you to continue working for your existing employer — no local job offer required.
          </p>
        </div>

        <div style={{ display:"flex",gap:10,flexWrap:"wrap",marginBottom:"1.5rem",alignItems:"center" }}>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search country or visa name…" style={{ ...S.input,flex:"1 1 220px",maxWidth:320 }} />
          <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
            {regions.map(r=><button key={r} onClick={()=>setRegion(r)} style={{ ...S.btn(region===r?"accent":"ghost","sm") }}>{r}</button>)}
          </div>
          <div style={{ display:"flex",gap:6 }}>
            {["All","Tax-free","Taxable","Unclear"].map(t=><button key={t} onClick={()=>setTaxFilter(t)} style={{ ...S.btn(taxFilter===t?"accent":"ghost","sm"),fontSize:11 }}>{t}</button>)}
          </div>
        </div>

        <div style={{ fontSize:12,color:C.textDim,marginBottom:"1.25rem" }}>
          Showing <span style={{ color:C.accent,fontWeight:700 }}>{filtered.length}</span> of {VISA_DATA.length} options · Click any card for details
        </div>

        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(310px,1fr))",gap:"1rem",marginBottom:"2rem" }}>
          {filtered.map(v=>(
            <div key={v.country} onClick={()=>setSelected(selected?.country===v.country?null:v)}
              style={{ ...S.card(selected?.country===v.country),cursor:"pointer",border:`${selected?.country===v.country?2:1}px solid ${selected?.country===v.country?C.accentBorder:C.border}` }}
              onMouseEnter={e=>{ if(selected?.country!==v.country){e.currentTarget.style.borderColor=C.borderHover; e.currentTarget.style.background=C.bgCardHover;} }}
              onMouseLeave={e=>{ if(selected?.country!==v.country){e.currentTarget.style.borderColor=C.border; e.currentTarget.style.background=C.bgCard;} }}
            >
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10 }}>
                <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                  <span style={{ fontSize:24 }}>{v.flag}</span>
                  <div>
                    <div style={{ fontWeight:700,fontSize:14,fontFamily:"'Sora',sans-serif" }}>{v.country}</div>
                    <div style={{ fontSize:10,color:C.textDim }}>{v.region}</div>
                  </div>
                </div>
                <span style={S.badge(taxCol(v.taxFree))}>{taxLabel(v.taxFree)}</span>
              </div>
              <div style={{ fontSize:11,color:C.accent,fontWeight:600,marginBottom:10 }}>{v.visaName}</div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:6 }}>
                {[{l:"Min income",v:v.minIncome},{l:"Duration",v:v.duration}].map(s=>(
                  <div key={s.l} style={{ background:"rgba(255,255,255,0.02)",borderRadius:3,padding:"5px 8px" }}>
                    <div style={{ fontSize:9,color:C.textDim,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:2 }}>{s.l}</div>
                    <div style={{ fontSize:11,color:C.text,fontWeight:600 }}>{s.v}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize:10,color:C.textDim,marginTop:10,display:"flex",alignItems:"center",gap:5 }}>
                <span style={{ color:C.accent }}>✓</span> No employer sponsorship required
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <div style={{ ...S.card(true),marginBottom:"2rem" }}>
            <button onClick={()=>setSelected(null)} style={{ position:"absolute",top:16,right:16,...S.btn("ghost","sm"),fontSize:11 }}>✕ Close</button>
            <div style={{ display:"flex",alignItems:"center",gap:14,marginBottom:"1.5rem" }}>
              <span style={{ fontSize:44 }}>{selected.flag}</span>
              <div>
                <h3 style={{ ...S.h3,fontSize:20,margin:0 }}>{selected.country}</h3>
                <div style={{ fontSize:13,color:C.accent,fontWeight:600,marginTop:3 }}>{selected.visaName}</div>
                <div style={{ fontSize:11,color:C.textDim,marginTop:2 }}>{selected.region}</div>
              </div>
              <span style={{ ...S.badge(taxCol(selected.taxFree)),marginLeft:"auto" }}>{taxLabel(selected.taxFree)}</span>
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12,marginBottom:"1.25rem" }}>
              {[
                { label:"Fees",         value:selected.fees },
                { label:"Min Income",   value:selected.minIncome },
                { label:"Duration",     value:selected.duration },
                { label:"Criminal Check",value:selected.criminalCheck?"Required":"Not required" },
                { label:"DTA Available",value:selected.dtaAvailable===true?"✓ Yes":selected.dtaAvailable===false?"✗ No":"Unknown" },
              ].map(f=>(
                <div key={f.label} style={{ ...S.card(),padding:"0.875rem" }}>
                  <div style={{ fontSize:10,fontWeight:700,letterSpacing:"0.8px",textTransform:"uppercase",color:C.accent,marginBottom:5 }}>{f.label}</div>
                  <div style={{ fontSize:13,color:C.text }}>{f.value}</div>
                </div>
              ))}
            </div>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:"1.25rem" }}>
              <div style={{ ...S.card(),padding:"0.875rem" }}>
                <div style={{ fontSize:10,fontWeight:700,letterSpacing:"0.8px",textTransform:"uppercase",color:C.accent,marginBottom:5 }}>Tax Treatment</div>
                <div style={{ fontSize:12,color:C.textMuted }}>{selected.taxNote}</div>
              </div>
              <div style={{ ...S.card(),padding:"0.875rem" }}>
                <div style={{ fontSize:10,fontWeight:700,letterSpacing:"0.8px",textTransform:"uppercase",color:C.accent,marginBottom:5 }}>Work Restrictions</div>
                <div style={{ fontSize:12,color:C.textMuted }}>{selected.workRestriction}</div>
              </div>
            </div>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",borderTop:`1px solid ${C.border}`,paddingTop:"1rem" }}>
              <div style={{ fontSize:10,color:C.textDim,fontStyle:"italic" }}>⚠ KPMG Nov 2024 data. Verify before acting — immigration rules change frequently.</div>
              <button style={S.btn("primary","sm")} onClick={()=>setPage("assessment")}>Run Risk Assessment →</button>
            </div>
          </div>
        )}

        <div style={{ ...S.card(true),textAlign:"center",padding:"2.5rem" }}>
          <h3 style={{ ...S.h3,fontSize:18,marginBottom:10 }}>Visa eligibility is just the first question.</h3>
          <p style={{ fontSize:14,color:C.textMuted,maxWidth:500,margin:"0 auto 1.5rem",lineHeight:1.7 }}>
            Tax exposure, payroll obligations, and work right compliance all need to be assessed for each individual. Hypo does that in 2 minutes.
          </p>
          <div style={{ display:"flex",gap:10,justifyContent:"center" }}>
            <button style={S.btn("primary")} onClick={()=>setPage("assessment")}>Free Risk Assessment →</button>
            <button style={S.btn("outline")} onClick={()=>setPage("pricing")}>Talk to an Advisor</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// HOME PAGE
// ══════════════════════════════════════════════════════════════════════════════
function HomePage({ setPage }) {
  const [email, setEmail] = useState(""); const [subbed, setSubbed] = useState(false);
  const problems = [
    { icon:"💸",title:"Big 4 rates are out of reach",desc:"KPMG and Deloitte charge $300–$500/hr CAD. Most SMBs can't justify that for occasional mobility questions." },
    { icon:"🤷",title:"HR generalists are left to guess",desc:"Without a dedicated mobility specialist, HR teams rely on gut feel or ignore the risk entirely." },
    { icon:"🌐",title:"Remote work created new exposure",desc:"Employees working across borders can silently trigger tax, payroll, and immigration obligations." },
    { icon:"🐢",title:"Traditional consultants are slow",desc:"A compliance review that should take hours can take weeks when routed through large advisory firms." },
  ];
  const services = [
    { icon:"⚡",label:"AI Tool",title:"Remote Work Trip Assessment",desc:"5 risk categories. 50+ countries. Instant answer to 'Can my employee work from abroad?'" },
    { icon:"📊",label:"Software",title:"Compliance Tracking Dashboard",desc:"Track visa expiry, day-counts, and permit status — with automated alerts before thresholds are crossed." },
    { icon:"🔍",label:"Advisory",title:"Mobility Program Development",desc:"Maturity assessment across 8 pillars. Gap analysis. Target Operating Model that scales with your team." },
    { icon:"📋",label:"Advisory",title:"Policy Development",desc:"WFA, LTA, STA, permanent transfer policies — benchmarked against Worldwide ERC and BGRS standards." },
    { icon:"🌐",label:"Advisory",title:"International Remote Work Program",desc:"Built on direct experience designing Sun Life's global remote work program. Country risk tiers, approval workflows, HR processes." },
    { icon:"📝",label:"Tool",title:"Assignee Experience Surveys",desc:"Pre-departure, mid-assignment, repatriation. Find out if your assignments are actually working." },
  ];
  const stats = [
    { value:"10+",label:"Years Big 4 & corporate experience" },
    { value:"45+",label:"Countries in visa tracker" },
    { value:"5",  label:"Risk categories per assessment" },
    { value:"93%",label:"Max savings vs. Big 4 rates" },
  ];
  const howSteps = [
    { n:"01",title:"Run a free assessment",desc:"Answer 5 questions about your employee's cross-border situation. Get an instant risk rating across 5 compliance categories." },
    { n:"02",title:"Review the risk report",desc:"See exactly where the compliance exposure is — corporate tax, personal tax, immigration, payroll, employment law — in plain English." },
    { n:"03",title:"Get the right advice",desc:"From a $75 automated report to a full advisory engagement — choose the level of support your situation requires." },
  ];

  return (
    <div style={{ paddingTop:58 }}>
      {/* Hero */}
      <div style={{ ...S.section, paddingTop:"7rem", paddingBottom:"5rem", textAlign:"center" }}>
        <div style={{ marginBottom:"1.5rem" }}>
          <span style={S.badge("accent")}>✦ Expert Global Mobility · Powered by AI · Ex-KPMG</span>
        </div>
        <h1 style={{ ...S.h1, maxWidth:860, margin:"0 auto 1.25rem" }}>
          Global mobility expertise,<br />
          <span style={{ color:C.accent }}>without the Big 4 price tag</span>
        </h1>
        <p style={{ fontSize:18, color:C.textMuted, maxWidth:560, margin:"0 auto 1rem", lineHeight:1.7, fontWeight:300 }}>
          Hypo is a global mobility consultancy for SMB HR teams — combining certified practitioner expertise with AI tools to make cross-border compliance fast, clear, and affordable.
        </p>
        <p style={{ fontSize:12, color:C.textDim, marginBottom:"2.5rem", letterSpacing:"1px", textTransform:"uppercase" }}>
          GPHR · GMS · Former KPMG Manager · Ex–Sun Life Global Mobility
        </p>
        <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap" }}>
          <button style={S.btn("primary","lg")} onClick={()=>setPage("assessment")}>Try Free Risk Assessment →</button>
          <button style={S.btn("outline","lg")} onClick={()=>setPage("services")}>Explore Services</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ borderTop:`1px solid ${C.border}`,borderBottom:`1px solid ${C.border}`,padding:"1.25rem 2rem",background:C.bgCard }}>
        <div style={{ maxWidth:900,margin:"0 auto",display:"flex",justifyContent:"space-around",flexWrap:"wrap",gap:"1.5rem" }}>
          {stats.map(s=>(
            <div key={s.value} style={{ textAlign:"center" }}>
              <div style={{ fontSize:30,fontFamily:"'Sora',sans-serif",fontWeight:800,color:C.accent,letterSpacing:"-1.5px",lineHeight:1 }}>{s.value}</div>
              <div style={{ fontSize:11,color:C.textMuted,marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Problem */}
      <div style={S.section}>
        <div style={{ textAlign:"center",marginBottom:"3rem" }}>
          <span style={S.eyebrow}>The Problem</span>
          <h2 style={{ ...S.h2,maxWidth:700,margin:"0 auto" }}>Most SMBs are flying blind on global mobility</h2>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:"1rem" }}>
          {problems.map(p=>(
            <div key={p.title} style={{ ...S.card(),padding:"1.25rem 1.5rem" }}>
              <div style={{ fontSize:24,marginBottom:10 }}>{p.icon}</div>
              <h3 style={{ ...S.h3,fontSize:15,marginBottom:8 }}>{p.title}</h3>
              <p style={{ fontSize:13,color:C.textMuted,lineHeight:1.7,margin:0 }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ ...S.section,paddingTop:"2rem" }}>
        <div style={{ textAlign:"center",marginBottom:"3rem" }}>
          <span style={S.eyebrow}>How It Works</span>
          <h2 style={{ ...S.h2,maxWidth:600,margin:"0 auto" }}>From question to answer in minutes</h2>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:"1rem" }}>
          {howSteps.map(s=>(
            <div key={s.n} style={{ ...S.card(),padding:"1.5rem" }}>
              <div style={{ fontFamily:"'Sora',sans-serif",fontSize:40,fontWeight:800,color:C.accentBorder,letterSpacing:"-2px",lineHeight:1,marginBottom:16 }}>{s.n}</div>
              <h3 style={{ ...S.h3,fontSize:16,marginBottom:8 }}>{s.title}</h3>
              <p style={{ fontSize:13,color:C.textMuted,lineHeight:1.7,margin:0 }}>{s.desc}</p>
            </div>
          ))}
        </div>
        <div style={{ textAlign:"center",marginTop:"2rem" }}>
          <button style={S.btn("primary","lg")} onClick={()=>setPage("assessment")}>Run Free Assessment →</button>
        </div>
      </div>

      {/* Services */}
      <div style={{ ...S.section,paddingTop:"2rem" }}>
        <div style={{ textAlign:"center",marginBottom:"3rem" }}>
          <span style={S.eyebrow}>Services</span>
          <h2 style={{ ...S.h2,maxWidth:660,margin:"0 auto 1rem" }}>Expert advice + AI tools in one place</h2>
          <p style={{ fontSize:15,color:C.textMuted,maxWidth:520,margin:"0 auto" }}>Practitioner-grade consulting with purpose-built AI tools — so you get the right answer fast, at a fraction of traditional advisory costs.</p>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))",gap:"1rem" }}>
          {services.map(s=>(
            <div key={s.title} style={{ ...S.card() }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.accentBorder;e.currentTarget.style.background=C.bgCardHover;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.bgCard;}}>
              <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:12 }}>
                <span style={{ fontSize:20 }}>{s.icon}</span>
                <span style={S.badge(s.label==="AI Tool"?"accent":s.label==="Software"?"amber":"default")}>{s.label}</span>
              </div>
              <h3 style={{ ...S.h3,fontSize:14,marginBottom:8 }}>{s.title}</h3>
              <p style={{ fontSize:12,color:C.textMuted,lineHeight:1.7,margin:0 }}>{s.desc}</p>
            </div>
          ))}
        </div>
        <div style={{ textAlign:"center",marginTop:"2rem" }}>
          <button style={S.btn("outline")} onClick={()=>setPage("services")}>View full service details →</button>
        </div>
      </div>

      {/* Newsletter */}
      <div style={{ padding:"3rem 2rem" }}>
        <div style={{ maxWidth:600,margin:"0 auto",textAlign:"center",...S.card(),padding:"2.5rem" }}>
          <span style={S.eyebrow}>Free Weekly Newsletter</span>
          <h3 style={{ ...S.h3,fontSize:20,marginBottom:10 }}>Global Mobility in 5 Minutes</h3>
          <p style={{ fontSize:13,color:C.textMuted,lineHeight:1.7,marginBottom:"1.5rem" }}>
            Immigration changes, tax updates, practical guidance — curated weekly for HR teams who need to stay current without becoming global mobility specialists.
          </p>
          {subbed ? (
            <span style={{ ...S.badge("green"),fontSize:13,padding:"10px 20px",borderRadius:3,display:"inline-flex" }}>✓ You're subscribed — welcome</span>
          ) : (
            <div style={{ display:"flex",gap:8 }}>
              <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="your@company.com" style={{ ...S.input,flex:1 }} />
              <button style={S.btn("primary")} onClick={()=>email&&setSubbed(true)}>Subscribe</button>
            </div>
          )}
        </div>
      </div>

      {/* CTA */}
      <div style={{ ...S.section,textAlign:"center",paddingTop:"2rem" }}>
        <h2 style={{ ...S.h2,fontSize:"clamp(1.6rem,3.5vw,2.6rem)",marginBottom:"1rem" }}>Stop paying Big 4 rates for questions with known answers</h2>
        <p style={{ fontSize:15,color:C.textMuted,maxWidth:460,margin:"0 auto 2rem",lineHeight:1.7 }}>One risk assessment report from a Big 4 firm costs $1,000+. Hypo delivers the same answer in minutes, for a fraction of the cost.</p>
        <div style={{ display:"flex",gap:10,justifyContent:"center" }}>
          <button style={S.btn("primary","lg")} onClick={()=>setPage("assessment")}>Run Free Assessment →</button>
          <button style={S.btn("outline","lg")} onClick={()=>setPage("pricing")}>See Pricing</button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SERVICES PAGE
// ══════════════════════════════════════════════════════════════════════════════
function ServicesPage({ setPage }) {
  const services = [
    { number:"01",label:"Advisory",title:"Global Mobility Program Development",tagline:"Know where you stand. Build what you need.",desc:"Most SMBs discover their mobility program is reactive, inconsistent, and undocumented — usually after a compliance incident. Hypo conducts a structured maturity assessment across 8 key mobility pillars and builds a prioritised roadmap for improvement.",deliverables:["Mobility Health Check across 8 pillars","Gap analysis and maturity scorecard","Target Operating Model design","Prioritised change roadmap"],price:"From CAD $5,000",time:"2–4 weeks" },
    { number:"02",label:"Advisory",title:"Global Mobility Policy Development",tagline:"Policies your employees will actually understand.",desc:"Off-the-shelf templates don't account for your company's risk tolerance, entity structure, or workforce profile. Hypo drafts and benchmarks mobility policies against Worldwide ERC and BGRS standards.",deliverables:["Long-term & short-term assignment policies","Permanent transfer & local-plus frameworks","Work-from-anywhere policy","Benchmarking against industry practices"],price:"From CAD $2,500",time:"1–3 weeks" },
    { number:"03",label:"Advisory",title:"International Remote Work Program Design",tagline:"Give employees flexibility. Keep the company protected.",desc:"Hypo builds an end-to-end program covering eligibility rules, country risk tiers, approval workflows, tax triggers, and HR processes. Based on direct experience building Sun Life's global remote work program.",deliverables:["Country risk classification matrix","Employee eligibility & approval process","Policy and manager guidance documents","Workday / HRIS workflow design"],price:"From CAD $3,500",time:"2–5 weeks" },
    { number:"04",label:"AI Tool · Free to try",title:"Remote Work Trip Assessment",tagline:"Answer 'Can my employee work from abroad?' in 2 minutes.",desc:"Powered by AI, the Remote Work Trip Assessment evaluates any cross-border work scenario against 5 compliance categories. Outputs a risk rating, plain-English summary, and recommended actions.",deliverables:["5-category risk rating (Low / Medium / High)","Plain-English compliance summary","Recommended next steps","50+ countries at launch"],price:"CAD $75 basic · $150 full",time:"Instant" },
    { number:"05",label:"Software · In Development",title:"Remote Work & Immigration Tracking",tagline:"Never lose track of who is working from where.",desc:"A compliance dashboard for tracking active remote work trips, work permit holders, and visa expiry dates. Configurable alerts ensure HR teams receive reminders before thresholds are crossed.",deliverables:["Trip logging & approval workflow","Work permit & visa expiry tracking","Automated compliance reminders","Manager and HR dashboard"],price:"CAD $299–$799/mo",time:"Launch: Q3 2025" },
    { number:"06",label:"Tool",title:"Assignee Experience Surveys",tagline:"Find out if your assignments are actually working.",desc:"International assignments fail at 3x the rate of domestic roles — often due to unreported dissatisfaction. Hypo's surveys measure employee experience at pre-departure, mid-assignment, and repatriation stages.",deliverables:["Pre-departure, mid-assignment, and repatriation surveys","Vendor performance ratings","Anonymised insight report","Benchmarked recommendations"],price:"CAD $500 basic · $1,500 in-depth",time:"1–2 weeks per cycle" },
  ];
  return (
    <div style={{ paddingTop:58 }}>
      <div style={{ ...S.section,paddingTop:"5rem",paddingBottom:"3rem",textAlign:"center" }}>
        <span style={S.eyebrow}>Services</span>
        <h2 style={{ ...S.h2,marginBottom:"1rem" }}>Expert mobility advisory.<br/>AI-powered tools.</h2>
        <p style={{ fontSize:15,color:C.textMuted,maxWidth:520,margin:"0 auto" }}>Whether you need a one-off compliance check or a full program overhaul — Hypo has a service that fits your stage and budget.</p>
      </div>
      <div style={{ maxWidth:960,margin:"0 auto",padding:"0 2rem 5rem" }}>
        {services.map(s=>(
          <div key={s.number} style={{ ...S.card(s.label.includes("AI")||s.label.includes("Free")),marginBottom:"1.5rem" }}>
            <div style={{ display:"flex",gap:"2rem",alignItems:"flex-start",flexWrap:"wrap" }}>
              <div style={{ flexShrink:0 }}>
                <div style={{ fontFamily:"'Sora',sans-serif",fontSize:40,fontWeight:800,color:C.accentBorder,lineHeight:1,letterSpacing:"-2px" }}>{s.number}</div>
              </div>
              <div style={{ flex:1,minWidth:260 }}>
                <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:10,flexWrap:"wrap" }}>
                  <span style={S.badge(s.label.includes("AI")||s.label.includes("Free")?"accent":s.label.includes("Software")?"amber":"default")}>{s.label}</span>
                </div>
                <h3 style={{ ...S.h3,fontSize:18,marginBottom:5 }}>{s.title}</h3>
                <div style={{ fontSize:13,color:C.accent,fontWeight:600,marginBottom:10 }}>{s.tagline}</div>
                <p style={{ fontSize:13,color:C.textMuted,lineHeight:1.7,marginBottom:"1rem" }}>{s.desc}</p>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.5rem" }}>
                  {s.deliverables.map(d=>(
                    <div key={d} style={{ display:"flex",gap:8,fontSize:12,color:C.textMuted }}>
                      <span style={{ color:C.accent,flexShrink:0 }}>→</span>{d}
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ flexShrink:0,textAlign:"right",minWidth:160 }}>
                <div style={{ fontSize:15,fontWeight:700,color:C.text,fontFamily:"'Sora',sans-serif",marginBottom:4 }}>{s.price}</div>
                <div style={{ fontSize:12,color:C.textDim }}>{s.time}</div>
                <button style={{ ...S.btn(s.label.includes("AI")||s.label.includes("Free")?"primary":"outline","sm"),marginTop:12 }}
                  onClick={()=>s.label.includes("AI")||s.label.includes("Free")?setPage("assessment"):setPage("pricing")}>
                  {s.label.includes("AI")||s.label.includes("Free")?"Try Free →":"Enquire →"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PRICING PAGE
// ══════════════════════════════════════════════════════════════════════════════
function PricingPage({ setPage }) {
  const [billing, setBilling] = useState("monthly");
  const tiers = [
    { name:"Pay-per-use",price:"Free–$150",period:"per report",desc:"For occasional assessments with no ongoing need.",features:["Free risk assessment preview","$75 CAD basic report","$150 CAD full report","Plain-English risk summary","AI-generated recommendations"],cta:"Try Free →",primary:false,action:"assessment" },
    { name:"Starter",price:billing==="annual"?"$239":"-$299-",period:"/month CAD",annualNote:billing==="annual"?"Billed annually (save 20%)":"",desc:"For HR teams tracking up to 10 employees.",features:["Everything in Pay-per-use","Up to 10 tracked employees","Visa expiry alerts","Day-count tracker","Canadian immigration module","Basic reporting"],cta:"Start Free Trial →",primary:true,action:"login" },
    { name:"Growth",price:billing==="annual"?"$639":"-$799-",period:"/month CAD",annualNote:billing==="annual"?"Billed annually (save 20%)":"",desc:"For teams with an active global mobility program.",features:["Everything in Starter","Up to 50 tracked employees","Full dashboard + analytics","HR and employee portals","Policy generator (AI-powered)","Priority support","Quarterly advisor check-in"],cta:"Start Free Trial →",primary:false,action:"login" },
  ];
  const advisory = [
    { title:"Project Advisory",items:["Policy Development — from $2,500","Program Design — from $3,500","Health Check — from $5,000","Assignee Surveys — from $500"] },
    { title:"Monthly Retainer",items:["Starter Retainer — $1,500/mo","Growth Retainer — $2,500/mo","Full Advisory — $4,000/mo","CERC-credentialed practitioner access"] },
  ];
  const compare = [
    { item:"Remote Work Risk Assessment",hypo:"$75–150",big4:"$1,000–2,500",saving:"93%" },
    { item:"Policy Development",hypo:"from $2,500",big4:"$8,000–20,000",saving:"75%" },
    { item:"Program Health Check",hypo:"from $5,000",big4:"$30,000–80,000",saving:"85%" },
    { item:"Monthly Retainer",hypo:"$1,500–4,000",big4:"$6,000–15,000",saving:"70%" },
  ];
  return (
    <div style={{ paddingTop:58 }}>
      <div style={{ ...S.section,paddingTop:"5rem",paddingBottom:"3rem",textAlign:"center" }}>
        <span style={S.eyebrow}>Pricing</span>
        <h2 style={{ ...S.h2,marginBottom:"1rem" }}>Expert-grade mobility.<br/>Startup-friendly pricing.</h2>
        <p style={{ fontSize:15,color:C.textMuted,maxWidth:500,margin:"0 auto 1.5rem",lineHeight:1.7 }}>Hypo delivers 70–93% cost savings versus Big 4 advisory firms — without compromising on practitioner expertise or compliance accuracy.</p>
        <div style={{ display:"flex",gap:4,justifyContent:"center",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:4,padding:4,width:"fit-content",margin:"0 auto" }}>
          {["monthly","annual"].map(b=>(
            <button key={b} onClick={()=>setBilling(b)} style={{ padding:"7px 20px",borderRadius:2,border:"none",background:billing===b?C.accent:"transparent",color:billing===b?"#0B0B0B":C.textMuted,fontSize:12,fontWeight:700,cursor:"pointer",textTransform:"capitalize",letterSpacing:"0.5px" }}>{b}{b==="annual"?" (save 20%)":""}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth:1100,margin:"0 auto",padding:"0 2rem 3rem",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:"1rem" }}>
        {tiers.map(t=>(
          <div key={t.name} style={{ ...S.card(t.primary),padding:"2rem" }}>
            {t.primary&&<div style={{ ...S.badge("accent"),marginBottom:12 }}>Most Popular</div>}
            <div style={{ fontFamily:"'Sora',sans-serif",fontSize:17,fontWeight:800,marginBottom:6 }}>{t.name}</div>
            <div style={{ display:"flex",alignItems:"baseline",gap:4,marginBottom:4 }}>
              <span style={{ fontFamily:"'Sora',sans-serif",fontSize:28,fontWeight:800,color:C.accent,letterSpacing:"-1px" }}>{t.price.replace(/-/g,"")}</span>
              <span style={{ fontSize:12,color:C.textDim }}>{t.period}</span>
            </div>
            {t.annualNote&&<div style={{ fontSize:11,color:C.accent,marginBottom:8 }}>{t.annualNote}</div>}
            <p style={{ fontSize:12,color:C.textMuted,lineHeight:1.6,marginBottom:"1.25rem" }}>{t.desc}</p>
            <div style={{ display:"flex",flexDirection:"column",gap:8,marginBottom:"1.5rem" }}>
              {t.features.map(f=>(
                <div key={f} style={{ display:"flex",gap:8,fontSize:12,color:C.textMuted,alignItems:"flex-start" }}>
                  <span style={{ color:C.accent,flexShrink:0,marginTop:1 }}>✓</span>{f}
                </div>
              ))}
            </div>
            <button style={{ ...S.btn(t.primary?"primary":"outline"),width:"100%" }} onClick={()=>setPage(t.action)}>
              {t.cta}
            </button>
          </div>
        ))}
      </div>

      {/* Advisory */}
      <div style={{ maxWidth:1100,margin:"0 auto",padding:"0 2rem 3rem" }}>
        <div style={{ ...S.card(),padding:"2rem" }}>
          <div style={{ marginBottom:"1.5rem" }}>
            <span style={S.eyebrow}>Advisory Services</span>
            <h3 style={{ ...S.h3,fontSize:18 }}>Need practitioner-level guidance?</h3>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:"2rem" }}>
            {advisory.map(a=>(
              <div key={a.title}>
                <div style={{ fontWeight:700,fontSize:14,color:C.text,marginBottom:12,fontFamily:"'Sora',sans-serif" }}>{a.title}</div>
                {a.items.map(i=>(
                  <div key={i} style={{ display:"flex",gap:8,fontSize:13,color:C.textMuted,marginBottom:8 }}>
                    <span style={{ color:C.accent,flexShrink:0 }}>→</span>{i}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <button style={{ ...S.btn("primary","sm"),marginTop:"1.5rem" }}>Enquire about Advisory →</button>
        </div>
      </div>

      {/* Comparison */}
      <div style={{ maxWidth:800,margin:"0 auto",padding:"0 2rem 5rem" }}>
        <div style={{ textAlign:"center",marginBottom:"2rem" }}>
          <span style={S.eyebrow}>How We Compare</span>
          <h3 style={{ ...S.h3,fontSize:18 }}>Hypo vs. Big 4 Advisory</h3>
        </div>
        <div style={{ ...S.card(),padding:0,overflow:"hidden" }}>
          <table style={{ width:"100%",borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ borderBottom:`1px solid ${C.border}` }}>
                {["Service","Hypo","Big 4 (est.)","Saving"].map(h=>(
                  <th key={h} style={{ textAlign:"left",padding:"10px 16px",fontSize:11,fontWeight:700,color:C.textDim,letterSpacing:"0.8px",textTransform:"uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compare.map((r,i)=>(
                <tr key={i} style={{ borderBottom:`1px solid ${C.border}` }}>
                  <td style={{ padding:"12px 16px",fontSize:13,color:C.textMuted }}>{r.item}</td>
                  <td style={{ padding:"12px 16px",fontSize:13,fontWeight:700,color:C.accent,fontFamily:"'Sora',sans-serif" }}>{r.hypo}</td>
                  <td style={{ padding:"12px 16px",fontSize:13,color:C.textDim }}>{r.big4}</td>
                  <td style={{ padding:"12px 16px" }}><span style={S.badge("green")}>{r.saving}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ fontSize:11,color:C.textDim,marginTop:10,textAlign:"center" }}>Estimates based on publicly available rate data and industry benchmarks. Actual Big 4 fees vary.</div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ABOUT PAGE
// ══════════════════════════════════════════════════════════════════════════════
function AboutPage({ setPage }) {
  const timeline = [
    { year:"2015–2017",role:"Global Mobility Consultant, DXC / Luxoft",desc:"Started in global mobility consulting supporting enterprise technology clients." },
    { year:"2017–2022",role:"Manager, KPMG Global Mobility Services",desc:"Led complex cross-border mobility programs for multinational clients across financial services, tech, and professional services. Advised on immigration, tax, and policy across 40+ countries." },
    { year:"2022–2024",role:"Senior Consultant, Global Mobility — Sun Life",desc:"Built Sun Life's global remote work program from the ground up. Designed country risk framework, policy, approval workflow, and HRIS integration." },
    { year:"2025",role:"Founder, Hypo Global Mobility",desc:"Founded Hypo to bring Big 4-grade global mobility expertise to the companies that need it most — SMBs without dedicated mobility functions." },
  ];
  const creds = ["GPHR (Global Professional in Human Resources)","GMS (Global Mobility Specialist)","MSc Human Resource Management — Distinction, Kingston University London","Prosci Change Management Certified","CERC (Canadian Employee Relocation Council) — Active Member and Contributing Panellist"];
  return (
    <div style={{ paddingTop:58 }}>
      <div style={{ ...S.section,paddingTop:"5rem",paddingBottom:"2rem" }}>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"4rem",alignItems:"start",flexWrap:"wrap" }}>
          <div>
            <span style={S.eyebrow}>About Hypo</span>
            <h2 style={{ ...S.h2,fontSize:"clamp(1.8rem,4vw,2.8rem)",marginBottom:"1.5rem" }}>Built by a practitioner who knows what good looks like</h2>
            <p style={{ fontSize:15,color:C.textMuted,lineHeight:1.8,marginBottom:"1rem" }}>
              Hypo was founded after years of watching SMB companies navigate global mobility with no real support — paying Big 4 rates they couldn't afford, or ignoring the risk entirely and hoping nothing went wrong.
            </p>
            <p style={{ fontSize:15,color:C.textMuted,lineHeight:1.8,marginBottom:"1.5rem" }}>
              The tools and frameworks that Big 4 firms charge tens of thousands for are the same ones that Hypo has built directly into the platform. The only difference is who can afford access.
            </p>
            <div style={{ display:"flex",gap:10,flexWrap:"wrap" }}>
              <button style={S.btn("primary")} onClick={()=>setPage("assessment")}>Run Free Assessment →</button>
              <button style={S.btn("outline")} onClick={()=>setPage("pricing")}>View Pricing</button>
            </div>
          </div>

          <div>
            <div style={{ ...S.card(true),marginBottom:"1rem" }}>
              <div style={{ fontSize:14,fontWeight:700,fontFamily:"'Sora',sans-serif",marginBottom:16 }}>Certifications & Credentials</div>
              {creds.map(c=>(
                <div key={c} style={{ display:"flex",gap:10,fontSize:12,color:C.textMuted,marginBottom:10,alignItems:"flex-start" }}>
                  <span style={{ color:C.accent,flexShrink:0 }}>✓</span>{c}
                </div>
              ))}
            </div>
            <div style={S.card()}>
              <div style={{ fontSize:14,fontWeight:700,fontFamily:"'Sora',sans-serif",marginBottom:12 }}>CERC Community</div>
              <p style={{ fontSize:12,color:C.textMuted,lineHeight:1.7 }}>
                Active member and contributing panellist at the Canadian Employee Relocation Council — the professional association for global mobility practitioners in Canada.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ maxWidth:800,margin:"0 auto",padding:"3rem 2rem 5rem" }}>
        <span style={S.eyebrow}>Career Timeline</span>
        <div style={{ display:"flex",flexDirection:"column",gap:0 }}>
          {timeline.map((t,i)=>(
            <div key={i} style={{ display:"flex",gap:"2rem",paddingBottom:i<timeline.length-1?"2rem":"0" }}>
              <div style={{ flexShrink:0,width:120,textAlign:"right" }}>
                <div style={{ fontSize:11,fontWeight:700,color:C.accent,letterSpacing:"0.5px" }}>{t.year}</div>
              </div>
              <div style={{ borderLeft:`1px solid ${C.border}`,paddingLeft:"2rem",flex:1 }}>
                <div style={{ width:8,height:8,borderRadius:1,background:C.accent,marginLeft:"-2.25rem",marginBottom:12,flexShrink:0 }} />
                <div style={{ fontSize:14,fontWeight:700,color:C.text,marginBottom:6 }}>{t.role}</div>
                <div style={{ fontSize:13,color:C.textMuted,lineHeight:1.7 }}>{t.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// FOOTER
// ══════════════════════════════════════════════════════════════════════════════
function Footer({ setPage }) {
  return (
    <footer style={{ borderTop:`1px solid ${C.border}`,padding:"2.5rem 2rem",position:"relative",zIndex:1 }}>
      <div style={{ maxWidth:1180,margin:"0 auto",display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:"2rem" }}>
        <div>
          <div style={{ fontFamily:"'Sora',sans-serif",fontSize:22,fontWeight:800,color:C.accent,letterSpacing:"-1px",marginBottom:6 }}>hypo</div>
          <div style={{ fontSize:11,color:C.textDim,lineHeight:1.8 }}>GPHR · GMS · Former KPMG · Sun Life<br/>CERC Member · Toronto, ON</div>
        </div>
        <div style={{ display:"flex",gap:"3rem",flexWrap:"wrap" }}>
          <div>
            <div style={{ fontSize:10,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",color:C.textDim,marginBottom:12 }}>Tools</div>
            {[["assessment","Risk Assessment"],["visas","Visa Tracker"],["dta","DTA Lookup"]].map(([p,l])=>(
              <div key={p} onClick={()=>setPage(p)} style={{ fontSize:13,color:C.textMuted,cursor:"pointer",marginBottom:8 }}>{l}</div>
            ))}
          </div>
          <div>
            <div style={{ fontSize:10,fontWeight:700,letterSpacing:"2px",textTransform:"uppercase",color:C.textDim,marginBottom:12 }}>Company</div>
            {[["services","Services"],["pricing","Pricing"],["about","About"]].map(([p,l])=>(
              <div key={p} onClick={()=>setPage(p)} style={{ fontSize:13,color:C.textMuted,cursor:"pointer",marginBottom:8 }}>{l}</div>
            ))}
          </div>
        </div>
        <div style={{ fontSize:11,color:C.textDim,textAlign:"right" }}>
          © 2025 Hypo Global Mobility<br/>
          <a href="mailto:hello@hypo.ca" style={{ color:C.accent,textDecoration:"none" }}>hello@hypo.ca</a>
        </div>
      </div>
    </footer>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ══════════════════════════════════════════════════════════════════════════════
export default function HypoApp() {
  const [page,    setPage]  = useState("home");
  const [user,    setUser]  = useState(null);
  const [authMode,setAuth]  = useState(null); // "login" | "signup" | null
  const [appView, setAppViewRaw] = useState("hr-dash");

  const nav = (p) => { setPage(p); setAuth(null); window.scrollTo({top:0,behavior:"smooth"}); };

  const setAppView = (v) => {
    setAppViewRaw(v);
    if(v==="assessment"){ setPage("assessment"); return; }
    setPage("app");
  };

  const handleLogin = (u) => {
    setUser(u);
    setAuth(null);
    setPage("app");
    setAppViewRaw(u.role==="employee"?"employee-dash":"hr-dash");
  };

  const handleLogout = () => {
    setUser(null);
    setPage("home");
  };

  const isApp = page==="app" && user;

  return (
    <>
      <FontLoader />
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0B0B0B; overflow-x: hidden; }
        input, select, textarea { font-family: 'Inter', 'Helvetica Neue', sans-serif; }
        input:focus, select:focus, textarea:focus { border-color: rgba(238,255,45,0.35) !important; outline: none; box-shadow: 0 0 0 2px rgba(238,255,45,0.06); }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        button:hover { opacity: 0.88; } button:active { transform: scale(0.98); }
        button:disabled { opacity: 0.38 !important; cursor: not-allowed !important; }
        select option { background: #111111; color: #fff; }
        ::placeholder { color: #52525B; }
        a { color: inherit; }
      `}</style>

      <div style={S.app}>
        {!isApp && <GridBg />}

        {/* NAV */}
        {isApp ? (
          <AppNav user={user} onLogout={handleLogout} setAppView={setAppView} />
        ) : (
          <PublicNav page={page} setPage={nav} user={user} onLogin={(mode)=>{ setAuth(mode); setPage("auth"); }} />
        )}

        {/* CONTENT */}
        <div style={{ position:"relative", zIndex:1, paddingTop: isApp ? 58 : 0 }}>
          {/* Public pages */}
          {!isApp && page==="home"        && <HomePage       setPage={nav} />}
          {!isApp && page==="services"    && <ServicesPage   setPage={nav} />}
          {!isApp && page==="visas"       && <VisaTrackerPage setPage={nav} />}
          {!isApp && page==="dta"         && <DTATracker />}
          {!isApp && page==="pricing"     && <PricingPage    setPage={nav} />}
          {!isApp && page==="about"       && <AboutPage      setPage={nav} />}
          {!isApp && page==="assessment"  && <AssessmentTool setPage={nav} />}
          {!isApp && page==="auth"        && <AuthPage mode={authMode} onSuccess={handleLogin} setPage={nav} />}

          {/* Authenticated app */}
          {isApp && appView==="hr-dash"       && user.role!=="employee" && <HRDashboard user={user} setAppView={setAppView} />}
          {isApp && appView==="employee-dash" && <EmployeeDashboard user={user} />}
          {isApp && appView==="hr-dash"       && user.role==="employee" && <EmployeeDashboard user={user} />}
          {isApp && page==="assessment"       && <AssessmentTool setPage={nav} />}
        </div>

        {/* FOOTER — only on public pages */}
        {!isApp && page!=="auth" && <Footer setPage={nav} />}
      </div>
    </>
  );
}
