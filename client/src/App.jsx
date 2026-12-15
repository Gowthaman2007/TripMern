
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Routes, Route, Link, Navigate, useNavigate, useParams,
  useLocation
} from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plane, MapPin, CalendarDays, Wallet, Users, Plus, Search,
  ArrowUpRight, Compass, LayoutDashboard, LogOut, Heart,
  FileText, Vote, Copy, Star, Bell, UserCircle, Trash2, Camera, ScanLine,
  CheckCircle2, Menu, X, ChevronLeft, ChevronRight, Settings,
  Clock, Map, Share2, Globe2, Mountain, Building2, Trees,
  Umbrella, SlidersHorizontal, ChartNoAxesCombined, Lock, ShieldCheck, PackageCheck, Sun, Moon
} from "lucide-react";
import api from "./api";
import { initializeErrorTracking } from "./errorTracking";
import TripChat from "./TripChat";

const P = {
  hero: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=85",
  bali: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80",
  japan: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80",
  italy: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=900&q=80",
  mountain: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"
};

const CATALOG = [
  { name: "Bali, Indonesia", type: "Island escape", image: P.bali, description: "Cliffside temples, tropical beaches and warm island culture." },
  { name: "Kyoto, Japan", type: "Culture & calm", image: P.japan, description: "Historic streets, gardens and unforgettable seasonal colour." },
  { name: "Cinque Terre, Italy", type: "Coastal villages", image: P.italy, description: "Colourful villages set between the sea and steep hills." },
  { name: "Dolomites, Italy", type: "Mountain adventure", image: P.mountain, description: "Alpine lakes, dramatic peaks and scenic hiking routes." }
];

const NAV_ITEMS = [
  [LayoutDashboard, "Overview", ""],
  [Heart, "Wishlist", "wishlist"],
  [Plane, "My trips", "trips"],
  [Compass, "Discover", "discover"],
  [Users, "Groups", "groups"],
  [Vote, "Group votes", "votes"],
  [Wallet, "Expenses", "expenses"],
  [CalendarDays, "Calendar", "calendar"],
  [FileText, "Travel vault", "vault"],
  [Camera, "Travel memories", "memories"],
  [Bell, "Notifications", "notifications"],
  [UserCircle, "My profile", "profile"]
];

function Brand() {
  return (
    <Link to="/app" className="brand" aria-label="TripMate home">
      <i className="tripmate-mark">
        <svg viewBox="0 0 44 36" aria-hidden="true">
          <path d="M4 5 17 29M18 5 31 29M31 5 40 20"
            fill="none" stroke="currentColor" strokeWidth="7"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </i>
      <span>tripmate</span>
    </Link>
  );
}

function RouteTravelLoader() {
  const { pathname } = useLocation();
  const previousPath = useRef("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const previous = previousPath.current;
    previousPath.current = pathname;
    if (!previous || previous === pathname) return;
    // Show the travel animation only while moving between pages inside the app.
    if (!previous.startsWith("/app") || !pathname.startsWith("/app")) return;

    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 850);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return visible
    ? <TravelLoadingOverlay message="Taking you to your next adventure..." />
    : null;
}

export default function App() {
  useEffect(() => initializeErrorTracking(), []);
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem("tm_theme") === "dark"; }
    catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem("tm_theme", darkMode ? "dark" : "light"); }
    catch {}
  }, [darkMode]);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tm_user") || "null");
    } catch {
      return null;
    }
  });

  return (
    <>
    <Routes>
      <Route path="/" element={user ? <Navigate to="/app" replace /> : <Landing />} />
      <Route path="/login" element={<Auth mode="login" done={setUser} />} />
      <Route path="/register" element={<Auth mode="register" done={setUser} />} />
      <Route path="/app/*" element={
        user
          ? <Workspace user={user} setUser={setUser} darkMode={darkMode} setDarkMode={setDarkMode} />
          : <Navigate to="/login" replace />
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <RouteTravelLoader />
    </>
  );
}

function Landing() {
  return (
    <div className="landing">
      <nav>
        <Brand />
        <div>
          <a href="#features">Features</a>
          <Link to="/login">Log in</Link>
          <Link className="btn dark" to="/register">
            Start planning <ArrowUpRight size={16} />
          </Link>
        </div>
      </nav>
      <section className="hero" style={{
        backgroundImage: `linear-gradient(90deg,#10251dbb,#10251d12),url(${P.hero})`
      }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <small>✦ YOUR NEXT CHAPTER STARTS HERE</small>
          <h1>Less planning.<br /><em>More living.</em></h1>
          <p>Bring every destination, detail and travel buddy together in one beautiful place.</p>
          <Link className="btn white" to="/register">
            Plan your first trip <ArrowUpRight size={16} />
          </Link>
        </motion.div>
        <label>⌖ Somewhere worth remembering</label>
      </section>
      <section className="manifesto">
        <small>MADE FOR THE WAY YOU TRAVEL</small>
        <h2>One shared space for big ideas, little details, and the people who make the journey.</h2>
      </section>
      <section id="features" className="features">
        <div>
          <small>THE TRIPMATE WAY</small>
          <h2>Every detail,<br />beautifully together.</h2>
          <p>From the first “what if?” to the last sunset, keep your whole trip in sync.</p>
        </div>
        <div className="feature-grid">
          {[
            ["⌖", "Places & plans", "Build a multi-stop itinerary."],
            ["♧", "Better together", "Invite your crew with a join code."],
            ["₹", "Money made clear", "Track costs and review suggested settlements."],
            ["♡", "Decide as a group", "Vote on the fun stuff."]
          ].map(([icon, title, description]) => (
            <article key={title}>
              <b>{icon}</b><h3>{title}</h3><p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <footer><Brand /><span>Make every journey count.</span></footer>
    </div>
  );
}

function Auth({ mode, done }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const reg = mode === "register";

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const mountButton = () => {
      const host = document.getElementById("google-signin-button");
      if (!host || !window.google?.accounts?.id || !clientId) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response?.credential) {
            setError("Google did not return a valid sign-in credential.");
            return;
          }
          setBusy(true);
          setError("");
          try {
            const { data } = await api.post("/auth/google", { credential: response.credential });
            localStorage.setItem("tm_token", data.token);
            localStorage.setItem("tm_user", JSON.stringify(data.user));
            done(data.user);
            nav("/app");
          } catch (e) {
            setError(e.response?.data?.message || "Google sign-in failed. Please try again.");
          } finally {
            setBusy(false);
          }
        }
      });
      host.innerHTML = "";
      window.google.accounts.id.renderButton(host, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: Math.min(360, host.parentElement?.clientWidth || 360)
      });
    };

    if (!clientId) {
      setError("Google sign-in is not configured. Please try email sign-in.");
      return;
    }
    if (window.google?.accounts?.id) {
      mountButton();
      return;
    }
    let script = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    const onLoad = () => mountButton();
    if (!script) {
      script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.addEventListener("load", onLoad);
      document.head.appendChild(script);
    } else {
      script.addEventListener("load", onLoad);
    }
    return () => script?.removeEventListener("load", onLoad);
  }, [done, nav, mode]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (reg && form.password !== form.confirmPassword) {
      setError("Passwords do not match. Please check your confirmation.");
      return;
    }
    setBusy(true);
    try {
      const { name, email, password, confirmPassword } = form;
      const { data } = await api.post("/auth/" + mode, { name, email, password, ...(reg ? { confirmPassword } : {}) });
      localStorage.setItem("tm_token", data.token);
      localStorage.setItem("tm_user", JSON.stringify(data.user));
      done(data.user);
      nav("/app");
    } catch (e) {
      setError(e.response?.data?.message || "Cannot reach API. Check that the server is running.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth-image" style={{
        backgroundImage: `linear-gradient(#142b2080,#142b2090),url(${P.mountain})`
      }}>
        <Brand />
        <div>
          <small>A WORLD OF POSSIBILITIES</small>
          <h1>Your kind of<br /><em>somewhere.</em></h1>
          <p>All your travel plans, in one place.</p>
        </div>
        <span>⌖ Dolomites, Italy</span>
      </div>
      <div className="auth-form">
        <Link to="/">← Back to home</Link>
        <div className="auth-box">
          <small>{reg ? "YOUR JOURNEY BEGINS" : "WELCOME BACK"}</small>
          <h2>{reg ? "Create your account" : "Good to see you."}</h2>
          <p>{reg ? "A few details and you're ready to go." : "Pick up where your next adventure begins."}</p>
          <div className="social google-signin-wrap">
            <div id="google-signin-button" />
          </div>
          <div className="or">or use your email</div>
          <form onSubmit={submit}>
            {reg && <label>Full name
              <input required minLength="2" placeholder="Your name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} />
            </label>}
            <label>Email address
              <input type="email" required placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} />
            </label>
            <label>Password
              <input type="password" minLength="8" required
                placeholder="At least 8 characters"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} />
            </label>
            {reg && <label>Confirm password
              <input type="password" minLength="8" required
                placeholder="Re-enter your password"
                value={form.confirmPassword}
                onChange={e => setForm({ ...form, confirmPassword: e.target.value })} />
            </label>}
            {error && <p className="error">{error}</p>}
            <button className="btn green" disabled={busy}>
              {busy ? "Please wait…" : reg ? "Create account" : "Log in"}
              <ArrowUpRight size={16} />
            </button>
          </form>
          <p className="switch">
            {reg ? "Already have an account?" : "New to TripMate?"}
            {" "}<Link to={reg ? "/login" : "/register"}>{reg ? "Log in" : "Create an account"}</Link>
          </p>
          <small className="hint">Google and phone sign-in require provider setup.</small>
        </div>
      </div>
    </div>
  );
}

function Workspace({ user, setUser, darkMode, setDarkMode }) {
  return (
    <div className="tm-theme-root" data-theme={darkMode ? "dark" : "light"}>
      <Routes>
        <Route index element={<Home user={user} setUser={setUser} darkMode={darkMode} setDarkMode={setDarkMode} />} />
        <Route path="trip/:id" element={<TripDetail />} />
        {NAV_ITEMS.filter(x => x[2]).map(([, , page]) => (
          <Route key={page} path={page}
            element={<AppPage page={page} user={user} setUser={setUser} darkMode={darkMode} setDarkMode={setDarkMode} />} />
        ))}
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </div>
  );
}

function PageFrame({ user, setUser, page, title, subtitle, children, darkMode, setDarkMode }) {
  const nav = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [frameNotice, setFrameNotice] = useState("");

  function logout() {
    localStorage.removeItem("tm_token");
    localStorage.removeItem("tm_user");
    setUser(null);
    nav("/login");
  }

  return (
    <div className="atlas-workspace" data-theme={darkMode ? "dark" : "light"}>
      <aside className={`atlas-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <Brand />
        <button className="atlas-mobile-menu" onClick={() => setMobileOpen(false)}>
          <X />
        </button>
        <nav>
          {NAV_ITEMS.map(([Icon, label, path]) => (
            <button key={label}
              className={page === (path || "overview") ? "active" : ""}
              onClick={() => {
                nav("/app" + (path ? "/" + path : ""));
                setMobileOpen(false);
              }}>
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="atlas-side-bottom">
          <button onClick={logout}><LogOut size={18} /> Log out</button>
        </div>
      </aside>
      <main className={`atlas-main atlas-page-main page-${page}`}>
        {frameNotice && <div className="atlas-notice" role="status"><span>{frameNotice}</span><button type="button" onClick={() => setFrameNotice("")} aria-label="Dismiss message">×</button></div>}
        <header className="atlas-topbar">
          <button className="atlas-mobile-menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </button>
          <div><h1>{title}</h1><p>{subtitle}</p></div>
          <button className="atlas-theme-toggle" type="button" onClick={() => setDarkMode(v => !v)} aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"} title={darkMode ? "Switch to light mode" : "Switch to dark mode"}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}<span>{darkMode ? "Light mode" : "Dark mode"}</span></button>
          <div className="atlas-user">
            <i>{user.name?.[0]?.toUpperCase() || "T"}</i>
            <span><b>{user.name}</b><small>{user.email}</small></span>
          </div>
          <button className="atlas-logout-button" type="button" onClick={logout}>
            <LogOut size={17} /><span>Log out</span>
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}

function notifyTripUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("tripmate:trip-updated"));
  }
}

function useTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get("/trips");
      setTrips(Array.isArray(data) ? data : []);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Unable to load trips. Check your connection.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const refreshAfterTripChange = () => load(true);
    window.addEventListener("tripmate:trip-updated", refreshAfterTripChange);
    return () => window.removeEventListener("tripmate:trip-updated", refreshAfterTripChange);
  }, []);
  return { trips, loading, error, refresh: load };
}

function AppPage({ page, user, setUser, darkMode, setDarkMode }) {
  const { trips, loading, error, refresh } = useTrips();
  const nav = useNavigate();
  const [query, setQuery] = useState("");
  const [wishlistCategory, setWishlistCategory] = useState("All");
  const [wishlistSort, setWishlistSort] = useState("recent");
  const [notice, setNotice] = useState("");
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem("tm_wishlist") || "[]"); }
    catch { return []; }
  });

  function saveWish(destination) {
    const exists = wishlist.some(x => x.name === destination.name);
    const next = exists
      ? wishlist.filter(x => x.name !== destination.name)
      : [...wishlist, destination];
    setWishlist(next);
    localStorage.setItem("tm_wishlist", JSON.stringify(next));
    setNotice(exists ? "Removed from wishlist." : "Saved to wishlist.");
  }

  const filtered = trips.filter(t =>
    (t.title + " " + (t.destinations || []).map(d => d.name).join(" "))
      .toLowerCase().includes(query.toLowerCase())
  );

  const titles = {
    wishlist: ["Your wishlist", "Places you have saved for a future adventure"],
    trips: ["My trips", "Every journey, all in one place"],
    discover: ["Explore destinations", "Find somewhere wonderful to go next"],
    groups: ["Your travel groups", "Trips you are planning together"],
    votes: ["Group decisions", "Polls and decisions across your trips"],
    expenses: ["Expense overview", "A clear view of shared travel spending"],
    calendar: ["Travel calendar", "Your trips and activities by date"],
    vault: ["Travel vault", "Documents and checklists for your journeys"],
    memories: ["Travel memories", "Capture the moments and places that make every trip special"],
    notifications: ["Notifications", "Recent updates from your travel plans"],
    profile: ["Your profile", "Manage your TripMate account"]
  };

  const [title, subtitle] = titles[page] || ["TripMate", "Your journeys"];

  return (
    <PageFrame user={user} setUser={setUser} page={page} title={title} subtitle={subtitle} darkMode={darkMode} setDarkMode={setDarkMode}>
      <div className="atlas-page-content">
        {notice && <div className="atlas-notice" role="status">
          {notice}<button onClick={() => setNotice("")}>×</button>
        </div>}
        {error && <div className="atlas-notice error">
          {error}<button onClick={refresh}>Retry</button>
        </div>}

        {loading ? <div className="atlas-empty">Loading your travel plans…</div> : (
          <>
            {page === "wishlist" && <Wishlist
              wishlist={wishlist} saveWish={saveWish} query={query} setQuery={setQuery}
              category={wishlistCategory} setCategory={setWishlistCategory}
              sort={wishlistSort} setSort={setWishlistSort} navigate={nav} />}

            {page === "discover" && <DiscoverPage query={query} setQuery={setQuery}
              wishlist={wishlist} saveWish={saveWish} navigate={nav} />}

            {page === "trips" && <TripsDashboard
              trips={trips} filteredTrips={filtered} query={query}
              setQuery={setQuery} navigate={nav} onJoined={refresh} />}

            {page === "groups" && <GroupsDashboard
              trips={trips.filter(t => (t.members || []).length > 1)}
              onJoined={refresh} navigate={nav} />}

            {page === "votes" && <VotesDashboard trips={trips} navigate={nav} /> }

            {page === "expenses" && <ExpensesDashboard trips={trips} navigate={nav} />}

            {page === "calendar" && <CalendarDashboard trips={trips} navigate={nav} />}

            {page === "vault" && <VaultDashboard trips={trips} navigate={nav} />}

            {page === "memories" && <TravelMemories trips={trips} />}

            {page === "notifications" && <NotificationsDashboard trips={trips} navigate={nav} />}

            {page === "profile" && <ProfilePanel user={user} setUser={setUser} notice={setNotice} trips={trips} wishlistCount={wishlist.length} />}
          </>
        )}
      </div>
    </PageFrame>
  );
}


function NotificationsDashboard({ trips, navigate }) {
  const activity = trips.slice().sort((a, b) =>
    new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)
  );
  const recentCount = activity.filter(t => {
    const changed = new Date(t.updatedAt || t.createdAt || 0).getTime();
    return changed && Date.now() - changed < 7 * 24 * 60 * 60 * 1000;
  }).length;
  const dateText = value => value
    ? new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })
    : "Date unavailable";
  return <section className="notifications-dashboard">
    <div className="notifications-hero">
      <div className="notifications-hero-copy">
        <span className="notifications-kicker"><Bell size={14}/> YOUR TRIP, IN THE LOOP</span>
        <h2>Good plans<br/><em>keep moving.</em></h2>
        <p>Catch up on changes to your journeys and jump straight back into planning.</p>
        <span className="notifications-live"><i/> ACTIVITY FROM YOUR TRIPS</span>
      </div>
      <div className="notifications-hero-art" aria-hidden="true">
        <div className="notification-bell-orbit"><Bell size={54}/><span>✦</span></div>
        <div className="notification-float-card"><span><Plane size={15}/></span><div><b>Trip update</b><small>Your plans are taking shape</small></div><i/></div>
        <span className="notification-spark spark-a">✦</span><span className="notification-spark spark-b">✧</span>
      </div>
    </div>
    <div className="notifications-summary">
      <article><span><Bell size={18}/></span><div><b>{activity.length}</b><small>Total trip updates</small></div></article>
      <article><span><Clock size={18}/></span><div><b>{recentCount}</b><small>Updated this week</small></div></article>
      <article><span><Plane size={18}/></span><div><b>{trips.length}</b><small>Trips you're following</small></div></article>
    </div>
    <div className="notifications-section-heading">
      <div><span>YOUR ACTIVITY</span><h2>Recent updates</h2><p>Stay in sync with the latest changes saved to your trips.</p></div>
      <span className="notifications-count">{activity.length} {activity.length === 1 ? "update" : "updates"}</span>
    </div>
    {activity.length ? <div className="notifications-list">
      {activity.map((trip, index) => <article className="notification-item" key={trip._id}
        style={{"--notification-delay": `${index * 65}ms`}}>
        <div className="notification-timeline"><span><Plane size={17}/></span></div>
        <div className="notification-card">
          <div className="notification-card-top"><span className="notification-type"><i/> TRIP ACTIVITY</span><time><Clock size={12}/>{dateText(trip.updatedAt || trip.createdAt)}</time></div>
          <h3>{trip.title} <span>was updated</span></h3>
          <p>{(trip.destinations || []).map(d => d.name).join(" · ") || "Your travel plan is ready for the next detail."}</p>
          <button onClick={() => navigate(`/app/trip/${trip._id}`)}>View trip <ArrowUpRight size={14}/></button>
        </div>
      </article>)}
    </div> : <div className="notifications-empty">
      <span><Bell size={24}/></span><h3>All quiet for now</h3>
      <p>When you create or update a trip, its activity will appear here.</p>
      <button onClick={() => navigate("/app/trips")}>Explore my trips <ArrowUpRight size={14}/></button>
    </div>}
    <div className="notifications-footnote"><ShieldCheck size={16}/><span>These updates are based on changes saved to your trip records.</span></div>
  </section>;
}

function PageHeading({ title, text }) {
  return <div className="atlas-page-heading"><h2>{title}</h2><p>{text}</p></div>;
}


function VaultDashboard({ trips, navigate }) {
  const [opening, setOpening] = useState("");
  function unlock(id) {
    if (opening) return;
    setOpening(id);
    window.setTimeout(() => navigate(`/app/trip/${id}?section=vault`), 760);
  }
  const documents = trips.reduce((sum, trip) => sum + (trip.documents?.length || 0), 0);
  const checklist = trips.reduce((sum, trip) => sum + (trip.checklist?.length || 0), 0);
  const packed = trips.reduce((sum, trip) => sum + (trip.checklist || []).filter(item => item.done).length, 0);
  return <section className="vault-dashboard">
    <div className="vault-hero">
      <div className="vault-hero-copy">
        <span className="vault-eyebrow"><ShieldCheck size={14}/> YOUR PRIVATE TRAVEL ARCHIVE</span>
        <h2>Every detail.<br/><em>Safely kept.</em></h2>
        <p>Keep tickets, bookings, important links and packing essentials together. One secure-feeling space for every journey.</p>
        <a href="#vault-trips" className="vault-hero-link">Explore your vault <ArrowUpRight size={15}/></a>
      </div>
      <div className="vault-visual" aria-hidden="true">
        <div className="vault-glow"/>
        <div className="vault-safe">
          <div className="vault-safe-rim">
            <div className="vault-safe-face">
              <div className="vault-safe-brand">TRIPMATE <span>• PRIVATE</span></div>
              <div className="vault-wheel"><i/><b/><span/></div>
              <div className="vault-safe-bolts"><i/><i/><i/><i/></div>
              <div className="vault-safe-bottom"><Lock size={12}/> PERSONAL ARCHIVE</div>
            </div>
          </div>
        </div>
        <span className="vault-orbit orbit-a"/><span className="vault-orbit orbit-b"/>
        <span className="vault-float-icon"><FileText size={17}/></span>
        <span className="vault-float-check"><CheckCircle2 size={17}/></span>
      </div>
    </div>
    <div className="vault-stats">
      <article><span><FileText size={18}/></span><div><b>{documents}</b><small>Saved documents</small></div></article>
      <article><span><PackageCheck size={18}/></span><div><b>{checklist}</b><small>Packing essentials</small></div></article>
      <article><span><CheckCircle2 size={18}/></span><div><b>{packed}</b><small>Items checked off</small></div></article>
    </div>
    <div className="vault-section-heading" id="vault-trips">
      <div><span>YOUR JOURNEYS</span><h2>Choose a vault to unlock</h2><p>Each trip has its own collection of documents and checklists.</p></div>
      <b>{trips.length} {trips.length === 1 ? "vault" : "vaults"}</b>
    </div>
    {trips.length ? <div className="vault-trip-grid">
      {trips.map((trip,index) => {
        const done = (trip.checklist || []).filter(item => item.done).length;
        const total = (trip.checklist || []).length;
        const progress = total ? Math.round(done / total * 100) : 0;
        const isOpening = opening === trip._id;
        return <article className={`vault-trip-card ${isOpening ? "is-opening" : ""}`} key={trip._id}
          style={{"--vault-delay": `${index * 75}ms`}}>
          <div className="vault-card-top">
            <span className="vault-card-icon"><Lock size={18}/></span>
            <span className="vault-private"><ShieldCheck size={12}/> PRIVATE SPACE</span>
          </div>
          <div className="vault-card-content">
            <h3>{trip.title}</h3>
            <p>{(trip.destinations || []).map(d => d.name).join(" · ") || "Your travel collection"}</p>
          </div>
          <div className="vault-card-meta">
            <span><FileText size={14}/>{trip.documents?.length || 0} documents</span>
            <span><CheckCircle2 size={14}/>{total} checklist items</span>
          </div>
          <div className="vault-progress"><div><span>PACKING PROGRESS</span><b>{progress}%</b></div><i><span style={{width:`${progress}%`}}/></i></div>
          <button type="button" onClick={() => unlock(trip._id)} disabled={!!opening}>
            <span>{isOpening ? "Unlocking vault…" : "Unlock travel vault"}</span>
            {isOpening ? <span className="vault-button-spinner"/> : <ArrowUpRight size={16}/>}
          </button>
          <div className="vault-card-shine"/>
        </article>;
      })}
    </div> : <div className="vault-empty">
      <span><Lock size={23}/></span><h3>Your vault is waiting</h3>
      <p>Create your first trip to start keeping travel documents and packing essentials in one place.</p>
      <button onClick={() => navigate("/app/trips")}>Create a trip <ArrowUpRight size={15}/></button>
    </div>}
    <div className="vault-security-note"><ShieldCheck size={17}/><p><b>Your plans, neatly organised.</b><span>Trip documents and checklists stay attached to their respective trips.</span></p></div>
  </section>;
}

function CalendarDashboard({ trips, navigate }) {
  const datedTrips = trips
    .filter(t => t.startDate || t.endDate || t.itinerary?.length)
    .slice()
    .sort((a, b) => new Date(a.startDate || a.endDate || 0) - new Date(b.startDate || b.endDate || 0));
  const upcoming = datedTrips.filter(t => !t.endDate || new Date(t.endDate) >= new Date());
  const completed = datedTrips.filter(t => t.endDate && new Date(t.endDate) < new Date());
  const nextTrip = upcoming[0];
  const dateLabel = value => value
    ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "Date to be decided";
  const rangeLabel = t => t.startDate
    ? dateLabel(t.startDate) + (t.endDate ? " – " + dateLabel(t.endDate) : "")
    : "Start date to be decided";
  return <section className="calendar-dashboard">
    <div className="calendar-hero">
      <div className="calendar-hero-copy">
        <span className="calendar-kicker"><CalendarDays size={14}/> YOUR JOURNEY, AT A GLANCE</span>
        <h2>Make room for<br/><em>the moments.</em></h2>
        <p>All your trip dates and itinerary plans, gathered in one easy-to-follow calendar.</p>
        <button onClick={() => navigate("/app/trips")}>Plan a trip <ArrowUpRight size={15}/></button>
      </div>
      <div className="calendar-hero-art" aria-hidden="true">
        <div className="calendar-art-card"><div className="calendar-art-top"><span>TRIPMATE</span><CalendarDays size={18}/></div><strong>12</strong><b>DECEMBER</b><div className="calendar-art-dots"><i/><i/><i/><i/><i/><i/><i/></div><span className="calendar-art-caption">A new adventure awaits</span></div>
        <span className="calendar-spark one">✦</span><span className="calendar-spark two">✧</span>
      </div>
    </div>
    <div className="calendar-stats">
      <article><span className="cal-stat-icon purple"><Plane size={18}/></span><div><b>{datedTrips.length}</b><small>Trips with dates</small></div></article>
      <article><span className="cal-stat-icon green"><Clock size={18}/></span><div><b>{upcoming.length}</b><small>Upcoming journeys</small></div></article>
      <article><span className="cal-stat-icon peach"><CheckCircle2 size={18}/></span><div><b>{completed.length}</b><small>Past journeys</small></div></article>
    </div>
    <div className="calendar-section-title"><div><span className="calendar-kicker-text">YOUR TRAVEL SCHEDULE</span><h2>Journey timeline</h2><p>Keep track of where you are going next.</p></div><span className="calendar-total">{datedTrips.length} {datedTrips.length === 1 ? "journey" : "journeys"}</span></div>
    {nextTrip && <div className="calendar-next">
      <div className="calendar-next-icon"><Star size={19}/></div>
      <div><small>NEXT UP</small><b>{nextTrip.title}</b><span>{rangeLabel(nextTrip)}</span></div>
      <button onClick={() => navigate(`/app/trip/${nextTrip._id}`)}>View trip <ArrowUpRight size={14}/></button>
    </div>}
    {datedTrips.length ? <div className="calendar-trip-list">
      {datedTrips.map((t, index) => {
        const start = t.startDate ? new Date(t.startDate) : null;
        const month = start ? start.toLocaleDateString("en-IN", { month: "short" }).toUpperCase() : "DATE";
        const day = start ? start.toLocaleDateString("en-IN", { day: "2-digit" }) : "—";
        const isPast = t.endDate && new Date(t.endDate) < new Date();
        return <article className="calendar-trip-card" key={t._id}>
          <div className="calendar-date-tile"><b>{day}</b><span>{month}</span></div>
          <div className="calendar-trip-info"><div className="calendar-trip-label"><span>{isPast ? "COMPLETED JOURNEY" : "TRAVEL PLAN"}</span><small>TRIP {String(index + 1).padStart(2,"0")}</small></div>
            <h3>{t.title}</h3><p><MapPin size={13}/>{(t.destinations || []).map(d => d.name).join(" · ") || "Destination not added"}</p>
            <div className="calendar-trip-dates"><CalendarDays size={13}/>{rangeLabel(t)}</div>
          </div>
          <button className="calendar-open" onClick={() => navigate(`/app/trip/${t._id}`)}>Open itinerary <ArrowUpRight size={14}/></button>
        </article>;
      })}
    </div> : <EmptyState title="No dates planned yet" text="Add travel dates to your trips and your journey timeline will appear here." action="Open my trips" onClick={() => navigate("/app/trips")} />}
  </section>;
}

function ExpensesDashboard({ trips, navigate }) {
  const currency = trips[0]?.currency || "INR";
  const money = value => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value || 0);
  const total = trips.reduce((sum, trip) => sum + (trip.expenses || []).reduce((n, e) => n + Number(e.amount || 0), 0), 0);
  const count = trips.reduce((sum, trip) => sum + (trip.expenses?.length || 0), 0);
  const budgets = trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0);
  const activeTrips = trips.filter(t => (t.expenses || []).length || Number(t.budget || 0) > 0);
  return <section className="expense-dashboard">
    <div className="expense-welcome"><div>
      <span className="expense-eyebrow">TRAVEL MONEY, MADE SIMPLE</span>
      <h2>Know where every<br/><em>rupee goes.</em></h2>
      <p>Keep shared costs organised, track trip budgets and make group spending easier to understand.</p>
      <button onClick={() => trips[0] && navigate(`/app/trip/${trips[0]._id}`)}>Add an expense <ArrowUpRight size={15}/></button>
    </div><div className="expense-welcome-art"><div className="expense-orbit">₹</div><span>PLAN · TRACK · SHARE</span></div></div>
    <div className="expense-metrics">
      <article><span className="expense-metric-icon violet"><Wallet size={19}/></span><small>Total spent</small><b>{currency} {money(total)}</b><p>Across all your trips</p></article>
      <article><span className="expense-metric-icon lime"><FileText size={19}/></span><small>Recorded expenses</small><b>{count}</b><p>Individual cost entries</p></article>
      <article><span className="expense-metric-icon peach"><Plane size={19}/></span><small>Trips tracked</small><b>{trips.length}</b><p>Your travel plans</p></article>
      <article><span className="expense-metric-icon blue"><ChartNoAxesCombined size={19}/></span><small>Planned budgets</small><b>{currency} {money(budgets)}</b><p>Combined trip budgets</p></article>
    </div>
    <div className="expense-section-heading"><div><span className="expense-eyebrow">YOUR TRAVEL BREAKDOWN</span><h2>Expense records</h2><p>Choose a trip to add costs, review spending and calculate suggested splits.</p></div><span className="expense-count">{trips.length} {trips.length === 1 ? "trip" : "trips"}</span></div>
    {activeTrips.length ? <div className="expense-trip-grid">{trips.map(t => {
      const spent = (t.expenses || []).reduce((sum, e) => sum + Number(e.amount || 0), 0);
      const budget = Number(t.budget || 0);
      const percent = budget > 0 ? Math.min(100, Math.round(spent / budget * 100)) : 0;
      return <article className="expense-trip-card" key={t._id}>
        <div className="expense-trip-top"><span><Wallet size={18}/></span><small>{t.currency || "INR"} SPENDING</small><b>{(t.expenses || []).length} entries</b></div>
        <h3>{t.title}</h3><p className="expense-trip-destination">{(t.destinations || []).map(d => d.name).join(" · ") || "Destinations not added yet"}</p>
        <div className="expense-trip-total"><small>Total recorded</small><strong>{t.currency || "INR"} {money(spent)}</strong></div>
        {budget > 0 ? <div className="expense-budget"><div><span>Budget used</span><b>{percent}%</b></div><div className="expense-progress"><i style={{width:percent+"%"}}/></div><small>{t.currency || "INR"} {money(Math.max(0,budget-spent))} remaining of {money(budget)}</small></div> : <div className="expense-no-budget">No trip budget set</div>}
        <button onClick={() => navigate(`/app/trip/${t._id}`)}>Manage expenses <ArrowUpRight size={15}/></button>
      </article>;
    })}</div> : <div className="expense-empty"><span><Wallet size={25}/></span><h3>No expense activity yet</h3><p>Create a trip budget or add your first expense to see your travel spending here.</p><button onClick={() => navigate("/app/trips")}>View my trips <ArrowUpRight size={15}/></button></div>}
    <div className="expense-tip"><span>✦</span><div><b>A little tip</b><p>Add expenses inside each trip to keep group costs together. You can also calculate suggested settlements without transferring money through TripMate.</p></div></div>
  </section>;
}



function DiscoverPage({ query, setQuery, wishlist, saveWish, navigate }) {
  const [category, setCategory] = useState("All places");
  const categories = ["All places", "Beaches", "Culture", "Coastal", "Mountains"];
  const typeOf = d => d.name.includes("Bali") ? "Beaches" : d.name.includes("Kyoto") ? "Culture" : d.name.includes("Cinque") ? "Coastal" : "Mountains";
  const results = CATALOG.filter(d => (category === "All places" || typeOf(d) === category) &&
    (d.name+" "+d.type+" "+d.description).toLowerCase().includes(query.toLowerCase()));
  return <section className="discover-page">
    <div className="discover-hero">
      <img src={P.bali} alt="Tropical Bali coastline"/>
      <div className="discover-hero-shade"/>
      <div className="discover-hero-copy"><span className="discover-kicker">FIND YOUR NEXT ESCAPE</span>
        <h2>Somewhere new<br/><em>is calling.</em></h2>
        <p>Handpicked places for the stories you'll tell later.</p>
        <button onClick={()=>document.getElementById("discover-results")?.scrollIntoView({behavior:"smooth"})}>Explore destinations <ArrowUpRight size={16}/></button>
      </div><div className="discover-hero-note"><Compass size={15}/> Your next chapter starts here</div>
    </div>
    <div className="discover-intro"><div><span className="discover-kicker dark">THE WORLD, YOUR WAY</span>
      <h2>Find your next somewhere</h2><p>Explore inspiring places and save the ones you want to experience.</p></div>
      <div className="discover-count"><b>{String(results.length).padStart(2,"0")}</b><span>places to explore</span></div>
    </div>
    <div className="discover-toolbar" id="discover-results">
      <label className="discover-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search a destination, vibe or experience…"/>
        {query && <button type="button" onClick={()=>setQuery("")} aria-label="Clear search"><X size={16}/></button>}</label>
      <div className="discover-filters" aria-label="Filter destinations">{categories.map(item=><button key={item} className={category===item?"selected":""} onClick={()=>setCategory(item)}>{item}</button>)}</div>
    </div>
    <div className="discover-results-heading"><div><span className="discover-kicker dark">CURATED FOR YOUR NEXT JOURNEY</span><h3>Places worth the journey</h3></div><span>{results.length} destinations</span></div>
    {results.length ? <div className="discover-grid">{results.map((d,index)=>{
      const saved=wishlist.some(x=>x.name===d.name);
      return <article className="discover-card" key={d.name}>
        <div className="discover-card-image"><img src={d.image} alt={d.name} loading="lazy"/>
          <span className="discover-card-number">{String(index+1).padStart(2,"0")}</span>
          <button className={saved?"saved":""} onClick={()=>saveWish(d)} aria-label={saved?"Remove from wishlist":"Save to wishlist"}><Heart size={17} fill={saved?"currentColor":"none"}/></button>
          <span className="discover-card-type">{d.type}</span></div>
        <div className="discover-card-body"><h4>{d.name}</h4><p>{d.description}</p>
          <div className="discover-card-footer"><button className="discover-save" onClick={()=>saveWish(d)}><Heart size={14} fill={saved?"currentColor":"none"}/>{saved?"Saved":"Add to wishlist"}</button>
            <button className="discover-plan" onClick={()=>navigate("/app?destination="+encodeURIComponent(d.name))}>Plan trip <ArrowUpRight size={15}/></button></div>
        </div></article>;
    })}</div> : <div className="discover-empty"><Compass size={30}/><h3>No destinations found</h3><p>Try another search or choose a different category.</p><button onClick={()=>{setQuery("");setCategory("All places");}}>Clear filters</button></div>}
  </section>;
}

function DestinationCard({ d, children }) {
  return (
    <article className="atlas-destination-card">
      <img src={d.image} alt={d.name} />
      <div><b>{d.name}</b><small>{d.type}</small><p>{d.description}</p>{children}</div>
    </article>
  );
}

function EmptyState({ title, text, action, onClick }) {
  return (
    <div className="atlas-empty">
      <Compass size={30} /><b>{title}</b><p>{text}</p>
      {action && <button className="atlas-lime" onClick={onClick}>{action}</button>}
    </div>
  );
}

function Stat({ label, value }) {
  return <article className="atlas-stat"><small>{label}</small><b>{value}</b></article>;
}

function ListCard({ title, detail, action, onClick }) {
  return (
    <article className="atlas-list-card">
      <span><b>{title}</b><small>{detail}</small></span>
      <button className="atlas-lime" onClick={onClick}>{action}</button>
    </article>
  );
}

function VotesDashboard({ trips, navigate }) {
  const pollTrips = trips.filter(t => Array.isArray(t.polls) && t.polls.length);
  const pollCount = pollTrips.reduce((n,t) => n + t.polls.length, 0);
  const members = pollTrips.reduce((n,t) => n + (t.members?.length || 1), 0);
  return <section className="votes-page">
    <div className="votes-hero"><div className="votes-hero-copy">
      <span className="votes-eyebrow">MAKE THE PLAN TOGETHER</span>
      <h2>Big decisions.<br/><em>One shared voice.</em></h2>
      <p>Choose destinations, activities and the little details together. Every vote brings your next adventure closer.</p>
      <button onClick={()=>navigate("/app/trips")}>Explore your trips <ArrowUpRight size={16}/></button>
    </div><div className="votes-hero-art" aria-hidden="true"><span className="votes-orbit a"/><span className="votes-orbit b"/><Vote size={68} strokeWidth={1.15}/><span>YOUR CREW DECIDES</span></div></div>
    <div className="votes-stats">
      <article><span><Vote/></span><div><b>{pollCount}</b><small>Active polls</small></div></article>
      <article><span><Plane/></span><div><b>{pollTrips.length}</b><small>Trips with decisions</small></div></article>
      <article><span><Users/></span><div><b>{members}</b><small>Travellers involved</small></div></article>
    </div>
    <div className="votes-section-head"><div><span className="votes-eyebrow dark">YOUR GROUP DECISIONS</span><h3>Polls across your trips</h3><p>Open a trip to cast your vote or review the group's choices.</p></div><span className="votes-count">{pollCount} {pollCount===1?"poll":"polls"}</span></div>
    {pollTrips.length ? <div className="votes-grid">{pollTrips.map((t,i)=><article className="votes-card" key={t._id}>
      <div className="votes-card-top"><span className="votes-card-icon"><Vote size={22}/></span><span className="votes-card-number">TRIP DECISION · {String(i+1).padStart(2,"0")}</span><span className="votes-card-total">{t.polls.length} {t.polls.length===1?"poll":"polls"}</span></div>
      <div className="votes-card-body"><span className="votes-trip-destination"><MapPin size={14}/>{(t.destinations||[]).map(d=>d.name).filter(Boolean).join(" · ")||"Destination to be planned"}</span><h4>{t.title||"Untitled trip"}</h4>
      <div className="votes-card-meta"><span><Users size={14}/>{t.members?.length||1} travellers</span><span><CalendarDays size={14}/>{t.startDate?new Date(t.startDate).toLocaleDateString("en-IN",{day:"numeric",month:"short"}):"Dates not set"}</span></div>
      <button className="votes-open" onClick={()=>navigate(`/app/trip/${t._id}?section=votes`)}>Open group votes <ArrowUpRight size={15}/></button></div>
    </article>)}</div> : <div className="votes-empty"><span><Vote size={28}/></span><small>YOUR FIRST GROUP DECISION</small><h3>No polls yet — let's decide something.</h3><p>Create a poll inside any trip to let everyone vote on destinations, activities and plans.</p><button onClick={()=>navigate("/app/trips")}>View my trips <ArrowUpRight size={15}/></button></div>}
    <div className="votes-tip"><span><CheckCircle2 size={18}/></span><p><b>Good plans are made together.</b><br/>Open a trip to create a poll and bring everyone's ideas into the conversation.</p></div>
  </section>;
}

function GroupsDashboard({ trips, onJoined, navigate }) {
  const members = trips.reduce((sum, trip) => sum + (trip.members?.length || 1), 0);
  const destinations = [...new Set(trips.flatMap(t => (t.destinations || []).map(d => d.name).filter(Boolean)))];
  return (
    <section className="groups-page">
      <div className="groups-hero">
        <div className="groups-hero-copy">
          <span className="groups-eyebrow">BETTER JOURNEYS, TOGETHER</span>
          <h2>Good trips are<br/><em>better shared.</em></h2>
          <p>Bring your favourite people into the plan. Keep every shared journey, destination and travel detail together.</p>
          <button onClick={() => navigate("/app")}>Plan a group trip <ArrowUpRight size={16}/></button>
        </div>
        <div className="groups-hero-art" aria-hidden="true"><span className="groups-orbit one"/><span className="groups-orbit two"/><Users size={66} strokeWidth={1.15}/><span>YOUR CREW, YOUR JOURNEY</span></div>
      </div>
      <div className="groups-stats">
        <article><span><Users/></span><div><b>{trips.length}</b><small>Shared trips</small></div></article>
        <article><span><UserCircle/></span><div><b>{members}</b><small>Travellers in your groups</small></div></article>
        <article><span><MapPin/></span><div><b>{destinations.length}</b><small>Destinations together</small></div></article>
      </div>
      <div className="groups-section-head"><div><span className="groups-eyebrow dark">YOUR TRAVEL CREW</span><h3>Trips shared with your crew</h3><p>Open a trip to manage members, copy its join code and plan together.</p></div><span className="groups-count">{trips.length} {trips.length === 1 ? "group" : "groups"}</span></div>
      {trips.length ? <div className="groups-grid">{trips.map((trip,index) => (
        <article className="groups-card" key={trip._id}>
          <div className="groups-card-image"><img src={trip.coverImage || P.mountain} alt={trip.title || "Group trip"} loading="lazy"/><span className="groups-card-index">GROUP JOURNEY · {String(index+1).padStart(2,"0")}</span><span className="groups-member-pill"><Users size={13}/>{trip.members?.length || 1} members</span></div>
          <div className="groups-card-body"><span className="groups-destination"><MapPin size={14}/>{(trip.destinations || []).map(d=>d.name).filter(Boolean).join(" · ") || "Destination to be planned"}</span><h4>{trip.title || "Untitled trip"}</h4>
            <div className="groups-card-meta"><span><CalendarDays size={14}/>{trip.startDate ? new Date(trip.startDate).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "Dates not set"}</span><span><Users size={14}/>{trip.members?.length || 1} travellers</span></div>
            <TripChat trip={trip}/>
            <button className="groups-open" onClick={()=>navigate(`/app/trip/${trip._id}`)}>Open group trip <ArrowUpRight size={15}/></button>
          </div>
        </article>
      ))}</div> : <div className="groups-empty"><span><Users size={28}/></span><h3>Your crew's first trip starts here</h3><p>Create a trip and invite friends, or join a group with an invitation code below.</p><button onClick={()=>navigate("/app")}>Create a trip <ArrowUpRight size={15}/></button></div>}
      <div className="groups-join-panel"><div><span className="groups-eyebrow dark">GOT AN INVITATION?</span><h3>Join your travel crew</h3><p>Enter the trip code shared by your friend to join their plans.</p></div><JoinTrip onJoined={onJoined}/></div>
    </section>
  );
}

function TripsDashboard({ trips, filteredTrips, query, setQuery, navigate, onJoined }) {
  const totalBudget = trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0);
  const travellerCount = trips.reduce((sum, trip) => sum + (trip.members?.length || 1), 0);
  const upcomingCount = trips.filter(trip =>
    trip.startDate && new Date(trip.startDate).setHours(23,59,59,999) >= Date.now()
  ).length;
  const featured = trips[0];
  const formatMoney = value => new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0
  }).format(Number(value || 0));
  const formatDate = value => value
    ? new Date(value).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })
    : "Dates not set";

  return (
    <section className="trips-page">
      <div className="trips-welcome">
        <div>
          <span className="trips-eyebrow">YOUR JOURNEYS, ALL IN ONE PLACE</span>
          <h2>Every trip has a story.<br /><em>Make yours unforgettable.</em></h2>
          <p>Keep your destinations, travel dates, people and budgets beautifully organised.</p>
          <button className="trips-primary" onClick={() => navigate("/app")}>
            <Plus size={17} /> Plan a new trip <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="trips-welcome-art" aria-hidden="true">
          <span className="trips-orbit trips-orbit-one" />
          <span className="trips-orbit trips-orbit-two" />
          <Plane size={44} strokeWidth={1.35} />
          <span className="trips-art-caption">THE WORLD IS WAITING</span>
        </div>
      </div>

      <div className="trips-metrics">
        <article className="trips-metric trips-metric-purple">
          <span><Plane /></span><div><b>{trips.length}</b><small>Total trips</small></div>
        </article>
        <article className="trips-metric trips-metric-peach">
          <span><CalendarDays /></span><div><b>{upcomingCount}</b><small>Upcoming</small></div>
        </article>
        <article className="trips-metric trips-metric-blue">
          <span><Users /></span><div><b>{travellerCount}</b><small>Travelers</small></div>
        </article>
        <article className="trips-metric trips-metric-green">
          <span><Wallet /></span><div><b>{formatMoney(totalBudget)}</b><small>Planned budget</small></div>
        </article>
      </div>

      {featured && (
        <section className="trips-featured">
          <div className="trips-section-heading">
            <div><span className="trips-eyebrow">PICK UP WHERE YOU LEFT OFF</span><h3>Featured trip</h3></div>
            <button onClick={() => navigate(`/app/trip/${featured._id}`)}>View trip <ArrowUpRight size={15} /></button>
          </div>
          <div className="trips-featured-card">
            <img src={featured.coverImage || P.mountain} alt={featured.title || "Featured destination"} />
            <div className="trips-featured-copy">
              <span className="trips-status"><i /> {featured.startDate ? "TRIP PLANNED" : "READY TO PLAN"}</span>
              <h2>{featured.title}</h2>
              <p><MapPin size={15} /> {(featured.destinations || []).map(d => d.name).filter(Boolean).join(" · ") || "Choose your destinations"}</p>
              <p><CalendarDays size={15} /> {formatDate(featured.startDate)}{featured.endDate ? ` – ${formatDate(featured.endDate)}` : ""}</p>
              <div className="trips-featured-bottom">
                <span><Users size={15} /> {featured.members?.length || 1} travelers</span>
                <b>{formatMoney(featured.budget)}</b>
                <button onClick={() => navigate(`/app/trip/${featured._id}`)}>Open trip <ArrowUpRight size={15} /></button>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="trips-collection-heading">
        <div><span className="trips-eyebrow">YOUR COLLECTION</span><h3>All your trips <small>{filteredTrips.length}</small></h3></div>
        <label className="trips-search"><Search size={17} /><input
          value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search trips or destinations…" /><kbd>⌘ K</kbd></label>
      </div>

      {filteredTrips.length ? (
        <div className="trips-card-grid">
          {filteredTrips.map((trip, index) => (
            <article className="trips-card" key={trip._id}>
              <div className="trips-card-image">
                <img src={trip.coverImage || P.mountain} alt={trip.title || "Trip destination"} />
                <span className="trips-card-index">{String(index + 1).padStart(2,"0")}</span>
                <span className="trips-card-budget">{formatMoney(trip.budget)}</span>
              </div>
              <div className="trips-card-content">
                <span className="trips-card-destination"><MapPin size={13} />
                  {(trip.destinations || []).map(d => d.name).filter(Boolean).join(" · ") || "Destination to be planned"}
                </span>
                <h4>{trip.title}</h4>
                <div className="trips-card-meta">
                  <span><CalendarDays size={14} /> {formatDate(trip.startDate)}</span>
                  <span><Users size={14} /> {trip.members?.length || 1} travelers</span>
                </div>
                <button className="trips-card-open" onClick={() => navigate(`/app/trip/${trip._id}`)}>
                  Explore trip <ArrowUpRight size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="trips-empty">
          <span><Compass size={27} /></span>
          <h3>{query ? "No matching trips" : "Your next adventure starts here"}</h3>
          <p>{query ? "Try another trip name or destination." : "Create your first trip or join a friend using an invitation code."}</p>
          {query
            ? <button onClick={() => setQuery("")}>Clear search</button>
            : <button onClick={() => navigate("/app")}>Start planning <ArrowUpRight size={15} /></button>}
        </div>
      )}
      <div className="trips-join-wrap"><JoinTrip onJoined={onJoined} /></div>
    </section>
  );
}

function TravelLoadingOverlay({ message = "Getting your trip ready..." }) {
  return createPortal(
    <div className="tm-travel-loader" role="alert" aria-live="assertive" aria-label={message}>
      <div className="tm-travel-loader-frame">
        <img
          className="tm-travel-loader-scene"
          src="/images/tripmate-travel-loader.gif"
          alt="A yellow road-trip SUV driving from left to right through a mountain landscape"
        />
        <p className="tm-travel-loader-title">{message}</p>
        <span className="tm-travel-loader-caption">GOOD JOURNEYS TAKE A MOMENT</span>
      </div>
    </div>,
    document.body
  );
}

function JoinTrip({ onJoined }) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function join() {
    if (!code.trim()) return setMessage("Enter a join code first.");
    setBusy(true);
    setMessage("");
    try {
      await api.post("/trips/join", { code: code.trim().toUpperCase() });
      setMessage("You joined the trip successfully.");
      setCode("");
      onJoined?.();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not join this trip.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {busy && <TravelLoadingOverlay message="Joining your travel crew..." />}
      <section className="atlas-join-card atlas-join-camper" aria-label="Join a trip">
        <div className="atlas-join-copy">
          <span className="atlas-join-kicker">TRAVEL IS BETTER TOGETHER</span>
          <h3>Meet your crew on the road.</h3>
          <p>Have an invite code? Enter it below and join the adventure.</p>
        </div>
        <div className="atlas-join-scene">
          <div className="atlas-join-van" aria-hidden="true">
            <svg viewBox="0 0 180 92" role="img" aria-label="Miniature purple camper van">
              <path d="M17 29Q17 20 28 20H112L145 39H158Q166 39 166 48V69H13V38Q13 29 17 29Z" fill="#7650c9"/>
              <path d="M30 27H108V48H27V31Q27 27 30 27Z" fill="#f4efff"/>
              <path d="M116 27 144 43H116Z" fill="#c9b5f3"/>
              <path d="M35 33H63V43H35Z M70 33H101V43H70Z" fill="#b9d9e9"/>
              <path d="M13 52H166V66H13Z" fill="#5836a9"/>
              <circle cx="46" cy="68" r="12" fill="#33244e"/><circle cx="46" cy="68" r="5" fill="#e9e1f7"/>
              <circle cx="137" cy="68" r="12" fill="#33244e"/><circle cx="137" cy="68" r="5" fill="#e9e1f7"/>
              <path d="M22 53H34M151 52H160" stroke="#d8ff65" strokeWidth="4" strokeLinecap="round"/>
              <path d="M78 20V13H103V20" fill="none" stroke="#7650c9" strokeWidth="4" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="atlas-join-roadline" aria-hidden="true" />
          <div className="atlas-join">
            <label className="sr-only" htmlFor="trip-join-code">Trip join code</label>
            <input id="trip-join-code" placeholder="Enter your trip code" value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              onKeyDown={e => { if (e.key === "Enter") join(); }} />
            <button type="button" onClick={join} disabled={busy}>
              {busy ? "Joining…" : "Join trip"} <ArrowUpRight size={15} />
            </button>
            {message && <small role="status">{message}</small>}
          </div>
        </div>
      </section>
    </>
  );
}

function ProfilePanel({ user, setUser, notice, trips = [], wishlistCount = 0 }) {
  const [name, setName] = useState(user.name || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch("/auth/me", { name });
      const updated = { ...user, ...data.user };
      localStorage.setItem("tm_user", JSON.stringify(updated));
      setUser(updated);
      notice("Profile updated successfully.");
    } catch (e) {
      setError(e.response?.data?.message || "Could not update profile.");
    } finally {
      setBusy(false);
    }
  }

  const groupCount = trips.filter(t => (t.members || []).length > 1).length;
  const tripCount = trips.length;
  const firstName = (name || user.name || "traveller").trim().split(/\\s+/)[0];

  return (
    <section className="profile-dashboard">
      <div className="profile-cover">
        <div className="profile-cover-copy">
          <h2>Your Profile</h2>
          <p>Manage your TripMate account and personal details.</p>
        </div>
        <div className="profile-cover-art" aria-hidden="true">
          <span className="profile-sun"/>
          <span className="profile-mountain mountain-back"/>
          <span className="profile-mountain mountain-front"/>
          <span className="profile-hiker"><Plane size={19}/></span>
          <i className="profile-star star-one">✦</i><i className="profile-star star-two">✧</i>
        </div>
      </div>

      <div className="profile-layout">
        <aside className="profile-identity-card">
          <div className="profile-landscape"/>
          <div className="profile-avatar-wrap">
            <div className="profile-avatar-large">{(name || user.name || "T").trim().charAt(0).toUpperCase()}</div>
            <span className="profile-avatar-status"><CheckCircle2 size={15}/></span>
          </div>
          <div className="profile-identity">
            <h3>{user.name || "TripMate traveller"}</h3>
            <p>{user.email}</p>
            <span className="profile-plan"><Star size={12}/> Free plan</span>
          </div>
          <div className="profile-stats">
            <article><Plane size={17}/><b>{tripCount}</b><span>Trips</span></article>
            <article><Users size={17}/><b>{groupCount}</b><span>Groups</span></article>
            <article><Heart size={17}/><b>{wishlistCount}</b><span>Saved</span></article>
          </div>
          <div className="profile-card-foot"><ShieldCheck size={15}/> Your account details stay private.</div>
        </aside>

        <form className="profile-edit-card" onSubmit={save}>
          <div className="profile-card-heading">
            <span><Settings size={21}/></span>
            <div><h3>Edit profile</h3><p>Update your personal information.</p></div>
          </div>
          <div className="profile-fields">
            <label><span><UserCircle size={16}/> Full name</span>
              <input value={name} onChange={e => setName(e.target.value)} required minLength="2" placeholder="Enter your name"/>
            </label>
            <label><span><Lock size={16}/> Email address</span>
              <input value={user.email || ""} disabled/>
            </label>
          </div>
          <div className="profile-info-note"><ShieldCheck size={18}/><span><b>Account security</b>Email changes and password resets need a verified account flow.</span></div>
          {error && <p className="error">{error}</p>}
          <div className="profile-form-actions">
            <span className="profile-save-hint">Your changes are saved to your TripMate account.</span>
            <button className="profile-save-button" disabled={busy}>
              {busy ? <><span className="profile-spinner"/> Saving…</> : <><CheckCircle2 size={17}/> Save profile</>}
            </button>
          </div>
        </form>
      </div>

      <div className="profile-quick-section">
        <div className="profile-section-heading"><div><span>ACCOUNT SHORTCUTS</span><h3>Quick actions</h3></div><small>More control, less hassle</small></div>
        <div className="profile-quick-grid">
          <article className="profile-quick-card quick-purple"><span><Lock size={22}/></span><div><b>Change Password</b><p>Update your account password.</p></div><small>Use the verified password reset flow</small></article>
          <article className="profile-quick-card quick-lime"><span><ShieldCheck size={22}/></span><div><b>Verify Email</b><p>Keep your account secure.</p></div><small>Email verification flow required</small></article>
          <article className="profile-quick-card quick-lime"><span><UserCircle size={22}/></span><div><b>Edit Profile Photo</b><p>Update your display picture.</p></div><small>Photo uploads aren't available yet</small></article>
        </div>
      </div>
    </section>
  );
}

function Home({ user, setUser, darkMode, setDarkMode }) {
  const nav = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const suggestedDestination = params.get("destination") || "";

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(!!suggestedDestination);
  const [title, setTitle] = useState(suggestedDestination ? `Trip to ${suggestedDestination}` : "");
  const [dest, setDest] = useState(suggestedDestination);
  const [budget, setBudget] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [code, setCode] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [planner, setPlanner] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get("/trips");
      setTrips(Array.isArray(data) ? data : []);
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not load your trips.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { data } = await api.post("/trips", {
        title,
        budget: Number(budget) || 0,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        destinations: dest.split(",").map(x => x.trim()).filter(Boolean).map(name => ({ name })),
        coverImage: P.mountain
      });
      nav(`/app/trip/${data._id}`);
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not create trip.");
    } finally {
      setBusy(false);
    }
  }

  async function join() {
    try {
      await api.post("/trips/join", { code });
      setMessage("You joined the trip successfully.");
      setCode("");
      load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Join failed.");
    }
  }

  const upcoming = trips.filter(t => !t.endDate || new Date(t.endDate) >= new Date()).slice(0, 4);
  const featured = trips[0];
  const totalBudget = trips.reduce((sum, t) => sum + Number(t.budget || 0), 0);
  const mapQuery = trips
    .flatMap(t => (t.destinations || []).map(d => d.name))
    .filter(Boolean)
    .slice(0, 6)
    .join(" | ") || "popular travel destinations";
  const destinations = [
    [P.bali, "Bali, Indonesia", "Island escapes"],
    [P.italy, "Cinque Terre, Italy", "Coastal villages"],
    [P.japan, "Kyoto, Japan", "Culture & calm"]
  ];

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = (new Date(today.getFullYear(), today.getMonth(), 1).getDay() + 6) % 7;
  const calendarCells = Array.from({ length: Math.ceil((firstDay + daysInMonth) / 7) * 7 }, (_, i) => {
    const day = i - firstDay + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });

  return (
    <div className="atlas-workspace" data-theme={darkMode ? "dark" : "light"}>
      <aside className="atlas-sidebar">
        <Brand />
        <nav>
          {NAV_ITEMS.map(([Icon, label, path]) => (
            <button key={label} className={!path ? "active" : ""}
              onClick={() => nav("/app" + (path ? "/" + path : ""))}>
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="atlas-side-bottom">
          <button onClick={() => {
            localStorage.removeItem("tm_token");
            localStorage.removeItem("tm_user");
            setUser(null);
            nav("/login");
          }}><LogOut size={18} /> Log out</button>
        </div>
      </aside>

      <div className="atlas-art-panel">
        <div className="atlas-illustration" aria-hidden="true" />
        <div className="atlas-art-copy">
          <small>TRAVEL LIKE A PRO</small>
          <h2>Plan · Organize ·<br />Travel Together</h2>
          <p>Turn your travel ideas into unforgettable journeys with your favourite people.</p>
          <button onClick={() => setOpen(true)}>Plan a New Trip <ArrowUpRight size={15} /></button>
          <div className="atlas-art-stats">
            <span><Plane size={19}/><b>{trips.length}</b><small>Trips</small></span>
            <span><Users size={19}/><b>{trips.reduce((sum, trip) => sum + (trip.members?.length || 1), 0)}</b><small>Travelers</small></span>
            <span><Wallet size={19}/><b>₹{(totalBudget / 1000).toFixed(1)}K</b><small>Total Planned</small></span>
          </div>
        </div>
      </div>

      <main className="atlas-main">
        <header className="atlas-topbar">
          <div><h1>Hi, {user.name?.split(" ")[0] || "Traveller"} 👋</h1>
            <p>Welcome back! Ready for your next adventure?</p></div>
          <label className="atlas-search"><Search size={17} />
            <input placeholder="Search destinations, trips, or anything..." value={search}
              onChange={e => setSearch(e.target.value)} />
          </label>
          <button className="atlas-theme-toggle" type="button" onClick={() => setDarkMode(v => !v)} aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"} title={darkMode ? "Switch to light mode" : "Switch to dark mode"}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}<span>{darkMode ? "Light mode" : "Dark mode"}</span></button>
          <div className="atlas-user"><i>{user.name?.[0]?.toUpperCase() || "T"}</i>
            <span><b>{user.name}</b><small>{user.email}</small></span></div>
          <button className="atlas-logout-button" type="button" onClick={() => {
            localStorage.removeItem("tm_token");
            localStorage.removeItem("tm_user");
            setUser(null);
            nav("/login");
          }}>
            <LogOut size={17} /><span>Log out</span>
          </button>
        </header>

        <section className="tm-dark-dashboard-hero">
          <div className="tm-dark-dashboard-hero-copy">
            <span className="tm-dark-hero-kicker"><MapPin size={14}/> TRIPMATE</span>
            <h2>Plan Your Next<br/><em>Adventure</em></h2>
            <p>Create trips, collaborate with friends, manage expenses,<br className="tm-hero-break"/> and keep your travel memories in one place.</p>
            <div className="tm-dark-hero-actions">
              <button type="button" onClick={() => setOpen(true)}><Plus size={18}/> Create New Trip</button>
              <button type="button" onClick={() => nav("/app/discover")}><Compass size={18}/> Discover Places</button>
            </div>
          </div>
        </section>
        {message && <div className="atlas-notice" role="status">{message}
          <button onClick={() => setMessage("")}>×</button></div>}

        {loading ? <div className="atlas-empty">Loading your journeys…</div> : (
          <>
            <div className="atlas-stat-strip">
              <article className="atlas-stat-tile"><span className="atlas-stat-icon violet"><Plane /></span><div><b>{trips.length}</b><small>Total Trips</small></div></article>
              <article className="atlas-stat-tile"><span className="atlas-stat-icon peach"><CalendarDays /></span><div><b>{upcoming.length}</b><small>Upcoming</small></div></article>
              <article className="atlas-stat-tile"><span className="atlas-stat-icon blue"><Users /></span><div><b>{trips.reduce((sum, trip) => sum + (trip.members?.length || 1), 0)}</b><small>Travel Groups</small></div></article>
              <article className="atlas-stat-tile"><span className="atlas-stat-icon green"><Wallet /></span><div><b>₹{totalBudget.toLocaleString("en-IN")}</b><small>Planned Budget</small></div></article>
            </div>
            <div className="atlas-grid">
              <section className="atlas-featured">
                <div className="atlas-section-title">
                  <h2>Featured Trip</h2><button onClick={() => setOpen(true)}><Plus size={15} /></button>
                </div>
                {featured ? (
                  <Link to={`/app/trip/${featured._id}`} className="atlas-feature-card">
                    <img src={featured.coverImage || P.bali} alt={featured.title} />
                    <div><h3>{featured.title}</h3>
                      <p>{featured.destinations?.map(d => d.name).join(", ") || "Your next destination"}</p>
                      <small><MapPin size={13} /> {featured.destinations?.[0]?.name || "Destination to be planned"}</small>
                      <small><Star size={13} /> Your shared travel plan</small>
                      <b>{featured.currency || "₹"} {Number(featured.budget || 0).toLocaleString("en-IN")}</b>
                    </div>
                    <span className="atlas-lime">See details <ArrowUpRight size={13} /></span>
                  </Link>
                ) : (
                  <div className="atlas-feature-empty">
                    <div><Compass size={24} /><b>Your first featured plan</b>
                      <small>Create a trip and it will appear here.</small></div>
                    <button onClick={() => setOpen(true)}>Create trip <Plus size={14} /></button>
                  </div>
                )}
              </section>

              <section className="atlas-ai-card">
                <small>AI TRIP PLANNER ✨</small>
                <h2>Plan your next getaway ✨</h2>
                <p>Let AI create a personalized itinerary for your next adventure.</p>
                <form onSubmit={e => {
                  e.preventDefault();
                  setDest(planner);
                  setTitle(`Trip to ${planner}`);
                  setOpen(true);
                }}>
                  <input placeholder="e.g. 5-day beach trip in Bali"
                    value={planner} onChange={e => setPlanner(e.target.value)} />
                  <button aria-label="Plan destination"><ArrowUpRight /></button>
                </form>
              </section>

              <section className="atlas-near" id="atlas-discover">
                <div className="atlas-section-title"><h2>Near Destinations</h2>
                  <button onClick={() => nav("/app/discover")}>See all</button></div>
                <div className="atlas-near-list">
                  {destinations.slice(0, 2).map(d => (
                    <article key={d[1]}>
                      <img src={d[0]} alt={d[1]} />
                      <div><b>{d[1]}</b><small>{d[2]}</small>
                        <small><MapPin size={12} /> Popular destination</small>
                        <small><Star size={12} /> Traveller favourite</small></div>
                      <button onClick={() => {
                        setDest(d[1]); setTitle(`Trip to ${d[1]}`); setOpen(true);
                      }}>Plan <ArrowUpRight size={12} /></button>
                    </article>
                  ))}
                </div>
              </section>

              <section className="atlas-calendar">
                <div className="atlas-section-title">
                  <div><h2>{today.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h2>
                    <small>Your travel calendar</small></div>
                  <button onClick={() => nav("/app/calendar")}>See calendar</button>
                </div>
                <div className="calendar-days">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <b key={i}>{d}</b>)}
                  {calendarCells.map((d, i) => <span key={i}
                    className={d === today.getDate() ? "marked" : !d ? "muted" : ""}>{d || ""}</span>)}
                </div>
              </section>

              <section className="atlas-location">
                <div className="atlas-section-title"><h2>Your Travel Map</h2>
                  <small>See where your journeys take you</small></div>
                <div className="atlas-real-map">
                  <iframe
                    title="Map of your trip destinations"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                  <a
                    className="atlas-map-open"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open map <ArrowUpRight size={14} />
                  </a>
                </div>
              </section>

              <section className="atlas-schedule">
                <div className="atlas-section-title"><h2>My Schedule</h2>
                  <button onClick={() => nav("/app/calendar")}>See all</button></div>
                {upcoming.length ? upcoming.map(t => (
                  <Link key={t._id} to={`/app/trip/${t._id}`} className="atlas-schedule-row">
                    <img src={t.coverImage || P.mountain} alt={t.title} />
                    <span><b>{t.title}</b>
                      <small>{t.destinations?.map(d => d.name).join(" · ") || "Destination details pending"}</small>
                      <small><CalendarDays size={12} />
                        {t.startDate ? new Date(t.startDate).toLocaleDateString() : "Dates not set"}
                        {t.endDate ? ` – ${new Date(t.endDate).toLocaleDateString()}` : ""}</small>
                    </span><i>{t.members?.length || 1} <Users size={12} /></i>
                  </Link>
                )) : <div className="atlas-schedule-empty">Your upcoming trips will appear here.</div>}
              </section>
            </div>

                          <section className="atlas-insights">
                <div><small>✦ TRIPMATE INSIGHTS</small><h3>Your travel plans at a glance</h3>
                  <p>You've planned ₹{totalBudget.toLocaleString("en-IN")} across {trips.length} trips with {trips.reduce((sum, trip) => sum + (trip.members?.length || 1), 0)} travel buddies.</p></div>
                <span><ArrowUpRight /></span>
              </section>

            <section className="atlas-all-trips" id="atlas-trips">
              <div className="atlas-section-title"><div><small>YOUR COLLECTION</small>
                <h2>All your trips</h2></div>
                <button className="atlas-lime" onClick={() => setOpen(true)}>
                  <Plus size={15} /> Create trip</button></div>
              <div className="trip-grid">
                {trips.filter(t => t.title.toLowerCase().includes(search.toLowerCase()))
                  .map(t => (
                    <Link key={t._id} className="trip-card" to={`/app/trip/${t._id}`}>
                      <div style={{ backgroundImage: `url(${t.coverImage || P.mountain})` }}>
                        <span>⌖ {t.destinations?.[0]?.name || "Your destination"}</span>
                        <i><ArrowUpRight /></i></div>
                      <section><small><CalendarDays /> {t.startDate ? new Date(t.startDate).toLocaleDateString() : "Dates to be decided"}</small>
                        <h3>{t.title}</h3>
                        <footer><span><Users /> {t.members?.length || 1} travellers</span>
                          <span><Wallet /> ₹{Number(t.budget || 0).toLocaleString("en-IN")}</span></footer>
                      </section>
                    </Link>
                  ))}
              </div>
              {!trips.length && <div className="atlas-schedule-empty">No trips yet. Create your first adventure above.</div>}
              <JoinTrip onJoined={load} />
            </section>
          </>
        )}
      </main>

      {busy && <TravelLoadingOverlay message="Creating your new adventure..." />}

      {open && createPortal(
        <div className="trip-create-overlay" role="presentation"
          onMouseDown={e => { if (e.target === e.currentTarget) setOpen(false); }}>
          <form className="trip-create-dialog" onSubmit={create} role="dialog" aria-modal="true" aria-labelledby="trip-create-title">
            <button type="button" className="trip-create-close" aria-label="Close create trip dialog" onClick={() => setOpen(false)}><X size={19}/></button>
            <div className="trip-create-icon"><Plane size={23}/></div>
            <span className="trip-create-kicker">YOUR NEXT ADVENTURE</span>
            <h2 id="trip-create-title">Create a new trip</h2>
            <p className="trip-create-description">Give this adventure a name. You can add the details whenever you're ready.</p>
            <label>Trip name<input required placeholder="e.g. Summer in the mountains" value={title} onChange={e => setTitle(e.target.value)} /></label>
            <label>Destinations<input placeholder="e.g. Ubud, Seminyak, Bali" value={dest} onChange={e => setDest(e.target.value)} /></label>
            <div className="trip-create-date-grid">
              <label>Start date<input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></label>
              <label>End date<input type="date" min={startDate || undefined} value={endDate} onChange={e => setEndDate(e.target.value)} /></label>
            </div>
            <label>Estimated budget <span className="trip-create-optional">· optional</span><div className="trip-create-budget"><span>₹</span><input type="number" min="0" placeholder="50000" value={budget} onChange={e => setBudget(e.target.value)} /></div></label>
            {message && <p className="trip-create-error" role="alert">{message}</p>}
            <button className="trip-create-submit" disabled={busy}>{busy ? "Creating your trip…" : "Create trip"} <ArrowUpRight size={17}/></button>
            <small className="trip-create-footnote">You can invite your travel crew after creating the trip.</small>
          </form>
        </div>, document.body
      )}
    </div>
  );
}

function TripDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [trip, setTrip] = useState(null);
  const location = useLocation();
  const [tab, setTab] = useState(() => {
    const section = new URLSearchParams(location.search).get("section");
    return ({ itinerary: "Itinerary", expenses: "Expenses", votes: "Group & votes", vault: "Travel vault" })[section] || "Overview";
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [text, setText] = useState("");
  const [extra, setExtra] = useState("");
  const [amount, setAmount] = useState("");
  const [day, setDay] = useState("1");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);
  const [billBusy, setBillBusy] = useState(false);
  const [billPage, setBillPage] = useState(0);
  const [billTurnDirection, setBillTurnDirection] = useState("next");
  const cameraVideoRef = useRef(null);
  const billInputRef = useRef(null);


  async function load() {
    try {
      const { data } = await api.get("/trips/" + id);
      setTrip(data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Could not load trip.");
    }
  }

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    const section = new URLSearchParams(location.search).get("section");
    const selected = ({ itinerary: "Itinerary", expenses: "Expenses", votes: "Group & votes", vault: "Travel vault" })[section] || "Overview";
    setTab(selected);
  }, [location.search]);

  async function add(path, body) {
    try {
      await api.post(`/trips/${id}/${path}`, body);
      setText(""); setExtra(""); setAmount(""); setDay("1");
      setMessage("Saved successfully.");
      notifyTripUpdated();
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not save.");
    }
  }

  async function updateChecklist(itemId, done) {
    try {
      await api.patch(`/trips/${id}/checklist/${itemId}`, { done });
      notifyTripUpdated();
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not update checklist.");
    }
  }


  useEffect(() => {
    if (cameraVideoRef.current && cameraStream) cameraVideoRef.current.srcObject = cameraStream;
  }, [cameraStream, cameraOpen]);

  useEffect(() => () => {
    cameraStream?.getTracks().forEach(track => track.stop());
  }, [cameraStream]);

  async function startBillCamera() {
    setMessage("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access requires HTTPS or localhost.");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1600 }, height: { ideal: 1200 } },
        audio: false
      });
      setCameraStream(stream);
      setCameraOpen(true);
    } catch (e) {
      setMessage(e.name === "NotAllowedError"
        ? "Camera permission is blocked. Allow camera access in your browser settings."
        : (e.message || "Could not open the camera."));
    }
  }

  function stopBillCamera() {
    cameraStream?.getTracks().forEach(track => track.stop());
    setCameraStream(null);
    setCameraOpen(false);
  }

  async function saveBillImage(dataUrl, name) {
    await api.post(`/trips/${id}/documents`, {
      name, url: dataUrl, category: "Bill"
    });
  }

  async function captureBill() {
    const video = cameraVideoRef.current;
    if (!video?.videoWidth) {
      setMessage("Camera is not ready yet. Please wait a moment.");
      return;
    }
    setBillBusy(true);
    try {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1600 / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      let quality = 0.78;
      let dataUrl = canvas.toDataURL("image/jpeg", quality);
      while (dataUrl.length > 1250000 && quality > 0.42) {
        quality -= 0.08;
        dataUrl = canvas.toDataURL("image/jpeg", quality);
      }
      if (dataUrl.length > 1250000) throw new Error("This bill image is too large. Move closer and capture again.");
      await saveBillImage(dataUrl, `Bill ${new Date().toLocaleString()}`);
      setMessage("Bill scanned and saved to this trip.");
      setBillPage(0);
      await load();
      stopBillCamera();
    } catch (e) {
      setMessage(e.response?.data?.message || e.message || "Could not save the scanned bill.");
    } finally {
      setBillBusy(false);
    }
  }

  async function uploadBillFiles(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setBillBusy(true);
    setMessage("");
    let saved = 0;
    try {
      for (const file of files) {
        if (!file.type.startsWith("image/") && file.type !== "application/pdf") continue;
        if (file.size > 900 * 1024) {
          throw new Error(`${file.name} is larger than 900 KB. Please compress it before uploading.`);
        }
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
          reader.readAsDataURL(file);
        });
        await saveBillImage(dataUrl, file.name);
        saved += 1;
      }
      await load();
      setBillPage(0);
      setMessage(saved ? `${saved} bill file${saved === 1 ? "" : "s"} uploaded successfully.` : "Choose an image or PDF file.");
    } catch (e) {
      setMessage(e.response?.data?.message || e.message || "Bill upload failed.");
      if (saved) await load();
    } finally {
      setBillBusy(false);
      event.target.value = "";
    }
  }

  async function changeRole(memberId, role) {
    try {
      await api.patch(`/trips/${id}/members/${memberId}`, { role });
      notifyTripUpdated();
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not update member role.");
    }
  }

  async function vote(pollId, optionId) {
    try {
      await api.post(`/trips/${id}/polls/${pollId}/vote`, { optionId });
      setMessage("Your vote has been saved.");
      notifyTripUpdated();
      await load();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not submit vote.");
    }
  }

  if (error && !trip) {
    return <div className="detail"><Link to="/app">← Back to trips</Link><p>{error}</p></div>;
  }
  if (!trip) return <div className="detail">Loading trip…</div>;

  const tabs = ["Overview", "Itinerary", "Expenses", "Group & votes", "Travel vault"];
  const totalExpenses = (trip.expenses || []).reduce((s, e) => s + Number(e.amount || 0), 0);
  const signedInUser = (() => { try { return JSON.parse(localStorage.getItem("tm_user") || "null"); } catch { return null; } })();
  const signedInId = String(signedInUser?._id || signedInUser?.id || "");
  const myTripRole = (trip.members || []).find(m => String(m.user?._id || m.user) === signedInId)?.role;
  const canCreatePoll = ["owner", "editor"].includes(myTripRole) || signedInUser?.role === "admin";

  return (
    <div className="detail">
      <Link to="/app">← All trips</Link>
      <div className="detail-hero" style={{
        backgroundImage: `linear-gradient(90deg,#24133dcc,#24133d20),url(${trip.coverImage || P.mountain})`
      }}>
        <small>YOUR NEXT ADVENTURE</small>
        <h1>{trip.title}</h1>
        <p>⌖ {(trip.destinations || []).map(d => d.name).join(" · ") || "Destinations coming soon"}</p>
      </div>

      <nav className="tabs">
        {tabs.map(x => <button key={x} className={tab === x ? "on" : ""}
          onClick={() => {
            setTab(x);
            const section = ({ "Itinerary": "itinerary", "Expenses": "expenses", "Group & votes": "votes", "Travel vault": "vault" })[x];
            nav(section ? "/app/trip/" + id + "?section=" + section : "/app/trip/" + id, { replace: true });
          }}>{x}</button>)}
      </nav>

      {error && <p className="error">{error}</p>}
      {message && <div className="atlas-notice">{message}
        <button onClick={() => setMessage("")}>×</button></div>}

      <div className="trip-owner-actions">
        <button className="item-delete" onClick={async () => {
          if (!window.confirm("Delete this trip permanently?")) return;
          try {
            await api.delete(`/trips/${id}`);
            nav("/app");
          } catch (e) {
            setMessage(e.response?.data?.message || "Could not delete trip.");
          }
        }}><Trash2 size={15} /> Delete trip</button>
      </div>

      {tab === "Overview" && (
        <div className="detail-grid">
          <article>
            <h2>Trip at a glance</h2>
            <p><CalendarDays /> Dates <b>{trip.startDate ? new Date(trip.startDate).toLocaleDateString() : "Not set"} – {trip.endDate ? new Date(trip.endDate).toLocaleDateString() : "Not set"}</b></p>
            <p><Wallet /> Budget <b>{trip.currency || "INR"} {Number(trip.budget || 0).toLocaleString()}</b></p>
            <p><Users /> Travellers <b>{trip.members?.length || 1}</b></p>
            <p><MapPin /> Stops <b>{trip.destinations?.length || 0}</b></p>
          </article>
          <article className="invite">
            <h2>Better together.</h2>
            <p>Share this code with your crew so they can join the trip.</p>
            <strong>{trip.joinCode}</strong>
            <button className="btn green" onClick={() => {
              navigator.clipboard?.writeText(trip.joinCode || "");
              setMessage("Join code copied.");
            }}><Copy /> Copy join code</button>
            <small>New members join as Viewers. Owners can promote them to Editors.</small>
          </article>
        </div>
      )}

      {tab === "Itinerary" && (
        <article className="detail-panel">
          <h2>Day-by-day itinerary</h2>
          <form onSubmit={e => { e.preventDefault(); add("itinerary", { title: text, day: Number(day) || 1 }); }}>
            <input required placeholder="Activity name" value={text} onChange={e => setText(e.target.value)} />
            <input type="number" min="1" placeholder="Day #" value={day} onChange={e => setDay(e.target.value)} />
            <button className="btn green">Add activity</button>
          </form>
          {(trip.itinerary || []).length ? trip.itinerary.map(i => (
            <p className="detail-item" key={i._id}>
              Day {i.day}: <b>{i.title}</b> {i.time} {i.location}
            </p>
          )) : <EmptyState title="No activities yet" text="Add your first activity above." />}
        </article>
      )}

      {tab === "Expenses" && (
        <section className="detail-expenses">
          <article className="detail-panel expense-entry-panel">
            <div className="expense-panel-heading"><div><span className="expense-panel-kicker">TRIP SPENDING</span><h2>Shared trip expenses</h2></div>
              <span className="expense-total-pill">{trip.currency || "INR"} {totalExpenses.toLocaleString()}</span></div>
            <p className="expense-total-copy">Total recorded across this trip</p>
            <form className="expense-entry-form" onSubmit={e => {
              e.preventDefault();
              add("expenses", { title: text, amount: Number(amount), category: extra || "Other" });
            }}>
              <input required placeholder="Expense name" value={text} onChange={e => setText(e.target.value)} />
              <input type="number" min="0.01" step="0.01" required placeholder="Amount"
                value={amount} onChange={e => setAmount(e.target.value)} />
              <input placeholder="Category" value={extra} onChange={e => setExtra(e.target.value)} />
              <button className="btn green">Add expense</button>
            </form>
            {(trip.expenses || []).length ? <div className="expense-record-list">
              {(trip.expenses || []).map(e => (
                <article className="expense-record-row" key={e._id}>
                  <span className="expense-record-icon"><Wallet size={18}/></span>
                  <span className="expense-record-name"><b>{e.title}</b><small>{e.category || "Other"}</small></span>
                  <b className="expense-record-amount">{trip.currency || "INR"} {Number(e.amount).toLocaleString()}</b>
                </article>
              ))}
            </div> : <EmptyState title="No expenses recorded yet" text="Add your first shared trip expense above." />}
            <button type="button" className="btn outline expense-settlement-button" onClick={async () => {
              try {
                const { data } = await api.get(`/trips/${id}/settlements`);
                const rows = (data.members || []).map(m =>
                  `${m.name}: ${m.balance >= 0 ? "gets back" : "owes"} ${trip.currency || "INR"} ${Math.abs(m.balance).toFixed(2)}`
                );
                alert(rows.join("\n") + "\n\nNo money is transferred by TripMate.");
              } catch (e) {
                setMessage(e.response?.data?.message || "Settlement endpoint is not available in this backend.");
              }
            }}>Calculate suggested settlements</button>
            <small className="expense-settlement-note">Suggested balances only. TripMate does not transfer money.</small>
          </article>

          <article className="detail-panel expense-bill-panel">
            <div className="expense-panel-heading"><div><span className="expense-panel-kicker">RECEIPTS & PROOF OF PAYMENT</span><h2>Save a bill</h2></div>
              <span className="expense-bill-count"><FileText size={16}/>{(trip.documents || []).filter(d => d.category === "Bill" || (d.url || "").startsWith("data:image/") || (d.url || "").startsWith("data:application/pdf")).length} saved</span></div>
            <p className="expense-bill-intro">Scan a receipt with your camera or upload images and PDFs. All saved bills are organised in your Travel Vault.</p>
            <div className="expense-bill-actions">
              <button type="button" className="vault-action-primary" onClick={startBillCamera} disabled={billBusy}><Camera size={17}/> Scan with camera</button>
              <button type="button" className="vault-action-secondary" onClick={() => billInputRef.current?.click()} disabled={billBusy}><Plus size={17}/> Upload bills</button>
              <input ref={billInputRef} className="vault-file-input" type="file" accept="image/*,application/pdf" multiple onChange={uploadBillFiles}/>
            </div>
            <small className="expense-bill-footnote">Multiple files supported · JPG, PNG and PDF</small>
            {cameraOpen && <div className="vault-camera-card expense-camera-card">
              <div className="vault-camera-top"><div><b>Scan your bill</b><small>Place the full receipt inside the frame</small></div>
                <button type="button" className="vault-camera-close" onClick={stopBillCamera} aria-label="Close camera"><X size={18}/></button></div>
              <video ref={cameraVideoRef} autoPlay playsInline muted/>
              <div className="vault-camera-controls"><span>Use good lighting and keep the receipt flat.</span>
                <button type="button" className="vault-action-primary" onClick={captureBill} disabled={billBusy}><Camera size={16}/>{billBusy ? "Saving…" : "Capture & save"}</button></div>
            </div>}
          </article>
        </section>
      )}

      {tab === "Group & votes" && (
        <div className="detail-grid poll-layout">
          <article className="poll-crew-panel">
            <h2>Your travel crew</h2>
            {(trip.members || []).map(m => {
              const memberId = m.user?._id || m.user;
              return <p className="memberline" key={String(memberId)}>
                <Users /> {m.user?.name || "Member"} <small>{m.role}</small>
                {m.role !== "owner" && <select aria-label="Member role"
                  value={m.role} onChange={e => changeRole(memberId, e.target.value)}>
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>}
              </p>;
            })}
          </article>
          <article className="poll-decisions-panel">
            <div className="poll-section-heading"><div><span>MAKE A PLAN TOGETHER</span><h2>Group decisions</h2></div><span className="poll-total">{(trip.polls || []).length} polls</span></div>
            {canCreatePoll ? <form className="poll-create-form" onSubmit={e => {
              e.preventDefault();
              const options = extra.split(",").map(x => x.trim()).filter(Boolean);
              if (!text.trim() || options.length < 2) {
                setMessage("Add a poll question and at least two comma-separated options.");
                return;
              }
              add("polls", { question: text.trim(), options });
            }}>
              <label className="poll-field"><span>Poll question</span><input required placeholder="e.g. Which place should we visit?" value={text} onChange={e => setText(e.target.value)} /></label>
              <label className="poll-field"><span>Answer options</span><input required placeholder="Beach, Mountain, City…" value={extra} onChange={e => setExtra(e.target.value)} /></label>
              <button type="submit" className="poll-create-button"><Plus size={16}/> Create poll</button>
              <small className="poll-permission-note">Trip admins (owners) and editors can create polls. Everyone in this trip can vote.</small>
            </form> : <div className="poll-member-note"><Users size={16}/> You can vote in any open poll. Poll creation is available to trip admins and editors.</div>}
            {(trip.polls || []).length ? (trip.polls || []).map(p => (
              <div className={`poll-card ${p.closed ? "is-closed" : ""}`} key={p._id}>
                <div className="poll-card-heading">
                  <b>{p.question}</b>
                  <span className={p.closed ? "poll-status closed" : "poll-status"}>{p.closed ? "Closed" : "Open"}</span>
                </div>
                <div className="poll-options">
                  {(p.options || []).map(o => (
                    <button type="button" className="vote" key={o._id}
                      disabled={!!p.closed}
                      onClick={() => vote(p._id, o._id)}>
                      <span>{o.label}</span><strong>{(o.votes || []).length} {(o.votes || []).length === 1 ? "vote" : "votes"}</strong>
                    </button>
                  ))}
                </div>
                <small className="poll-hint">{p.closed ? "This poll is closed." : "Select an option to cast or change your vote."}</small>
              </div>
            )) : <EmptyState title="No group polls yet" text="Create a poll to let your travel crew decide together." />}
          </article>
        </div>
      )}

      {tab === "Travel vault" && (() => {
        const bills = (trip.documents || []).filter(d => d.category === "Bill" || (d.url || "").startsWith("data:image/") || (d.url || "").startsWith("data:application/pdf"));
        const links = (trip.documents || []).filter(d => !bills.includes(d));
        const currentBill = bills[billPage];
        return <section className="trip-vault">
          <div className="trip-vault-heading">
            <div><span className="trip-vault-kicker"><ShieldCheck size={14}/> YOUR TRIP, SAFELY FILED</span>
              <h2>Travel vault</h2><p>Keep receipts, tickets and important travel papers together.</p></div>
            <div className="trip-vault-count"><FileText size={17}/><b>{bills.length}</b><span>scanned bills</span></div>
          </div>

          <div className="vault-vault-hint"><ShieldCheck size={16}/><span>Receipts are added from <b>Expenses</b>. Your saved bills and travel papers are kept here.</span></div>

          <div className="vault-bills-section">
            <div className="vault-subheading"><div><span>YOUR RECEIPTS</span><h3>Bill book</h3></div>
              <small>{bills.length ? `Page ${billPage + 1} of ${bills.length}` : "No bills added yet"}</small></div>
            {currentBill ? <div className="vault-book">
              <button type="button" className="vault-book-arrow previous" onClick={() => { setBillTurnDirection("previous"); setBillPage(n => Math.max(0,n-1)); }} disabled={billPage === 0} aria-label="Previous bill"><ChevronLeft size={22}/></button>
              <div className="vault-book-pages" aria-live="polite">
                {bills.length > billPage + 2 && <div className="vault-book-back"/>}
                {bills.length > billPage + 1 && <div className="vault-book-under"/>}
                <article className={`vault-bill-page turn-${billTurnDirection}`} key={currentBill._id || billPage}>
                  <div className="vault-bill-page-top"><span>TRIPMATE · RECEIPT</span><b>{String(billPage + 1).padStart(2,"0")}</b></div>
                  {(currentBill.url || "").startsWith("data:image/") ? <img src={currentBill.url} alt={currentBill.name || "Scanned bill"}/> :
                    (currentBill.url || "").startsWith("data:application/pdf") ? <iframe className="vault-pdf-frame" src={currentBill.url} title={currentBill.name || "Scanned bill PDF"}/> :
                    <div className="vault-pdf-preview"><FileText size={42}/><b>{currentBill.name}</b><a href={currentBill.url} target="_blank" rel="noreferrer">Open document</a></div>}
                  <div className="vault-bill-caption"><b>{currentBill.name}</b><span>Saved in this trip's vault</span></div>
                </article>
              </div>
              <button type="button" className="vault-book-arrow next" onClick={() => { setBillTurnDirection("next"); setBillPage(n => Math.min(bills.length-1,n+1)); }} disabled={billPage >= bills.length-1} aria-label="Next bill"><ChevronRight size={22}/></button>
            </div> : <div className="vault-bill-empty"><span><FileText size={25}/></span><b>Your bill book is empty</b><p>Scan your first receipt or upload a bill. Your saved pages will appear here, one after another.</p></div>}
            {bills.length > 1 && <div className="vault-book-dots">{bills.map((bill,index) => <button type="button" key={bill._id || index} className={index === billPage ? "active" : ""} onClick={() => { setBillTurnDirection(index > billPage ? "next" : "previous"); setBillPage(index); }} aria-label={`Open bill ${index+1}`}/>)}</div>}
          </div>

          <div className="vault-lower-grid">
            <article className="vault-links-card"><div className="vault-subheading"><div><span>TRAVEL PAPERS</span><h3>Saved documents & links</h3></div><span className="vault-small-count">{links.length}</span></div>
              <form onSubmit={e => {e.preventDefault(); add("documents",{name:text,url:extra,category:"Travel document"});}}>
                <input required placeholder="Document name" value={text} onChange={e=>setText(e.target.value)}/>
                <input required type="url" placeholder="Paste a document link" value={extra} onChange={e=>setExtra(e.target.value)}/>
                <button className="vault-action-primary"><Plus size={15}/> Add link</button>
              </form>
              {links.map(d => <div className="vault-saved-link" key={d._id}><FileText size={16}/><a href={d.url} target="_blank" rel="noreferrer">{d.name}</a><ArrowUpRight size={14}/></div>)}
            </article>
            <article className="vault-checklist-card"><div className="vault-subheading"><div><span>BE READY TO GO</span><h3>Shared checklist</h3></div><span className="vault-small-count">{(trip.checklist||[]).filter(c=>c.done).length}/{(trip.checklist||[]).length}</span></div>
              <form onSubmit={e=>{e.preventDefault();add("checklist",{text});}}>
                <input required placeholder="Add a packing or prep item" value={text} onChange={e=>setText(e.target.value)}/>
                <button className="vault-action-primary"><Plus size={15}/> Add item</button>
              </form>
              {(trip.checklist||[]).map(c=><label className={`vault-check-row ${c.done?"done":""}`} key={c._id}>
                <input type="checkbox" checked={!!c.done} onChange={e=>updateChecklist(c._id,e.target.checked)}/>
                <span>{c.text}</span><CheckCircle2 size={16}/>
              </label>)}
            </article>
          </div>
        </section>;
      })()}
    </div>
  );
}


function TravelMemories({ trips }) {
  const [tripId, setTripId] = useState(trips[0]?._id || "");
  const [memories, setMemories] = useState([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [stream, setStream] = useState(null);
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("Location is optional");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const selectedTrip = trips.find(t => String(t._id) === String(tripId));

  useEffect(() => {
    if (!tripId) { setMemories([]); return; }
    let active = true;
    api.get(`/memories/trip/${tripId}`).then(({ data }) => {
      if (active) setMemories(Array.isArray(data) ? data : []);
    }).catch(e => { if (active) setMessage(e.response?.data?.message || "Could not load travel memories."); });
    return () => { active = false; };
  }, [tripId]);

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream, cameraOn]);

  useEffect(() => () => {
    if (stream) stream.getTracks().forEach(track => track.stop());
  }, [stream]);

  async function openCamera() {
    setMessage("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access needs HTTPS or localhost and a supported browser.");
      }
      const next = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1600 }, height: { ideal: 1200 } },
        audio: false
      });
      setStream(next);
      setCameraOn(true);
    } catch (e) {
      setMessage(e.name === "NotAllowedError"
        ? "Camera permission was blocked. Allow camera access in your browser settings."
        : (e.message || "Could not open the camera."));
    }
  }

  function closeCamera() {
    if (stream) stream.getTracks().forEach(track => track.stop());
    setStream(null);
    setCameraOn(false);
  }

  function tagLocation() {
    if (!navigator.geolocation) {
      setLocationStatus("Location is not supported by this browser.");
      return;
    }
    setLocationStatus("Getting your location…");
    navigator.geolocation.getCurrentPosition(position => {
      setLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: Math.round(position.coords.accuracy)
      });
      setLocationStatus("Location added to your next photo.");
    }, error => {
      setLocationStatus(error.code === 1 ? "Location permission was denied." : "Could not get location. You can save without a GeoTag.");
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
  }

  async function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) {
      setMessage("Camera is not ready yet. Please wait a moment.");
      return;
    }
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    let quality = 0.78;
    let imageData = canvas.toDataURL("image/jpeg", quality);
    while (imageData.length > 1250000 && quality > 0.42) {
      quality -= 0.08;
      imageData = canvas.toDataURL("image/jpeg", quality);
    }
    if (imageData.length > 1300000) {
      setMessage("This photo is too large to save. Please move closer or try again.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/memories", {
        tripId,
        imageData,
        caption: caption.trim(),
        latitude: location?.latitude,
        longitude: location?.longitude,
        accuracy: location?.accuracy,
        capturedAt: new Date().toISOString()
      });
      setMemories(current => [data, ...current]);
      setCaption("");
      setMessage("Photo saved to this trip's memories.");
      closeCamera();
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not save this photo.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteMemory(memoryId) {
    if (!window.confirm("Delete this travel memory?")) return;
    try {
      await api.delete(`/memories/${memoryId}`);
      setMemories(current => current.filter(item => item._id !== memoryId));
      setMessage("Travel memory deleted.");
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not delete this photo.");
    }
  }

  return <section className="tm-memories">
    <div className="tm-memory-hero">
      <div><span className="tm-memory-kicker">YOUR JOURNEY, IN MOMENTS</span>
        <h2>Places fade.<br/><em>Memories stay.</em></h2>
        <p>Capture a photo, optionally add its location, and keep every moment with the trip it belongs to.</p>
      </div>
      <div className="tm-memory-hero-icon"><Camera size={54}/><MapPin size={23}/></div>
    </div>
    {message && <div className="atlas-notice" role="status">{message}<button onClick={() => setMessage("")} aria-label="Dismiss">×</button></div>}
    <div className="tm-memory-toolbar">
      <label>Choose a trip
        <select value={tripId} onChange={e => { closeCamera(); setTripId(e.target.value); setLocation(null); }}>
          {trips.map(t => <option key={t._id} value={t._id}>{t.title}</option>)}
        </select>
      </label>
      <div className="tm-memory-actions">
        <button type="button" className="btn green" disabled={!tripId || cameraOn} onClick={openCamera}><Camera size={17}/> Open camera</button>
        <button type="button" className="btn outline" disabled={!tripId} onClick={tagLocation}><MapPin size={17}/> Add GeoTag</button>
      </div>
    </div>
    <p className="tm-memory-location-status"><MapPin size={14}/>{locationStatus}{location ? ` (±${location.accuracy} m)` : ""}</p>
    {cameraOn && <div className="tm-camera-panel">
      <video ref={videoRef} autoPlay playsInline muted aria-label="Camera preview"/>
      <canvas ref={canvasRef} hidden/>
      <div className="tm-camera-controls">
        <input value={caption} onChange={e => setCaption(e.target.value)} maxLength={160} placeholder="Add a caption (optional)"/>
        <button type="button" className="btn green" disabled={loading} onClick={capturePhoto}>{loading ? "Saving…" : "Capture & save"}</button>
        <button type="button" className="btn outline" onClick={closeCamera}>Close camera</button>
      </div>
    </div>}
    {!trips.length && <div className="tm-memory-empty"><Camera size={30}/><h3>Create a trip first</h3><p>Your photos will be organized under the trip you select.</p></div>}
    {tripId && <div className="tm-memory-gallery-heading"><div><span>YOUR COLLECTION</span><h2>{selectedTrip?.title || "Trip memories"}</h2></div><b>{memories.length} {memories.length === 1 ? "photo" : "photos"}</b></div>}
    {memories.length ? <div className="tm-memory-grid">{memories.map(item => <article className="tm-memory-card" key={item._id}>
      <img src={item.imageData} alt={item.caption || "Travel memory"} loading="lazy"/>
      <div className="tm-memory-card-body">
        <p>{item.caption || "A moment worth remembering"}</p>
        <small>{new Date(item.capturedAt || item.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
        {Number.isFinite(item.latitude) && Number.isFinite(item.longitude) &&
          <a href={`https://www.openstreetmap.org/?mlat=${item.latitude}&mlon=${item.longitude}#map=16/${item.latitude}/${item.longitude}`} target="_blank" rel="noreferrer"><MapPin size={14}/> View photo location</a>}
        <button type="button" className="tm-memory-delete" onClick={() => deleteMemory(item._id)}><Trash2 size={14}/> Delete</button>
      </div>
    </article>)}</div> : tripId && <div className="tm-memory-empty"><Camera size={30}/><h3>No memories yet</h3><p>Open the camera to capture your first moment from this trip.</p></div>}
    <p className="tm-memory-privacy">Camera and location permissions are requested only when you choose to use them. GeoTagging is optional; photos can be saved without location data.</p>
  </section>;
}

function Wishlist({ wishlist, saveWish, query, setQuery, category, setCategory, sort, setSort, navigate }) {
  const categories = ["All", "Beach", "Mountain", "City", "Nature"];
  const matches = (d, c) => {
    const v = (d.name + " " + (d.type || "")).toLowerCase();
    if (c === "All") return true;
    if (c === "Beach") return /island|beach|coast|sea/.test(v);
    if (c === "Mountain") return /mountain|alpine|dolomit|peak/.test(v);
    if (c === "City") return /city|culture|kyoto|italy/.test(v);
    return /nature|forest|garden|island|mountain/.test(v);
  };
  const visible = wishlist.filter(d => (d.name+" "+(d.type||"")).toLowerCase().includes(query.toLowerCase()))
    .filter(d => matches(d, category))
    .sort((a,b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "type" ? (a.type||"").localeCompare(b.type||"") : 0);
  const ideas = CATALOG.filter(d => !wishlist.some(w => w.name === d.name));
  const count = c => c === "All" ? wishlist.length : wishlist.filter(d => matches(d,c)).length;
  return <section className="wishlist-page">
    <div className="wishlist-hero">
      <div className="wishlist-hero-copy">
        <span className="wishlist-eyebrow">YOUR NEXT ADVENTURE STARTS HERE</span>
        <h2>Keep the places<br/><em>you love</em> close.</h2>
        <p>Your personal collection of places to explore, memories to make, and journeys waiting to happen.</p>
        <button className="wishlist-hero-button" onClick={() => navigate("/app/discover")}>Discover places <ArrowUpRight size={16}/></button>
        <div className="wishlist-hero-foot"><span><Heart size={16}/> Curate your dream list</span><span>✦ Made for your next getaway</span></div>
      </div><div className="wishlist-hero-image" role="img" aria-label="Mountain lake landscape"/>
    </div>
    <div className="wishlist-intro"><div><span className="wishlist-eyebrow">YOUR TRAVEL COLLECTION</span><h2>Your wishlist</h2>
      <p>All the destinations you want to experience, in one beautiful place.</p></div>
      <label className="wishlist-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search saved destinations…"/></label>
    </div>
    <div className="wishlist-stats">
      <div className="wishlist-stat violet"><span><Heart/></span><div><b>{wishlist.length}</b><small>Saved places</small></div></div>
      <div className="wishlist-stat peach"><span><Umbrella/></span><div><b>{count("Beach")}</b><small>Beach escapes</small></div></div>
      <div className="wishlist-stat blue"><span><Mountain/></span><div><b>{count("Mountain")}</b><small>Mountain retreats</small></div></div>
      <div className="wishlist-stat green"><span><Compass/></span><div><b>{new Set(wishlist.map(d=>d.name.split(",").slice(-1)[0].trim())).size}</b><small>Regions to explore</small></div></div>
    </div>
    <div className="wishlist-toolbar"><div className="wishlist-categories">{categories.map(c=><button key={c} className={category===c?"selected":""} onClick={()=>setCategory(c)}>{c}<span>{count(c)}</span></button>)}</div>
      <label className="wishlist-sort"><SlidersHorizontal size={15}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">Recently saved</option><option value="name">Name A–Z</option><option value="type">Category</option></select></label>
    </div>
    {visible.length ? <div className="wishlist-grid">{visible.map(d=><article className="wishlist-card" key={d.name}>
      <div className="wishlist-photo"><img src={d.image||P.hero} alt={d.name} loading="lazy"/><button className="wishlist-heart" aria-label={"Remove "+d.name} onClick={()=>saveWish(d)}><Heart fill="currentColor" size={18}/></button></div>
      <div className="wishlist-card-body"><div className="wishlist-card-title"><h3>{d.name}</h3><span>{d.type||"Destination"}</span></div>
        <p className="wishlist-country"><MapPin size={13}/>{d.name.split(",").slice(-1)[0].trim()}</p><p className="wishlist-description">{d.description||"A wonderful place for your next travel story."}</p>
        <div className="wishlist-card-actions"><button className="wishlist-explore" onClick={()=>navigate("/app?destination="+encodeURIComponent(d.name))}>Plan this trip <ArrowUpRight size={14}/></button><button className="wishlist-remove" aria-label={"Remove "+d.name} onClick={()=>saveWish(d)}><Trash2 size={16}/></button></div>
      </div></article>)}</div> : <div className="wishlist-empty"><span><Heart size={25}/></span><h3>{wishlist.length?"No places match these filters":"Your wishlist is waiting"}</h3>
      <p>{wishlist.length?"Try another category or search term.":"Save beautiful places from Discover and they will appear here, ready for your next adventure."}</p>
      <button className="wishlist-explore" onClick={()=>{setCategory("All");setQuery("");navigate("/app/discover");}}>Explore destinations <ArrowUpRight size={14}/></button></div>}
    <div className="wishlist-suggestions"><div><span className="wishlist-eyebrow">A LITTLE INSPIRATION</span><h3>Places worth dreaming about</h3><p>Discover somewhere new and save it for later.</p></div><button onClick={()=>navigate("/app/discover")}>Explore all <ArrowUpRight size={15}/></button></div>
    <div className="wishlist-grid wishlist-grid-suggested">{ideas.map(d=><article className="wishlist-card" key={d.name}><div className="wishlist-photo"><img src={d.image} alt={d.name} loading="lazy"/><button className="wishlist-heart" aria-label={"Save "+d.name} onClick={()=>saveWish(d)}><Heart size={18}/></button></div><div className="wishlist-card-body"><div className="wishlist-card-title"><h3>{d.name}</h3><span>{d.type}</span></div><p className="wishlist-description">{d.description}</p><button className="wishlist-explore" onClick={()=>saveWish(d)}>Save to wishlist <Heart size={14}/></button></div></article>)}</div>
  </section>;
}
