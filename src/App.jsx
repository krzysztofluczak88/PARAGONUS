import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, PieChart, Pie, AreaChart, Area, CartesianGrid, Tooltip, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";

// ─── DATA ────────────────────────────────────────────────────
const INITIAL_RECEIPTS = [
  { id: 1, store: "Biedronka",             amount: 47.83,  category: "jedzenie",  date: "2026-03-03", icon: "🛒" },
  { id: 2, store: "Orlen",                 amount: 220.00, category: "transport", date: "2026-03-02", icon: "⛽" },
  { id: 3, store: "Apteka Dbam o Zdrowie", amount: 38.50,  category: "zdrowie",   date: "2026-03-02", icon: "💊" },
  { id: 4, store: "Lidl",                  amount: 93.21,  category: "jedzenie",  date: "2026-03-01", icon: "🛒" },
  { id: 5, store: "H&M",                   amount: 159.90, category: "odziez",    date: "2026-02-28", icon: "👗" },
  { id: 6, store: "McDonald's",            amount: 34.50,  category: "jedzenie",  date: "2026-02-27", icon: "🍔" },
  { id: 7, store: "PKP Intercity",         amount: 89.00,  category: "transport", date: "2026-02-26", icon: "🚆" },
  { id: 8, store: "Żabka",                 amount: 12.40,  category: "jedzenie",  date: "2026-02-25", icon: "🏪" },
];

const CATEGORIES = [
  { id: "jedzenie",  label: "Jedzenie",  emoji: "🛒", bg: "#FFF1EC", text: "#C94A1A", dot: "#FF6B35", budget: 600 },
  { id: "transport", label: "Transport", emoji: "⛽", bg: "#EFF6FF", text: "#1D4ED8", dot: "#3B82F6", budget: 400 },
  { id: "zdrowie",   label: "Zdrowie",   emoji: "💊", bg: "#F0FDF4", text: "#166534", dot: "#22C55E", budget: 150 },
  { id: "odziez",    label: "Odzież",    emoji: "👗", bg: "#F5F3FF", text: "#5B21B6", dot: "#8B5CF6", budget: 200 },
  { id: "dom",       label: "Dom",       emoji: "🏠", bg: "#FFFBEB", text: "#92400E", dot: "#F59E0B", budget: 300 },
  { id: "inne",      label: "Inne",      emoji: "📦", bg: "#F9FAFB", text: "#374151", dot: "#9CA3AF", budget: 200 },
];

const MOCK_OCR = {
  store: "Biedronka", amount: "47.83", date: "2026-03-03", category: "jedzenie",
  items: [
    { name: "Mleko 1L", price: "3.49" }, { name: "Chleb pszenny", price: "4.99" },
    { name: "Jogurt naturalny", price: "2.89" }, { name: "Jabłka 1kg", price: "5.99" },
    { name: "Makaron spaghetti", price: "3.29" },
  ],
};

const monthly = [
  { m: "Kwi", v: 1240 }, { m: "Maj", v: 980 }, { m: "Cze", v: 1560 },
  { m: "Lip", v: 2100 }, { m: "Sie", v: 1780 }, { m: "Wrz", v: 1320 },
  { m: "Paź", v: 1890 }, { m: "Lis", v: 2240 }, { m: "Gru", v: 3120 },
  { m: "Sty", v: 1450 }, { m: "Lut", v: 1680 }, { m: "Mar", v: 695 },
];

const weekly = [
  { d: "Pon", v: 45 }, { d: "Wt", v: 220 }, { d: "Śr", v: 93 },
  { d: "Czw", v: 38 }, { d: "Pt", v: 160 }, { d: "Sob", v: 0 }, { d: "Nd", v: 139 },
];

const radarData = [
  { axis: "Jedzenie", curr: 70, prev: 55 }, { axis: "Transport", curr: 77, prev: 90 },
  { axis: "Zdrowie", curr: 59, prev: 40 },  { axis: "Odzież", curr: 80, prev: 60 },
  { axis: "Dom", curr: 45, prev: 70 },      { axis: "Inne", curr: 55, prev: 45 },
];

const topStores = [
  { name: "Biedronka", count: 8, total: 234, emoji: "🛒" },
  { name: "Orlen",     count: 4, total: 880, emoji: "⛽" },
  { name: "Lidl",      count: 5, total: 312, emoji: "🛒" },
  { name: "H&M",       count: 2, total: 320, emoji: "👗" },
  { name: "Żabka",     count: 6, total: 89,  emoji: "🏪" },
];

// ─── HELPERS ─────────────────────────────────────────────────
function getCat(id) { return CATEGORIES.find(c => c.id === id) || CATEGORIES[5]; }

function getZodiac(dateStr) {
  if (!dateStr) return null;
  const [, m, d] = dateStr.split("-").map(Number);
  const signs = [
    { name: "Koziorożec", emoji: "♑", end: [1,19] }, { name: "Wodnik",    emoji: "♒", end: [2,18] },
    { name: "Ryby",       emoji: "♓", end: [3,20] }, { name: "Baran",     emoji: "♈", end: [4,19] },
    { name: "Byk",        emoji: "♉", end: [5,20] }, { name: "Bliźnięta", emoji: "♊", end: [6,20] },
    { name: "Rak",        emoji: "♋", end: [7,22] }, { name: "Lew",       emoji: "♌", end: [8,22] },
    { name: "Panna",      emoji: "♍", end: [9,22] }, { name: "Waga",      emoji: "♎", end: [10,22] },
    { name: "Skorpion",   emoji: "♏", end: [11,21]}, { name: "Strzelec",  emoji: "♐", end: [12,21] },
    { name: "Koziorożec", emoji: "♑", end: [12,31]},
  ];
  for (const s of signs) if (m < s.end[0] || (m === s.end[0] && d <= s.end[1])) return s;
  return signs[0];
}

async function generateHoroscope(zodiac, receipt, birthDate) {
  const prompt = `Jesteś astrologiem z poczuciem humoru specjalizującym się w horoskopach zakupowych. 
Napisz krótki, zabawny horoskop (3-4 zdania) po polsku dla znaku ${zodiac.name} (${zodiac.emoji}).
Uwzględnij ostatni paragon: ${receipt.store}, kwota ${receipt.amount} zł, kategoria ${receipt.category}.
Data urodzenia: ${birthDate}. Bądź ironiczny, zakończ radą finansową.
Odpowiedz TYLKO treścią horoskopu, bez nagłówka.`;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "Gwiazdy milczą... spróbuj ponownie.";
}

// ─── RADIAL RING ─────────────────────────────────────────────
function Ring({ pct, color, size = 44, stroke = 4 }) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#F3F4F6" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={circ - (Math.min(pct,100)/100)*circ}
        strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.6s ease" }} />
    </svg>
  );
}

// ─── SCAN CORNER ─────────────────────────────────────────────
function ScanCorner({ rotate = 0 }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M2 16 L2 2 L16 2" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ─── HOROSCOPE SHEET ─────────────────────────────────────────
function HoroscopeSheet({ onClose, lastReceipt }) {
  const [birthDate, setBirthDate] = useState("1990-06-15");
  const [horoscope, setHoroscope] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const zodiac = getZodiac(birthDate);

  const generate = async () => {
    setLoading(true); setHoroscope(null); setGenerated(false);
    try {
      const text = await generateHoroscope(zodiac, lastReceipt, birthDate);
      setHoroscope(text); setGenerated(true);
    } catch { setHoroscope("Merkury w retrograde. Spróbuj ponownie."); setGenerated(true); }
    setLoading(false);
  };

  const stars = Array.from({ length: 22 }, (_, i) => ({ x: (i * 137.5) % 100, y: (i * 97.3) % 100, size: (i%3)+1, op: 0.3+(i%4)*0.15, delay: (i*0.3)%2 }));

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(10,8,20,0.6)", backdropFilter: "blur(4px)" }} />
      <div style={{ position: "relative", zIndex: 1, background: "linear-gradient(180deg,#0D0B1A 0%,#12102A 40%,#0A1A12 100%)", borderRadius: "28px 28px 0 0", padding: "0 0 36px", boxShadow: "0 -8px 40px rgba(0,0,0,0.5)", overflow: "hidden", animation: "slideUp 0.38s cubic-bezier(.22,1,.36,1)" }}>
        <style>{`
          @keyframes slideUp { from{transform:translateY(100%);opacity:0} to{transform:translateY(0);opacity:1} }
          @keyframes twinkle { 0%,100%{opacity:var(--op);transform:scale(1)} 50%{opacity:calc(var(--op)*0.3);transform:scale(0.7)} }
          @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
          @keyframes horoFade { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
          .horo-text { animation: horoFade 0.5s ease both; }
          @keyframes spin { to{transform:rotate(360deg)} }
        `}</style>
        {/* Stars */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
          {stars.map((s,i) => <div key={i} style={{ position:"absolute", left:`${s.x}%`, top:`${s.y}%`, width:s.size, height:s.size, borderRadius:"50%", background:"#fff", "--op":s.op, opacity:s.op, animation:`twinkle ${1.5+s.delay}s ease-in-out infinite`, animationDelay:`${s.delay}s` }} />)}
        </div>
        {/* Handle */}
        <div style={{ display:"flex", justifyContent:"center", padding:"14px 0 0" }}>
          <div style={{ width:40, height:4, borderRadius:2, background:"#FFFFFF22" }} />
        </div>
        {/* Header */}
        <div style={{ textAlign:"center", padding:"16px 24px 0" }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#86EFAC", letterSpacing:"2px", textTransform:"uppercase", marginBottom:6 }}>✦ Horoskop Zakupowy ✦</div>
          <div style={{ fontSize:32, marginBottom:4 }}>{zodiac?.emoji}</div>
          <div style={{ fontSize:20, fontWeight:800, color:"#F0FDF4" }}>{zodiac?.name}</div>
        </div>
        {/* Birth date */}
        <div style={{ margin:"16px 22px 0" }}>
          <div style={{ fontSize:11, fontWeight:700, color:"#6EE7B7", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:8 }}>Twoja data urodzenia</div>
          <input type="date" value={birthDate} onChange={e=>{setBirthDate(e.target.value);setGenerated(false);setHoroscope(null);}}
            style={{ width:"100%", padding:"12px 16px", background:"#FFFFFF0D", border:"1px solid #FFFFFF18", borderRadius:14, color:"#E5E7EB", fontSize:15, fontWeight:600, fontFamily:"Nunito,sans-serif", outline:"none", colorScheme:"dark" }} />
        </div>
        {/* Last receipt */}
        <div style={{ margin:"10px 22px 0", background:"#FFFFFF08", borderRadius:14, border:"1px solid #FFFFFF10", padding:"12px 14px", display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:22 }}>{lastReceipt.icon}</span>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:12, color:"#6EE7B7", fontWeight:600 }}>Ostatni paragon</div>
            <div style={{ fontSize:14, fontWeight:700, color:"#E5E7EB" }}>{lastReceipt.store}</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:16, fontWeight:800, color:"#86EFAC" }}>{lastReceipt.amount} zł</div>
            <div style={{ fontSize:11, color:"#6EE7B7" }}>{lastReceipt.category}</div>
          </div>
        </div>
        {/* Generate button */}
        <div style={{ margin:"14px 22px 0" }}>
          <button onClick={generate} disabled={loading}
            style={{ width:"100%", padding:"15px", background: loading?"#1F2A1F":"linear-gradient(135deg,#166534,#15803D,#4ADE80)", border:"none", borderRadius:18, cursor:loading?"default":"pointer", fontFamily:"Nunito,sans-serif", fontSize:15, fontWeight:800, color:loading?"#4B5563":"#fff", boxShadow:loading?"none":"0 4px 20px #22C55E44", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
            {loading ? <><div style={{ width:18, height:18, borderRadius:"50%", border:"2px solid #374151", borderTopColor:"#6EE7B7", animation:"spin 0.7s linear infinite" }} />Gwiazdy przepowiadają...</> : <>{generated?"🔮 Wygeneruj ponownie":"🔮 Odczytaj gwiazdy"}</>}
          </button>
        </div>
        {/* Result */}
        {generated && horoscope && (
          <div className="horo-text" style={{ margin:"14px 22px 0", background:"linear-gradient(135deg,#0A1A12,#0D1F0D)", border:"1px solid #166534", borderRadius:18, padding:"16px", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:"linear-gradient(90deg,transparent,#4ADE80,#86EFAC,#4ADE80,transparent)", backgroundSize:"200% auto", animation:"shimmer 2s linear infinite" }} />
            <div style={{ fontSize:11, fontWeight:700, color:"#4ADE80", letterSpacing:"1.5px", textTransform:"uppercase", marginBottom:8 }}>✦ Przepowiednia ✦</div>
            <p style={{ fontSize:13.5, color:"#D1FAE5", lineHeight:1.75, margin:0, fontWeight:500 }}>{horoscope}</p>
          </div>
        )}
        <div style={{ margin:"12px 22px 0", textAlign:"center" }}>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", fontSize:12, fontWeight:700, color:"#6EE7B7", fontFamily:"Nunito,sans-serif" }}>Zamknij ✕</button>
        </div>
      </div>
    </div>
  );
}

// ─── SETTINGS MENU ───────────────────────────────────────────
function SettingsMenu({ onClose }) {
  return (
    <div style={{ position:"absolute", top:78, right:22, zIndex:100, background:"#fff", borderRadius:18, padding:6, boxShadow:"0 8px 32px rgba(0,0,0,0.14),0 2px 8px rgba(0,0,0,0.08)", border:"1px solid #E5E7EB", minWidth:210, animation:"menuDrop 0.2s cubic-bezier(.22,1,.36,1)" }}
      onClick={onClose}>
      {[
        { icon:"👤", label:"Profil i konto" }, { icon:"💰", label:"Budżety kategorii" },
        { icon:"🏷️", label:"Zarządzaj kategoriami" }, { icon:"☁️", label:"Google Drive · zsync." },
        { icon:"📤", label:"Eksportuj dane (CSV)" }, { icon:"🔔", label:"Powiadomienia" },
      ].map((item,i) => (
        <button key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 12px", borderRadius:12, cursor:"pointer", fontSize:13, fontWeight:700, color:"#374151", transition:"background 0.12s", border:"none", background:"none", fontFamily:"Nunito,sans-serif", width:"100%", textAlign:"left" }}
          onMouseEnter={e=>e.currentTarget.style.background="#F9FAFB"}
          onMouseLeave={e=>e.currentTarget.style.background="none"}>
          <span style={{ fontSize:16, width:24, textAlign:"center" }}>{item.icon}</span>{item.label}
        </button>
      ))}
      <div style={{ height:1, background:"#F3F4F6", margin:"4px 6px" }} />
      <button style={{ display:"flex", alignItems:"center", gap:10, padding:"11px 12px", borderRadius:12, cursor:"pointer", fontSize:13, fontWeight:700, color:"#DC2626", border:"none", background:"none", fontFamily:"Nunito,sans-serif", width:"100%", textAlign:"left" }}
        onMouseEnter={e=>e.currentTarget.style.background="#FEF2F2"}
        onMouseLeave={e=>e.currentTarget.style.background="none"}>
        <span style={{ fontSize:16, width:24, textAlign:"center" }}>🗑️</span>Wyczyść dane lokalne
      </button>
    </div>
  );
}

// ─── SHARED TOPBAR ────────────────────────────────────────────
function TopBar({ title, subtitle, showMenu, onToggleMenu, onBack }) {
  return (
    <div style={{ padding:"16px 22px 0", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        {onBack && (
          <button onClick={onBack} style={{ width:34, height:34, borderRadius:11, background:"#fff", border:"1.5px solid #E5E7EB", cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 1px 4px rgba(0,0,0,0.08)" }}>←</button>
        )}
        {!onBack && (
          <div style={{ width:34, height:34, borderRadius:11, background:"linear-gradient(135deg,#166534,#22C55E)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>🧾</div>
        )}
        <div>
          <div style={{ fontSize:18, fontWeight:900, color:"#111827", letterSpacing:"-0.4px" }}>{title}</div>
          {subtitle && <div style={{ fontSize:11, color:"#9CA3AF", fontWeight:600, marginTop:1 }}>{subtitle}</div>}
        </div>
      </div>
      <button onClick={onToggleMenu}
        style={{ width:38, height:38, borderRadius:13, background:showMenu?"#F0FDF4":"#fff", border:showMenu?"1.5px solid #BBF7D0":"1.5px solid #E5E7EB", cursor:"pointer", fontSize:19, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 1px 4px rgba(0,0,0,0.08)", transition:"all 0.15s" }}>
        ⚙️
      </button>
    </div>
  );
}

// ─── BOTTOM NAV ───────────────────────────────────────────────
function BottomNav({ active, onNav }) {
  return (
    <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"rgba(255,255,255,0.96)", backdropFilter:"blur(20px)", borderTop:"1px solid #E5E7EB", display:"flex", alignItems:"flex-end", paddingBottom:26, paddingTop:6 }}>
      {[
        { id:"dashboard", icon:"⊞", label:"Home" },
        { id:"receipts",  icon:"☰", label:"Paragony" },
        { id:"scan",      scan:true },
        { id:"stats",     icon:"◑", label:"Stats" },
        { id:"settings_page", icon:"⚙", label:"Opcje" },
      ].map(t => t.scan ? (
        <div key="scan" style={{ flex:1, display:"flex", justifyContent:"center" }}>
          <button onClick={()=>onNav("scan")}
            style={{ width:56, height:56, borderRadius:18, background:"linear-gradient(145deg,#4ADE80,#16A34A)", border:"none", cursor:"pointer", fontSize:26, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 6px 20px #22C55E55", marginTop:-10, fontFamily:"Nunito,sans-serif", transition:"transform 0.15s" }}>
            ＋
          </button>
        </div>
      ) : (
        <button key={t.id} onClick={()=>onNav(t.id)}
          style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, flex:1, padding:"10px 0", cursor:"pointer", background:"none", border:"none", color: active===t.id?"#16A34A":"#9CA3AF", fontFamily:"Nunito,sans-serif", transition:"all 0.15s" }}>
          <span style={{ fontSize:20 }}>{t.icon}</span>
          <span style={{ fontSize:10, fontWeight:700 }}>{t.label}</span>
        </button>
      ))}
    </div>
  );
}

// ─── SCREEN: DASHBOARD ───────────────────────────────────────
function Dashboard({ receipts, onNav, showMenu, onToggleMenu }) {
  const [showHoroscope, setShowHoroscope] = useState(false);
  const total = receipts.reduce((a,b)=>a+b.amount,0);
  const budget = 2000;
  const pct = Math.min(total/budget*100, 100);
  const lastReceipt = receipts[0];

  const pieData = CATEGORIES.map(cat => ({
    name: cat.label,
    value: receipts.filter(r=>r.category===cat.id).reduce((a,b)=>a+b.amount,0),
    color: cat.dot,
  })).filter(d=>d.value>0);

  return (
    <div style={{ height:"100%", background:"#F2F4F7", display:"flex", flexDirection:"column", position:"relative" }}>
      <div style={{ flex:1, overflowY:"auto", overflowX:"hidden", paddingBottom:100, scrollbarWidth:"none" }}>

        <TopBar title="PARAGONUS" subtitle="Marzec 2026" showMenu={showMenu} onToggleMenu={onToggleMenu} />
        {showMenu && <SettingsMenu onClose={onToggleMenu} />}

        {/* Sync badge */}
        <div style={{ padding:"8px 22px 0", display:"flex", gap:6 }}>
          <div style={{ display:"flex", alignItems:"center", gap:5, background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:10, padding:"4px 10px" }}>
            <div style={{ width:6, height:6, borderRadius:"50%", background:"#4ADE80" }} />
            <span style={{ fontSize:11, fontWeight:700, color:"#166534" }}>Drive zsync.</span>
          </div>
        </div>

        {/* Hero card */}
        <div style={{ margin:"12px 22px 0" }}>
          <div style={{ borderRadius:28, padding:"24px 22px", background:"linear-gradient(135deg,#1A4D1E 0%,#2D7A33 50%,#3A9E42 100%)", position:"relative", overflow:"hidden", boxShadow:"0 8px 32px rgba(45,122,51,0.35)" }}>
            <div style={{ position:"absolute", top:-50, right:-30, width:180, height:180, borderRadius:"50%", background:"radial-gradient(circle,#86EFAC30 0%,transparent 65%)", pointerEvents:"none" }} />
            <div style={{ position:"absolute", top:16, right:18, fontSize:52, opacity:0.08, pointerEvents:"none" }}>🌿</div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <div style={{ background:"#FFFFFF20", borderRadius:10, padding:"4px 12px", fontSize:12, fontWeight:700, color:"#BBF7D0" }}>📅 Marzec 2026</div>
              <div style={{ fontSize:12, color:"#BBF7D0", fontWeight:600 }}>{receipts.length} paragonów</div>
            </div>
            <div style={{ fontSize:48, fontWeight:900, color:"#FFFFFF", letterSpacing:"-2px", lineHeight:1 }}>
              {total.toFixed(2)}<span style={{ fontSize:20, fontWeight:600, color:"#BBF7D0", marginLeft:4 }}>zł</span>
            </div>
            <div style={{ marginTop:6, fontSize:12, color:"#BBF7D0" }}>
              Średnio <span style={{ color:"#86EFAC", fontWeight:700 }}>{(total/3).toFixed(0)} zł/dzień</span> · budżet: {budget.toLocaleString()} zł
            </div>
            <div style={{ marginTop:16 }}>
              <div style={{ height:7, background:"#FFFFFF18", borderRadius:4, overflow:"hidden" }}>
                <div style={{ height:"100%", borderRadius:4, width:`${pct.toFixed(0)}%`, background:pct>85?"linear-gradient(90deg,#EF4444,#DC2626)":"linear-gradient(90deg,#4ADE80,#22C55E)", transition:"width 0.7s ease" }} />
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
                <span style={{ fontSize:11, color:"#BBF7D0" }}>{pct.toFixed(0)}% budżetu</span>
                <span style={{ fontSize:11, color:"#BBF7D0" }}>zostało <strong style={{ color:"#F9FAFB" }}>{(budget-total).toFixed(0)} zł</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, margin:"12px 22px 0" }}>
          {[
            { label:"Największy zakup", val:"220 zł", sub:"⛽ Orlen · 2 mar" },
            { label:"Najczęstszy sklep", val:"3×", sub:"🛒 Biedronka / Lidl" },
          ].map((k,i)=>(
            <div key={i} style={{ background:"#fff", borderRadius:20, padding:"14px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
              <div style={{ fontSize:10, fontWeight:800, color:"#9CA3AF", letterSpacing:"0.6px", textTransform:"uppercase", marginBottom:6 }}>{k.label}</div>
              <div style={{ fontSize:22, fontWeight:900, color:"#111827" }}>{k.val}</div>
              <div style={{ fontSize:11, color:"#9CA3AF", marginTop:3 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Horoscope teaser */}
        <div style={{ margin:"12px 22px 0" }}>
          <div onClick={()=>setShowHoroscope(true)} style={{ borderRadius:22, padding:"16px 18px", background:"linear-gradient(135deg,#0D0B1A 0%,#12102A 60%,#0A1A12 100%)", border:"1px solid #1E1B4B", cursor:"pointer", position:"relative", overflow:"hidden", display:"flex", alignItems:"center", gap:14, boxShadow:"0 4px 20px rgba(34,197,94,0.08)" }}>
            {[{x:15,y:20},{x:75,y:15},{x:55,y:70},{x:90,y:50},{x:30,y:80}].map((s,i)=>(<div key={i} style={{ position:"absolute", left:`${s.x}%`, top:`${s.y}%`, width:i%2===0?2:3, height:i%2===0?2:3, borderRadius:"50%", background:"#fff", opacity:0.25+i*0.07, pointerEvents:"none" }} />))}
            <div style={{ fontSize:34, flexShrink:0, filter:"drop-shadow(0 0 8px #86EFAC66)" }}>🔮</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, fontWeight:800, color:"#E0F2FE" }}>Horoskop Zakupowy</div>
              <div style={{ fontSize:11, color:"#4B5563", fontWeight:600, marginTop:2 }}>Co mówią gwiazdy o Twoim ostatnim paragonie?</div>
            </div>
            <div style={{ background:"linear-gradient(135deg,#166534,#4ADE80)", borderRadius:12, padding:"7px 14px", fontSize:12, fontWeight:800, color:"#fff", boxShadow:"0 2px 10px #22C55E44", flexShrink:0 }}>Odczytaj ✦</div>
          </div>
        </div>

        {/* Bar chart */}
        <div style={{ margin:"12px 22px 0" }}>
          <div style={{ background:"#fff", borderRadius:22, padding:"16px 14px 10px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize:13, fontWeight:800, color:"#111827", marginBottom:2, padding:"0 4px" }}>Ostatnie 8 dni</div>
            <ResponsiveContainer width="100%" height={88}>
              <BarChart data={[{d:"24",v:45},{d:"25",v:12},{d:"26",v:89},{d:"27",v:35},{d:"28",v:160},{d:"01",v:93},{d:"02",v:258},{d:"03",v:48}]} barSize={20} margin={{top:0,right:4,bottom:0,left:-28}}>
                <XAxis dataKey="d" tick={{fontSize:10,fill:"#9CA3AF",fontFamily:"Nunito",fontWeight:700}} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Bar dataKey="v" radius={[7,7,3,3]}>
                  {[45,12,89,35,160,93,258,48].map((_,i)=><Cell key={i} fill={i===7?"#22C55E":"#D1FAE5"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart */}
        <div style={{ margin:"12px 22px 0" }}>
          <div style={{ background:"#fff", borderRadius:22, padding:"16px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize:13, fontWeight:800, color:"#111827", marginBottom:12 }}>Podział kategorii</div>
            <div style={{ display:"flex", alignItems:"center", gap:16 }}>
              <PieChart width={108} height={108}>
                <Pie data={pieData} cx={50} cy={50} innerRadius={28} outerRadius={50} dataKey="value" paddingAngle={3} startAngle={90} endAngle={-270}>
                  {pieData.map((e,i)=><Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
              <div style={{ flex:1, display:"flex", flexDirection:"column", gap:8 }}>
                {pieData.slice(0,4).map(cat=>(
                  <div key={cat.name} style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      <div style={{ width:8, height:8, borderRadius:"50%", background:cat.color }} />
                      <span style={{ fontSize:12, color:"#6B7280", fontWeight:600 }}>{cat.name}</span>
                    </div>
                    <span style={{ fontSize:13, fontWeight:800, color:"#111827" }}>{cat.value.toFixed(0)} zł</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent receipts */}
        <div style={{ margin:"16px 22px 0" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
            <span style={{ fontSize:11, fontWeight:800, color:"#9CA3AF", letterSpacing:"1px", textTransform:"uppercase" }}>Ostatnie paragony</span>
            <span onClick={()=>onNav("receipts")} style={{ fontSize:12, color:"#16A34A", fontWeight:700, cursor:"pointer" }}>Wszystkie →</span>
          </div>
          <div style={{ background:"#fff", borderRadius:22, padding:"4px 16px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
            {receipts.slice(0,4).map((r,i)=>{
              const cat = getCat(r.category);
              return (
                <div key={r.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 0", borderBottom:i<3?"1px solid #F3F4F6":"none" }}>
                  <div style={{ width:42, height:42, borderRadius:14, background:"#F9FAFB", display:"flex", alignItems:"center", justifyContent:"center", fontSize:19, flexShrink:0 }}>{r.icon}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:14, fontWeight:700, color:"#111827", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{r.store}</div>
                    <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:3 }}>
                      <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"2px 8px", borderRadius:99, background:cat.bg, color:cat.text, fontSize:11, fontWeight:700 }}>
                        <span style={{ width:5, height:5, borderRadius:"50%", background:cat.dot, display:"inline-block" }} />{cat.label}
                      </span>
                      <span style={{ fontSize:11, color:"#9CA3AF", fontWeight:600 }}>{r.date.slice(8)}.{r.date.slice(5,7)}</span>
                    </div>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    <div style={{ fontSize:15, fontWeight:800, color:"#111827" }}>{r.amount.toFixed(2)}</div>
                    <div style={{ fontSize:11, color:"#9CA3AF", fontWeight:600 }}>zł</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sync banner */}
        <div style={{ margin:"12px 22px 0", background:"#F0FDF4", borderRadius:16, padding:"12px 16px", border:"1px solid #BBF7D0", display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:18 }}>🌿</span>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:12, fontWeight:700, color:"#166534" }}>Zsynchronizowano z Google Drive</div>
            <div style={{ fontSize:11, color:"#4ADE80", marginTop:1, fontWeight:600 }}>Dzisiaj, 9:15</div>
          </div>
          <div style={{ background:"#BBF7D0", color:"#166534", fontSize:11, fontWeight:800, padding:"4px 10px", borderRadius:8 }}>OK ✓</div>
        </div>

      </div>
      {showHoroscope && <HoroscopeSheet onClose={()=>setShowHoroscope(false)} lastReceipt={lastReceipt} />}
    </div>
  );
}

// ─── SCREEN: RECEIPTS LIST ────────────────────────────────────
function ReceiptsList({ receipts, showMenu, onToggleMenu }) {
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const filtered = receipts.filter(r => {
    const matchSearch = r.store.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "all" || r.category === filterCat;
    return matchSearch && matchCat;
  });

  return (
    <div style={{ height:"100%", background:"#F2F4F7", display:"flex", flexDirection:"column" }}>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:100, scrollbarWidth:"none" }}>
        <TopBar title="Paragony" subtitle={`${receipts.length} zapisanych`} showMenu={showMenu} onToggleMenu={onToggleMenu} />
        {showMenu && <SettingsMenu onClose={onToggleMenu} />}

        {/* Search */}
        <div style={{ margin:"12px 22px 0", position:"relative" }}>
          <span style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", fontSize:16, color:"#9CA3AF" }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Szukaj sklepu..."
            style={{ width:"100%", padding:"12px 14px 12px 40px", background:"#fff", border:"1.5px solid #E5E7EB", borderRadius:16, fontSize:14, fontWeight:600, fontFamily:"Nunito,sans-serif", color:"#111827", outline:"none" }} />
        </div>

        {/* Category filter */}
        <div style={{ margin:"10px 22px 0", display:"flex", gap:6, overflowX:"auto", paddingBottom:4, scrollbarWidth:"none" }}>
          <button onClick={()=>setFilterCat("all")}
            style={{ flexShrink:0, padding:"6px 14px", borderRadius:12, border:"none", cursor:"pointer", fontFamily:"Nunito,sans-serif", fontSize:12, fontWeight:800, background:filterCat==="all"?"#166534":"#fff", color:filterCat==="all"?"#fff":"#6B7280", boxShadow:"0 1px 4px rgba(0,0,0,0.08)" }}>
            Wszystkie
          </button>
          {CATEGORIES.map(cat=>(
            <button key={cat.id} onClick={()=>setFilterCat(filterCat===cat.id?"all":cat.id)}
              style={{ flexShrink:0, padding:"6px 12px", borderRadius:12, border:"none", cursor:"pointer", fontFamily:"Nunito,sans-serif", fontSize:12, fontWeight:800, background:filterCat===cat.id?cat.bg:"#fff", color:filterCat===cat.id?cat.text:"#6B7280", boxShadow:filterCat===cat.id?`0 0 0 2px ${cat.dot}`:"0 1px 4px rgba(0,0,0,0.08)" }}>
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>

        {/* List */}
        <div style={{ margin:"12px 22px 0", background:"#fff", borderRadius:22, padding:"4px 16px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
          {filtered.length === 0 ? (
            <div style={{ padding:"32px 0", textAlign:"center", color:"#9CA3AF", fontSize:14, fontWeight:600 }}>Brak paragonów 🧾</div>
          ) : filtered.map((r,i)=>{
            const cat = getCat(r.category);
            return (
              <div key={r.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 0", borderBottom:i<filtered.length-1?"1px solid #F3F4F6":"none" }}>
                <div style={{ width:44, height:44, borderRadius:14, background:"#F9FAFB", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>{r.icon}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:14, fontWeight:700, color:"#111827", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{r.store}</div>
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:3 }}>
                    <span style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"2px 8px", borderRadius:99, background:cat.bg, color:cat.text, fontSize:11, fontWeight:700 }}>
                      <span style={{ width:5, height:5, borderRadius:"50%", background:cat.dot, display:"inline-block" }} />{cat.label}
                    </span>
                    <span style={{ fontSize:11, color:"#9CA3AF", fontWeight:600 }}>{r.date.slice(8)}.{r.date.slice(5,7)}</span>
                  </div>
                </div>
                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontSize:15, fontWeight:800, color:"#111827" }}>{r.amount.toFixed(2)}</div>
                  <div style={{ fontSize:11, color:"#9CA3AF", fontWeight:600 }}>zł</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary bar */}
        <div style={{ margin:"12px 22px 0", background:"#fff", borderRadius:16, padding:"14px 16px", boxShadow:"0 2px 8px rgba(0,0,0,0.05)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:13, fontWeight:700, color:"#6B7280" }}>{filtered.length} paragonów</span>
          <span style={{ fontSize:16, fontWeight:900, color:"#111827" }}>{filtered.reduce((a,b)=>a+b.amount,0).toFixed(2)} zł</span>
        </div>
      </div>
    </div>
  );
}

// ─── SCREEN: SCANNER ─────────────────────────────────────────
function Scanner({ onSaved, onClose }) {
  const [step, setStep] = useState("camera");
  const [scanProgress, setScanProgress] = useState(0);
  const [flashOn, setFlashOn] = useState(false);
  const [form, setForm] = useState({ store:"", amount:"", date:"", category:"jedzenie", note:"" });

  const startScan = () => {
    setStep("scanning"); setScanProgress(0);
    let p = 0;
    const timer = setInterval(()=>{
      p += 2; setScanProgress(p);
      if (p >= 100) {
        clearInterval(timer);
        setTimeout(()=>{ setForm({ store:MOCK_OCR.store, amount:MOCK_OCR.amount, date:MOCK_OCR.date, category:MOCK_OCR.category, note:"" }); setStep("review"); }, 400);
      }
    }, 40);
  };

  const activeCat = getCat(form.category);

  if (step === "saved") return (
    <div style={{ height:"100%", background:"#F2F4F7", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"0 32px", position:"relative" }}>
      {[...Array(12)].map((_,i)=>(
        <div key={i} style={{ position:"absolute", left:`${10+(i*73)%80}%`, top:`${15+(i*59)%40}%`, width:8+(i%3)*4, height:8+(i%3)*4, borderRadius:i%2===0?"50%":"3px", background:["#4ADE80","#86EFAC","#22C55E","#BBF7D0","#166534"][i%5], animation:`confetti2 ${1+(i%3)*0.4}s ease ${i*0.08}s both`, pointerEvents:"none" }} />
      ))}
      <style>{`@keyframes confetti2{0%{transform:translateY(0) rotate(0deg);opacity:1}100%{transform:translateY(60px) rotate(540deg);opacity:0}}`}</style>
      <div style={{ width:90, height:90, borderRadius:"50%", background:"linear-gradient(135deg,#166534,#22C55E)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:42, marginBottom:24, boxShadow:"0 8px 32px #22C55E44", animation:"checkPop2 0.5s cubic-bezier(.22,1,.36,1) 0.1s both" }}>✓</div>
      <style>{`@keyframes checkPop2{0%{transform:scale(0) rotate(-20deg);opacity:0}60%{transform:scale(1.15) rotate(4deg);opacity:1}100%{transform:scale(1) rotate(0deg);opacity:1}}`}</style>
      <div style={{ fontSize:26, fontWeight:900, color:"#111827", letterSpacing:"-0.5px", marginBottom:8, textAlign:"center" }}>Paragon zapisany!</div>
      <div style={{ fontSize:14, color:"#6B7280", textAlign:"center", lineHeight:1.6, marginBottom:32 }}>
        {form.store} · {parseFloat(form.amount).toFixed(2)} zł<br/>
        <span style={{ color:"#16A34A", fontWeight:700 }}>Zsync. przy następnym połączeniu</span>
      </div>
      <div style={{ width:"100%", display:"flex", flexDirection:"column", gap:10 }}>
        <button onClick={()=>setStep("camera")} style={{ width:"100%", padding:"15px", background:"linear-gradient(135deg,#166534,#15803D,#22C55E)", border:"none", borderRadius:18, cursor:"pointer", fontFamily:"Nunito,sans-serif", fontSize:15, fontWeight:900, color:"#fff", boxShadow:"0 6px 24px #22C55E44" }}>📷 Skanuj kolejny</button>
        <button onClick={onClose} style={{ width:"100%", padding:"14px", background:"#fff", border:"1.5px solid #E5E7EB", borderRadius:18, cursor:"pointer", fontFamily:"Nunito,sans-serif", fontSize:15, fontWeight:800, color:"#374151" }}>← Wróć do dashboardu</button>
      </div>
    </div>
  );

  if (step === "review") return (
    <div style={{ height:"100%", background:"#F2F4F7", display:"flex", flexDirection:"column" }}>
      <div style={{ flex:1, overflowY:"auto", padding:"54px 22px 110px", scrollbarWidth:"none" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
          <button onClick={()=>setStep("camera")} style={{ width:36, height:36, borderRadius:12, background:"#fff", border:"none", cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 1px 4px rgba(0,0,0,0.1)" }}>←</button>
          <div>
            <div style={{ fontSize:19, fontWeight:900, color:"#111827" }}>Sprawdź dane</div>
            <div style={{ fontSize:12, color:"#16A34A", fontWeight:600 }}>✓ OCR rozpoznał dane — sprawdź i popraw</div>
          </div>
        </div>

        {/* OCR badge */}
        <div style={{ background:"#F0FDF4", border:"1px solid #BBF7D0", borderRadius:14, padding:"10px 14px", marginBottom:16, display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ fontSize:20 }}>🤖</div>
          <div><div style={{ fontSize:12, fontWeight:800, color:"#166534" }}>Tesseract OCR · pewność 94%</div><div style={{ fontSize:11, color:"#4ADE80", fontWeight:600 }}>Dane wyodrębnione automatycznie</div></div>
          <div style={{ marginLeft:"auto", background:"#BBF7D0", borderRadius:8, padding:"3px 10px", fontSize:11, fontWeight:800, color:"#166534" }}>94% ✓</div>
        </div>

        {/* Fields */}
        {[
          { label:"Sklep / Sprzedawca", key:"store", placeholder:"np. Biedronka", type:"text" },
        ].map(f=>(
          <div key={f.key} style={{ marginBottom:12 }}>
            <div style={{ fontSize:11, fontWeight:800, color:"#6B7280", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:6 }}>{f.label}</div>
            <input value={form[f.key]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))} placeholder={f.placeholder} type={f.type}
              style={{ width:"100%", padding:"13px 14px", background:form[f.key]?"#F0FDF4":"#F9FAFB", border:`1.5px solid ${form[f.key]?"#86EFAC":"#E5E7EB"}`, borderRadius:14, fontSize:15, fontWeight:700, fontFamily:"Nunito,sans-serif", color:"#111827", outline:"none" }} />
          </div>
        ))}

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:12 }}>
          {[{label:"Kwota (zł)",key:"amount",type:"number"},{label:"Data",key:"date",type:"date"}].map(f=>(
            <div key={f.key}>
              <div style={{ fontSize:11, fontWeight:800, color:"#6B7280", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:6 }}>{f.label}</div>
              <input value={form[f.key]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))} type={f.type}
                style={{ width:"100%", padding:"13px 14px", background:form[f.key]?"#F0FDF4":"#F9FAFB", border:`1.5px solid ${form[f.key]?"#86EFAC":"#E5E7EB"}`, borderRadius:14, fontSize:15, fontWeight:700, fontFamily:"Nunito,sans-serif", color:"#111827", outline:"none" }} />
            </div>
          ))}
        </div>

        {/* Category */}
        <div style={{ marginBottom:12 }}>
          <div style={{ fontSize:11, fontWeight:800, color:"#6B7280", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:8 }}>Kategoria</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {CATEGORIES.map(cat=>(
              <button key={cat.id} onClick={()=>setForm(p=>({...p,category:cat.id}))}
                style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"8px 14px", borderRadius:12, border:"none", cursor:"pointer", fontFamily:"Nunito,sans-serif", fontSize:13, fontWeight:700, background:form.category===cat.id?cat.bg:"#fff", color:form.category===cat.id?cat.text:"#6B7280", boxShadow:form.category===cat.id?`0 0 0 2px ${cat.dot}`:"0 1px 4px rgba(0,0,0,0.08)", transition:"all 0.15s" }}>
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Items */}
        <div style={{ marginBottom:12 }}>
          <div style={{ fontSize:11, fontWeight:800, color:"#6B7280", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:8 }}>Wykryte pozycje</div>
          <div style={{ background:"#fff", borderRadius:18, boxShadow:"0 1px 6px rgba(0,0,0,0.06)", overflow:"hidden" }}>
            {MOCK_OCR.items.map((item,i)=>(
              <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"10px 14px", borderBottom:i<MOCK_OCR.items.length-1?"1px solid #F3F4F6":"none" }}>
                <span style={{ fontSize:13, color:"#374151", fontWeight:600 }}>{item.name}</span>
                <span style={{ fontSize:13, fontWeight:800, color:"#111827" }}>{item.price} zł</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save bar */}
      <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"rgba(242,244,247,0.96)", backdropFilter:"blur(16px)", padding:"14px 22px 36px", borderTop:"1px solid #E5E7EB" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <div>
            <div style={{ fontSize:11, color:"#9CA3AF", fontWeight:600 }}>Do zapisania</div>
            <div style={{ fontSize:20, fontWeight:900, color:"#111827" }}>{form.amount?`${parseFloat(form.amount).toFixed(2)} zł`:"—"}{form.store&&<span style={{ fontSize:13, color:"#9CA3AF", marginLeft:6 }}>· {form.store}</span>}</div>
          </div>
          <span style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"7px 12px", borderRadius:12, background:activeCat.bg, color:activeCat.text, fontSize:12, fontWeight:700 }}>{activeCat.emoji} {activeCat.label}</span>
        </div>
        <button onClick={()=>{ onSaved({ store:form.store, amount:parseFloat(form.amount)||0, category:form.category, date:form.date, icon:getCat(form.category).emoji }); setStep("saved"); }}
          style={{ width:"100%", padding:"16px", background:"linear-gradient(135deg,#166534,#15803D,#22C55E)", border:"none", borderRadius:18, cursor:"pointer", fontFamily:"Nunito,sans-serif", fontSize:16, fontWeight:900, color:"#fff", boxShadow:"0 6px 24px #22C55E44" }}>
          💾 Zapisz paragon
        </button>
      </div>
    </div>
  );

  // Camera / scanning
  return (
    <div style={{ height:"100%", background:"#0A0A0A", display:"flex", flexDirection:"column" }}>
      <style>{`
        @keyframes scanLine2{0%{top:15%;opacity:0}10%{opacity:1}90%{opacity:1}100%{top:85%;opacity:0}}
        @keyframes pulseRing2{0%{transform:scale(1);opacity:0.6}100%{transform:scale(1.6);opacity:0}}
      `}</style>
      <div style={{ padding:"52px 24px 16px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <button onClick={onClose} style={{ background:"#FFFFFF18", border:"none", cursor:"pointer", width:38, height:38, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, color:"#fff" }}>✕</button>
        <div style={{ fontSize:15, fontWeight:800, color:"#fff" }}>Skanuj paragon</div>
        <button onClick={()=>setFlashOn(f=>!f)} style={{ background:flashOn?"#FBBF24":"#FFFFFF18", border:"none", cursor:"pointer", width:38, height:38, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, transition:"background 0.2s" }}>⚡</button>
      </div>

      <div style={{ flex:1, position:"relative", margin:"0 24px", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ position:"absolute", inset:0, borderRadius:24, overflow:"hidden", background:"linear-gradient(160deg,#1a1a2e,#16213e,#0f3460)" }}>
          <div style={{ position:"absolute", left:"50%", top:"50%", transform:"translate(-50%,-50%) rotate(-2deg)", width:"65%", padding:"16px 12px", background:"rgba(255,255,255,0.92)", borderRadius:4, boxShadow:"0 8px 30px rgba(0,0,0,0.4)" }}>
            {["BIEDRONKA","─────────────","Mleko 1L    3.49","Chleb       4.99","Jogurt      2.89","─────────────","SUMA:      47.83 zł","03.03.2026"].map((line,i)=>(
              <div key={i} style={{ fontFamily:"monospace", fontSize:i===0?9:i===6?10:7.5, fontWeight:i===0||i===6?800:400, color:"#1a1a1a", textAlign:"center", letterSpacing:i===0?"2px":"0.5px", marginBottom:3, opacity:step==="scanning"?0.6:1 }}>{line}</div>
            ))}
          </div>
          {step==="scanning" && scanProgress>40 && [
            {top:"28%",left:"22%",w:"22%",label:"sklep"},
            {top:"65%",left:"22%",w:"40%",label:"suma"},
            {top:"73%",left:"22%",w:"30%",label:"data"},
          ].map((box,i)=>(
            <div key={i} style={{ position:"absolute", top:box.top, left:box.left, width:box.w, height:14, border:"1.5px solid #4ADE80", borderRadius:3, background:"#4ADE8022" }}>
              <div style={{ position:"absolute", top:-16, left:0, fontSize:8, fontWeight:700, color:"#4ADE80", textTransform:"uppercase" }}>{box.label}</div>
            </div>
          ))}
          {step==="scanning" && <div style={{ position:"absolute", left:"10%", right:"10%", height:2, background:"linear-gradient(90deg,transparent,#4ADE80,#86EFAC,#4ADE80,transparent)", boxShadow:"0 0 12px #4ADE80", animation:"scanLine2 2s ease-in-out infinite", borderRadius:1 }} />}
        </div>
        <div style={{ position:"absolute", top:16, left:16 }}><ScanCorner rotate={0} /></div>
        <div style={{ position:"absolute", top:16, right:16 }}><ScanCorner rotate={90} /></div>
        <div style={{ position:"absolute", bottom:16, right:16 }}><ScanCorner rotate={180} /></div>
        <div style={{ position:"absolute", bottom:16, left:16 }}><ScanCorner rotate={270} /></div>
        {step==="camera" && <div style={{ position:"absolute", bottom:24, left:"50%", transform:"translateX(-50%)", background:"#00000077", borderRadius:99, padding:"6px 16px", fontSize:12, color:"#fff", fontWeight:600, whiteSpace:"nowrap", backdropFilter:"blur(8px)" }}>Ustaw paragon w ramce</div>}
        {step==="scanning" && (
          <div style={{ position:"absolute", bottom:16, left:16, right:16, background:"#000000AA", borderRadius:12, padding:"10px 14px", backdropFilter:"blur(8px)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <span style={{ fontSize:11, fontWeight:700, color:"#4ADE80", letterSpacing:"1px" }}>ANALIZOWANIE OCR...</span>
              <span style={{ fontSize:11, fontWeight:800, color:"#fff" }}>{scanProgress}%</span>
            </div>
            <div style={{ height:4, background:"#FFFFFF22", borderRadius:2, overflow:"hidden" }}>
              <div style={{ height:"100%", borderRadius:2, width:`${scanProgress}%`, background:"linear-gradient(90deg,#22C55E,#86EFAC)", transition:"width 0.08s linear" }} />
            </div>
          </div>
        )}
      </div>

      <div style={{ padding:"24px 32px 48px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <button style={{ width:52, height:52, borderRadius:16, background:"#FFFFFF15", border:"none", cursor:"pointer", fontSize:22, display:"flex", alignItems:"center", justifyContent:"center" }}>🖼️</button>
        <div style={{ position:"relative" }}>
          {step==="camera" && <div style={{ position:"absolute", inset:-8, borderRadius:"50%", border:"2px solid #4ADE8055", animation:"pulseRing2 1.8s ease-out infinite" }} />}
          <button onClick={startScan} disabled={step==="scanning"}
            style={{ width:72, height:72, borderRadius:"50%", background:step==="scanning"?"linear-gradient(135deg,#166534,#22C55E)":"#ffffff", border:`4px solid ${step==="scanning"?"#4ADE80":"#FFFFFF55"}`, cursor:step==="scanning"?"default":"pointer", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 20px rgba(0,0,0,0.4)", transition:"all 0.2s", fontSize:step==="scanning"?26:0 }}>
            {step==="scanning"&&"🔍"}
          </button>
        </div>
        <button onClick={()=>{ setForm({store:"",amount:"",date:new Date().toISOString().slice(0,10),category:"jedzenie",note:""}); setStep("review"); }}
          style={{ width:52, height:52, borderRadius:16, background:"#FFFFFF15", border:"none", cursor:"pointer", fontSize:20, display:"flex", alignItems:"center", justifyContent:"center" }}>✏️</button>
      </div>
    </div>
  );
}

// ─── SCREEN: STATS ────────────────────────────────────────────
function Stats({ receipts, showMenu, onToggleMenu }) {
  const [period, setPeriod] = useState("Miesiąc");
  const [tab, setTab] = useState("przegląd");
  const total = CATEGORIES.reduce((a,cat)=>a+receipts.filter(r=>r.category===cat.id).reduce((s,r)=>s+r.amount,0),0);
  const catStats = CATEGORIES.map(cat=>({ ...cat, value: receipts.filter(r=>r.category===cat.id).reduce((s,r)=>s+r.amount,0), pct: Math.round(receipts.filter(r=>r.category===cat.id).reduce((s,r)=>s+r.amount,0)/total*100)||0 }));
  const chartData = period==="Tydzień"?weekly:period==="Rok"?monthly:monthly.slice(-4);
  const chartKey = period==="Tydzień"?"d":"m";

  const CustomTooltip = ({active,payload,label})=>{
    if(!active||!payload?.length) return null;
    return <div style={{background:"#1F2937",borderRadius:10,padding:"8px 12px",border:"1px solid #374151"}}><div style={{fontSize:11,color:"#9CA3AF",fontWeight:700}}>{label}</div><div style={{fontSize:15,fontWeight:900,color:"#fff"}}>{payload[0].value.toLocaleString()} zł</div></div>;
  };

  return (
    <div style={{ height:"100%", background:"#F2F4F7", display:"flex", flexDirection:"column" }}>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:100, scrollbarWidth:"none" }}>
        <TopBar title="Statystyki" subtitle={`Marzec 2026 · ${receipts.length} paragonów`} showMenu={showMenu} onToggleMenu={onToggleMenu} />
        {showMenu && <SettingsMenu onClose={onToggleMenu} />}

        {/* Period */}
        <div style={{ margin:"12px 22px 0" }}>
          <div style={{ background:"#E5E7EB", borderRadius:14, padding:3, display:"flex", gap:2 }}>
            {["Tydzień","Miesiąc","Rok"].map(p=>(
              <button key={p} onClick={()=>setPeriod(p)}
                style={{ flex:1, padding:"7px 0", border:"none", cursor:"pointer", fontFamily:"Nunito,sans-serif", fontSize:12, fontWeight:800, borderRadius:10, transition:"all 0.15s", background:period===p?"#fff":"transparent", color:period===p?"#111827":"#9CA3AF", boxShadow:period===p?"0 1px 4px rgba(0,0,0,0.1)":"none" }}>
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* KPIs */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, margin:"10px 22px 0" }}>
          {[{label:"Wydano",val:`${total.toFixed(0)} zł`,sub:"+12% vs poprzedni"},{label:"Paragonów",val:receipts.length,sub:`avg ${(total/receipts.length).toFixed(0)} zł`},{label:"Dni",val:"3",sub:"od ostatniego"}].map((k,i)=>(
            <div key={i} style={{ background:"#fff", borderRadius:20, padding:"12px 10px", boxShadow:"0 2px 8px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize:10, fontWeight:800, color:"#9CA3AF", textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:4 }}>{k.label}</div>
              <div style={{ fontSize:i===0?13:20, fontWeight:900, color:"#111827", lineHeight:1 }}>{k.val}</div>
              <div style={{ fontSize:10, fontWeight:700, color:i===0?"#16A34A":"#9CA3AF", marginTop:3 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Sub tabs */}
        <div style={{ margin:"14px 22px 0", display:"flex", borderBottom:"1px solid #E5E7EB" }}>
          {[["przegląd","📊 Przegląd"],["kategorie","🏷️ Kategorie"],["sklepy","🏪 Sklepy"]].map(([id,label])=>(
            <button key={id} onClick={()=>setTab(id)}
              style={{ flex:1, padding:"9px 0", border:"none", cursor:"pointer", fontFamily:"Nunito,sans-serif", fontSize:13, fontWeight:800, background:"none", color:tab===id?"#166534":"#9CA3AF", borderBottom:tab===id?"2px solid #22C55E":"2px solid transparent", transition:"all 0.15s" }}>
              {label}
            </button>
          ))}
        </div>

        {tab==="przegląd" && <>
          {/* Area chart */}
          <div style={{ margin:"12px 22px 0" }}>
            <div style={{ background:"#fff", borderRadius:22, padding:"16px 14px 10px", boxShadow:"0 2px 10px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize:13, fontWeight:800, color:"#111827", marginBottom:2, padding:"0 4px" }}>Trend wydatków</div>
              <ResponsiveContainer width="100%" height={130}>
                <AreaChart data={chartData} margin={{top:8,right:4,bottom:0,left:-28}}>
                  <defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22C55E" stopOpacity={0.25}/><stop offset="95%" stopColor="#22C55E" stopOpacity={0.02}/></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                  <XAxis dataKey={chartKey} tick={{fontSize:11,fill:"#9CA3AF",fontFamily:"Nunito",fontWeight:700}} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="v" stroke="#22C55E" strokeWidth={2.5} fill="url(#gg)" dot={{fill:"#22C55E",r:3,strokeWidth:0}} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Mini donut */}
          <div style={{ margin:"10px 22px 0" }}>
            <div style={{ background:"#fff", borderRadius:22, padding:"16px", boxShadow:"0 2px 10px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize:13, fontWeight:800, color:"#111827", marginBottom:12 }}>Podział kategorii</div>
              <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                <PieChart width={100} height={100}>
                  <Pie data={catStats.filter(c=>c.value>0)} cx={46} cy={46} innerRadius={26} outerRadius={46} dataKey="value" paddingAngle={2} startAngle={90} endAngle={-270}>
                    {catStats.filter(c=>c.value>0).map((c,i)=><Cell key={i} fill={c.dot} />)}
                  </Pie>
                </PieChart>
                <div style={{ flex:1, display:"flex", flexDirection:"column", gap:8 }}>
                  {catStats.filter(c=>c.value>0).slice(0,4).map(cat=>(
                    <div key={cat.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                        <div style={{ width:8, height:8, borderRadius:"50%", background:cat.dot }} />
                        <span style={{ fontSize:12, color:"#6B7280", fontWeight:600 }}>{cat.label}</span>
                      </div>
                      <span style={{ fontSize:12, fontWeight:900, color:"#111827" }}>{cat.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Radar */}
          <div style={{ margin:"10px 22px 0" }}>
            <div style={{ background:"#fff", borderRadius:22, padding:"16px 14px 8px", boxShadow:"0 2px 10px rgba(0,0,0,0.05)" }}>
              <div style={{ fontSize:13, fontWeight:800, color:"#111827", marginBottom:4 }}>Mar vs Lut</div>
              <ResponsiveContainer width="100%" height={160}>
                <RadarChart data={radarData} margin={{top:4,right:16,bottom:4,left:16}}>
                  <PolarGrid stroke="#F3F4F6" />
                  <PolarAngleAxis dataKey="axis" tick={{fontSize:10,fill:"#9CA3AF",fontFamily:"Nunito",fontWeight:700}} />
                  <Radar name="Marzec" dataKey="curr" stroke="#22C55E" fill="#22C55E" fillOpacity={0.18} strokeWidth={2} />
                  <Radar name="Luty" dataKey="prev" stroke="#E5E7EB" fill="#9CA3AF" fillOpacity={0.08} strokeWidth={1.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>}

        {tab==="kategorie" && <>
          <div style={{ margin:"12px 22px 0" }}>
            <div style={{ background:"#fff", borderRadius:22, padding:"6px 16px", boxShadow:"0 2px 10px rgba(0,0,0,0.05)" }}>
              {catStats.filter(c=>c.value>0).map((cat,i,arr)=>{
                const bpct = Math.min(Math.round(cat.value/cat.budget*100),100);
                return (
                  <div key={cat.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 0", borderBottom:i<arr.length-1?"1px solid #F3F4F6":"none" }}>
                    <div style={{ position:"relative", flexShrink:0 }}>
                      <Ring pct={bpct} color={cat.dot} />
                      <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>{cat.emoji}</div>
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex", justifyContent:"space-between" }}>
                        <span style={{ fontSize:13, fontWeight:800, color:"#111827" }}>{cat.label}</span>
                        <span style={{ fontSize:14, fontWeight:900, color:"#111827" }}>{cat.value.toFixed(0)} zł</span>
                      </div>
                      <div style={{ marginTop:5, height:4, background:"#F3F4F6", borderRadius:2, overflow:"hidden" }}>
                        <div style={{ height:"100%", borderRadius:2, width:`${bpct}%`, background:bpct>90?"#EF4444":cat.dot, transition:"width 0.5s" }} />
                      </div>
                      <div style={{ display:"flex", justifyContent:"space-between", marginTop:3 }}>
                        <span style={{ fontSize:10, color:"#9CA3AF", fontWeight:600 }}>{bpct}% budżetu</span>
                        <span style={{ fontSize:10, color:"#9CA3AF", fontWeight:600 }}>limit: {cat.budget} zł</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>}

        {tab==="sklepy" && <>
          <div style={{ margin:"12px 22px 0" }}>
            <div style={{ background:"#fff", borderRadius:22, padding:"6px 16px", boxShadow:"0 2px 10px rgba(0,0,0,0.05)" }}>
              {topStores.map((store,i)=>(
                <div key={store.name} style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 0", borderBottom:i<topStores.length-1?"1px solid #F3F4F6":"none" }}>
                  <div style={{ width:28, height:28, borderRadius:10, background:i===0?"#FEF3C7":i===1?"#F3F4F6":"#F9FAFB", display:"flex", alignItems:"center", justifyContent:"center", fontSize:i<3?14:12, fontWeight:900, color:i===0?"#D97706":i===1?"#6B7280":"#9CA3AF", flexShrink:0 }}>{i<3?["🥇","🥈","🥉"][i]:`#${i+1}`}</div>
                  <div style={{ width:38, height:38, borderRadius:12, background:"#F9FAFB", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{store.emoji}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:14, fontWeight:800, color:"#111827" }}>{store.name}</div>
                    <div style={{ fontSize:11, color:"#9CA3AF", fontWeight:600, marginTop:2 }}>{store.count} wizyt</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontSize:15, fontWeight:900, color:"#111827" }}>{store.total} zł</div>
                    <div style={{ fontSize:11, color:"#9CA3AF", fontWeight:600 }}>avg {Math.round(store.total/store.count)} zł</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ margin:"10px 22px 0", background:"linear-gradient(135deg,#F0FDF4,#DCFCE7)", border:"1px solid #BBF7D0", borderRadius:18, padding:"16px", display:"flex", gap:12 }}>
            <div style={{ fontSize:24 }}>💡</div>
            <div>
              <div style={{ fontSize:13, fontWeight:800, color:"#166534", marginBottom:4 }}>Spostrzeżenie AI</div>
              <div style={{ fontSize:12, color:"#15803D", lineHeight:1.6 }}>Wydajesz w Orlenie <strong>220 zł średnio</strong> — 4× więcej niż w innych sklepach. Rozważ tankowanie przy A1 — oszczędność <strong>15 gr/litr</strong>.</div>
            </div>
          </div>
        </>}

      </div>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("dashboard");
  const [receipts, setReceipts] = useState(INITIAL_RECEIPTS);
  const [showMenu, setShowMenu] = useState(false);

  const handleSaved = (newReceipt) => {
    setReceipts(prev => [{ ...newReceipt, id: Date.now() }, ...prev]);
  };

  const handleNav = (s) => { setScreen(s); setShowMenu(false); };

  return (
    <div style={{
      fontFamily: "'Nunito', system-ui, sans-serif",
      background: "#E8ECF0",
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "flex-start",
      padding: "28px 16px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { display: none; }
        @keyframes menuDrop { from{opacity:0;transform:translateY(-8px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes slideInRight { from{transform:translateX(100%);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes slideInLeft  { from{transform:translateX(-100%);opacity:0} to{transform:translateX(0);opacity:1} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{
        width: 390, height: 844,
        background: "#F2F4F7",
        borderRadius: 50,
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 0 0 1px #C8CDD6, 0 0 0 10px #D4D8DF, 0 0 0 11px #BFC4CC, 0 50px 100px rgba(0,0,0,0.22)",
      }}>
        {/* Notch + status bar */}
        <div style={{ background: "#F2F4F7", paddingTop: 14, position:"relative", zIndex:10 }}>
          <div style={{ width:126, height:36, background:"#1A1A1A", borderRadius:"0 0 24px 24px", margin:"0 auto" }} />
          <div style={{ display:"flex", justifyContent:"space-between", padding:"6px 28px 0", fontSize:12, fontWeight:700, color:"#6B7280" }}>
            <span>9:41</span>
            <span style={{ display:"flex", gap:5, alignItems:"center", fontSize:13 }}><span>▌▌▌▌</span><span>WiFi</span><span>⬛</span></span>
          </div>
        </div>

        {/* Screen content */}
        <div style={{ height: "calc(844px - 62px)", position:"relative" }}>
          {screen === "dashboard" && <Dashboard receipts={receipts} onNav={handleNav} showMenu={showMenu} onToggleMenu={()=>setShowMenu(m=>!m)} />}
          {screen === "receipts"  && <ReceiptsList receipts={receipts} showMenu={showMenu} onToggleMenu={()=>setShowMenu(m=>!m)} />}
          {screen === "scan"      && <Scanner onSaved={handleSaved} onClose={()=>handleNav("dashboard")} />}
          {screen === "stats"     && <Stats receipts={receipts} showMenu={showMenu} onToggleMenu={()=>setShowMenu(m=>!m)} />}

          {/* Bottom nav (not shown on scan screen) */}
          {screen !== "scan" && <BottomNav active={screen} onNav={handleNav} />}
        </div>
      </div>
    </div>
  );
}