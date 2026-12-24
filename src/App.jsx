import { useState, useEffect, useRef } from "react";
import LandingPage from "./pages/landing/LandingPage";
import Nav from "./components/Nav";
import DiscoveryPage from "./pages/discovery/DiscoveryPage";
import ProfilePage from "./pages/profile/ProfilePage";
import BookingPage from "./pages/booking/BookingPage";
import AuthPage from "./pages/auth/AuthPage";
import MyLinePage from "./pages/my-line/MyLinePage";
import SessionPage from "./pages/session/SessionPage";
import MyProfilePage from "./pages/my-profile/MyProfilePage";
import { fetchCurrentUser, logoutUser } from "./api/auth";
import { ONE_HOUR } from "./utils/sessionTypes";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  gold: "#B8740A",
  goldLight: "#FFD27A",
  cream: "#FFF3D6",
  dark: "#12303A",
  darkCard: "#17363F",
  darkBorder: "#2C4C56",
  green: "#2A7F78",
  zinc50: "#F6FAF9",
  zinc100: "#EDF4F3",
  zinc200: "#CFDDDC",
  zinc300: "#B7C9C9",
  zinc400: "#6F888D",
  zinc500: "#5B737A",
  zinc600: "#4A636B",
  zinc700: "#33505A",
  zinc800: "#1D3F49",
  zinc900: "#12303A",
};

// ─── College Configuration ─────────────────────────────────────────────────
// 👇 EDIT THIS to change the primary college and expand to others
const COLLEGE_CONFIG = {
  primary: {
    id: "muj",
    name: "Manipal University Jaipur",
    shortName: "MUJ",
    location: "Jaipur, Rajasthan",
    emoji: "🎓",
    color: "#8B0000", // MUJ maroon
    accentColor: "#F59E0B",
    tagline: "Built for MUJ, by MUJ students.",
    examSystem: "CIA 1 / CIA 2 / ESE",
    famousFor: ["TechTatva MUJ", "Surya Fest", "MUJ Hackathon", "E-Cell"],
    campusSlang: ["CIAs", "ESE grind", "F-block canteen", "Raman Auditorium"],
    stats: { sessions: "1,240+", mentors: "86+", satisfaction: "97%", colleges: "1" },
  },
  // 👇 ADD OR REMOVE colleges here to expand the platform
  available: [
    { id: "muj",   name: "Manipal University Jaipur",    shortName: "MUJ",         emoji: "🎓", location: "Jaipur, RJ",       active: true  },
    { id: "mit",   name: "MIT Manipal",                  shortName: "MIT Manipal", emoji: "🏛️", location: "Manipal, KA",      active: true  },
    { id: "mahe",  name: "MAHE Manipal",                 shortName: "MAHE",        emoji: "🏥", location: "Manipal, KA",      active: true  },
    { id: "mum",   name: "Manipal University Mumbai",    shortName: "MU Mumbai",   emoji: "🌊", location: "Mumbai, MH",       active: false },
    { id: "iitd",  name: "IIT Delhi",                   shortName: "IIT Delhi",   emoji: "⚙️", location: "New Delhi",        active: false },
    { id: "bits",  name: "BITS Pilani",                  shortName: "BITS",        emoji: "💡", location: "Pilani, RJ",       active: false },
    { id: "nit",   name: "NIT Trichy",                   shortName: "NIT Trichy",  emoji: "🔧", location: "Trichy, TN",       active: false },
    { id: "other", name: "Other College",                shortName: "Other",       emoji: "🏫", location: "Across India",     active: false },
  ],
};
const MESSAGES = [
  { from: "other", name: "Arjun Sharma", text: "Hey! Ready for today's DSA session? We'll be covering Dynamic Programming.", time: "10:02 AM", avatar: "AS" },
  { from: "me", text: "Yes! I've been practicing the knapsack problem. Still struggling with the 2D DP transitions.", time: "10:04 AM" },
  { from: "other", name: "Arjun Sharma", text: "Perfect. Let's start with a visualization. Can you share your screen?", time: "10:05 AM", avatar: "AS" },
  { from: "me", text: "Sure, give me a sec!", time: "10:05 AM" },
  { from: "other", name: "Arjun Sharma", text: "Also, I've shared a Google Doc with today's problem set. Check the sidebar 📎", time: "10:06 AM", avatar: "AS", attachment: "DP_Problems_Session_7.pdf" },
];

// ─── Utility Components ───────────────────────────────────────────────────────
const Avatar = ({ initials, size = 44, color = C.gold }) => {
  const bg = color + "20";
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `linear-gradient(135deg, ${color}30, ${color}15)`,
      border: `2px solid ${color}40`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 700, color: color,
      flexShrink: 0, letterSpacing: "-0.02em"
    }}>{initials}</div>
  );
};
// ─── 6. CHAT PAGE ─────────────────────────────────────────────────────────────
const ChatPage = ({ dark }) => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(MESSAGES);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);

  const send = () => {
    if (!input.trim()) return;
    const newMsg = { from: "me", text: input, time: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) };
    setMessages(p => [...p, newMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages(p => [...p, { from: "other", name: "Arjun Sharma", text: "Great question! Let me explain...", time: new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}), avatar: "AS" }]);
    }, 2000);
  };

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const contacts = [
    { name: "Arjun Sharma", avatar: "AS", last: "Sure, let's start with DP...", time: "10:06", unread: 2, online: true, color: C.gold },
    { name: "Priya Menon", avatar: "PM", last: "Check the Figma link I shared", time: "9:30", unread: 0, online: true, color: "#3B82F6" },
    { name: "Sneha Patel", avatar: "SP", last: "See you tomorrow! 🚀", time: "Yesterday", unread: 0, online: false, color: "#EC4899" },
    { name: "Rohan Verma", avatar: "RV", last: "Your SOP looks great now", time: "Mon", unread: 0, online: false, color: "#8B5CF6" },
  ];

  return (
    <div style={{ background: dark ? "#0F2730" : "#fff", height: "100vh", display: "flex", paddingTop: 64 }}>
      {/* Contacts Sidebar */}
      <div style={{ width: 280, borderRight: `1px solid ${dark ? C.darkBorder : C.zinc200}`, display: "flex", flexDirection: "column", background: dark ? "#12303A" : "#fff" }}>
        <div style={{ padding: "16px 16px 12px" }}>
          <div style={{ fontWeight: 800, color: dark ? "#fff" : C.dark, fontSize: 15, marginBottom: 12 }}>💬 Messages</div>
          <input placeholder="Search conversations..." style={{
            width: "100%", background: dark ? C.zinc800 : C.zinc100,
            border: "none", borderRadius: 8, padding: "8px 12px", fontSize: 13,
            color: dark ? "#fff" : C.dark, outline: "none", boxSizing: "border-box"
          }} />
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {contacts.map((c, i) => (
            <div key={c.name} style={{
              display: "flex", gap: 10, padding: "12px 16px", cursor: "pointer",
              background: i === 0 ? (dark ? C.zinc800 : C.zinc50) : "transparent",
              borderLeft: i === 0 ? `3px solid ${C.gold}` : "3px solid transparent",
              alignItems: "center"
            }}>
              <div style={{ position: "relative" }}>
                <Avatar initials={c.avatar} size={38} color={c.color} />
                {c.online && <div style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: C.green, border: "2px solid " + (dark ? "#12303A" : "#fff") }} />}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: dark ? "#fff" : C.dark }}>{c.name}</span>
                  <span style={{ fontSize: 11, color: C.zinc400 }}>{c.time}</span>
                </div>
                <div style={{ fontSize: 12, color: C.zinc400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2 }}>{c.last}</div>
              </div>
              {c.unread > 0 && <div style={{ minWidth: 18, height: 18, borderRadius: "50%", background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "#fff" }}>{c.unread}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ padding: "12px 20px", borderBottom: `1px solid ${dark ? C.darkBorder : C.zinc200}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: dark ? "#12303A" : "#fff" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <Avatar initials="AS" size={36} color={C.gold} />
              <div style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: C.green, border: "2px solid " + (dark ? "#12303A" : "#fff") }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 14 }}>Arjun Sharma</div>
              <div style={{ fontSize: 11, color: C.green }}>🟢 Online · IIT Delhi</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ background: dark ? C.zinc800 : C.zinc100, border: "none", borderRadius: 8, padding: "7px 12px", fontSize: 12, color: dark ? C.zinc200 : C.zinc600, cursor: "pointer", fontWeight: 600 }}>📅 Session at 4PM</button>
            <button style={{ background: `linear-gradient(135deg, ${C.gold}, #B8740A)`, border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, color: "#fff", cursor: "pointer", fontWeight: 700 }}>🎥 Join Session</button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 12, background: dark ? "#0F2730" : C.zinc50 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: "flex", gap: 8, justifyContent: msg.from === "me" ? "flex-end" : "flex-start", alignItems: "flex-end" }}>
              {msg.from === "other" && <Avatar initials={msg.avatar || "AS"} size={28} color={C.gold} />}
              <div style={{ maxWidth: "65%" }}>
                {msg.from === "other" && <div style={{ fontSize: 11, color: C.zinc400, marginBottom: 4 }}>{msg.name}</div>}
                <div style={{
                  background: msg.from === "me" ? `linear-gradient(135deg, ${C.gold}, #B8740A)` : (dark ? C.darkCard : "#fff"),
                  border: msg.from === "me" ? "none" : `1px solid ${dark ? C.darkBorder : C.zinc200}`,
                  borderRadius: msg.from === "me" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  padding: "10px 14px",
                  color: msg.from === "me" ? "#fff" : (dark ? C.zinc100 : C.zinc800),
                  fontSize: 14, lineHeight: 1.5,
                }}>
                  {msg.text}
                  {msg.attachment && (
                    <div style={{ marginTop: 8, background: msg.from === "me" ? "rgba(255,255,255,0.2)" : (dark ? C.zinc800 : C.zinc100), borderRadius: 8, padding: "6px 10px", display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                      📎 {msg.attachment}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: 10, color: C.zinc400, marginTop: 4, textAlign: msg.from === "me" ? "right" : "left" }}>{msg.time}</div>
              </div>
            </div>
          ))}
          {typing && (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Avatar initials="AS" size={28} color={C.gold} />
              <div style={{ background: dark ? C.darkCard : "#fff", border: `1px solid ${dark ? C.darkBorder : C.zinc200}`, borderRadius: "16px 16px 16px 4px", padding: "10px 16px", display: "flex", gap: 4, alignItems: "center" }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: C.zinc400, animation: `bounce ${0.8}s ${i*0.2}s infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: "14px 20px", borderTop: `1px solid ${dark ? C.darkBorder : C.zinc200}`, background: dark ? "#12303A" : "#fff", display: "flex", gap: 10, alignItems: "flex-end" }}>
          <div style={{ display: "flex", gap: 8 }}>
            {["📎","😊"].map(ico => (
              <button key={ico} style={{ background: "transparent", border: "none", fontSize: 18, cursor: "pointer", padding: "6px" }}>{ico}</button>
            ))}
          </div>
          <input
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
            placeholder="Type a message..."
            style={{
              flex: 1, background: dark ? C.zinc800 : C.zinc100, border: "none", borderRadius: 12,
              padding: "10px 14px", fontSize: 14, color: dark ? "#fff" : C.dark, outline: "none"
            }}
          />
          <button onClick={send} style={{
            background: `linear-gradient(135deg, ${C.gold}, #B8740A)`, border: "none",
            borderRadius: 10, width: 40, height: 40, display: "flex", alignItems: "center",
            justifyContent: "center", cursor: "pointer", fontSize: 16,
            boxShadow: `0 4px 12px ${C.gold}40`, flexShrink: 0
          }}>➤</button>
        </div>
      </div>
    </div>
  );
};

// ─── APP SHELL ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");
  const [dark, setDark] = useState(true);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [line, setLine] = useState("all");
  const [sessionType, setSessionType] = useState(ONE_HOUR);
  const [user, setUser] = useState(null);
  const [roomId, setRoomId] = useState(null); // the session room that was opened last

  // After a refresh, ask the backend whether the login cookie is still good
  useEffect(() => {
    fetchCurrentUser().then(setUser).catch(console.error);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  useEffect(() => {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  // Opens the booking page with the senior and the session length already picked
  const book = (mentor, type = ONE_HOUR) => {
    setSelectedMentor(mentor);
    setSessionType(type);
    setPage("booking");
  };

  const openRoom = (bookingId) => {
    setRoomId(bookingId);
    setPage("session");
  };

  // "Session" in the menu always means the next session, not the last room you opened
  const goFromMenu = (nextPage) => {
    setRoomId(null);
    setPage(nextPage);
  };

  const handleSignedIn = (signedInUser, isNew) => {
    setUser(signedInUser);
    if (isNew && signedInUser.role === "mentor") setPage("my-profile");
    else if (page === "auth" || page === "join") setPage("dashboard");
  };

  const handleSignOut = async () => {
    try {
      await logoutUser();
      setUser(null);
      setPage("landing");
    } catch (err) {
      console.error(err);
      window.alert("We couldn’t sign you out. Please try again in a minute.");
    }
  };

  const renderPage = () => {
    const needsMentor = page === "profile" || page === "booking";
    const needsLogin = ["booking", "dashboard", "chat", "session", "my-profile"].includes(page);

    let currentPage = page;
    if (needsMentor && !selectedMentor) currentPage = "discovery";
    else if (needsLogin && !user) currentPage = "auth";
    else if (page === "join" && user?.role === "mentor") currentPage = "my-profile";

    switch (currentPage) {
      case "landing": return <LandingPage setPage={setPage} setSelectedMentor={setSelectedMentor} setLine={setLine} />;
      case "discovery": return <DiscoveryPage line={line} setLine={setLine} setPage={setPage} setSelectedMentor={setSelectedMentor} onBook={book} />;
      case "profile": return <ProfilePage mentor={selectedMentor} setPage={setPage} setLine={setLine} onBook={book} />;
      case "booking": return <BookingPage mentor={selectedMentor} sessionType={sessionType} setPage={setPage} />;
      case "dashboard": return <MyLinePage user={user} setPage={setPage} onOpenRoom={openRoom} />;
      case "chat": return <ChatPage dark={dark} />;
      case "session": return <SessionPage user={user} roomId={roomId} setRoomId={setRoomId} setPage={setPage} />;
      case "auth": return <AuthPage key="auth" isBooking={page === "booking"} onSignedIn={handleSignedIn} />;
      case "my-profile": return <MyProfilePage user={user} setPage={setPage} setSelectedMentor={setSelectedMentor} />;
      case "join": return <AuthPage key="join" startAsMentor onSignedIn={handleSignedIn} />;
      default: return <LandingPage setPage={setPage} setSelectedMentor={setSelectedMentor} setLine={setLine} />;
    }
  };

  return (
  <div style={{ minHeight: "100vh" }}>
      <Nav page={page} setPage={goFromMenu} dark={dark} setDark={setDark} user={user} onSignOut={handleSignOut} />
      {renderPage()}
    </div>
  );
}