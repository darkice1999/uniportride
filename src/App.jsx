import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   UNI RIDE · Apple Design Language · Fully Responsive
   Works on real phones, tablets, and desktop browsers
   SF Pro font stack · iOS system colors · Frosted glass
───────────────────────────────────────────────────────────────────────────── */

const C = {
  blue:      "#007AFF",
  blueDark:  "#0056CC",
  blueGlass: "rgba(0,122,255,0.12)",
  blueXL:    "#E8F2FF",
  green:     "#34C759",
  red:       "#FF3B30",
  amber:     "#FF9500",
  purple:    "#AF52DE",
  bg:        "#F2F2F7",
  card:      "#FFFFFF",
  label:     "#000000",
  label2:    "#3C3C43",
  label3:    "rgba(60,60,67,0.6)",
  sep:       "rgba(60,60,67,0.12)",
  fill:      "rgba(120,120,128,0.08)",
  fill2:     "rgba(120,120,128,0.16)",
  glass:     "rgba(255,255,255,0.78)",
};

const FONT = `"SF Pro Display",-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif`;

const LOCATIONS = [
  "Current Location","Faculty of Law","Computer Science","Love Garden",
  "ICTC","Fine Art","Library","Delta Park","Choba Gate",
  "Abuja Hostel","ETF Hall","Engineering Faculty","Senate Building",
];

const DRIVERS_DATA = [
  { id:1, name:"Emeka Okafor",   plate:"PHC-234", rating:4.8, rides:142, online:true  },
  { id:2, name:"John Peter",     plate:"PHC-102", rating:4.6, rides:98,  online:true  },
  { id:3, name:"Chinedu Obi",    plate:"PHC-321", rating:4.9, rides:203, online:false },
  { id:4, name:"Ifeanyi Eze",    plate:"PHC-415", rating:4.7, rides:87,  online:true  },
  { id:5, name:"Blessing Nwosu", plate:"PHC-556", rating:4.5, rides:61,  online:false },
];

const RIDES_DATA = [
  { id:"R-001", student:"Justice Fejiro",  driver:"Emeka Okafor", from:"Choba Gate",   to:"Faculty of Law",     fare:300, status:"completed" },
  { id:"R-002", student:"Austine Yan",   driver:"John Peter",   from:"Library",      to:"ICTC",               fare:200, status:"ongoing"   },
  { id:"R-003", student:"David Newton",   driver:"Chinedu Obi",  from:"Love Garden",  to:"Delta Park",         fare:250, status:"pending"   },
  { id:"R-004", student:"Timi Eze",    driver:"Ifeanyi Eze",  from:"ETF Hall",     to:"Computer Science",   fare:150, status:"completed" },
  { id:"R-005", student:"Gabriel Bello",      driver:"—",            from:"Abuja Hostel", to:"Engineering Faculty",fare:200, status:"cancelled" },
];

const STATUS_COLOR = { completed:C.green, ongoing:C.blue, pending:C.amber, cancelled:C.red };

/* ── Global styles injected once ─────────────────────────────────────────── */
const GLOBAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { font-size: 16px; -webkit-text-size-adjust: 100%; }
  body {
    font-family: ${FONT};
    background: ${C.bg};
    -webkit-font-smoothing: antialiased;
    overscroll-behavior: none;
  }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-thumb { background: rgba(0,0,0,.15); border-radius: 2px; }
  input, select, button { font-family: inherit; }
  select { -webkit-appearance: none; appearance: none; }
  button { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }

  @keyframes fadeUp   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes ripple   { 0%{transform:scale(1);opacity:.5} 100%{transform:scale(2.4);opacity:0} }
  @keyframes progress { 0%{transform:translateX(-100%)} 100%{transform:translateX(400%)} }
  @keyframes sheetUp  { from{transform:translateY(100%)} to{transform:translateY(0)} }
  @keyframes popIn    { 0%{transform:scale(.5);opacity:0} 70%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }
  @keyframes spin     { to{transform:rotate(360deg)} }

  .fade-up  { animation: fadeUp  .35s cubic-bezier(.4,0,.2,1) both; }
  .fade-in  { animation: fadeIn  .25s ease both; }
  .pop-in   { animation: popIn   .4s cubic-bezier(.34,1.56,.64,1) both; }

  /* Safe area support for notched phones */
  .safe-bottom { padding-bottom: env(safe-area-inset-bottom, 16px); }
  .safe-top    { padding-top: env(safe-area-inset-top, 0px); }

  /* Touch feedback */
  .pressable:active { opacity: .65; transform: scale(.97); transition: all .1s; }

  /* Table scroll on mobile */
  .table-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }

  /* Responsive grid helpers */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
  @media(max-width:900px)  { .grid-4 { grid-template-columns: 1fr 1fr; } }
  @media(max-width:480px)  { .grid-2 { grid-template-columns: 1fr 1fr; } }

  /* Admin sidebar collapse on mobile */
  @media(max-width:768px) {
    .admin-sidebar { display: none !important; }
    .admin-sidebar.open { display: flex !important; position: fixed; inset: 0; z-index: 200; width: 260px; }
  }
`;

/* ── Primitives ──────────────────────────────────────────────────────────── */

function Btn({ children, onClick, variant="primary", full, sm, icon, style:sx={} }) {
  const h = sm ? 38 : 50;
  const fs = sm ? 14 : 17;
  const map = {
    primary:   { bg:`linear-gradient(180deg,#1A8CFF,${C.blue})`, color:"#fff",   shadow:`0 4px 18px ${C.blue}44` },
    green:     { bg:`linear-gradient(180deg,#3DD668,${C.green})`, color:"#fff",  shadow:`0 4px 18px ${C.green}44` },
    secondary: { bg:C.fill2,        color:C.blue,  shadow:"none" },
    ghost:     { bg:"transparent",  color:C.blue,  shadow:"none", border:`1px solid ${C.sep}` },
    danger:    { bg:`${C.red}18`,   color:C.red,   shadow:"none" },
    dark:      { bg:"rgba(0,0,0,.82)", color:"#fff", shadow:"0 4px 18px rgba(0,0,0,.3)" },
  };
  const v = map[variant] || map.primary;
  return (
    <button className="pressable" onClick={onClick} style={{
      display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6,
      height:h, padding:`0 ${sm?14:22}px`,
      width: full ? "100%" : "auto",
      minWidth: sm ? 0 : 80,
      background:v.bg, color:v.color,
      border: v.border||"none", borderRadius:h/2,
      fontSize:fs, fontWeight:600, letterSpacing:-.2,
      cursor:"pointer", boxShadow:v.shadow,
      transition:"opacity .15s, transform .15s",
      flexShrink:0,
      ...sx,
    }}>
      {icon && <span style={{fontSize:sm?14:18}}>{icon}</span>}
      {children}
    </button>
  );
}

function Card({ children, style:sx={}, onClick, glass }) {
  return (
    <div onClick={onClick} style={{
      background: glass ? C.glass : C.card,
      backdropFilter: glass ? "blur(20px) saturate(180%)" : "none",
      WebkitBackdropFilter: glass ? "blur(20px) saturate(180%)" : "none",
      borderRadius:20,
      border:`0.5px solid rgba(255,255,255,0.9)`,
      boxShadow:"0 2px 16px rgba(0,0,0,.06), 0 0 0 0.5px rgba(0,0,0,.04)",
      ...sx, cursor:onClick?"pointer":"default",
    }}>{children}</div>
  );
}

function Input({ placeholder, type="text", value, onChange }) {
  const [focus, setFocus] = useState(false);
  return (
    <input
      placeholder={placeholder} type={type}
      value={value} onChange={onChange}
      onFocus={()=>setFocus(true)} onBlur={()=>setFocus(false)}
      style={{
        width:"100%", height:50, padding:"0 16px",
        background: focus ? C.fill2 : C.fill,
        border: focus ? `1.5px solid ${C.blue}` : "1.5px solid transparent",
        borderRadius:13, fontSize:16,
        color:C.label, outline:"none",
        transition:"all .18s",
      }}
    />
  );
}

function Select({ value, onChange, options, placeholder }) {
  return (
    <div style={{ position:"relative", width:"100%" }}>
      <select value={value} onChange={onChange} style={{
        width:"100%", height:50, padding:"0 38px 0 16px",
        background:C.fill, border:"1.5px solid transparent",
        borderRadius:13, fontSize:16,
        color: value ? C.label : C.label3,
        cursor:"pointer", outline:"none",
      }}>
        <option value="" disabled>{placeholder}</option>
        {options.map(o=><option key={o} value={o}>{o}</option>)}
      </select>
      <span style={{ position:"absolute", right:14, top:"50%", transform:"translateY(-50%)", color:C.label3, fontSize:11, pointerEvents:"none" }}>▼</span>
    </div>
  );
}

function Chip({ children, color=C.blue, sm }) {
  return (
    <span style={{
      display:"inline-flex", alignItems:"center",
      height: sm?20:24, padding:`0 ${sm?8:10}px`,
      background:`${color}18`, color,
      borderRadius:12, fontSize:sm?11:12, fontWeight:600,
      whiteSpace:"nowrap",
    }}>{children}</span>
  );
}

function Dot({ on }) {
  return <span style={{ width:8, height:8, borderRadius:4, background:on?C.green:C.label3, display:"inline-block", flexShrink:0, boxShadow:on?`0 0 0 3px ${C.green}30`:"none" }}/>;
}

function Sep() {
  return <div style={{ height:"0.5px", background:C.sep, marginLeft:16 }}/>;
}

function Row({ label, value, accent }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"13px 18px" }}>
      <span style={{ fontSize:15, color:C.label }}>{label}</span>
      <span style={{ fontSize:15, fontWeight:600, color:accent||C.label }}>{value}</span>
    </div>
  );
}

/* ── Animated campus map ─────────────────────────────────────────────────── */
function Map({ height=200 }) {
  const ref = useRef();
  const kekes = useRef([
    {x:.28,y:.38,dx:.0022,dy:.0016},
    {x:.62,y:.55,dx:-.0018,dy:.0024},
    {x:.72,y:.28,dx:-.0026,dy:-.0018},
    {x:.18,y:.65,dx:.0020,dy:-.0022},
  ]);
  const PINS = [
    {x:.18,y:.28,n:"Law"},{x:.48,y:.18,n:"ICTC"},
    {x:.34,y:.52,n:"Garden"},{x:.70,y:.48,n:"Library"},
    {x:.60,y:.72,n:"Delta"},{x:.84,y:.32,n:"CS"},
  ];
  useEffect(()=>{
    const c=ref.current; if(!c) return;
    const ctx=c.getContext("2d"); let raf;
    function draw(){
      const W=c.width,H=c.height;
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle="#ECF2F8"; ctx.fillRect(0,0,W,H);
      ctx.strokeStyle="rgba(255,255,255,.7)"; ctx.lineWidth=5; ctx.lineCap="round";
      [[.1,.5,.9,.5],[.5,.08,.5,.92],[.15,.2,.85,.8]].forEach(([x1,y1,x2,y2])=>{
        ctx.beginPath();ctx.moveTo(x1*W,y1*H);ctx.lineTo(x2*W,y2*H);ctx.stroke();
      });
      ctx.fillStyle="rgba(196,212,232,.55)";
      [[.14,.24,60,34],[.44,.14,50,30],[.64,.44,55,34],[.56,.68,58,30]].forEach(([x,y,w,h])=>{
        ctx.beginPath();ctx.roundRect(x*W-w/2,y*H-h/2,w,h,6);ctx.fill();
      });
      PINS.forEach(p=>{
        const px=p.x*W,py=p.y*H;
        const g=ctx.createRadialGradient(px,py,0,px,py,13);
        g.addColorStop(0,`${C.blue}28`);g.addColorStop(1,"transparent");
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,13,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=C.blue;ctx.beginPath();ctx.arc(px,py,4.5,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="rgba(0,0,0,.55)";ctx.font="bold 9px -apple-system";ctx.textAlign="center";
        ctx.fillText(p.n,px,py-9);
      });
      kekes.current.forEach(k=>{
        k.x+=k.dx;k.y+=k.dy;
        if(k.x<.04||k.x>.96)k.dx*=-1;
        if(k.y<.04||k.y>.96)k.dy*=-1;
        const kx=k.x*W,ky=k.y*H;
        ctx.fillStyle="rgba(0,122,255,.14)";
        ctx.beginPath();ctx.ellipse(kx,ky+3,10,4.5,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle=C.blue;
        ctx.beginPath();ctx.roundRect(kx-11,ky-8,22,15,5);ctx.fill();
        ctx.font="11px serif";ctx.textAlign="center";
        ctx.fillText("🛺",kx,ky+3);
      });
      raf=requestAnimationFrame(draw);
    }
    draw();
    return()=>cancelAnimationFrame(raf);
  },[]);
  return (
    <canvas ref={ref} width={800} height={Math.round(height*2.2)}
      style={{width:"100%",height,display:"block"}}/>
  );
}

/* ── App switcher nav bar ────────────────────────────────────────────────── */
function TopBar({ app, setApp, onMenuClick, isMobile }) {
  return (
    <div style={{
      position:"sticky", top:0, zIndex:100,
      background:"rgba(249,249,251,.92)",
      backdropFilter:"blur(20px) saturate(200%)",
      WebkitBackdropFilter:"blur(20px) saturate(200%)",
      borderBottom:`0.5px solid ${C.sep}`,
      padding:"0 16px",
      height:56, display:"flex", alignItems:"center", gap:12,
    }}>
      {app==="admin" && isMobile && (
        <button onClick={onMenuClick} style={{ background:"none",border:"none",fontSize:20,cursor:"pointer",padding:"4px 8px 4px 0",color:C.blue }}>☰</button>
      )}
      <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
        <div style={{ width:28,height:28,borderRadius:8,background:`linear-gradient(135deg,${C.blue},${C.blueDark})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14 }}>🛺</div>
        <span style={{ fontWeight:800,fontSize:16,color:C.label,letterSpacing:-.4 }}>UNI Ride</span>
      </div>

      {/* Segmented control */}
      <div style={{
        flex:1, display:"flex", justifyContent:"center",
        overflow:"hidden",
      }}>
        <div style={{
          display:"flex", background:C.fill, borderRadius:10, padding:3,
          gap:2, maxWidth:400, width:"100%",
        }}>
          {[["👩‍🎓",isMobile?"Student":"Student App","student"],
            ["🚖",isMobile?"Driver":"Driver App","driver"],
            ["⚙️","Admin","admin"]
          ].map(([ic,lb,k])=>(
            <button key={k} onClick={()=>setApp(k)} style={{
              flex:1, padding:"6px 4px",
              borderRadius:8, border:"none", cursor:"pointer",
              background:app===k?"#fff":"transparent",
              color:app===k?C.label:C.label3,
              fontWeight:app===k?700:500,
              fontSize:isMobile?12:14,
              boxShadow:app===k?"0 1px 4px rgba(0,0,0,.12)":"none",
              transition:"all .2s",
              display:"flex",alignItems:"center",justifyContent:"center",gap:3,
              whiteSpace:"nowrap",overflow:"hidden",
            }}>
              <span>{ic}</span>
              <span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{lb}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:5, flexShrink:0 }}>
        <Dot on/>
        <span style={{ fontSize:11, color:C.green, fontWeight:600, display:isMobile?"none":"block" }}>Live</span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   STUDENT APP
══════════════════════════════════════════════════════════════════════════ */
function StudentApp({ isMobile }) {
  const [screen, setScreen] = useState("login");
  const [pickup, setPickup] = useState("");
  const [dest, setDest] = useState("");
  const [stars, setStars] = useState(0);

  const P = isMobile ? { px:20, maxW:"100%", btnR:14 } : { px:28, maxW:440, btnR:16 };

  // Login
  if (screen==="login") return (
    <Page maxW={P.maxW} px={P.px}>
      <div className="fade-up" style={{ display:"flex",flexDirection:"column",alignItems:"flex-start",paddingTop:48 }}>
        <div style={{
          width:76,height:76,borderRadius:24,
          background:`linear-gradient(145deg,#1A8CFF,${C.blueDark})`,
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:34,marginBottom:24,
          boxShadow:`0 12px 36px ${C.blue}50`,
        }}>🛺</div>
        <h1 style={{ fontSize:38,fontWeight:800,letterSpacing:-1.5,color:C.label,lineHeight:1 }}>UNI Ride</h1>
        <p style={{ fontSize:16,color:C.label3,margin:"6px 0 40px" }}>UNIport Solar Keke</p>

        <div style={{ width:"100%",display:"flex",flexDirection:"column",gap:12 }}>
          <Input placeholder="Phone Number" type="tel"/>
          <Input placeholder="Password" type="password"/>
        </div>
        <div style={{height:16}}/>
        <Btn full onClick={()=>setScreen("home")}>Continue</Btn>
        <div style={{height:10}}/>
        <Btn full variant="ghost" onClick={()=>setScreen("register")}>Create Account</Btn>
        <p style={{ textAlign:"center",width:"100%",fontSize:13,color:C.label3,marginTop:28 }}>
          University of Port Harcourt · Campus Transport
        </p>
      </div>
    </Page>
  );

  // Register
  if (screen==="register") return (
    <Page maxW={P.maxW} px={P.px}>
      <div className="fade-up">
        <BackBtn onClick={()=>setScreen("login")}/>
        <h2 style={{ fontSize:30,fontWeight:800,letterSpacing:-1,color:C.label,margin:"12px 0 6px" }}>Create Account</h2>
        <p style={{ fontSize:15,color:C.label3,margin:"0 0 28px" }}>Register with your student details</p>
        <div style={{ display:"flex",flexDirection:"column",gap:11 }}>
          <Input placeholder="Full Name"/>
          <Input placeholder="Phone Number" type="tel"/>
          <Input placeholder="Matric Number (e.g. U/2022/23163)"/>
          <Input placeholder="Faculty"/>
          <Input placeholder="Password" type="password"/>
          <Input placeholder="Confirm Password" type="password"/>
        </div>
        <div style={{height:20}}/>
        <Btn full onClick={()=>setScreen("login")}>Register</Btn>
        <p style={{ textAlign:"center",fontSize:12,color:C.label3,marginTop:16,lineHeight:1.6 }}>
          By registering you agree to UNIport Campus Transport terms.
        </p>
      </div>
    </Page>
  );

  // Home
  if (screen==="home") return (
    <div style={{ paddingBottom:80 }} className="fade-up">
      <div style={{ padding:`8px ${P.px}px 16px` }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <div>
            <p style={{ fontSize:13,color:C.label3,margin:0,fontWeight:500 }}>Good morning ☀️</p>
            <h2 style={{ fontSize:24,fontWeight:800,letterSpacing:-.8,color:C.label,margin:"2px 0 0" }}>Where to, Justice?</h2>
          </div>
          <div style={{ width:42,height:42,borderRadius:21,background:`linear-gradient(135deg,${C.blue},${C.blueDark})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,boxShadow:`0 4px 12px ${C.blue}40` }}>🎓</div>
        </div>
      </div>

      {/* Map */}
      <div style={{ margin:`0 ${P.px}px`,borderRadius:20,overflow:"hidden",border:`0.5px solid ${C.sep}`,boxShadow:"0 4px 20px rgba(0,0,0,.07)" }}>
        <Map height={isMobile?180:220}/>
        <div style={{ padding:"10px 16px",background:"rgba(255,255,255,.9)",backdropFilter:"blur(10px)",borderTop:`0.5px solid ${C.sep}`,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <div style={{ display:"flex",alignItems:"center",gap:6,fontSize:13,color:C.label3 }}>
            <Dot on/> 4 kekes nearby
          </div>
          <span style={{ fontSize:12,color:C.label3 }}>UNIport Campus</span>
        </div>
      </div>

      {/* Booking */}
      <div style={{ padding:`14px ${P.px}px 0` }}>
        <Card style={{ padding:16 }}>
          <p style={{ fontSize:12,fontWeight:700,color:C.label3,margin:"0 0 12px",letterSpacing:.4,textTransform:"uppercase" }}>Book a Ride</p>
          <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
            <div style={{ display:"flex",gap:10,alignItems:"center" }}>
              <div style={{ width:10,height:10,borderRadius:5,background:C.green,flexShrink:0 }}/>
              <Select value={pickup} onChange={e=>setPickup(e.target.value)} options={LOCATIONS} placeholder="Pickup Location"/>
            </div>
            <div style={{ height:"0.5px",background:C.sep,marginLeft:20 }}/>
            <div style={{ display:"flex",gap:10,alignItems:"center" }}>
              <div style={{ width:10,height:10,borderRadius:5,background:C.blue,flexShrink:0 }}/>
              <Select value={dest} onChange={e=>setDest(e.target.value)} options={LOCATIONS} placeholder="Destination"/>
            </div>
          </div>
          <div style={{height:12}}/>
          <Btn full onClick={()=>pickup&&dest?setScreen("searching"):null} sx={{ opacity:pickup&&dest?1:.5 }}>
            Request Keke 🛺
          </Btn>
        </Card>
      </div>

      {/* Popular */}
      <div style={{ padding:`18px ${P.px}px 0` }}>
        <p style={{ fontSize:18,fontWeight:700,letterSpacing:-.5,color:C.label,margin:"0 0 12px" }}>Popular</p>
        <div className="grid-2">
          {[
            {name:"Faculty of Law",icon:"⚖️",bg:"#EFF6FF"},
            {name:"ICTC",          icon:"💻",bg:"#F0FFF4"},
            {name:"Love Garden",   icon:"🌿",bg:"#FFFBEB"},
            {name:"Library",       icon:"📚",bg:"#FDF4FF"},
          ].map(p=>(
            <Card key={p.name} onClick={()=>setDest(p.name)} style={{
              padding:"16px 14px",background:p.bg,
              border:dest===p.name?`1.5px solid ${C.blue}`:`0.5px solid ${C.sep}`,
              transition:"all .15s",
            }}>
              <div style={{ fontSize:28,marginBottom:8 }}>{p.icon}</div>
              <div style={{ fontSize:13,fontWeight:600,color:C.label,lineHeight:1.3 }}>{p.name}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <TabBar items={[["🏠","Home"],["🗺","Map"],["📋","History"],["👤","Me"]]} active={0}/>
    </div>
  );

  // Searching
  if (screen==="searching") return (
    <Page maxW={P.maxW} px={P.px} center>
      <div className="fade-up" style={{ display:"flex",flexDirection:"column",alignItems:"center" }}>
        <div style={{ position:"relative",width:100,height:100,marginBottom:32 }}>
          {[0,1,2].map(i=>(
            <div key={i} style={{
              position:"absolute",inset:0,borderRadius:"50%",
              border:`2px solid ${C.blue}`,
              animation:`ripple 2.2s ease-out ${i*.65}s infinite`,
            }}/>
          ))}
          <div style={{
            position:"absolute",inset:14,borderRadius:"50%",
            background:`linear-gradient(135deg,#1A8CFF,${C.blueDark})`,
            display:"flex",alignItems:"center",justifyContent:"center",
            fontSize:32,boxShadow:`0 8px 24px ${C.blue}50`,
          }}>🛺</div>
        </div>
        <h2 style={{ fontSize:26,fontWeight:800,letterSpacing:-1,color:C.label,margin:0,textAlign:"center" }}>Finding your keke</h2>
        <p style={{ fontSize:15,color:C.label3,margin:"8px 0 4px",textAlign:"center" }}>{pickup} → {dest}</p>
        <p style={{ fontSize:14,color:C.label3,margin:"0 0 36px" }}>Searching nearby drivers…</p>
        <div style={{ width:"100%",maxWidth:320,height:4,background:C.fill,borderRadius:2,overflow:"hidden",marginBottom:32 }}>
          <div style={{ height:"100%",width:"40%",background:`linear-gradient(90deg,${C.blue},${C.green})`,borderRadius:2,animation:"progress 1.6s ease-in-out infinite" }}/>
        </div>
        <div style={{ display:"flex",gap:12 }}>
          <Btn variant="ghost" onClick={()=>setScreen("home")}>Cancel</Btn>
          <Btn onClick={()=>setScreen("driverFound")}>Skip →</Btn>
        </div>
      </div>
    </Page>
  );

  // Driver found
  if (screen==="driverFound") return (
    <div className="fade-up" style={{ paddingBottom:24 }}>
      <div style={{ borderBottom:`0.5px solid ${C.sep}` }}>
        <Map height={isMobile?200:240}/>
      </div>
      <div style={{ padding:`20px ${P.px}px 0` }}>
        <p style={{ fontSize:12,fontWeight:700,color:C.label3,margin:"0 0 10px",letterSpacing:.5,textTransform:"uppercase" }}>Your Driver</p>
        <Card style={{ padding:"18px 18px 14px",marginBottom:14 }}>
          <div style={{ display:"flex",gap:14,alignItems:"center",marginBottom:14 }}>
            <div style={{ width:56,height:56,borderRadius:18,background:C.blueXL,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0 }}>👨</div>
            <div style={{ flex:1,minWidth:0 }}>
              <h3 style={{ margin:0,fontSize:18,fontWeight:700,letterSpacing:-.4,color:C.label }}>Emeka Okafor</h3>
              <div style={{ display:"flex",gap:8,alignItems:"center",marginTop:4,flexWrap:"wrap" }}>
                <Chip color={C.blue}>PHC-234</Chip>
                <span style={{ fontSize:13,color:C.label3 }}>⭐ 4.8 · 142 trips</span>
              </div>
            </div>
            <div style={{ textAlign:"right",flexShrink:0 }}>
              <div style={{ fontSize:22,fontWeight:800,color:C.blue,letterSpacing:-.5 }}>₦300</div>
              <div style={{ fontSize:12,color:C.green,fontWeight:600 }}>2 min away</div>
            </div>
          </div>
          <Sep/>
          <div style={{ paddingTop:12,display:"flex",gap:8,flexWrap:"wrap" }}>
            <Btn variant="secondary" sm icon="📞">Call</Btn>
            <Btn variant="secondary" sm icon="💬">Chat</Btn>
            <Btn variant="secondary" sm icon="📤">Share</Btn>
          </div>
        </Card>

        <Card style={{ padding:"14px 16px",marginBottom:14 }}>
          <div style={{ display:"flex",gap:12,alignItems:"center" }}>
            <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:3,paddingTop:2 }}>
              <div style={{ width:10,height:10,borderRadius:5,background:C.green }}/>
              <div style={{ width:2,height:18,background:C.sep }}/>
              <div style={{ width:10,height:10,borderRadius:5,background:C.blue }}/>
            </div>
            <div>
              <p style={{ margin:0,fontSize:14,fontWeight:600,color:C.label }}>{pickup||"Faculty of Law"}</p>
              <div style={{height:6}}/>
              <p style={{ margin:0,fontSize:14,fontWeight:600,color:C.label }}>{dest||"ICTC"}</p>
            </div>
          </div>
        </Card>

        <Btn full onClick={()=>setScreen("complete")} sx={{marginBottom:10}}>End Ride</Btn>
        <Btn full variant="danger" onClick={()=>setScreen("home")}>Cancel Ride</Btn>

        <div style={{ display:"flex",justifyContent:"center",marginTop:24 }}>
          <div style={{ textAlign:"center" }}>
            <button className="pressable" style={{
              width:64,height:64,borderRadius:32,background:C.red,border:"none",
              color:"#fff",fontSize:20,fontWeight:900,cursor:"pointer",
              boxShadow:`0 6px 20px ${C.red}50`,fontFamily:FONT,
            }}>SOS</button>
            <p style={{ fontSize:11,color:C.label3,marginTop:6 }}>Emergency Alert</p>
          </div>
        </div>
      </div>
    </div>
  );

  // Complete
  if (screen==="complete") return (
    <Page maxW={P.maxW} px={P.px} center>
      <div className="pop-in" style={{ display:"flex",flexDirection:"column",alignItems:"center" }}>
        <div style={{ width:88,height:88,borderRadius:44,background:`${C.green}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:40,marginBottom:20 }}>✅</div>
        <h2 style={{ fontSize:30,fontWeight:800,letterSpacing:-1,color:C.label,margin:0 }}>Ride Complete</h2>
        <p style={{ fontSize:15,color:C.label3,margin:"8px 0 4px",textAlign:"center" }}>{pickup||"Law"} → {dest||"ICTC"}</p>
        <div style={{ fontSize:42,fontWeight:900,color:C.label,letterSpacing:-2,margin:"14px 0 4px" }}>₦300</div>
        <p style={{ fontSize:13,color:C.green,fontWeight:600,margin:"0 0 28px" }}>🌱 Solar ride · 0.3kg CO₂ saved</p>
        <p style={{ fontSize:14,color:C.label3,margin:"0 0 10px" }}>Rate your driver</p>
        <div style={{ display:"flex",gap:6,marginBottom:32 }}>
          {[1,2,3,4,5].map(s=>(
            <span key={s} onClick={()=>setStars(s)} style={{ fontSize:32,cursor:"pointer",opacity:s<=stars?1:.3,transition:"opacity .15s" }}>⭐</span>
          ))}
        </div>
        <Btn full onClick={()=>setScreen("home")}>Book Another Ride</Btn>
      </div>
    </Page>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   DRIVER APP
══════════════════════════════════════════════════════════════════════════ */
function DriverApp({ isMobile }) {
  const [screen, setScreen] = useState("login");
  const [online, setOnline] = useState(false);
  const [modal, setModal] = useState(false);
  const P = isMobile ? { px:20, maxW:"100%" } : { px:28, maxW:440 };

  if (screen==="login") return (
    <Page maxW={P.maxW} px={P.px}>
      <div className="fade-up" style={{ display:"flex",flexDirection:"column",alignItems:"flex-start",paddingTop:48 }}>
        <div style={{ width:76,height:76,borderRadius:24,background:`linear-gradient(145deg,#3DD668,${C.green})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:34,marginBottom:24,boxShadow:`0 12px 36px ${C.green}50` }}>🚖</div>
        <h1 style={{ fontSize:38,fontWeight:800,letterSpacing:-1.5,color:C.label,lineHeight:1 }}>UNI Drive</h1>
        <p style={{ fontSize:16,color:C.label3,margin:"6px 0 40px" }}>Driver Portal · UNIport</p>
        <div style={{ width:"100%",display:"flex",flexDirection:"column",gap:12 }}>
          <Input placeholder="Phone Number" type="tel"/>
          <Input placeholder="Password" type="password"/>
        </div>
        <div style={{height:16}}/>
        <Btn full variant="green" onClick={()=>setScreen("dashboard")}>Login as Driver</Btn>
        <div style={{height:10}}/>
        <Btn full variant="ghost" onClick={()=>setScreen("register")}>Register as Driver</Btn>
      </div>
    </Page>
  );

  if (screen==="register") return (
    <Page maxW={P.maxW} px={P.px}>
      <div className="fade-up">
        <BackBtn onClick={()=>setScreen("login")} color={C.green}/>
        <h2 style={{ fontSize:30,fontWeight:800,letterSpacing:-1,color:C.label,margin:"12px 0 6px" }}>Driver Registration</h2>
        <p style={{ fontSize:15,color:C.label3,margin:"0 0 24px" }}>Your details will be verified by admin</p>
        <div style={{ display:"flex",flexDirection:"column",gap:11 }}>
          <Input placeholder="Full Name"/>
          <Input placeholder="Phone Number" type="tel"/>
          <Input placeholder="NIN (National ID Number)"/>
          <Input placeholder="Keke Plate (e.g. PHC-234)"/>
          <Input placeholder="Password" type="password"/>
        </div>
        <div style={{ background:`${C.amber}14`,borderRadius:14,padding:"14px 16px",marginTop:14 }}>
          <p style={{ margin:0,fontSize:14,color:C.amber,fontWeight:600,lineHeight:1.5 }}>⚠️ Your NIN will be verified by UNIport admin before you can accept rides.</p>
        </div>
        <div style={{height:20}}/>
        <Btn full variant="green" onClick={()=>setScreen("login")}>Submit Application</Btn>
      </div>
    </Page>
  );

  // Dashboard
  return (
    <div style={{ paddingBottom:80 }} className="fade-up">
      <div style={{ padding:`8px ${P.px}px 16px` }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <div>
            <p style={{ fontSize:13,color:C.label3,margin:0 }}>Driver Dashboard</p>
            <h2 style={{ fontSize:24,fontWeight:800,letterSpacing:-.8,color:C.label,margin:"2px 0 0" }}>Emeka Okafor</h2>
          </div>
          <div style={{ width:42,height:42,borderRadius:21,background:`linear-gradient(135deg,#3DD668,${C.green})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,boxShadow:`0 4px 12px ${C.green}40` }}>🚖</div>
        </div>
      </div>

      {/* Toggle */}
      <div style={{ padding:`0 ${P.px}px 14px` }}>
        <Card style={{ padding:"16px 18px" }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <div>
              <p style={{ margin:0,fontSize:17,fontWeight:600,color:C.label }}>Accept Rides</p>
              <p style={{ margin:"2px 0 0",fontSize:13,color:online?C.green:C.label3,fontWeight:500 }}>{online?"● You are online":"○ You are offline"}</p>
            </div>
            <div onClick={()=>setOnline(o=>!o)} style={{ width:52,height:32,borderRadius:16,background:online?C.green:C.fill2,cursor:"pointer",transition:"background .25s",position:"relative",flexShrink:0 }}>
              <div style={{ position:"absolute",top:3,left:online?23:3,width:26,height:26,borderRadius:13,background:"#fff",boxShadow:"0 2px 8px rgba(0,0,0,.2)",transition:"left .25s cubic-bezier(.4,0,.2,1)" }}/>
            </div>
          </div>
        </Card>
      </div>

      {/* Stats */}
      <div style={{ padding:`0 ${P.px}px 14px` }}>
        <div className="grid-2">
          {[
            {label:"Today's Earnings",val:"₦4,200",color:C.green},
            {label:"Rides Today",val:"12",color:C.blue},
            {label:"Rating",val:"⭐ 4.8",color:C.amber},
            {label:"Total Rides",val:"142",color:C.label},
          ].map(s=>(
            <Card key={s.label} style={{ padding:"16px 14px" }}>
              <p style={{ margin:0,fontSize:11,fontWeight:600,color:C.label3,letterSpacing:.3,textTransform:"uppercase" }}>{s.label}</p>
              <p style={{ margin:"6px 0 0",fontSize:22,fontWeight:800,color:s.color,letterSpacing:-.5 }}>{s.val}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Map */}
      <div style={{ margin:`0 ${P.px}px`,borderRadius:20,overflow:"hidden",border:`0.5px solid ${C.sep}` }}>
        <Map height={isMobile?180:200}/>
      </div>

      {online && (
        <div style={{ padding:`14px ${P.px}px 0` }}>
          <Btn full variant="green" onClick={()=>setModal(true)} icon="🔔">Simulate Incoming Ride</Btn>
        </div>
      )}

      {/* Recent trips */}
      <div style={{ padding:`18px ${P.px}px 0` }}>
        <p style={{ fontSize:18,fontWeight:700,letterSpacing:-.5,color:C.label,margin:"0 0 12px" }}>Recent Trips</p>
        <Card>
          {[
            {from:"Law",to:"ICTC",fare:300,t:"09:14"},
            {from:"Library",to:"Delta Park",fare:200,t:"08:42"},
            {from:"Gate",to:"Love Garden",fare:250,t:"08:05"},
          ].map((r,i,arr)=>(
            <div key={i}>
              <div style={{ padding:"13px 18px",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <div>
                  <p style={{ margin:0,fontSize:15,fontWeight:600,color:C.label }}>{r.from} → {r.to}</p>
                  <p style={{ margin:"2px 0 0",fontSize:13,color:C.label3 }}>{r.t}</p>
                </div>
                <span style={{ fontSize:16,fontWeight:700,color:C.green }}>+₦{r.fare}</span>
              </div>
              {i<arr.length-1&&<Sep/>}
            </div>
          ))}
        </Card>
      </div>

      <TabBar items={[["🏠","Home"],["🗺","Map"],["💰","Earnings"],["👤","Me"]]} active={0} accent={C.green}/>

      {/* Ride modal */}
      {modal && (
        <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.45)",display:"flex",alignItems:"flex-end",zIndex:300 }} onClick={()=>setModal(false)}>
          <div style={{ background:"#fff",borderRadius:"28px 28px 0 0",padding:"24px 24px 40px",width:"100%",animation:"sheetUp .35s cubic-bezier(.4,0,.2,1)" }} onClick={e=>e.stopPropagation()}>
            <div style={{ width:36,height:5,borderRadius:3,background:C.fill2,margin:"0 auto 20px" }}/>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18 }}>
              <h3 style={{ margin:0,fontSize:22,fontWeight:800,letterSpacing:-.6,color:C.label }}>New Ride Request!</h3>
              <Dot on/>
            </div>
            <Card style={{ background:C.blueXL,padding:"16px 18px",marginBottom:16 }}>
              {[["Pickup","Faculty of Law"],["Destination","ICTC"]].map(([lbl,val],i,arr)=>(
                <div key={lbl}>
                  <div style={{ display:"flex",justifyContent:"space-between",padding:i>0?"14px 0 0":"0 0 0 0" }}>
                    <span style={{ fontSize:14,color:C.label3 }}>{lbl}</span>
                    <span style={{ fontSize:15,fontWeight:700,color:C.label }}>{val}</span>
                  </div>
                  {i<arr.length-1&&<div style={{ height:"0.5px",background:`${C.blue}28`,marginTop:14 }}/>}
                </div>
              ))}
            </Card>
            <div style={{ display:"flex",justifyContent:"space-around",marginBottom:22 }}>
              {[["₦300","Fare"],["~800m","Distance"],["2 min","ETA"]].map(([v,l])=>(
                <div key={l} style={{ textAlign:"center" }}>
                  <div style={{ fontSize:22,fontWeight:800,color:C.label,letterSpacing:-.5 }}>{v}</div>
                  <div style={{ fontSize:12,color:C.label3 }}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{ display:"flex",gap:12 }}>
              <Btn variant="danger" full onClick={()=>setModal(false)}>Decline</Btn>
              <Btn variant="green" full onClick={()=>setModal(false)}>Accept</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   ADMIN DASHBOARD
══════════════════════════════════════════════════════════════════════════ */
 function StatCard({ icon,label,value,sub,accent=C.blue }){
    return(
      <Card style={{ padding:"18px 16px" }}>
        <div style={{ display:"flex",gap:12,alignItems:"flex-start" }}>
          <div style={{ width:42,height:42,borderRadius:13,background:`${accent}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0 }}>{icon}</div>
          <div style={{ minWidth:0 }}>
            <p style={{ margin:0,fontSize:10,fontWeight:700,color:C.label3,letterSpacing:.5,textTransform:"uppercase" }}>{label}</p>
            <p style={{ margin:"5px 0 2px",fontSize:24,fontWeight:800,color:C.label,letterSpacing:-1,lineHeight:1 }}>{value}</p>
            {sub&&<p style={{ margin:0,fontSize:11,color:C.green,fontWeight:600 }}>{sub}</p>}
          </div>
        </div>
      </Card>
    );
  }
function AdminDashboard({ isMobile }) {
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [liveRides, setLiveRides] = useState([]);
  const [activity, setActivity] = useState(72);

  useEffect(()=>{
    const t=setInterval(()=>{
      const f=LOCATIONS[Math.floor(Math.random()*LOCATIONS.length)];
      const to=LOCATIONS[Math.floor(Math.random()*LOCATIONS.length)];
      setLiveRides(p=>[{id:Date.now(),f,to,fare:[150,200,250,300][Math.floor(Math.random()*4)],time:new Date().toLocaleTimeString("en",{hour:"2-digit",minute:"2-digit"})}, ...p.slice(0,4)]);
      setActivity(Math.floor(40+Math.random()*55));
    },5000);
    return()=>clearInterval(t);
  },[]);

  const NAV=[
    ["📊","Dashboard","dashboard"],
    ["🛺","Drivers","drivers"],
    ["👥","Students","students"],
    ["🚕","Rides","rides"],
    ["🗺","Live Map","map"],
    ["📈","Analytics","analytics"],
  ];

  function navClick(k){ setPage(k); setSidebarOpen(false); }

  const Sidebar = (
    <div style={{
      width:220,background:"rgba(255,255,255,.85)",backdropFilter:"blur(20px)",
      WebkitBackdropFilter:"blur(20px)",
      borderRight:`0.5px solid ${C.sep}`,
      display:"flex",flexDirection:"column",padding:"20px 12px",
      flexShrink:0,height:"100%",overflowY:"auto",
    }}>
      <div style={{ display:"flex",gap:9,alignItems:"center",padding:"0 6px",marginBottom:28 }}>
        <div style={{ width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${C.blue},${C.blueDark})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16 }}>🛺</div>
        <div>
          <p style={{ margin:0,fontSize:15,fontWeight:800,color:C.label,letterSpacing:-.4 }}>UNI Ride</p>
          <p style={{ margin:0,fontSize:11,color:C.label3 }}>Admin · UNIport</p>
        </div>
      </div>
      <nav style={{ display:"flex",flexDirection:"column",gap:2,flex:1 }}>
        {NAV.map(([icon,label,key])=>(
          <button key={key} onClick={()=>navClick(key)} style={{
            display:"flex",alignItems:"center",gap:9,padding:"10px 12px",
            borderRadius:11,border:"none",cursor:"pointer",transition:"all .15s",
            background:page===key?`${C.blue}14`:"transparent",
            color:page===key?C.blue:C.label2,
            fontWeight:page===key?700:500,fontSize:14,fontFamily:FONT,
            textAlign:"left",
          }}>
            <span style={{fontSize:15}}>{icon}</span>{label}
          </button>
        ))}
      </nav>
      <div style={{ background:C.fill,borderRadius:12,padding:"12px 12px" }}>
        <p style={{ margin:0,fontSize:10,color:C.label3,fontWeight:700,letterSpacing:.5,textTransform:"uppercase" }}>Admin</p>
        <p style={{ margin:"4px 0 2px",fontSize:13,fontWeight:700,color:C.label }}>Transport Office</p>
        <p style={{ margin:0,fontSize:11,color:C.label3 }}>UNIport · Rivers</p>
      </div>
    </div>
  );



  const content = (
    <div style={{ flex:1,overflowY:"auto",padding:isMobile?"16px 14px":"24px 24px",background:C.bg }}>
      {/* Page header */}
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
        <div>
          <h1 style={{ margin:0,fontSize:isMobile?22:26,fontWeight:800,letterSpacing:-1,color:C.label }}>
            {isMobile&&<button onClick={()=>setSidebarOpen(true)} style={{ background:"none",border:"none",fontSize:18,cursor:"pointer",marginRight:8,color:C.blue }}>☰</button>}
            {NAV.find(n=>n[2]===page)?.[1]}
          </h1>
          <p style={{ margin:"3px 0 0",fontSize:13,color:C.label3 }}>University of Port Harcourt</p>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,.8)",backdropFilter:"blur(10px)",padding:"7px 14px",borderRadius:11,border:`0.5px solid ${C.sep}`,flexShrink:0 }}>
          <Dot on/>
          <span style={{ fontSize:12,color:C.green,fontWeight:600 }}>Live</span>
        </div>
      </div>

      {/* DASHBOARD */}
      {page==="dashboard"&&<>
        <div className="grid-4" style={{ marginBottom:18 }}>
          <StatCard icon="👥" label="Students"       value="1,204" sub="↑ 12 this week" accent={C.blue}/>
          <StatCard icon="🛺" label="Active Drivers" value="38"    sub="4 pending"      accent={C.green}/>
          <StatCard icon="🚕" label="Rides Today"    value="142"   sub="↑ 18%"          accent={C.amber}/>
          <StatCard icon="✅" label="Completed"      value="3,542" sub="All time"        accent={C.label}/>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:14,marginBottom:14 }}>
          <Card style={{ padding:"18px 20px" }}>
            <h3 style={{ margin:"0 0 14px",fontSize:16,fontWeight:700,color:C.label }}>Live Requests</h3>
            {liveRides.length===0?(
              <p style={{ color:C.label3,fontSize:14,textAlign:"center",padding:"16px 0" }}>Waiting for requests…</p>
            ):liveRides.map(r=>(
              <div key={r.id} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`0.5px solid ${C.sep}` }}>
                <div>
                  <p style={{ margin:0,fontSize:14,fontWeight:600,color:C.label }}>{r.f} → {r.to}</p>
                  <p style={{ margin:"2px 0 0",fontSize:12,color:C.label3 }}>{r.time}</p>
                </div>
                <Chip color={C.blue}>₦{r.fare}</Chip>
              </div>
            ))}
          </Card>
          <Card style={{ padding:"18px 20px" }}>
            <h3 style={{ margin:"0 0 14px",fontSize:16,fontWeight:700,color:C.label }}>Campus Activity</h3>
            <div style={{ marginBottom:14 }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                <span style={{ fontSize:13,color:C.label3 }}>Ride Demand</span>
                <span style={{ fontSize:13,fontWeight:700 }}>{activity}%</span>
              </div>
              <div style={{ height:8,background:C.fill,borderRadius:4,overflow:"hidden" }}>
                <div style={{ height:"100%",width:`${activity}%`,background:`linear-gradient(90deg,${C.blue},${C.green})`,borderRadius:4,transition:"width .6s" }}/>
              </div>
            </div>
            {[["Faculty of Law",85,C.red],["ICTC",62,C.amber],["Love Garden",30,C.green],["Choba Gate",90,C.red]].map(([loc,pct,col])=>(
              <div key={loc} style={{ marginBottom:10 }}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4 }}>
                  <span style={{ fontSize:12,color:C.label }}>{loc}</span>
                  <span style={{ fontSize:12,fontWeight:700,color:col }}>{pct}%</span>
                </div>
                <div style={{ height:5,background:C.fill,borderRadius:3 }}>
                  <div style={{ height:"100%",width:`${pct}%`,background:col,borderRadius:3 }}/>
                </div>
              </div>
            ))}
          </Card>
        </div>
        <Card>
          <div style={{ padding:"16px 20px 12px",borderBottom:`0.5px solid ${C.sep}` }}>
            <h3 style={{ margin:0,fontSize:16,fontWeight:700,color:C.label }}>Recent Rides</h3>
          </div>
          <div className="table-scroll">
            <table style={{ width:"100%",borderCollapse:"collapse",minWidth:550 }}>
              <thead>
                <tr style={{ background:C.bg }}>
                  {["ID","Student","Driver","Route","Fare","Status"].map(h=>(
                    <th key={h} style={{ padding:"10px 16px",textAlign:"left",fontSize:11,color:C.label3,fontWeight:700,letterSpacing:.5 }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RIDES_DATA.map(r=>(
                  <tr key={r.id} style={{ borderTop:`0.5px solid ${C.sep}` }}>
                    <td style={{ padding:"12px 16px",fontSize:12,color:C.label3,fontWeight:600 }}>{r.id}</td>
                    <td style={{ padding:"12px 16px",fontSize:14,fontWeight:600,color:C.label }}>{r.student}</td>
                    <td style={{ padding:"12px 16px",fontSize:13,color:C.label }}>{r.driver}</td>
                    <td style={{ padding:"12px 16px",fontSize:12,color:C.label3,whiteSpace:"nowrap" }}>{r.from} → {r.to}</td>
                    <td style={{ padding:"12px 16px",fontSize:14,fontWeight:700,color:C.label }}>₦{r.fare}</td>
                    <td style={{ padding:"12px 16px" }}><Chip color={STATUS_COLOR[r.status]} sm>{r.status}</Chip></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </>}

      {/* DRIVERS */}
      {page==="drivers"&&(
        <Card>
          <div style={{ padding:"16px 20px 12px",borderBottom:`0.5px solid ${C.sep}`,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <h3 style={{ margin:0,fontSize:16,fontWeight:700,color:C.label }}>Registered Drivers</h3>
            <Btn sm icon="＋">Add Driver</Btn>
          </div>
          <div className="table-scroll">
            <table style={{ width:"100%",borderCollapse:"collapse",minWidth:580 }}>
              <thead>
                <tr style={{ background:C.bg }}>
                  {["Driver","Plate","NIN","Rating","Rides","Status","Actions"].map(h=>(
                    <th key={h} style={{ padding:"10px 16px",textAlign:"left",fontSize:11,color:C.label3,fontWeight:700,letterSpacing:.5 }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DRIVERS_DATA.map(d=>(
                  <tr key={d.id} style={{ borderTop:`0.5px solid ${C.sep}` }}>
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",gap:10,alignItems:"center" }}>
                        <div style={{ width:34,height:34,borderRadius:10,background:C.blueXL,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,color:C.blue,fontSize:14,flexShrink:0 }}>{d.name[0]}</div>
                        <span style={{ fontWeight:600,fontSize:14,color:C.label,whiteSpace:"nowrap" }}>{d.name}</span>
                      </div>
                    </td>
                    <td style={{ padding:"13px 16px" }}><Chip color={C.blue} sm>{d.plate}</Chip></td>
                    <td style={{ padding:"13px 16px",fontSize:12,color:C.label3 }}>••••••</td>
                    <td style={{ padding:"13px 16px",fontSize:14,fontWeight:700,color:C.amber }}>⭐{d.rating}</td>
                    <td style={{ padding:"13px 16px",fontSize:13,color:C.label }}>{d.rides}</td>
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:5 }}>
                        <Dot on={d.online}/>
                        <span style={{ fontSize:12,color:d.online?C.green:C.label3 }}>{d.online?"Online":"Offline"}</span>
                      </div>
                    </td>
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
                        <Btn sm variant="secondary">View</Btn>
                        <Btn sm variant="danger">Suspend</Btn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* STUDENTS */}
      {page==="students"&&(
        <Card>
          <div style={{ padding:"16px 20px 12px",borderBottom:`0.5px solid ${C.sep}` }}>
            <h3 style={{ margin:0,fontSize:16,fontWeight:700,color:C.label }}>Registered Students</h3>
          </div>
          <div className="table-scroll">
            <table style={{ width:"100%",borderCollapse:"collapse",minWidth:480 }}>
              <thead>
                <tr style={{ background:C.bg }}>
                  {["Name","Matric","Faculty","Rides","Status",""].map(h=>(
                    <th key={h} style={{ padding:"10px 16px",textAlign:"left",fontSize:11,color:C.label3,fontWeight:700,letterSpacing:.5 }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  {name:"Justice Holy", matric:"U/2022/23163",faculty:"Engineering",rides:12,active:true},
                  {name:"Sarah James",  matric:"U/2021/19840",faculty:"Law",        rides:7, active:true},
                  {name:"David Amadi",  matric:"U/2023/00412",faculty:"Sciences",   rides:3, active:true},
                  {name:"Favour Eze",   matric:"U/2022/15591",faculty:"Humanities", rides:20,active:true},
                  {name:"M. Bello",     matric:"U/2020/08877",faculty:"Mgmt Sci",   rides:0, active:false},
                ].map((s,i)=>(
                  <tr key={i} style={{ borderTop:`0.5px solid ${C.sep}` }}>
                    <td style={{ padding:"12px 16px",fontSize:14,fontWeight:600,color:C.label }}>{s.name}</td>
                    <td style={{ padding:"12px 16px",fontSize:12,color:C.label3 }}>{s.matric}</td>
                    <td style={{ padding:"12px 16px" }}><Chip color={C.blue} sm>{s.faculty}</Chip></td>
                    <td style={{ padding:"12px 16px",fontSize:13,color:C.label }}>{s.rides}</td>
                    <td style={{ padding:"12px 16px" }}><Chip color={s.active?C.green:C.red} sm>{s.active?"Active":"Suspended"}</Chip></td>
                    <td style={{ padding:"12px 16px" }}>
                      <div style={{ display:"flex",gap:6 }}>
                        <Btn sm variant="secondary">View</Btn>
                        {s.active?<Btn sm variant="danger">Suspend</Btn>:<Btn sm variant="ghost">Restore</Btn>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* RIDES */}
      {page==="rides"&&(
        <Card>
          <div style={{ padding:"16px 20px 12px",borderBottom:`0.5px solid ${C.sep}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10 }}>
            <h3 style={{ margin:0,fontSize:16,fontWeight:700,color:C.label }}>All Rides</h3>
            <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
              {["All","Ongoing","Completed","Cancelled"].map(f=>(
                <Btn key={f} sm variant={f==="All"?"primary":"ghost"}>{f}</Btn>
              ))}
            </div>
          </div>
          <div className="table-scroll">
            <table style={{ width:"100%",borderCollapse:"collapse",minWidth:520 }}>
              <thead>
                <tr style={{ background:C.bg }}>
                  {["ID","Student","Driver","Route","Fare","Status"].map(h=>(
                    <th key={h} style={{ padding:"10px 16px",textAlign:"left",fontSize:11,color:C.label3,fontWeight:700,letterSpacing:.5 }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RIDES_DATA.map(r=>(
                  <tr key={r.id} style={{ borderTop:`0.5px solid ${C.sep}` }}>
                    <td style={{ padding:"12px 16px",fontSize:12,color:C.label3,fontWeight:600 }}>{r.id}</td>
                    <td style={{ padding:"12px 16px",fontSize:14,fontWeight:600,color:C.label }}>{r.student}</td>
                    <td style={{ padding:"12px 16px",fontSize:13,color:C.label }}>{r.driver}</td>
                    <td style={{ padding:"12px 16px",fontSize:12,color:C.label3,whiteSpace:"nowrap" }}>{r.from}→{r.to}</td>
                    <td style={{ padding:"12px 16px",fontSize:14,fontWeight:700,color:C.label }}>₦{r.fare}</td>
                    <td style={{ padding:"12px 16px" }}><Chip color={STATUS_COLOR[r.status]} sm>{r.status}</Chip></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* MAP */}
      {page==="map"&&(
        <Card style={{ overflow:"hidden",padding:0 }}>
          <div style={{ padding:"16px 20px",borderBottom:`0.5px solid ${C.sep}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8 }}>
            <h3 style={{ margin:0,fontSize:16,fontWeight:700,color:C.label }}>UNIport · Live Map</h3>
            <div style={{ display:"flex",gap:12,fontSize:12,color:C.label3 }}>
              <span>🔵 Location</span><span>🛺 Keke</span>
            </div>
          </div>
          <Map height={isMobile?300:460}/>
          <div style={{ padding:"12px 20px",background:C.bg,borderTop:`0.5px solid ${C.sep}`,display:"flex",gap:20,flexWrap:"wrap" }}>
            <span style={{ fontSize:13,color:C.label }}><strong>4</strong> kekes active</span>
            <span style={{ fontSize:13,color:C.label }}><strong>3</strong> rides ongoing</span>
          </div>
        </Card>
      )}

      {/* ANALYTICS */}
      {page==="analytics"&&<>
        <div className="grid-4" style={{ marginBottom:18 }}>
          <StatCard icon="💰" label="Revenue Today" value="₦42,600" sub="↑ from yesterday" accent={C.green}/>
          <StatCard icon="⭐" label="Avg Rating"    value="4.72"    sub="All drivers"       accent={C.amber}/>
          <StatCard icon="⚡" label="Solar Rides"   value="89%"     sub="vs petrol keke"    accent={C.blue}/>
          <StatCard icon="🚗" label="Avg Fare"      value="₦220"    sub="Per ride today"    accent={C.purple}/>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:isMobile?"1fr":"1fr 1fr",gap:14 }}>
          <Card style={{ padding:"18px 20px" }}>
            <h3 style={{ margin:"0 0 18px",fontSize:16,fontWeight:700,color:C.label }}>Rides per Hour</h3>
            <div style={{ display:"flex",alignItems:"flex-end",gap:5,height:130 }}>
              {[12,8,5,18,30,45,52,38,42,35,28,20].map((v,i)=>(
                <div key={i} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4 }}>
                  <div style={{ width:"100%",background:`linear-gradient(180deg,#1A8CFF,${C.blueDark})`,borderRadius:"3px 3px 0 0",height:`${(v/52)*110}px`,minHeight:3 }}/>
                  <span style={{ fontSize:8,color:C.label3 }}>{6+i}h</span>
                </div>
              ))}
            </div>
          </Card>
          <Card style={{ padding:"18px 20px" }}>
            <h3 style={{ margin:"0 0 16px",fontSize:16,fontWeight:700,color:C.label }}>Popular Routes</h3>
            {[
              ["Choba Gate → Law",34],["Law → ICTC",28],
              ["Library → Delta",22],["Hostel → Eng.",18],["ICTC → Garden",15],
            ].map(([route,count])=>(
              <div key={route} style={{ marginBottom:12 }}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4 }}>
                  <span style={{ fontSize:12,color:C.label }}>{route}</span>
                  <span style={{ fontSize:12,fontWeight:700,color:C.blue }}>{count}</span>
                </div>
                <div style={{ height:5,background:C.fill,borderRadius:3 }}>
                  <div style={{ height:"100%",width:`${(count/34)*100}%`,background:`linear-gradient(90deg,${C.blue},${C.green})`,borderRadius:3 }}/>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </>}
    </div>
  );

  return (
    <div style={{ display:"flex",height:"100%",background:C.bg,overflow:"hidden" }}>
      {/* Sidebar - hidden on mobile, overlaid when open */}
      {!isMobile && Sidebar}

      {isMobile && sidebarOpen && (
        <>
          <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.4)",zIndex:199 }} onClick={()=>setSidebarOpen(false)}/>
          <div style={{ position:"fixed",top:0,left:0,bottom:0,zIndex:200,width:240,animation:"sheetUp .3s ease" }}>
            {Sidebar}
          </div>
        </>
      )}

      {content}
    </div>
  );
}

/* ── Layout helpers ──────────────────────────────────────────────────────── */
function Page({ children, maxW="100%", px=20, center }) {
  return (
    <div style={{
      maxWidth:maxW, margin:"0 auto", padding:`24px ${px}px 40px`,
      display:"flex", flexDirection:"column",
      ...(center ? { alignItems:"center", justifyContent:"center", minHeight:"70vh" } : {}),
    }}>{children}</div>
  );
}

function BackBtn({ onClick, color=C.blue }) {
  return (
    <button onClick={onClick} className="pressable" style={{
      background:"none",border:"none",color,fontSize:17,
      cursor:"pointer",fontFamily:FONT,fontWeight:500,
      display:"flex",alignItems:"center",gap:4,padding:"4px 0",
    }}>‹ Back</button>
  );
}

function TabBar({ items, active, accent=C.blue }) {
  return (
    <div className="safe-bottom" style={{
      position:"fixed",bottom:0,left:0,right:0,
      background:"rgba(249,249,251,.92)",
      backdropFilter:"blur(20px) saturate(200%)",
      WebkitBackdropFilter:"blur(20px) saturate(200%)",
      borderTop:`0.5px solid ${C.sep}`,
      display:"flex", paddingTop:8, zIndex:90,
    }}>
      {items.map(([ic,lb],i)=>(
        <div key={lb} style={{ flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2,paddingBottom:8 }}>
          <span style={{ fontSize:22 }}>{ic}</span>
          <span style={{ fontSize:10,fontWeight:500,color:i===active?accent:C.label3 }}>{lb}</span>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   ROOT — wires everything together, detects screen size
══════════════════════════════════════════════════════════════════════════ */
export default function App() {
  const [app, setApp] = useState("student");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(()=>{
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  },[]);

  // Admin needs full viewport height
  const adminHeight = `calc(100vh - 56px)`;

  return (
    <>
      <style>{GLOBAL_CSS}</style>

      <div style={{ minHeight:"100vh", background:C.bg, display:"flex", flexDirection:"column" }}>
        <TopBar app={app} setApp={setApp} isMobile={isMobile}/>

        <div style={{
          flex:1,
          ...(app==="admin" ? { height:adminHeight, overflow:"hidden" } : {}),
        }}>
          {app==="student" && <StudentApp isMobile={isMobile}/>}
          {app==="driver"  && <DriverApp  isMobile={isMobile}/>}
          {app==="admin"   && (
            <div style={{ height:"100%" }}>
              <AdminDashboard isMobile={isMobile}/>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
