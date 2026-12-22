import { useState, useEffect, useRef } from "react";
import ApiTest from "./ApiTest";
import { fetchMentors } from "./api/mentors";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const C = {
  gold: "#F59E0B",
  goldLight: "#FCD34D",
  cream: "#FFF7E6",
  dark: "#111827",
  darkCard: "#1F2937",
  darkBorder: "#374151",
  green: "#10B981",
  zinc50: "#FAFAFA",
  zinc100: "#F4F4F5",
  zinc200: "#E4E4E7",
  zinc300: "#D4D4D8",
  zinc400: "#A1A1AA",
  zinc500: "#71717A",
  zinc600: "#52525B",
  zinc700: "#3F3F46",
  zinc800: "#27272A",
  zinc900: "#18181B",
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

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MENTORS = [
  { id: 1, name: "Aryan Mathur", university: "Manipal University Jaipur", avatar: "AM", expertise: ["DSA", "Competitive Programming", "Placements"], rating: 4.9, sessions: 94, price: 199, badge: "Top Mentor", available: true, bio: "Final year CSE student at MUJ. Cleared Flipkart, Walmart & Goldman Sachs interviews. Aced all CIA exams with 9+ CGPA. Will help you crack both your ESEs and your dream company.", experience: "Flipkart SDE Intern • Goldman Sachs Tech Intern", achievements: ["CGPA 9.4 at MUJ", "MUJ Hackathon 2024 Winner", "Google Summer of Code 2024"] },
  { id: 2, name: "Priya Rathore", university: "Manipal University Jaipur", avatar: "PR", expertise: ["Web Dev", "React", "UI/UX"], rating: 4.8, sessions: 67, price: 149, badge: "Rising Star", available: true, bio: "3rd year IT student at MUJ. Core member of the MUJ Coding Club. Built 10+ projects. Will help you go from zero to portfolio-ready.", experience: "Razorpay Frontend Intern • MUJ Coding Club Lead", achievements: ["Smart India Hackathon Finalist", "MUJ E-Cell Top 10", "TechTatva MUJ Best Project"] },
  { id: 3, name: "Rohan Singhvi", university: "Manipal University Jaipur", avatar: "RS", expertise: ["Machine Learning", "Research", "Higher Studies"], rating: 4.7, sessions: 41, price: 249, badge: "Research Pro", available: false, bio: "4th year ECE at MUJ, headed to Georgia Tech for MS. Two research papers published. I know the MUJ-to-abroad pipeline inside out.", experience: "Georgia Tech MS (Incoming) • DRDO Summer Intern", achievements: ["IEEE Paper Published", "GATE 2024 Qualified", "MUJ Best Research Award"] },
  { id: 4, name: "Sneha Agarwal", university: "Manipal University Jaipur", avatar: "SA", expertise: ["Hackathons", "Product", "Startups"], rating: 4.9, sessions: 88, price: 179, badge: "Hackathon Champ", available: true, bio: "Won 12 hackathons including SIH Grand Finale. Founded a startup from MUJ's E-Cell incubator. Let me teach you how to ideate, build and pitch in 36 hours.", experience: "MUJ E-Cell Incubatee • SIH 2023 Grand Winner", achievements: ["SIH Grand Finale Winner", "Surya Fest Best Startup", "Forbes India 30U30 Nominee"] },
  { id: 5, name: "Karan Meena", university: "Manipal University Jaipur", avatar: "KM", expertise: ["Cricket", "Sports", "Fitness"], rating: 4.6, sessions: 29, price: 99, badge: "", available: true, bio: "MUJ Cricket Team Captain. Rajasthan U-23 player. Balancing a 8.2 CGPA with state-level sport. I'll help you do the same.", experience: "MUJ Cricket Captain • Rajasthan U-23 State Team", achievements: ["MUJ Sports Person of the Year", "Rajasthan U-23 Selection", "Inter-Manipal Gold Medal"] },
  { id: 6, name: "Ananya Sharma", university: "MIT Manipal", avatar: "AS2", expertise: ["GATE", "Academics", "Core Engineering"], rating: 4.8, sessions: 53, price: 199, badge: "GATE Topper", available: true, bio: "GATE 2024 AIR 89 in EC from MIT Manipal. Now at IISc. Helping Manipal Group students ace GATE and understand core subjects deeply.", experience: "IISc MTech (EC) • ISRO Research Intern", achievements: ["GATE 2024 AIR 89", "MIT Manipal Gold Medalist", "ISRO Young Scientist Award"] },
];

const CATEGORIES = [
  { icon: "💼", label: "Placements",     count: "34 mentors",  color: "#F59E0B" },
  { icon: "🧮", label: "DSA & CP",       count: "28 mentors",  color: "#8B5CF6" },
  { icon: "🌐", label: "Web Dev",        count: "22 mentors",  color: "#3B82F6" },
  { icon: "🏆", label: "Hackathons",     count: "19 mentors",  color: "#EF4444" },
  { icon: "📝", label: "CIA & ESE Prep", count: "31 mentors",  color: "#10B981" },
  { icon: "🎓", label: "Higher Studies", count: "16 mentors",  color: "#EC4899" },
  { icon: "⚽", label: "Sports",         count: "11 mentors",  color: "#F97316" },
  { icon: "🚀", label: "E-Cell & Clubs", count: "14 mentors",  color: "#06B6D4" },
];

const TESTIMONIALS = [
  { name: "Vedant Joshi", uni: "MUJ CSE '24 → Microsoft", text: "Aryan helped me prep for CIAs while also doing mock interviews. I finished the semester with a 9.1 and a Microsoft offer. This platform is built for MUJ students.", avatar: "VJ", rating: 5 },
  { name: "Tanya Gupta", uni: "MUJ IT '25", text: "Priya literally sat with me through my first React project. I went from failing my web dev CIA to building a full portfolio in 3 weeks. Insane value.", avatar: "TG", rating: 5 },
  { name: "Aarav Singhania", uni: "MUJ ECE '24 → Georgia Tech", text: "Rohan reviewed my SOP line by line. Knew every MUJ-specific thing to highlight. Got into Georgia Tech and UT Austin. Could not have done it without him.", avatar: "AS", rating: 5 },
];

const MESSAGES = [
  { from: "other", name: "Arjun Sharma", text: "Hey! Ready for today's DSA session? We'll be covering Dynamic Programming.", time: "10:02 AM", avatar: "AS" },
  { from: "me", text: "Yes! I've been practicing the knapsack problem. Still struggling with the 2D DP transitions.", time: "10:04 AM" },
  { from: "other", name: "Arjun Sharma", text: "Perfect. Let's start with a visualization. Can you share your screen?", time: "10:05 AM", avatar: "AS" },
  { from: "me", text: "Sure, give me a sec!", time: "10:05 AM" },
  { from: "other", name: "Arjun Sharma", text: "Also, I've shared a Google Doc with today's problem set. Check the sidebar 📎", time: "10:06 AM", avatar: "AS", attachment: "DP_Problems_Session_7.pdf" },
];

// ─── Utility Components ───────────────────────────────────────────────────────
const StarRating = ({ rating, size = 14 }) => (
  <span style={{ display: "inline-flex", gap: 1 }}>
    {[1,2,3,4,5].map(i => (
      <span key={i} style={{ fontSize: size, color: i <= Math.round(rating) ? C.gold : C.zinc300 }}>★</span>
    ))}
  </span>
);

const Badge = ({ children, color = C.gold, bg = "#FFF7E6" }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", gap: 4,
    background: bg, color: color, border: `1px solid ${color}30`,
    borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 600,
    letterSpacing: "0.02em", whiteSpace: "nowrap"
  }}>{children}</span>
);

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
const getMentorColor = (id) => {
  const colors = ["#F59E0B","#8B5CF6","#3B82F6","#EC4899","#10B981"];
  const number = parseInt(String(id).slice(-4), 16);
  return colors[number % colors.length];
};
const MentorCard = ({ mentor, onClick, dark }) => {
  const [hovered, setHovered] = useState(false);
  const c = getMentorColor(mentor.id);
  return (
    <div
      onClick={() => onClick(mentor)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: dark ? (hovered ? C.darkCard : "#1a1f2e") : (hovered ? "#fffbf0" : "#fff"),
        border: `1.5px solid ${hovered ? C.gold + "60" : (dark ? C.darkBorder : C.zinc200)}`,
        borderRadius: 16, padding: "20px", cursor: "pointer",
        transition: "all 0.2s ease",
        transform: hovered ? "translateY(-2px)" : "none",
        boxShadow: hovered ? `0 8px 32px ${C.gold}15` : "none",
      }}
    >
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 12 }}>
        <Avatar initials={mentor.avatar} size={48} color={c} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 700, fontSize: 15, color: dark ? "#fff" : C.dark }}>{mentor.name}</span>
            {mentor.badge && <Badge color={c} bg={c+"15"}>{mentor.badge}</Badge>}
          </div>
          <div style={{ fontSize: 12, color: C.zinc500, marginTop: 2 }}>{mentor.university}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
            <StarRating rating={mentor.rating} size={12} />
            <span style={{ fontSize: 12, fontWeight: 600, color: dark ? C.zinc300 : C.zinc700 }}>{mentor.rating}</span>
            <span style={{ fontSize: 12, color: C.zinc400 }}>• {mentor.sessions} sessions</span>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {mentor.expertise.slice(0,3).map(e => (
          <span key={e} style={{ background: dark ? C.zinc800 : C.zinc100, color: dark ? C.zinc300 : C.zinc600, borderRadius: 8, padding: "3px 8px", fontSize: 11, fontWeight: 500 }}>{e}</span>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <span style={{ fontSize: 18, fontWeight: 800, color: dark ? "#fff" : C.dark }}>₹{mentor.price}</span>
          <span style={{ fontSize: 12, color: C.zinc400 }}>/session</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: mentor.available ? C.green : C.zinc400 }} />
          <span style={{ fontSize: 12, color: mentor.available ? C.green : C.zinc400 }}>
            {mentor.available ? "Available" : "Booked"}
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── NAV ─────────────────────────────────────────────────────────────────────
const Nav = ({ page, setPage, dark, setDark }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const navBg = dark
    ? scrolled ? "rgba(17,24,39,0.95)" : "transparent"
    : scrolled ? "rgba(255,255,255,0.95)" : "transparent";

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000,
      background: navBg, backdropFilter: scrolled ? "blur(12px)" : "none",
      borderBottom: scrolled ? `1px solid ${dark ? C.darkBorder : C.zinc200}` : "none",
      transition: "all 0.3s", padding: "0 24px",
    }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div onClick={() => setPage("landing")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: `linear-gradient(135deg, ${C.gold}, ${C.goldLight})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, boxShadow: `0 4px 12px ${C.gold}40`
          }}>🐝</div>
          <span style={{ fontWeight: 800, fontSize: 20, color: dark ? "#fff" : C.dark, letterSpacing: "-0.03em" }}>
            Help<span style={{ color: C.gold }}>Hive</span>
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {[
            ["🔍 Find Mentors","discovery"],
            ["📊 Dashboard","dashboard"],
            ["💬 Chat","chat"],
            ["🎥 Session","video"],
          ].map(([label, p]) => (
            <button key={p} onClick={() => setPage(p)} style={{
              background: page === p ? C.gold + "15" : "transparent",
              border: "none", borderRadius: 8, padding: "6px 12px",
              color: page === p ? C.gold : (dark ? C.zinc300 : C.zinc600),
              fontWeight: page === p ? 600 : 500, fontSize: 13, cursor: "pointer",
              display: window.innerWidth < 768 ? "none" : "flex", alignItems: "center", gap: 4
            }}>{label}</button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={() => setDark(!dark)} style={{
            width: 36, height: 36, borderRadius: 8, border: `1px solid ${dark ? C.darkBorder : C.zinc200}`,
            background: "transparent", cursor: "pointer", fontSize: 16,
            color: dark ? C.zinc300 : C.zinc600, display: "flex", alignItems: "center", justifyContent: "center"
          }}>{dark ? "☀️" : "🌙"}</button>
          <button onClick={() => setPage("auth")} style={{
            background: "transparent", border: `1.5px solid ${dark ? C.darkBorder : C.zinc300}`,
            borderRadius: 8, padding: "7px 14px", color: dark ? C.zinc200 : C.zinc700,
            fontSize: 13, fontWeight: 600, cursor: "pointer"
          }}>Sign in</button>
          <button onClick={() => setPage("discovery")} style={{
            background: `linear-gradient(135deg, ${C.gold}, #E8960A)`,
            border: "none", borderRadius: 8, padding: "8px 16px",
            color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer",
            boxShadow: `0 4px 14px ${C.gold}40`
          }}>Find Mentor ✦</button>
        </div>
      </div>
    </nav>
  );
};

// ─── 1. LANDING PAGE ──────────────────────────────────────────────────────────
const LandingPage = ({ setPage, dark }) => {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p+1)%TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const s = {
    section: { maxWidth: 1200, margin: "0 auto", padding: "0 24px" },
    h1: { fontSize: "clamp(2.4rem,5vw,3.6rem)", fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.1, color: dark ? "#fff" : C.dark },
    h2: { fontSize: "clamp(1.6rem,3vw,2.2rem)", fontWeight: 800, letterSpacing: "-0.03em", color: dark ? "#fff" : C.dark },
    body: { color: dark ? C.zinc400 : C.zinc500, lineHeight: 1.7 },
  };

  return (
    <div style={{ background: dark ? "#0d1117" : "#fff" }}>
      {/* HERO */}
      <section style={{
        minHeight: "100vh", display: "flex", alignItems: "center",
        background: dark
          ? "radial-gradient(ellipse 80% 60% at 50% 0%, #1a1200 0%, #0d1117 60%)"
          : "radial-gradient(ellipse 80% 60% at 50% 0%, #fffbef 0%, #fff 60%)",
        paddingTop: 80
      }}>
        <div style={{ ...s.section, width: "100%" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: C.gold+"15", border: `1px solid ${C.gold}30`, borderRadius: 20, padding: "6px 14px", marginBottom: 24 }}>
                <span style={{ fontSize: 14 }}>🐝</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: C.gold, letterSpacing: "0.05em" }}>PEER MENTORSHIP REIMAGINED</span>
              </div>
              <h1 style={s.h1}>
                Learn Faster.<br />
                <span style={{ color: C.gold }}>Grow Smarter.</span><br />
                <span style={{ fontSize: "0.75em", color: dark ? C.zinc300 : C.zinc600, fontWeight: 700 }}>Connect with Students</span><br />
                <span style={{ fontSize: "0.75em", color: dark ? C.zinc300 : C.zinc600, fontWeight: 700 }}>Who've Been There.</span>
              </h1>
              <p style={{ ...s.body, fontSize: 17, marginTop: 20, marginBottom: 36, maxWidth: 480 }}>
                Get personalized guidance from experienced students for placements, coding, academics, hackathons, sports, and more.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button onClick={() => setPage("discovery")} style={{
                  background: `linear-gradient(135deg, ${C.gold}, #E8960A)`,
                  border: "none", borderRadius: 12, padding: "14px 28px",
                  color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer",
                  boxShadow: `0 8px 24px ${C.gold}40`, display: "flex", alignItems: "center", gap: 8
                }}>Find a Mentor →</button>
                <button onClick={() => setPage("auth")} style={{
                  background: "transparent",
                  border: `2px solid ${dark ? C.darkBorder : C.zinc300}`,
                  borderRadius: 12, padding: "14px 28px",
                  color: dark ? "#fff" : C.dark, fontSize: 15, fontWeight: 600, cursor: "pointer"
                }}>Become a Mentor</button>
              </div>
              <div style={{ display: "flex", gap: 28, marginTop: 40, flexWrap: "wrap" }}>
                {[["12,400+","Sessions Done"],["480+","Active Mentors"],["190+","Universities"],["97%","Satisfaction"]].map(([n,l]) => (
                  <div key={l}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: dark ? "#fff" : C.dark }}>{n}</div>
                    <div style={{ fontSize: 12, color: C.zinc400, marginTop: 2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Illustration */}
            <div style={{ position: "relative", height: 480, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* Central circle */}
              <div style={{
                position: "absolute", width: 300, height: 300, borderRadius: "50%",
                background: dark ? `radial-gradient(circle, ${C.gold}10, transparent)` : `radial-gradient(circle, ${C.gold}15, transparent)`,
                border: `1px solid ${C.gold}20`,
              }} />
              {/* Mentor Card */}
              <div style={{
                position: "absolute", top: 30, left: 20,
                background: dark ? C.darkCard : "#fff",
                border: `1.5px solid ${dark ? C.darkBorder : C.zinc200}`,
                borderRadius: 16, padding: 16, width: 200,
                boxShadow: `0 16px 48px ${dark ? "#000" : C.zinc200}`
              }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
                  <Avatar initials="AS" size={36} color={C.gold} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: dark ? "#fff" : C.dark }}>Arjun Sharma</div>
                    <div style={{ fontSize: 11, color: C.zinc400 }}>IIT Delhi • DSA Expert</div>
                  </div>
                </div>
                <div style={{ background: C.gold+"15", borderRadius: 8, padding: "6px 10px" }}>
                  <div style={{ fontSize: 11, color: C.gold, fontWeight: 600 }}>🟢 Session Starting...</div>
                  <div style={{ fontSize: 10, color: C.zinc400, marginTop: 2 }}>Dynamic Programming • 45 min</div>
                </div>
              </div>
              {/* Floating badge */}
              <div style={{
                position: "absolute", bottom: 60, right: 10,
                background: dark ? C.darkCard : "#fff",
                border: `1.5px solid ${dark ? C.darkBorder : C.zinc200}`,
                borderRadius: 12, padding: "10px 14px",
                boxShadow: `0 8px 32px ${dark ? "#000" : C.zinc200}`
              }}>
                <div style={{ fontSize: 11, color: C.zinc400, marginBottom: 4 }}>⭐ Recent Review</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: dark ? "#fff" : C.dark }}>"Got into Google!"</div>
                <div style={{ fontSize: 11, color: C.zinc400 }}>— Riya K., Mentee</div>
              </div>
              {/* Floating stats */}
              <div style={{
                position: "absolute", top: 80, right: 0,
                background: `linear-gradient(135deg, ${C.gold}, #E8960A)`,
                borderRadius: 12, padding: "10px 16px",
                boxShadow: `0 8px 24px ${C.gold}50`
              }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#fff" }}>4.9 ★</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.8)" }}>Avg Rating</div>
              </div>
              {/* Center icon */}
              <div style={{
                width: 80, height: 80, borderRadius: "50%",
                background: `linear-gradient(135deg, ${C.gold}, ${C.goldLight})`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 36, boxShadow: `0 16px 48px ${C.gold}50`
              }}>🐝</div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section style={{ padding: "80px 0", background: dark ? "#111827" : C.zinc50 }}>
        <div style={s.section}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.gold, letterSpacing: "0.1em", marginBottom: 8 }}>EXPLORE AREAS</div>
            <h2 style={s.h2}>What do you want to learn?</h2>
            <p style={{ ...s.body, marginTop: 12 }}>From placements to sports — find your path with the right mentor.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 16 }}>
            {CATEGORIES.map(cat => (
              <CategoryCard key={cat.label} cat={cat} dark={dark} onClick={() => setPage("discovery")} />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED MENTORS */}
      <section style={{ padding: "80px 0", background: dark ? "#0d1117" : "#fff" }}>
        <div style={s.section}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 40 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.gold, letterSpacing: "0.1em", marginBottom: 8 }}>TOP MENTORS</div>
              <h2 style={s.h2}>Meet the best in the hive</h2>
            </div>
            <button onClick={() => setPage("discovery")} style={{
              background: "transparent", border: `1.5px solid ${dark ? C.darkBorder : C.zinc300}`,
              borderRadius: 10, padding: "8px 16px", color: dark ? C.zinc300 : C.zinc600,
              fontSize: 13, fontWeight: 600, cursor: "pointer"
            }}>View All →</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
            {MENTORS.slice(0,3).map(m => (
              <MentorCard key={m.id} mentor={m} onClick={() => setPage("profile")} dark={dark} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: "80px 0", background: dark ? "#111827" : C.cream }}>
        <div style={s.section}>
          <div style={{ textAlign: "center", marginBottom: 60 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.gold, letterSpacing: "0.1em", marginBottom: 8 }}>SIMPLE PROCESS</div>
            <h2 style={s.h2}>How HelpHive works</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 40, maxWidth: 800, margin: "0 auto" }}>
            {[
              { step: "01", icon: "🔍", title: "Find Your Mentor", desc: "Browse profiles, check expertise, reviews, and availability. Filter by skill or university." },
              { step: "02", icon: "📅", title: "Schedule a Session", desc: "Pick a time that works. Choose from one-off or package sessions. Instant confirmation." },
              { step: "03", icon: "🚀", title: "Learn & Grow", desc: "Join your video session, take notes, ask questions, and get actionable feedback." },
            ].map(step => (
              <div key={step.step} style={{ textAlign: "center" }}>
                <div style={{
                  width: 64, height: 64, borderRadius: "50%",
                  background: `linear-gradient(135deg, ${C.gold}20, ${C.gold}05)`,
                  border: `2px solid ${C.gold}30`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 28, margin: "0 auto 16px"
                }}>{step.icon}</div>
                <div style={{ fontSize: 11, fontWeight: 800, color: C.gold, letterSpacing: "0.1em", marginBottom: 8 }}>STEP {step.step}</div>
                <div style={{ fontSize: 17, fontWeight: 700, color: dark ? "#fff" : C.dark, marginBottom: 8 }}>{step.title}</div>
                <div style={{ fontSize: 14, color: C.zinc400, lineHeight: 1.6 }}>{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section style={{ padding: "80px 0", background: dark ? "#0d1117" : "#fff" }}>
        <div style={s.section}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.gold, letterSpacing: "0.1em", marginBottom: 8 }}>REAL STORIES</div>
            <h2 style={s.h2}>Students who made it happen</h2>
          </div>
          <div style={{ maxWidth: 640, margin: "0 auto" }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{
                display: i === activeTestimonial ? "block" : "none",
                background: dark ? C.darkCard : C.zinc50,
                border: `1.5px solid ${dark ? C.darkBorder : C.zinc200}`,
                borderRadius: 20, padding: 32, textAlign: "center"
              }}>
                <div style={{ fontSize: 40, color: C.gold, marginBottom: 16 }}>"</div>
                <p style={{ fontSize: 17, color: dark ? C.zinc200 : C.zinc700, lineHeight: 1.7, fontStyle: "italic", marginBottom: 24 }}>{t.text}</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
                  <Avatar initials={t.avatar} size={40} color={C.gold} />
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: C.zinc400 }}>{t.uni}</div>
                  </div>
                </div>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 20 }}>
              {TESTIMONIALS.map((_, i) => (
                <button key={i} onClick={() => setActiveTestimonial(i)} style={{
                  width: i === activeTestimonial ? 24 : 8, height: 8, borderRadius: 4,
                  background: i === activeTestimonial ? C.gold : C.zinc300,
                  border: "none", cursor: "pointer", transition: "all 0.3s"
                }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{
          maxWidth: 900, margin: "0 auto",
          background: `linear-gradient(135deg, ${C.gold}, #E8960A)`,
          borderRadius: 24, padding: "60px 48px", textAlign: "center",
          boxShadow: `0 24px 64px ${C.gold}40`
        }}>
          <div style={{ fontSize: "clamp(1.6rem,3vw,2.4rem)", fontWeight: 900, color: "#fff", marginBottom: 12, letterSpacing: "-0.03em" }}>
            Ready to level up your college journey?
          </div>
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 16, marginBottom: 32, maxWidth: 500, margin: "0 auto 32px" }}>
            Join 8,000+ students already learning from their peers on HelpHive.
          </p>
          <button onClick={() => setPage("discovery")} style={{
            background: "#fff", border: "none", borderRadius: 12,
            padding: "14px 32px", fontSize: 15, fontWeight: 700,
            color: C.gold, cursor: "pointer",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)"
          }}>Start Learning Today →</button>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: dark ? "#0a0e17" : C.dark, padding: "60px 24px 32px", color: C.zinc400 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 48, marginBottom: 48 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 24 }}>🐝</span>
                <span style={{ fontWeight: 800, fontSize: 20, color: "#fff" }}>Help<span style={{ color: C.gold }}>Hive</span></span>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.7, maxWidth: 260 }}>Students helping students. The mentorship platform built for and by the campus community.</p>
            </div>
            {[
              { title: "Platform", links: ["Find Mentors","Become a Mentor","How it Works","Pricing"] },
              { title: "Company", links: ["About","Blog","Careers","Press"] },
              { title: "Support", links: ["Help Center","Contact","Privacy","Terms"] },
            ].map(col => (
              <div key={col.title}>
                <div style={{ color: "#fff", fontWeight: 700, fontSize: 13, marginBottom: 16 }}>{col.title}</div>
                {col.links.map(l => (
                  <div key={l} style={{ fontSize: 13, marginBottom: 8, cursor: "pointer", transition: "color 0.2s" }}>{l}</div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ borderTop: `1px solid ${C.zinc800}`, paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <span style={{ fontSize: 12 }}>© 2025 HelpHive Technologies. All rights reserved.</span>
            <span style={{ fontSize: 12 }}>Made with 🐝 for India's campus community</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

const CategoryCard = ({ cat, dark, onClick }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? cat.color + "15" : (dark ? "#1a1f2e" : "#fff"),
        border: `1.5px solid ${hovered ? cat.color + "50" : (dark ? C.darkBorder : C.zinc200)}`,
        borderRadius: 14, padding: "20px 16px", cursor: "pointer", textAlign: "center",
        transition: "all 0.2s", transform: hovered ? "translateY(-3px)" : "none",
        boxShadow: hovered ? `0 8px 24px ${cat.color}20` : "none"
      }}
    >
      <div style={{ fontSize: 28, marginBottom: 8 }}>{cat.icon}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#fff" : C.dark, marginBottom: 4 }}>{cat.label}</div>
      <div style={{ fontSize: 11, color: C.zinc400 }}>{cat.count}</div>
    </div>
  );
};

// ─── 2. DISCOVERY PAGE ───────────────────────────────────────────────────────
const DiscoveryPage = ({ setPage, setSelectedMentor, dark }) => {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ skill: "", price: "", rating: "", availability: "" });
  const [sort, setSort] = useState("rating");
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMentors()
      .then(setMentors)
      .catch((err) => {
        console.error(err);
        setError("Could not load mentors. Please try again.");
      })
      .finally(() => setLoading(false));
  }, []);

   const filtered = mentors.filter(m => {
    if (search && !m.name.toLowerCase().includes(search.toLowerCase()) &&
        !m.expertise.some(e => e.toLowerCase().includes(search.toLowerCase())) &&
        !m.university.toLowerCase().includes(search.toLowerCase())) return false;
    if (filters.availability === "available" && !m.available) return false;
    if (filters.rating === "4.8+" && m.rating < 4.8) return false;
    return true;
  }).sort((a,b) => sort === "rating" ? b.rating - a.rating : sort === "price_low" ? a.price - b.price : b.sessions - a.sessions);

  const inputStyle = {
    background: dark ? C.zinc800 : "#fff",
    border: `1.5px solid ${dark ? C.darkBorder : C.zinc200}`,
    borderRadius: 10, padding: "9px 14px", fontSize: 13,
    color: dark ? "#fff" : C.dark, outline: "none", width: "100%"
  };

  return (
    <div style={{ background: dark ? "#0d1117" : C.zinc50, minHeight: "100vh", paddingTop: 80 }}>
      {/* Header */}
      <div style={{ background: dark ? "#111827" : "#fff", borderBottom: `1px solid ${dark ? C.darkBorder : C.zinc200}`, padding: "24px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: dark ? "#fff" : C.dark, marginBottom: 4 }}>Find Your Mentor</h1>
          <p style={{ color: C.zinc400, fontSize: 14 }}>{filtered.length} mentors available right now</p>
          <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
            <div style={{ position: "relative", flex: 2, minWidth: 200 }}>
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16 }}>🔍</span>
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, skill, university..."
                style={{ ...inputStyle, paddingLeft: 36 }}
              />
            </div>
            {[
              { key: "skill", options: ["All Skills","DSA","Web Dev","ML","Hackathons","Research","Sports"] },
              { key: "price", options: ["Any Price","Under ₹200","₹200–₹300","₹300+"] },
              { key: "rating", options: ["Any Rating","4.8+","4.5+","4.0+"] },
              { key: "availability", options: ["Any Time","available"] },
            ].map(f => (
              <select key={f.key} value={filters[f.key]} onChange={e => setFilters(p => ({...p,[f.key]:e.target.value}))}
                style={{ ...inputStyle, width: "auto", flex: 1, minWidth: 130 }}>
                {f.options.map(o => <option key={o} value={o === f.options[0] ? "" : o}>{o}</option>)}
              </select>
            ))}
            <select value={sort} onChange={e => setSort(e.target.value)} style={{ ...inputStyle, width: "auto" }}>
              <option value="rating">Top Rated</option>
              <option value="sessions">Most Sessions</option>
              <option value="price_low">Price: Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {/* Filter pills */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
          {CATEGORIES.slice(0,6).map(cat => (
            <button key={cat.label} onClick={() => setSearch(cat.label)} style={{
              background: search === cat.label ? C.gold : (dark ? C.zinc800 : "#fff"),
              border: `1.5px solid ${search === cat.label ? C.gold : (dark ? C.darkBorder : C.zinc200)}`,
              borderRadius: 20, padding: "5px 14px", fontSize: 12, fontWeight: 600,
              color: search === cat.label ? "#fff" : (dark ? C.zinc300 : C.zinc600), cursor: "pointer"
            }}>{cat.icon} {cat.label}</button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
          {filtered.map(m => (
            <MentorCard key={m.id} mentor={m} onClick={mentor => { setSelectedMentor(mentor); setPage("profile"); }} dark={dark} />
          ))}
        </div>
        {loading && <p style={{ textAlign: "center", color: C.zinc400 }}>Loading mentors...</p>}
        {error && <p style={{ textAlign: "center", color: "#EF4444" }}>{error}</p>}
        {!loading && !error && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: dark ? "#fff" : C.dark, marginBottom: 8 }}>No mentors found</div>
            <div style={{ color: C.zinc400 }}>Try adjusting your filters or search terms</div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── 3. MENTOR PROFILE PAGE ──────────────────────────────────────────────────
const ProfilePage = ({ mentor, setPage, dark }) => {
  const m = mentor || MENTORS[0];
  const [activeTab, setActiveTab] = useState("about");
  const c = getMentorColor(m.id);

  const packages = [
    { name: "Quick Chat", duration: "30 min", price: Math.round(m.price * 0.5), features: ["1 topic focus","Follow-up resources","Chat support 24h"] },
    { name: "Deep Dive", duration: "60 min", price: m.price, features: ["2-3 topics","Mock interview / review","Follow-up resources","Chat support 48h"], popular: true },
    { name: "Bootcamp", duration: "3 × 60 min", price: Math.round(m.price * 2.5), features: ["Full roadmap","Mock interviews","Portfolio review","Priority chat 7 days"] },
  ];

  return (
    <div style={{ background: dark ? "#0d1117" : C.zinc50, minHeight: "100vh", paddingTop: 64 }}>
      {/* Profile Banner */}
      <div style={{
        background: dark ? "#111827" : "#fff",
        borderBottom: `1px solid ${dark ? C.darkBorder : C.zinc200}`
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px", display: "grid", gridTemplateColumns: "1fr 320px", gap: 40, alignItems: "start" }}>
          <div>
            <div style={{ display: "flex", gap: 20, alignItems: "flex-start", marginBottom: 24 }}>
              <Avatar initials={m.avatar} size={80} color={c} />
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
                  <h1 style={{ fontSize: 26, fontWeight: 900, color: dark ? "#fff" : C.dark, margin: 0 }}>{m.name}</h1>
                  {m.badge && <Badge color={c} bg={c+"15"}>{m.badge}</Badge>}
                  {m.available && <Badge color={C.green} bg={C.green+"15"}>🟢 Available</Badge>}
                </div>
                <div style={{ color: C.zinc400, fontSize: 14, marginBottom: 8 }}>📍 {m.university}</div>
                <div style={{ color: C.zinc500, fontSize: 13 }}>{m.experience}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <StarRating rating={m.rating} size={14} />
                    <span style={{ fontWeight: 700, color: dark ? "#fff" : C.dark }}>{m.rating}</span>
                    <span style={{ color: C.zinc400 }}>({m.sessions} sessions)</span>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {m.expertise.map(e => (
                <span key={e} style={{ background: c+"15", color: c, border: `1px solid ${c}30`, borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 600 }}>{e}</span>
              ))}
            </div>
          </div>
          {/* Sticky Booking Widget */}
          <div style={{
            background: dark ? C.darkCard : "#fff",
            border: `2px solid ${C.gold}30`,
            borderRadius: 16, padding: 20,
            boxShadow: `0 8px 32px ${dark ? "#000" : C.gold+"15"}`
          }}>
            <div style={{ fontSize: 13, color: C.zinc400, marginBottom: 4 }}>Starting from</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: dark ? "#fff" : C.dark, marginBottom: 16 }}>
              ₹{Math.round(m.price * 0.5)} <span style={{ fontSize: 14, fontWeight: 500, color: C.zinc400 }}>/ 30 min</span>
            </div>
            <button onClick={() => setPage("booking")} style={{
              width: "100%", background: `linear-gradient(135deg, ${C.gold}, #E8960A)`,
              border: "none", borderRadius: 10, padding: "12px",
              color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
              boxShadow: `0 6px 20px ${C.gold}40`, marginBottom: 10
            }}>Book a Session →</button>
            <button style={{
              width: "100%", background: "transparent",
              border: `1.5px solid ${dark ? C.darkBorder : C.zinc200}`,
              borderRadius: 10, padding: "10px",
              color: dark ? C.zinc300 : C.zinc600, fontSize: 13, fontWeight: 600, cursor: "pointer"
            }}>💬 Send Message</button>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 16 }}>
              {[["⚡","Usually responds","in 2 hrs"],["✅","Sessions","Completed "+m.sessions],["🌟","Rating",m.rating+" / 5.0"],["🔒","Secure","Safe payments"]].map(([ico,label,val]) => (
                <div key={label} style={{ background: dark ? C.zinc800 : C.zinc50, borderRadius: 8, padding: "8px 10px" }}>
                  <div style={{ fontSize: 14 }}>{ico}</div>
                  <div style={{ fontSize: 10, color: C.zinc400, marginTop: 2 }}>{label}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: dark ? C.zinc200 : C.zinc700 }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Tabs */}
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", gap: 4 }}>
          {["about","packages","reviews"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              background: "transparent", border: "none", padding: "12px 20px",
              borderBottom: `2px solid ${activeTab === tab ? C.gold : "transparent"}`,
              color: activeTab === tab ? C.gold : C.zinc400,
              fontSize: 14, fontWeight: 600, cursor: "pointer", textTransform: "capitalize"
            }}>{tab}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {activeTab === "about" && (
          <div style={{ maxWidth: 720 }}>
            <Section title="About" dark={dark}>
              <p style={{ color: dark ? C.zinc300 : C.zinc600, lineHeight: 1.8 }}>{m.bio}</p>
            </Section>
            <Section title="Achievements" dark={dark}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {m.achievements.map(a => (
                  <div key={a} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ color: C.gold, fontSize: 16 }}>🏆</span>
                    <span style={{ color: dark ? C.zinc200 : C.zinc700, fontSize: 14 }}>{a}</span>
                  </div>
                ))}
              </div>
            </Section>
          </div>
        )}
        {activeTab === "packages" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, maxWidth: 900 }}>
            {packages.map(pkg => (
              <div key={pkg.name} style={{
                background: dark ? C.darkCard : "#fff",
                border: `2px solid ${pkg.popular ? C.gold : (dark ? C.darkBorder : C.zinc200)}`,
                borderRadius: 16, padding: 24, position: "relative",
                boxShadow: pkg.popular ? `0 8px 32px ${C.gold}20` : "none"
              }}>
                {pkg.popular && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: C.gold, color: "#fff", borderRadius: 20, padding: "4px 16px", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>⭐ Most Popular</div>}
                <div style={{ fontSize: 16, fontWeight: 800, color: dark ? "#fff" : C.dark, marginBottom: 4 }}>{pkg.name}</div>
                <div style={{ fontSize: 13, color: C.zinc400, marginBottom: 16 }}>⏱ {pkg.duration}</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: dark ? "#fff" : C.dark, marginBottom: 16 }}>₹{pkg.price}</div>
                {pkg.features.map(f => (
                  <div key={f} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                    <span style={{ color: C.green, fontSize: 14 }}>✓</span>
                    <span style={{ fontSize: 13, color: dark ? C.zinc300 : C.zinc600 }}>{f}</span>
                  </div>
                ))}
                <button onClick={() => setPage("booking")} style={{
                  width: "100%", marginTop: 16,
                  background: pkg.popular ? `linear-gradient(135deg, ${C.gold}, #E8960A)` : "transparent",
                  border: pkg.popular ? "none" : `1.5px solid ${dark ? C.darkBorder : C.zinc300}`,
                  borderRadius: 10, padding: "11px",
                  color: pkg.popular ? "#fff" : (dark ? C.zinc200 : C.zinc700),
                  fontSize: 13, fontWeight: 700, cursor: "pointer",
                  boxShadow: pkg.popular ? `0 6px 20px ${C.gold}40` : "none"
                }}>Book This Package</button>
              </div>
            ))}
          </div>
        )}
        {activeTab === "reviews" && (
          <div style={{ maxWidth: 720 }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{
                background: dark ? C.darkCard : "#fff",
                border: `1px solid ${dark ? C.darkBorder : C.zinc200}`,
                borderRadius: 12, padding: 20, marginBottom: 16
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Avatar initials={t.avatar} size={36} color={C.gold} />
                    <div>
                      <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 14 }}>{t.name}</div>
                      <div style={{ fontSize: 12, color: C.zinc400 }}>{t.uni}</div>
                    </div>
                  </div>
                  <StarRating rating={t.rating} size={13} />
                </div>
                <p style={{ color: dark ? C.zinc300 : C.zinc600, fontSize: 14, lineHeight: 1.7, margin: 0 }}>{t.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const Section = ({ title, children, dark }) => (
  <div style={{ marginBottom: 32 }}>
    <h3 style={{ fontSize: 16, fontWeight: 700, color: dark ? "#fff" : C.dark, marginBottom: 12, paddingBottom: 8, borderBottom: `1px solid ${dark ? C.darkBorder : C.zinc100}` }}>{title}</h3>
    {children}
  </div>
);

// ─── 4. BOOKING PAGE ─────────────────────────────────────────────────────────
const BookingPage = ({ mentor, setPage, dark }) => {
  const [step, setStep] = useState(1);
  const [selectedPkg, setSelectedPkg] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const m = mentor || MENTORS[0];

  const slots = ["9:00 AM","10:00 AM","11:30 AM","2:00 PM","3:30 PM","5:00 PM","7:00 PM"];
  const packages = [
    { id: 0, name: "Quick Chat", duration: "30 min", price: Math.round(m.price * 0.5) },
    { id: 1, name: "Deep Dive", duration: "60 min", price: m.price },
    { id: 2, name: "Bootcamp Pack", duration: "3 × 60 min", price: Math.round(m.price * 2.5) },
  ];

  return (
    <div style={{ background: dark ? "#0d1117" : C.zinc50, minHeight: "100vh", paddingTop: 80, paddingBottom: 60 }}>
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 24px" }}>
        {/* Progress */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", marginBottom: 12 }}>
            <div style={{ position: "absolute", left: "12.5%", right: "12.5%", top: "50%", height: 2, background: C.zinc200, zIndex: 0 }} />
            <div style={{ position: "absolute", left: "12.5%", top: "50%", height: 2, background: C.gold, zIndex: 1, width: `${(step - 1) / 3 * 75}%`, transition: "width 0.4s" }} />
            {["Package","Time","Confirm","Done"].map((label, i) => (
              <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, zIndex: 2 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%",
                  background: i+1 <= step ? C.gold : (dark ? C.zinc800 : "#fff"),
                  border: `2px solid ${i+1 <= step ? C.gold : (dark ? C.darkBorder : C.zinc300)}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 12, fontWeight: 700,
                  color: i+1 <= step ? "#fff" : C.zinc400,
                  transition: "all 0.3s"
                }}>{i+1 < step ? "✓" : i+1}</div>
                <span style={{ fontSize: 11, color: i+1 === step ? C.gold : C.zinc400, fontWeight: i+1 === step ? 700 : 500 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: dark ? C.darkCard : "#fff", border: `1px solid ${dark ? C.darkBorder : C.zinc200}`, borderRadius: 20, padding: "32px" }}>
          {/* Mentor mini-header */}
          <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 16px", background: dark ? C.zinc800+"80" : C.zinc50, borderRadius: 12, marginBottom: 28 }}>
            <Avatar initials={m.avatar} size={40} color={C.gold} />
            <div>
              <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 14 }}>{m.name}</div>
              <div style={{ fontSize: 12, color: C.zinc400 }}>{m.university} • {m.expertise[0]}</div>
            </div>
          </div>

          {step === 1 && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: dark ? "#fff" : C.dark, marginBottom: 20 }}>Choose a Package</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {packages.map(pkg => (
                  <div key={pkg.id} onClick={() => setSelectedPkg(pkg.id)} style={{
                    border: `2px solid ${selectedPkg === pkg.id ? C.gold : (dark ? C.darkBorder : C.zinc200)}`,
                    borderRadius: 12, padding: "16px 20px", cursor: "pointer",
                    background: selectedPkg === pkg.id ? C.gold+"08" : "transparent",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    transition: "all 0.2s"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{
                        width: 20, height: 20, borderRadius: "50%",
                        border: `2px solid ${selectedPkg === pkg.id ? C.gold : C.zinc400}`,
                        background: selectedPkg === pkg.id ? C.gold : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center"
                      }}>{selectedPkg === pkg.id && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff" }} />}</div>
                      <div>
                        <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 14 }}>{pkg.name}</div>
                        <div style={{ fontSize: 12, color: C.zinc400 }}>⏱ {pkg.duration}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: dark ? "#fff" : C.dark }}>₹{pkg.price}</div>
                  </div>
                ))}
              </div>
              <button onClick={() => setStep(2)} style={{ width: "100%", marginTop: 24, background: `linear-gradient(135deg, ${C.gold}, #E8960A)`, border: "none", borderRadius: 12, padding: "14px", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: `0 6px 20px ${C.gold}40` }}>Continue →</button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: dark ? "#fff" : C.dark, marginBottom: 6 }}>Pick a Time Slot</h2>
              <p style={{ color: C.zinc400, fontSize: 13, marginBottom: 20 }}>All times in IST (India Standard Time)</p>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: dark ? C.zinc200 : C.zinc700, marginBottom: 12 }}>📅 Today — June 12, 2025</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10 }}>
                  {slots.map(slot => (
                    <button key={slot} onClick={() => setSelectedSlot(slot)} style={{
                      border: `2px solid ${selectedSlot === slot ? C.gold : (dark ? C.darkBorder : C.zinc200)}`,
                      borderRadius: 10, padding: "10px 8px", background: selectedSlot === slot ? C.gold : "transparent",
                      color: selectedSlot === slot ? "#fff" : (dark ? C.zinc200 : C.zinc700),
                      fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s"
                    }}>{slot}</button>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setStep(1)} style={{ flex: 1, background: "transparent", border: `1.5px solid ${dark ? C.darkBorder : C.zinc300}`, borderRadius: 12, padding: "13px", color: dark ? C.zinc200 : C.zinc600, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>← Back</button>
                <button onClick={() => selectedSlot && setStep(3)} style={{ flex: 2, background: selectedSlot ? `linear-gradient(135deg, ${C.gold}, #E8960A)` : C.zinc300, border: "none", borderRadius: 12, padding: "13px", color: "#fff", fontSize: 14, fontWeight: 700, cursor: selectedSlot ? "pointer" : "not-allowed", boxShadow: selectedSlot ? `0 6px 20px ${C.gold}40` : "none" }}>Continue →</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: dark ? "#fff" : C.dark, marginBottom: 20 }}>Confirm Booking</h2>
              {[
                ["Session", packages[selectedPkg].name],
                ["Duration", packages[selectedPkg].duration],
                ["Date & Time", `Today, ${selectedSlot || "9:00 AM"}`],
                ["Mentor", m.name],
              ].map(([k,v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${dark ? C.darkBorder : C.zinc100}` }}>
                  <span style={{ color: C.zinc400, fontSize: 14 }}>{k}</span>
                  <span style={{ fontWeight: 600, color: dark ? "#fff" : C.dark, fontSize: 14 }}>{v}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 0" }}>
                <span style={{ fontWeight: 700, color: dark ? "#fff" : C.dark }}>Total</span>
                <span style={{ fontSize: 20, fontWeight: 900, color: C.gold }}>₹{packages[selectedPkg].price}</span>
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button onClick={() => setStep(2)} style={{ flex: 1, background: "transparent", border: `1.5px solid ${dark ? C.darkBorder : C.zinc300}`, borderRadius: 12, padding: "13px", color: dark ? C.zinc200 : C.zinc600, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>← Back</button>
                <button onClick={() => setStep(4)} style={{ flex: 2, background: `linear-gradient(135deg, ${C.gold}, #E8960A)`, border: "none", borderRadius: 12, padding: "13px", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: `0 6px 20px ${C.gold}40` }}>Pay ₹{packages[selectedPkg].price} →</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ width: 72, height: 72, borderRadius: "50%", background: C.green+"20", border: `3px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 32 }}>✓</div>
              <h2 style={{ fontSize: 22, fontWeight: 900, color: dark ? "#fff" : C.dark, marginBottom: 8 }}>Booking Confirmed! 🎉</h2>
              <p style={{ color: C.zinc400, fontSize: 14, marginBottom: 24, lineHeight: 1.7 }}>
                Your session with {m.name} is confirmed for <strong style={{ color: dark ? "#fff" : C.dark }}>{selectedSlot || "9:00 AM"} today</strong>. You'll receive a calendar invite and meeting link via email.
              </p>
              <div style={{ background: dark ? C.zinc800 : C.zinc50, borderRadius: 12, padding: 16, marginBottom: 24 }}>
                <div style={{ fontSize: 13, color: C.zinc400, marginBottom: 4 }}>Meeting Link</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.gold }}>helphive.app/session/xyz-abc-123</div>
              </div>
              <button onClick={() => setPage("dashboard")} style={{ width: "100%", background: `linear-gradient(135deg, ${C.gold}, #E8960A)`, border: "none", borderRadius: 12, padding: "14px", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: `0 6px 20px ${C.gold}40` }}>Go to Dashboard →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── 5. DASHBOARD ─────────────────────────────────────────────────────────────
const DashboardPage = ({ setPage, dark }) => {
  const [role, setRole] = useState("mentee");

  const upcomingSessions = [
    { mentor: "Arjun Sharma", topic: "Dynamic Programming Deep Dive", time: "Today, 4:00 PM", avatar: "AS", color: C.gold },
    { mentor: "Sneha Patel", topic: "Hackathon Strategy & Team Building", time: "Tomorrow, 11:00 AM", avatar: "SP", color: "#EC4899" },
    { mentor: "Priya Menon", topic: "React Architecture Review", time: "Jun 15, 3:30 PM", avatar: "PM", color: "#3B82F6" },
  ];

  const earningsData = [
    { month: "Jan", val: 4200 }, { month: "Feb", val: 5800 }, { month: "Mar", val: 4900 },
    { month: "Apr", val: 7200 }, { month: "May", val: 8100 }, { month: "Jun", val: 6400 },
  ];
  const maxEarning = Math.max(...earningsData.map(d => d.val));

  return (
    <div style={{ background: dark ? "#0d1117" : C.zinc50, minHeight: "100vh", paddingTop: 64 }}>
      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", minHeight: "calc(100vh - 64px)" }}>
        {/* Sidebar */}
        <div style={{ background: dark ? "#111827" : "#fff", borderRight: `1px solid ${dark ? C.darkBorder : C.zinc200}`, padding: "24px 16px" }}>
          <div style={{ display: "flex", gap: 6, background: dark ? C.zinc800 : C.zinc100, borderRadius: 10, padding: 4, marginBottom: 24 }}>
            {["mentee","mentor"].map(r => (
              <button key={r} onClick={() => setRole(r)} style={{
                flex: 1, background: role === r ? C.gold : "transparent",
                border: "none", borderRadius: 7, padding: "7px 4px",
                color: role === r ? "#fff" : C.zinc400, fontSize: 12, fontWeight: 600,
                cursor: "pointer", textTransform: "capitalize", transition: "all 0.2s"
              }}>{r === "mentee" ? "🎓 Mentee" : "⭐ Mentor"}</button>
            ))}
          </div>
          {[
            ["🏠","Overview","dashboard"],
            ["📅","Sessions","booking"],
            ["💬","Messages","chat"],
            ["🔍","Find Mentors","discovery"],
            ["⚙️","Settings",""],
          ].map(([ico, label, p]) => (
            <button key={label} onClick={() => p && setPage(p)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              background: label === "Overview" ? C.gold+"15" : "transparent",
              border: "none", borderRadius: 8, padding: "10px 12px", marginBottom: 4,
              color: label === "Overview" ? C.gold : (dark ? C.zinc400 : C.zinc600),
              fontSize: 13, fontWeight: label === "Overview" ? 700 : 500, cursor: "pointer", textAlign: "left"
            }}>{ico} {label}</button>
          ))}
        </div>

        {/* Main Content */}
        <div style={{ padding: 28, overflowY: "auto" }}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: dark ? "#fff" : C.dark, marginBottom: 4 }}>
              Good afternoon, Rahul 👋
            </h1>
            <p style={{ color: C.zinc400, fontSize: 14 }}>
              {role === "mentee" ? "You have 1 session today. Keep it up!" : "3 new booking requests waiting."}
            </p>
          </div>

          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
            {(role === "mentee" ? [
              ["📅","Upcoming","3 sessions","bg"],
              ["✅","Completed","12 sessions","green"],
              ["⭐","Avg Rating","4.8 / 5","gold"],
              ["💡","Topics","6 areas","bg"],
            ] : [
              ["💰","This Month","₹18,400","gold"],
              ["📅","Sessions","24 done","green"],
              ["⭐","Rating","4.9 / 5","gold"],
              ["📨","Requests","3 pending","bg"],
            ]).map(([ico, label, val, accent]) => (
              <div key={label} style={{
                background: dark ? C.darkCard : "#fff",
                border: `1px solid ${dark ? C.darkBorder : C.zinc200}`,
                borderRadius: 14, padding: "16px 18px"
              }}>
                <div style={{ fontSize: 20, marginBottom: 8 }}>{ico}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: accent === "gold" ? C.gold : accent === "green" ? C.green : (dark ? "#fff" : C.dark), marginBottom: 2 }}>{val}</div>
                <div style={{ fontSize: 12, color: C.zinc400 }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {/* Upcoming Sessions */}
            <div style={{ background: dark ? C.darkCard : "#fff", border: `1px solid ${dark ? C.darkBorder : C.zinc200}`, borderRadius: 16, padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 15 }}>📅 Upcoming Sessions</div>
                <button onClick={() => setPage("booking")} style={{ background: "transparent", border: `1px solid ${C.gold}`, borderRadius: 8, padding: "5px 12px", color: C.gold, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>+ Book</button>
              </div>
              {upcomingSessions.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderBottom: i < upcomingSessions.length - 1 ? `1px solid ${dark ? C.darkBorder : C.zinc100}` : "none" }}>
                  <Avatar initials={s.avatar} size={36} color={s.color} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: dark ? "#fff" : C.dark, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.topic}</div>
                    <div style={{ fontSize: 11, color: C.zinc400, marginTop: 2 }}>with {s.mentor} • {s.time}</div>
                  </div>
                  {i === 0 && <button onClick={() => setPage("video")} style={{ background: C.green, border: "none", borderRadius: 6, padding: "5px 10px", color: "#fff", fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>Join</button>}
                </div>
              ))}
            </div>

            {/* Mentor earnings chart (for mentor role) or Recommended Mentors */}
            {role === "mentor" ? (
              <div style={{ background: dark ? C.darkCard : "#fff", border: `1px solid ${dark ? C.darkBorder : C.zinc200}`, borderRadius: 16, padding: 20 }}>
                <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 15, marginBottom: 16 }}>💰 Earnings Overview</div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 140, paddingBottom: 4 }}>
                  {earningsData.map(d => (
                    <div key={d.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <div style={{ fontSize: 10, color: C.zinc400 }}>₹{Math.round(d.val/1000)}k</div>
                      <div style={{ width: "100%", background: `linear-gradient(to top, ${C.gold}, ${C.goldLight})`, borderRadius: "4px 4px 0 0", height: `${(d.val / maxEarning) * 100}px`, transition: "height 0.5s" }} />
                      <div style={{ fontSize: 10, color: C.zinc400 }}>{d.month}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ background: dark ? C.darkCard : "#fff", border: `1px solid ${dark ? C.darkBorder : C.zinc200}`, borderRadius: 16, padding: 20 }}>
                <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 15, marginBottom: 16 }}>⭐ Recommended for You</div>
                {MENTORS.slice(0,3).map((m, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 0", borderBottom: i < 2 ? `1px solid ${dark ? C.darkBorder : C.zinc100}` : "none" }}>
                    <Avatar initials={m.avatar} size={32} color={["#F59E0B","#8B5CF6","#3B82F6"][i]} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: dark ? "#fff" : C.dark }}>{m.name}</div>
                      <div style={{ fontSize: 11, color: C.zinc400 }}>{m.expertise[0]} • ₹{m.price}/session</div>
                    </div>
                    <button onClick={() => setPage("profile")} style={{ background: C.gold+"15", border: `1px solid ${C.gold}40`, borderRadius: 7, padding: "5px 10px", color: C.gold, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>View</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div style={{ marginTop: 20, background: dark ? C.darkCard : "#fff", border: `1px solid ${dark ? C.darkBorder : C.zinc200}`, borderRadius: 16, padding: 20 }}>
            <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 15, marginBottom: 16 }}>🔔 Recent Activity</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              {[
                { ico: "🎉", text: "Session with Arjun completed", time: "2h ago", color: C.green },
                { ico: "⭐", text: "You left a 5-star review", time: "2h ago", color: C.gold },
                { ico: "📨", text: "New message from Priya Menon", time: "5h ago", color: "#3B82F6" },
                { ico: "✅", text: "Booking confirmed for tomorrow", time: "1d ago", color: C.green },
              ].map((a, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", background: dark ? C.zinc800+"80" : C.zinc50, borderRadius: 10, padding: "10px 12px" }}>
                  <span style={{ fontSize: 16 }}>{a.ico}</span>
                  <div>
                    <div style={{ fontSize: 12, color: dark ? C.zinc200 : C.zinc700, fontWeight: 500 }}>{a.text}</div>
                    <div style={{ fontSize: 11, color: C.zinc400, marginTop: 2 }}>{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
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
    <div style={{ background: dark ? "#0d1117" : "#fff", height: "100vh", display: "flex", paddingTop: 64 }}>
      {/* Contacts Sidebar */}
      <div style={{ width: 280, borderRight: `1px solid ${dark ? C.darkBorder : C.zinc200}`, display: "flex", flexDirection: "column", background: dark ? "#111827" : "#fff" }}>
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
                {c.online && <div style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: C.green, border: "2px solid " + (dark ? "#111827" : "#fff") }} />}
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
        <div style={{ padding: "12px 20px", borderBottom: `1px solid ${dark ? C.darkBorder : C.zinc200}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: dark ? "#111827" : "#fff" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <Avatar initials="AS" size={36} color={C.gold} />
              <div style={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: C.green, border: "2px solid " + (dark ? "#111827" : "#fff") }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: dark ? "#fff" : C.dark, fontSize: 14 }}>Arjun Sharma</div>
              <div style={{ fontSize: 11, color: C.green }}>🟢 Online · IIT Delhi</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ background: dark ? C.zinc800 : C.zinc100, border: "none", borderRadius: 8, padding: "7px 12px", fontSize: 12, color: dark ? C.zinc200 : C.zinc600, cursor: "pointer", fontWeight: 600 }}>📅 Session at 4PM</button>
            <button style={{ background: `linear-gradient(135deg, ${C.gold}, #E8960A)`, border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, color: "#fff", cursor: "pointer", fontWeight: 700 }}>🎥 Join Session</button>
          </div>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 12, background: dark ? "#0d1117" : C.zinc50 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: "flex", gap: 8, justifyContent: msg.from === "me" ? "flex-end" : "flex-start", alignItems: "flex-end" }}>
              {msg.from === "other" && <Avatar initials={msg.avatar || "AS"} size={28} color={C.gold} />}
              <div style={{ maxWidth: "65%" }}>
                {msg.from === "other" && <div style={{ fontSize: 11, color: C.zinc400, marginBottom: 4 }}>{msg.name}</div>}
                <div style={{
                  background: msg.from === "me" ? `linear-gradient(135deg, ${C.gold}, #E8960A)` : (dark ? C.darkCard : "#fff"),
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
        <div style={{ padding: "14px 20px", borderTop: `1px solid ${dark ? C.darkBorder : C.zinc200}`, background: dark ? "#111827" : "#fff", display: "flex", gap: 10, alignItems: "flex-end" }}>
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
            background: `linear-gradient(135deg, ${C.gold}, #E8960A)`, border: "none",
            borderRadius: 10, width: 40, height: 40, display: "flex", alignItems: "center",
            justifyContent: "center", cursor: "pointer", fontSize: 16,
            boxShadow: `0 4px 12px ${C.gold}40`, flexShrink: 0
          }}>➤</button>
        </div>
      </div>
    </div>
  );
};

// ─── 7. VIDEO PAGE ────────────────────────────────────────────────────────────
const VideoPage = ({ dark }) => {
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [timer, setTimer] = useState(1847);
  const [chatOpen, setChatOpen] = useState(true);
  const [note, setNote] = useState("- DP recurrence relation\n- Memoization vs tabulation\n- Time complexity: O(n²)");

  useEffect(() => {
    const t = setInterval(() => setTimer(p => p + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  return (
    <div style={{ background: "#0a0e17", minHeight: "100vh", display: "flex", flexDirection: "column", paddingTop: 64 }}>
      {/* Top Bar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1F2937", padding: "10px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 16 }}>🐝</span>
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>HelpHive Session</span>
          <span style={{ background: "#EF4444", borderRadius: 4, padding: "2px 8px", fontSize: 11, color: "#fff", fontWeight: 700 }}>● LIVE</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ background: "#1F2937", borderRadius: 8, padding: "6px 14px", color: C.gold, fontSize: 14, fontWeight: 700, fontFamily: "monospace" }}>⏱ {fmt(timer)}</div>
          <span style={{ color: "#6B7280", fontSize: 13 }}>Dynamic Programming • Arjun Sharma</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={() => setChatOpen(p => !p)} style={{ background: chatOpen ? C.gold+"20" : "#1F2937", border: `1px solid ${chatOpen ? C.gold+"40" : "#374151"}`, borderRadius: 8, padding: "6px 12px", color: chatOpen ? C.gold : "#9CA3AF", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>💬 Notes</button>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Video Area */}
        <div style={{ flex: 1, padding: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignContent: "start" }}>
          {/* Main video */}
          <div style={{ gridColumn: "1 / -1", position: "relative", borderRadius: 16, overflow: "hidden", background: "linear-gradient(135deg, #1a1a2e, #16213e)", aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ textAlign: "center" }}>
              <Avatar initials="AS" size={72} color={C.gold} />
              <div style={{ color: "#fff", fontWeight: 700, marginTop: 12, fontSize: 15 }}>Arjun Sharma</div>
              <div style={{ color: "#9CA3AF", fontSize: 12 }}>IIT Delhi • DSA Expert</div>
            </div>
            <div style={{ position: "absolute", bottom: 12, left: 12, background: "rgba(0,0,0,0.7)", borderRadius: 8, padding: "4px 10px", color: "#fff", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.green }} /> Arjun Sharma · Mentor
            </div>
          </div>
          {/* Self video */}
          <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", background: camOff ? "#1F2937" : "linear-gradient(135deg, #2d1b69, #11998e)", aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {camOff ? (
              <div style={{ textAlign: "center" }}>
                <Avatar initials="RP" size={40} color={"#8B5CF6"} />
                <div style={{ color: "#9CA3AF", fontSize: 11, marginTop: 8 }}>Camera off</div>
              </div>
            ) : (
              <div style={{ textAlign: "center" }}>
                <Avatar initials="RP" size={40} color="#8B5CF6" />
                <div style={{ color: "#fff", fontSize: 12, marginTop: 8 }}>You</div>
              </div>
            )}
            <div style={{ position: "absolute", bottom: 8, left: 8, background: "rgba(0,0,0,0.7)", borderRadius: 6, padding: "3px 8px", color: "#fff", fontSize: 11 }}>You (Mentee)</div>
          </div>
        </div>

        {/* Notes / Chat Panel */}
        {chatOpen && (
          <div style={{ width: 300, background: "#111827", borderLeft: "1px solid #1F2937", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid #1F2937" }}>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>📝 Session Notes</div>
              <div style={{ color: "#6B7280", fontSize: 11, marginTop: 2 }}>Auto-saved to your dashboard</div>
            </div>
            <textarea
              value={note} onChange={e => setNote(e.target.value)}
              style={{
                flex: 1, background: "transparent", border: "none", padding: 16,
                color: "#D1D5DB", fontSize: 13, lineHeight: 1.7, resize: "none", outline: "none",
                fontFamily: "monospace"
              }}
            />
            <div style={{ padding: 12, borderTop: "1px solid #1F2937" }}>
              <div style={{ color: "#6B7280", fontSize: 11, marginBottom: 8 }}>🔔 Session reminder</div>
              <div style={{ background: C.gold+"15", border: `1px solid ${C.gold}30`, borderRadius: 8, padding: "8px 12px" }}>
                <div style={{ fontSize: 11, color: C.gold, fontWeight: 600 }}>⏱ 13 minutes remaining</div>
                <div style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>Session ends at 4:30 PM</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div style={{ background: "#111827", borderTop: "1px solid #1F2937", padding: "14px 20px", display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
        {[
          { ico: muted ? "🔇" : "🎤", label: muted ? "Unmute" : "Mute", action: () => setMuted(p=>!p), active: muted },
          { ico: camOff ? "📷" : "📹", label: camOff ? "Start Cam" : "Stop Cam", action: () => setCamOff(p=>!p), active: camOff },
          { ico: "🖥️", label: "Share Screen", action: () => {}, active: false },
          { ico: "💬", label: "Chat", action: () => {}, active: false },
          { ico: "⬆️", label: "Raise Hand", action: () => {}, active: false },
        ].map(btn => (
          <button key={btn.label} onClick={btn.action} style={{
            background: btn.active ? "#EF444420" : "#1F2937",
            border: `1px solid ${btn.active ? "#EF4444" : "#374151"}`,
            borderRadius: 12, padding: "10px 16px", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minWidth: 70
          }}>
            <span style={{ fontSize: 18 }}>{btn.ico}</span>
            <span style={{ fontSize: 10, color: btn.active ? "#EF4444" : "#9CA3AF", fontWeight: 600 }}>{btn.label}</span>
          </button>
        ))}
        <button style={{
          background: "#EF4444", border: "none", borderRadius: 12,
          padding: "10px 24px", cursor: "pointer", color: "#fff",
          fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", gap: 6
        }}>📞 End Session</button>
      </div>
    </div>
  );
};

// ─── 8. AUTH PAGE ─────────────────────────────────────────────────────────────
const AuthPage = ({ dark }) => {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("mentee");
  const [form, setForm] = useState({ email: "", password: "", name: "" });

  const inputStyle = {
    width: "100%", background: dark ? C.zinc800 : "#fff",
    border: `1.5px solid ${dark ? C.darkBorder : C.zinc200}`,
    borderRadius: 10, padding: "12px 14px", fontSize: 14,
    color: dark ? "#fff" : C.dark, outline: "none", boxSizing: "border-box",
    transition: "border-color 0.2s"
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1fr 1fr", background: dark ? "#0d1117" : "#fff", paddingTop: 64 }}>
      {/* Left Panel */}
      <div style={{
        background: `linear-gradient(135deg, ${C.gold}15, ${C.gold}05)`,
        borderRight: `1px solid ${dark ? C.darkBorder : C.zinc200}`,
        display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center",
        padding: 48
      }}>
        <div style={{ maxWidth: 400, textAlign: "center" }}>
          <div style={{ fontSize: 64, marginBottom: 24 }}>🐝</div>
          <h2 style={{ fontSize: 28, fontWeight: 900, color: dark ? "#fff" : C.dark, letterSpacing: "-0.03em", marginBottom: 12 }}>
            Join the Hive.<br />
            <span style={{ color: C.gold }}>Grow Faster.</span>
          </h2>
          <p style={{ color: C.zinc400, lineHeight: 1.7, marginBottom: 36 }}>
            Connect with seniors who've already walked your path. Real guidance, real results.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { ico: "🏆", text: "480+ verified mentors from top colleges" },
              { ico: "⭐", text: "97% student satisfaction rate" },
              { ico: "🔒", text: "Safe, secure, and verified profiles" },
            ].map(item => (
              <div key={item.text} style={{ display: "flex", gap: 10, alignItems: "center", background: dark ? C.darkCard : "#fff", border: `1px solid ${dark ? C.darkBorder : C.zinc200}`, borderRadius: 10, padding: "10px 14px" }}>
                <span style={{ fontSize: 18 }}>{item.ico}</span>
                <span style={{ fontSize: 13, color: dark ? C.zinc200 : C.zinc700 }}>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 48 }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div style={{ display: "flex", gap: 4, background: dark ? C.zinc800 : C.zinc100, borderRadius: 12, padding: 4, marginBottom: 32 }}>
            {["login","signup"].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex: 1, background: mode === m ? C.gold : "transparent",
                border: "none", borderRadius: 9, padding: "10px",
                color: mode === m ? "#fff" : C.zinc400, fontSize: 14, fontWeight: 700,
                cursor: "pointer", textTransform: "capitalize", transition: "all 0.2s"
              }}>{m === "login" ? "Sign In" : "Sign Up"}</button>
            ))}
          </div>

          {mode === "signup" && (
            <div style={{ display: "flex", gap: 6, background: dark ? C.zinc800 : C.zinc50, borderRadius: 10, padding: 4, marginBottom: 24 }}>
              {["mentee","mentor"].map(r => (
                <button key={r} onClick={() => setRole(r)} style={{
                  flex: 1, background: role === r ? (r === "mentor" ? C.dark : C.gold) : "transparent",
                  border: "none", borderRadius: 8, padding: "9px",
                  color: role === r ? "#fff" : C.zinc400, fontSize: 13, fontWeight: 700,
                  cursor: "pointer", textTransform: "capitalize", transition: "all 0.2s"
                }}>{r === "mentee" ? "🎓 I'm a Mentee" : "⭐ I'm a Mentor"}</button>
              ))}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {mode === "signup" && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: dark ? C.zinc300 : C.zinc600, marginBottom: 6, display: "block" }}>Full Name</label>
                <input placeholder="Rahul Sharma" value={form.name} onChange={e => setForm(p => ({...p,name:e.target.value}))} style={inputStyle} />
              </div>
            )}
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: dark ? C.zinc300 : C.zinc600, marginBottom: 6, display: "block" }}>Email Address</label>
              <input type="email" placeholder="you@college.edu" value={form.email} onChange={e => setForm(p => ({...p,email:e.target.value}))} style={inputStyle} />
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: dark ? C.zinc300 : C.zinc600 }}>Password</label>
                {mode === "login" && <span style={{ fontSize: 12, color: C.gold, cursor: "pointer" }}>Forgot password?</span>}
              </div>
              <input type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({...p,password:e.target.value}))} style={inputStyle} />
            </div>
            <button style={{
              width: "100%", background: `linear-gradient(135deg, ${C.gold}, #E8960A)`,
              border: "none", borderRadius: 10, padding: "14px",
              color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer",
              boxShadow: `0 8px 24px ${C.gold}40`, marginTop: 4
            }}>{mode === "login" ? "Sign In →" : "Create Account →"}</button>
            <div style={{ position: "relative", textAlign: "center", margin: "4px 0" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, background: dark ? C.darkBorder : C.zinc200 }} />
              <span style={{ background: dark ? "#0d1117" : "#fff", padding: "0 12px", fontSize: 12, color: C.zinc400, position: "relative" }}>or continue with</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {["🌐 Google","🐙 GitHub"].map(p => (
                <button key={p} style={{
                  background: "transparent", border: `1.5px solid ${dark ? C.darkBorder : C.zinc200}`,
                  borderRadius: 10, padding: "11px", color: dark ? C.zinc200 : C.zinc700,
                  fontSize: 13, fontWeight: 600, cursor: "pointer"
                }}>{p}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── APP SHELL ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");
  const [dark, setDark] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const renderPage = () => {
    switch (page) {
      case "landing": return <LandingPage setPage={setPage} dark={dark} />;
      case "discovery": return <DiscoveryPage setPage={setPage} setSelectedMentor={setSelectedMentor} dark={dark} />;
      case "profile": return <ProfilePage mentor={selectedMentor} setPage={setPage} dark={dark} />;
      case "booking": return <BookingPage mentor={selectedMentor} setPage={setPage} dark={dark} />;
      case "dashboard": return <DashboardPage setPage={setPage} dark={dark} />;
      case "chat": return <ChatPage dark={dark} />;
      case "video": return <VideoPage dark={dark} />;
      case "auth": return <AuthPage dark={dark} />;
      default: return <LandingPage setPage={setPage} dark={dark} />;
    }
  };

  return (
    <div style={{ fontFamily: "'Inter', -apple-system, sans-serif", minHeight: "100vh" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { overflow-x: hidden; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #D4D4D8; border-radius: 3px; }
        @keyframes bounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        button { font-family: 'Inter', -apple-system, sans-serif; }
        input, textarea, select { font-family: 'Inter', -apple-system, sans-serif; }
      `}</style>
      <Nav page={page} setPage={setPage} dark={dark} setDark={setDark} />
      {renderPage()}
      <ApiTest />
    </div>
  );
}