import { useState, useEffect, useRef } from "react";

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_FARMERS = [
  { id: 1, name: "Grace Wanjiku", phone: "+254 712 345 678", email: "grace@farm.ke", location: "Kerugoya", password: "pass123", approved: true },
  { id: 2, name: "James Mwangi", phone: "+254 723 456 789", email: "james@farm.ke", location: "Kutus", password: "pass123", approved: true },
  { id: 3, name: "Mary Njeri", phone: "+254 734 567 890", email: "mary@farm.ke", location: "Sagana", password: "pass123", approved: true },
];

const CATEGORIES = ["Vegetables", "Fruits", "Grains", "Dairy", "Poultry", "Legumes", "Herbs", "Tubers"];

const SEED_PRODUCTS = [
  { id: 1, farmerId: 1, name: "Fresh Tomatoes", category: "Vegetables", price: 80, quantity: 50, unit: "kg", description: "Juicy red tomatoes, freshly harvested.", emoji: "🍅", featured: true },
  { id: 2, farmerId: 2, name: "Sweet Potatoes", category: "Tubers", price: 60, quantity: 100, unit: "kg", description: "Orange-fleshed sweet potatoes.", emoji: "🍠", featured: true },
  { id: 3, farmerId: 3, name: "Maize", category: "Grains", price: 45, quantity: 200, unit: "kg", description: "Dry maize, ready for milling.", emoji: "🌽", featured: true },
  { id: 4, farmerId: 1, name: "Spinach", category: "Vegetables", price: 30, quantity: 30, unit: "bunch", description: "Tender green spinach bunches.", emoji: "🥬", featured: false },
  { id: 5, farmerId: 2, name: "Avocado", category: "Fruits", price: 20, quantity: 80, unit: "piece", description: "Large Hass avocados.", emoji: "🥑", featured: true },
  { id: 6, farmerId: 3, name: "French Beans", category: "Vegetables", price: 120, quantity: 40, unit: "kg", description: "Export-grade French beans.", emoji: "🫘", featured: false },
  { id: 7, farmerId: 1, name: "Bananas", category: "Fruits", price: 150, quantity: 20, unit: "bunch", description: "Sweet ripe bananas.", emoji: "🍌", featured: false },
  { id: 8, farmerId: 2, name: "Beans", category: "Legumes", price: 130, quantity: 60, unit: "kg", description: "Dried red kidney beans.", emoji: "🫘", featured: false },
];

// ─── Utilities ────────────────────────────────────────────────────────────────
const useLocalStorage = (key, init) => {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)); };
  return [val, set];
};

// ─── Icons (inline SVG) ───────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    home: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>,
    shopping: <><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    info: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>,
    mail: <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 6.29 6.29l1.62-1.62a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
    map: <><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></>,
    star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
    check: <polyline points="20 6 9 17 4 12"/>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    farmers: <><path d="M12 22V12"/><path d="M20 7c0 4.4-3.6 8-8 8S4 11.4 4 7a8 8 0 1 1 16 0z"/><path d="M12 12C9.2 9.6 8 7.3 8 5"/><path d="M12 12c2.8-2.4 4-4.7 4-7"/></>,
    whatsapp: <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [farmers, setFarmers] = useLocalStorage("kfm_farmers", SEED_FARMERS);
  const [products, setProducts] = useLocalStorage("kfm_products", SEED_PRODUCTS);
  const [currentUser, setCurrentUser] = useState(null); // { type: "farmer"|"admin", ...data }
  const [toast, setToast] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const logout = () => { setCurrentUser(null); setPage("home"); showToast("Logged out successfully"); };

  const getFarmerById = (id) => farmers.find(f => f.id === id);

  const nav = [
    { id: "home", label: "Home", icon: "home" },
    { id: "products", label: "Products", icon: "shopping" },
    { id: "farmers", label: "Farmers", icon: "farmers" },
    { id: "about", label: "About", icon: "info" },
    { id: "contact", label: "Contact", icon: "mail" },
  ];

  return (
    <div style={{ fontFamily: "'Playfair Display', Georgia, serif", minHeight: "100vh", background: "#faf7f2" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Source+Sans+3:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Source Sans 3', sans-serif; }
        .serif { font-family: 'Playfair Display', Georgia, serif; }
        .nav-link { cursor: pointer; transition: all 0.2s; }
        .nav-link:hover { color: #2d6a2d !important; }
        .btn { cursor: pointer; border: none; transition: all 0.2s; font-family: 'Source Sans 3', sans-serif; }
        .btn:hover { transform: translateY(-1px); }
        .btn:active { transform: translateY(0); }
        .card { transition: transform 0.2s, box-shadow 0.2s; }
        .card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.12) !important; }
        input, textarea, select { font-family: 'Source Sans 3', sans-serif; }
        input:focus, textarea:focus, select:focus { outline: 2px solid #2d6a2d; outline-offset: 1px; }
        .overlay { background: rgba(0,0,0,0.5); position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal { background: white; border-radius: 16px; padding: 32px; max-width: 500px; width: 100%; max-height: 90vh; overflow-y: auto; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #f1f1f1; } ::-webkit-scrollbar-thumb { background: #2d6a2d; border-radius: 3px; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        .fade-in { animation: fadeIn 0.4s ease forwards; }
        @keyframes slideDown { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }
        .slide-down { animation: slideDown 0.3s ease forwards; }
        @keyframes toastIn { from { opacity:0; transform:translateX(100%); } to { opacity:1; transform:translateX(0); } }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 999, background: toast.type === "error" ? "#c0392b" : "#2d6a2d", color: "white", padding: "14px 20px", borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.2)", animation: "toastIn 0.3s ease", maxWidth: 320, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" }}>
          {toast.msg}
        </div>
      )}

      {/* Navbar */}
      <nav style={{ background: "#1a3d1a", color: "white", position: "sticky", top: 0, zIndex: 50, boxShadow: "0 2px 20px rgba(0,0,0,0.3)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div onClick={() => setPage("home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 28 }}>🌿</span>
            <div>
              <div className="serif" style={{ fontSize: 18, fontWeight: 700, lineHeight: 1 }}>Kirinyaga Farmers</div>
              <div style={{ fontSize: 11, color: "#a8d5a8", letterSpacing: 1.5, fontFamily: "'Source Sans 3', sans-serif" }}>MARKET</div>
            </div>
          </div>

          {/* Desktop Nav */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {nav.map(n => (
              <button key={n.id} className="btn nav-link" onClick={() => setPage(n.id)} style={{ background: page === n.id ? "rgba(255,255,255,0.15)" : "transparent", color: "white", padding: "8px 14px", borderRadius: 8, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", display: "flex", alignItems: "center", gap: 6 }}>
                {n.label}
              </button>
            ))}
          </div>

          {/* Auth Buttons */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {currentUser ? (
              <>
                <button className="btn" onClick={() => setPage(currentUser.type === "admin" ? "admin" : "dashboard")} style={{ background: "rgba(255,255,255,0.15)", color: "white", padding: "8px 14px", borderRadius: 8, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>
                  {currentUser.type === "admin" ? "⚙ Admin" : `👤 ${currentUser.name.split(" ")[0]}`}
                </button>
                <button className="btn" onClick={logout} style={{ background: "#c0392b", color: "white", padding: "8px 14px", borderRadius: 8, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>Logout</button>
              </>
            ) : (
              <>
                <button className="btn" onClick={() => setPage("login")} style={{ background: "transparent", color: "white", padding: "8px 14px", borderRadius: 8, fontSize: 13, border: "1px solid rgba(255,255,255,0.3)", fontFamily: "'Source Sans 3', sans-serif" }}>Login</button>
                <button className="btn" onClick={() => setPage("register")} style={{ background: "#4caf50", color: "white", padding: "8px 16px", borderRadius: 8, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>Join as Farmer</button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Pages */}
      <div className="fade-in" key={page}>
        {page === "home" && <HomePage products={products} farmers={farmers} setPage={setPage} getFarmerById={getFarmerById} />}
        {page === "products" && <ProductsPage products={products} farmers={farmers} getFarmerById={getFarmerById} showToast={showToast} />}
        {page === "farmers" && <FarmersPage farmers={farmers} products={products} setPage={setPage} />}
        {page === "about" && <AboutPage />}
        {page === "contact" && <ContactPage showToast={showToast} />}
        {page === "login" && <LoginPage farmers={farmers} setCurrentUser={setCurrentUser} setPage={setPage} showToast={showToast} />}
        {page === "register" && <RegisterPage farmers={farmers} setFarmers={setFarmers} setPage={setPage} showToast={showToast} />}
        {page === "dashboard" && currentUser?.type === "farmer" && <DashboardPage currentUser={currentUser} products={products} setProducts={setProducts} farmers={farmers} getFarmerById={getFarmerById} showToast={showToast} />}
        {page === "admin" && currentUser?.type === "admin" && <AdminPage farmers={farmers} setFarmers={setFarmers} products={products} setProducts={setProducts} showToast={showToast} />}
        {(page === "dashboard" || page === "admin") && !currentUser && <LoginPage farmers={farmers} setCurrentUser={setCurrentUser} setPage={setPage} showToast={showToast} />}
      </div>

      {/* Footer */}
      <footer style={{ background: "#1a3d1a", color: "#a8d5a8", padding: "40px 24px", marginTop: 60 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 32 }}>
          <div>
            <div className="serif" style={{ color: "white", fontSize: 20, marginBottom: 12 }}>🌿 Kirinyaga Farmers Market</div>
            <p style={{ fontSize: 14, lineHeight: 1.7, fontFamily: "'Source Sans 3', sans-serif" }}>Connecting farmers and buyers across Kirinyaga County, Kenya.</p>
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 600, marginBottom: 12, fontFamily: "'Source Sans 3', sans-serif" }}>Quick Links</div>
            {["home","products","farmers","contact"].map(p => (
              <div key={p} style={{ fontSize: 14, marginBottom: 6, cursor: "pointer", fontFamily: "'Source Sans 3', sans-serif", textTransform: "capitalize" }}>{p}</div>
            ))}
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 600, marginBottom: 12, fontFamily: "'Source Sans 3', sans-serif" }}>Contact</div>
            <div style={{ fontSize: 14, lineHeight: 2, fontFamily: "'Source Sans 3', sans-serif" }}>
              <div>📍 Kerugoya, Kirinyaga County</div>
              <div>📞 +254 700 000 000</div>
              <div>✉ info@kirinyagafarmers.ke</div>
            </div>
          </div>
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", marginTop: 32, paddingTop: 20, textAlign: "center", fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>
          © 2024 Kirinyaga Farmers Market. Empowering local agriculture.
        </div>
      </footer>
    </div>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────
function HomePage({ products, farmers, setPage, getFarmerById }) {
  const featured = products.filter(p => p.featured).slice(0, 4);
  const stats = [
    { label: "Registered Farmers", value: farmers.length + "+", icon: "👨‍🌾" },
    { label: "Products Listed", value: products.length + "+", icon: "🥕" },
    { label: "Sub-Counties Covered", value: "7", icon: "📍" },
    { label: "Happy Buyers", value: "500+", icon: "🤝" },
  ];

  return (
    <div>
      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #1a3d1a 0%, #2d6a2d 50%, #4a8c2a 100%)", color: "white", padding: "100px 24px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.05) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 50%)" }} />
        <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center", position: "relative" }}>
          <div style={{ fontSize: 16, letterSpacing: 3, color: "#a8d5a8", marginBottom: 16, fontFamily: "'Source Sans 3', sans-serif" }}>🌍 KIRINYAGA COUNTY, KENYA</div>
          <h1 className="serif" style={{ fontSize: "clamp(36px, 6vw, 72px)", fontWeight: 700, lineHeight: 1.1, marginBottom: 24 }}>
            Fresh From the Farm<br /><em style={{ color: "#a8d5a8" }}>To Your Table</em>
          </h1>
          <p style={{ fontSize: 18, color: "#d4ecd4", maxWidth: 600, margin: "0 auto 40px", lineHeight: 1.7, fontFamily: "'Source Sans 3', sans-serif" }}>
            The premier marketplace connecting Kirinyaga's hardworking farmers directly with buyers. No middlemen. Fair prices. Fresh produce.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn" onClick={() => setPage("products")} style={{ background: "#4caf50", color: "white", padding: "16px 36px", borderRadius: 50, fontSize: 16, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif" }}>Browse Products</button>
            <button className="btn" onClick={() => setPage("register")} style={{ background: "transparent", color: "white", padding: "16px 36px", borderRadius: 50, fontSize: 16, border: "2px solid rgba(255,255,255,0.5)", fontFamily: "'Source Sans 3', sans-serif" }}>Join as Farmer</button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ background: "#2d6a2d", padding: "32px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 24 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ textAlign: "center", color: "white" }}>
              <div style={{ fontSize: 32, marginBottom: 4 }}>{s.icon}</div>
              <div className="serif" style={{ fontSize: 32, fontWeight: 700 }}>{s.value}</div>
              <div style={{ fontSize: 13, color: "#a8d5a8", fontFamily: "'Source Sans 3', sans-serif" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "60px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 13, letterSpacing: 2, color: "#2d6a2d", marginBottom: 8, fontFamily: "'Source Sans 3', sans-serif" }}>FRESHLY HARVESTED</div>
          <h2 className="serif" style={{ fontSize: 40, color: "#1a3d1a" }}>Featured Products</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 }}>
          {featured.map(p => <ProductCard key={p.id} product={p} farmer={getFarmerById(p.farmerId)} />)}
        </div>
        <div style={{ textAlign: "center", marginTop: 40 }}>
          <button className="btn" onClick={() => setPage("products")} style={{ background: "#2d6a2d", color: "white", padding: "14px 32px", borderRadius: 50, fontSize: 15, fontFamily: "'Source Sans 3', sans-serif" }}>View All Products →</button>
        </div>
      </div>

      {/* How it works */}
      <div style={{ background: "#f0f7f0", padding: "60px 24px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center" }}>
          <h2 className="serif" style={{ fontSize: 36, color: "#1a3d1a", marginBottom: 48 }}>How It Works</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 32 }}>
            {[
              { step: "1", title: "Farmer Registers", desc: "Farmers sign up and list their fresh produce on the platform.", icon: "👨‍🌾" },
              { step: "2", title: "Buyer Browses", desc: "Buyers explore hundreds of products from local farms.", icon: "🔍" },
              { step: "3", title: "Direct Contact", desc: "Buyers contact farmers directly via phone or WhatsApp.", icon: "📱" },
              { step: "4", title: "Fresh Delivery", desc: "Agree on price and get fresh produce delivered or collected.", icon: "🚚" },
            ].map((s, i) => (
              <div key={i} style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 2px 20px rgba(0,0,0,0.06)" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>{s.icon}</div>
                <div style={{ background: "#2d6a2d", color: "white", width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 700 }}>{s.step}</div>
                <div className="serif" style={{ fontSize: 18, color: "#1a3d1a", marginBottom: 8 }}>{s.title}</div>
                <div style={{ fontSize: 14, color: "#666", lineHeight: 1.6, fontFamily: "'Source Sans 3', sans-serif" }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ background: "#1a3d1a", color: "white", padding: "60px 24px", textAlign: "center" }}>
        <h2 className="serif" style={{ fontSize: 36, marginBottom: 16 }}>Are You a Farmer in Kirinyaga?</h2>
        <p style={{ color: "#a8d5a8", marginBottom: 32, fontSize: 16, fontFamily: "'Source Sans 3', sans-serif" }}>Join hundreds of farmers already selling on our platform. It's free to register.</p>
        <button className="btn" onClick={() => setPage("register")} style={{ background: "#4caf50", color: "white", padding: "16px 40px", borderRadius: 50, fontSize: 16, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600 }}>Register Your Farm Today</button>
      </div>
    </div>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, farmer, showContact }) {
  const [showInfo, setShowInfo] = useState(false);
  return (
    <div className="card" style={{ background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
      <div style={{ background: `linear-gradient(135deg, #e8f5e9, #c8e6c9)`, height: 140, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72 }}>
        {product.emoji}
      </div>
      <div style={{ padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
          <h3 className="serif" style={{ fontSize: 18, color: "#1a3d1a" }}>{product.name}</h3>
          <span style={{ background: "#e8f5e9", color: "#2d6a2d", fontSize: 11, padding: "3px 8px", borderRadius: 20, fontFamily: "'Source Sans 3', sans-serif", whiteSpace: "nowrap", marginLeft: 8 }}>{product.category}</span>
        </div>
        <p style={{ fontSize: 13, color: "#888", marginBottom: 12, fontFamily: "'Source Sans 3', sans-serif", lineHeight: 1.5 }}>{product.description}</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>KES {product.price}</div>
            <div style={{ fontSize: 12, color: "#999", fontFamily: "'Source Sans 3', sans-serif" }}>per {product.unit} · {product.quantity} {product.unit} available</div>
          </div>
        </div>
        {farmer && (
          <div style={{ borderTop: "1px solid #f0f0f0", paddingTop: 12 }}>
            <div style={{ fontSize: 13, color: "#555", marginBottom: 8, fontFamily: "'Source Sans 3', sans-serif" }}>👨‍🌾 {farmer.name} · 📍 {farmer.location}</div>
            {showInfo ? (
              <div style={{ background: "#f0f7f0", borderRadius: 8, padding: 12, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>
                <div style={{ marginBottom: 6 }}>📞 <a href={`tel:${farmer.phone}`} style={{ color: "#2d6a2d" }}>{farmer.phone}</a></div>
                <a href={`https://wa.me/${farmer.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "#25d366", color: "white", padding: "6px 14px", borderRadius: 20, fontSize: 13, textDecoration: "none" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  WhatsApp
                </a>
              </div>
            ) : (
              <button className="btn" onClick={() => setShowInfo(true)} style={{ width: "100%", background: "#2d6a2d", color: "white", padding: "10px", borderRadius: 8, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>Contact Farmer</button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Products Page ────────────────────────────────────────────────────────────
function ProductsPage({ products, farmers, getFarmerById }) {
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const filtered = products
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()))
    .filter(p => filterCat === "All" || p.category === filterCat)
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return 0;
    });

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 13, letterSpacing: 2, color: "#2d6a2d", marginBottom: 4, fontFamily: "'Source Sans 3', sans-serif" }}>KIRINYAGA MARKET</div>
        <h1 className="serif" style={{ fontSize: 40, color: "#1a3d1a", marginBottom: 8 }}>All Products</h1>
        <p style={{ color: "#777", fontFamily: "'Source Sans 3', sans-serif" }}>{filtered.length} products found</p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 32, alignItems: "center" }}>
        <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
          <svg style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#999" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." style={{ width: "100%", padding: "12px 12px 12px 38px", border: "2px solid #e0e0e0", borderRadius: 10, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" }} />
        </div>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ padding: "12px 16px", border: "2px solid #e0e0e0", borderRadius: 10, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", background: "white" }}>
          <option value="All">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: "12px 16px", border: "2px solid #e0e0e0", borderRadius: 10, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", background: "white" }}>
          <option value="default">Sort: Default</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name">Name: A-Z</option>
        </select>
      </div>

      {/* Category Pills */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 32 }}>
        {["All", ...CATEGORIES].map(c => (
          <button key={c} className="btn" onClick={() => setFilterCat(c)} style={{ padding: "8px 16px", borderRadius: 20, fontSize: 13, border: "none", background: filterCat === c ? "#2d6a2d" : "#f0f7f0", color: filterCat === c ? "white" : "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 24px", color: "#999" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <div className="serif" style={{ fontSize: 24 }}>No products found</div>
          <div style={{ fontFamily: "'Source Sans 3', sans-serif", marginTop: 8 }}>Try a different search or category</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 }}>
          {filtered.map(p => <ProductCard key={p.id} product={p} farmer={getFarmerById(p.farmerId)} showContact />)}
        </div>
      )}
    </div>
  );
}

// ─── Farmers Page ─────────────────────────────────────────────────────────────
function FarmersPage({ farmers, products }) {
  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ marginBottom: 40 }}>
        <div style={{ fontSize: 13, letterSpacing: 2, color: "#2d6a2d", marginBottom: 4, fontFamily: "'Source Sans 3', sans-serif" }}>OUR COMMUNITY</div>
        <h1 className="serif" style={{ fontSize: 40, color: "#1a3d1a" }}>Meet Our Farmers</h1>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
        {farmers.filter(f => f.approved).map(f => {
          const farmerProducts = products.filter(p => p.farmerId === f.id);
          return (
            <div key={f.id} className="card" style={{ background: "white", borderRadius: 16, padding: 28, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
                <div style={{ width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg, #2d6a2d, #4caf50)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>
                  {f.name.charAt(0)}
                </div>
                <div>
                  <div className="serif" style={{ fontSize: 20, color: "#1a3d1a" }}>{f.name}</div>
                  <div style={{ fontSize: 13, color: "#888", fontFamily: "'Source Sans 3', sans-serif" }}>📍 {f.location}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                <div style={{ background: "#f0f7f0", borderRadius: 10, padding: 14, textAlign: "center" }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>{farmerProducts.length}</div>
                  <div style={{ fontSize: 12, color: "#777", fontFamily: "'Source Sans 3', sans-serif" }}>Products</div>
                </div>
                <div style={{ background: "#f0f7f0", borderRadius: 10, padding: 14, textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>{farmerProducts[0]?.category || "—"}</div>
                  <div style={{ fontSize: 12, color: "#777", fontFamily: "'Source Sans 3', sans-serif" }}>Specialty</div>
                </div>
              </div>
              <div style={{ fontSize: 13, color: "#555", marginBottom: 16, fontFamily: "'Source Sans 3', sans-serif" }}>
                <div>📞 {f.phone}</div>
                <div>✉ {f.email}</div>
              </div>
              <a href={`https://wa.me/${f.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#25d366", color: "white", padding: "10px", borderRadius: 10, textDecoration: "none", fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                WhatsApp Farmer
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── About Page ───────────────────────────────────────────────────────────────
function AboutPage() {
  return (
    <div>
      <div style={{ background: "linear-gradient(135deg, #1a3d1a, #2d6a2d)", color: "white", padding: "80px 24px", textAlign: "center" }}>
        <h1 className="serif" style={{ fontSize: 48, marginBottom: 16 }}>About Us</h1>
        <p style={{ fontSize: 18, color: "#a8d5a8", maxWidth: 600, margin: "0 auto", fontFamily: "'Source Sans 3', sans-serif" }}>Empowering Kirinyaga County's agricultural community since 2024</p>
      </div>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "60px 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, marginBottom: 60, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 13, letterSpacing: 2, color: "#2d6a2d", marginBottom: 8, fontFamily: "'Source Sans 3', sans-serif" }}>OUR STORY</div>
            <h2 className="serif" style={{ fontSize: 32, color: "#1a3d1a", marginBottom: 16 }}>Connecting Communities Through Food</h2>
            <p style={{ color: "#555", lineHeight: 1.8, fontFamily: "'Source Sans 3', sans-serif", marginBottom: 16 }}>
              Kirinyaga Farmers Market was born out of a simple observation: Kirinyaga County's rich agricultural land and hardworking farmers were not getting fair value for their produce due to long supply chains and middlemen.
            </p>
            <p style={{ color: "#555", lineHeight: 1.8, fontFamily: "'Source Sans 3', sans-serif" }}>
              We built this platform to give farmers a direct channel to buyers — increasing their income while giving buyers access to fresher, more affordable produce straight from the farm.
            </p>
          </div>
          <div style={{ background: "#f0f7f0", borderRadius: 20, padding: 32, textAlign: "center" }}>
            <div style={{ fontSize: 80, marginBottom: 16 }}>🌱</div>
            <div className="serif" style={{ fontSize: 24, color: "#1a3d1a", marginBottom: 8 }}>Our Mission</div>
            <p style={{ color: "#555", fontFamily: "'Source Sans 3', sans-serif", lineHeight: 1.7 }}>
              To create a fair, transparent, and efficient agricultural marketplace that benefits every farmer and buyer in Kirinyaga County.
            </p>
          </div>
        </div>

        <div style={{ background: "#1a3d1a", borderRadius: 20, padding: 40, color: "white", marginBottom: 48 }}>
          <h2 className="serif" style={{ fontSize: 28, textAlign: "center", marginBottom: 32 }}>Our Values</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 24 }}>
            {[
              { icon: "⚖️", title: "Fairness", desc: "Fair prices for farmers, fair deals for buyers." },
              { icon: "🌿", title: "Sustainability", desc: "Supporting eco-friendly farming practices." },
              { icon: "🤝", title: "Community", desc: "Building strong local agricultural networks." },
              { icon: "🔒", title: "Trust", desc: "Verified farmers and secure transactions." },
            ].map((v, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{v.icon}</div>
                <div className="serif" style={{ fontSize: 18, marginBottom: 6 }}>{v.title}</div>
                <div style={{ fontSize: 13, color: "#a8d5a8", fontFamily: "'Source Sans 3', sans-serif" }}>{v.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <h2 className="serif" style={{ fontSize: 28, color: "#1a3d1a", marginBottom: 16 }}>Coverage Area</h2>
          <p style={{ color: "#555", fontFamily: "'Source Sans 3', sans-serif", marginBottom: 24 }}>We serve farmers across all sub-counties of Kirinyaga:</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            {["Kerugoya/Kutus", "Mwea", "Kirinyaga Central", "Ndia", "Gichugu", "Kigumo", "Sagana"].map(s => (
              <span key={s} style={{ background: "#e8f5e9", color: "#2d6a2d", padding: "8px 16px", borderRadius: 20, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" }}>📍 {s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Contact Page ─────────────────────────────────────────────────────────────
function ContactPage({ showToast }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { showToast("Please fill in all required fields", "error"); return; }
    setSending(true);
    setTimeout(() => { setSending(false); showToast("Message sent! We'll get back to you soon."); setForm({ name: "", email: "", phone: "", subject: "", message: "" }); }, 1500);
  };

  const inp = { width: "100%", padding: "13px 16px", border: "2px solid #e0e0e0", borderRadius: 10, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" };

  return (
    <div>
      <div style={{ background: "linear-gradient(135deg, #1a3d1a, #2d6a2d)", color: "white", padding: "80px 24px", textAlign: "center" }}>
        <h1 className="serif" style={{ fontSize: 48, marginBottom: 16 }}>Contact Us</h1>
        <p style={{ color: "#a8d5a8", fontFamily: "'Source Sans 3', sans-serif", fontSize: 18 }}>We'd love to hear from you</p>
      </div>

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "60px 24px", display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 48 }}>
        <div>
          <h2 className="serif" style={{ fontSize: 28, color: "#1a3d1a", marginBottom: 24 }}>Get in Touch</h2>
          {[
            { icon: "📍", label: "Address", value: "Kirinyaga County, Kenya\nKerugoya Town" },
            { icon: "📞", label: "Phone", value: "+254 700 000 000\n+254 711 111 111" },
            { icon: "✉", label: "Email", value: "info@kirinyagafarmers.ke\nsupport@kirinyagafarmers.ke" },
            { icon: "🕒", label: "Hours", value: "Monday – Saturday\n8:00 AM – 6:00 PM" },
          ].map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 16, marginBottom: 24 }}>
              <div style={{ fontSize: 28, flexShrink: 0 }}>{item.icon}</div>
              <div>
                <div style={{ fontWeight: 600, color: "#1a3d1a", marginBottom: 4, fontFamily: "'Source Sans 3', sans-serif" }}>{item.label}</div>
                <div style={{ color: "#666", fontFamily: "'Source Sans 3', sans-serif", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-line" }}>{item.value}</div>
              </div>
            </div>
          ))}

          <div style={{ background: "#25d366", borderRadius: 12, padding: 20, textAlign: "center", marginTop: 8 }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>💬</div>
            <div style={{ color: "white", fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif", marginBottom: 4 }}>WhatsApp Us</div>
            <div style={{ color: "rgba(255,255,255,0.9)", fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" }}>+254 700 000 000</div>
          </div>
        </div>

        <div style={{ background: "white", borderRadius: 20, padding: 36, boxShadow: "0 4px 30px rgba(0,0,0,0.08)" }}>
          <h2 className="serif" style={{ fontSize: 24, color: "#1a3d1a", marginBottom: 24 }}>Send a Message</h2>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#333", display: "block", marginBottom: 6, fontFamily: "'Source Sans 3', sans-serif" }}>Name *</label>
                <input style={inp} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#333", display: "block", marginBottom: 6, fontFamily: "'Source Sans 3', sans-serif" }}>Phone</label>
                <input style={inp} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+254..." />
              </div>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#333", display: "block", marginBottom: 6, fontFamily: "'Source Sans 3', sans-serif" }}>Email *</label>
              <input style={inp} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#333", display: "block", marginBottom: 6, fontFamily: "'Source Sans 3', sans-serif" }}>Subject</label>
              <input style={inp} value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#333", display: "block", marginBottom: 6, fontFamily: "'Source Sans 3', sans-serif" }}>Message *</label>
              <textarea style={{ ...inp, height: 130, resize: "vertical" }} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Write your message here..." />
            </div>
            <button type="submit" className="btn" disabled={sending} style={{ background: "#2d6a2d", color: "white", padding: "14px", borderRadius: 10, fontSize: 15, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600 }}>
              {sending ? "Sending..." : "Send Message →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── Login Page ───────────────────────────────────────────────────────────────
function LoginPage({ farmers, setCurrentUser, setPage, showToast }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const inp = { width: "100%", padding: "13px 16px", border: "2px solid #e0e0e0", borderRadius: 10, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", marginTop: 6 };

  const handleLogin = (e) => {
    e.preventDefault();
    if (form.email === "admin@kirinyaga.ke" && form.password === "admin123") {
      setCurrentUser({ type: "admin", name: "Admin" });
      setPage("admin");
      showToast("Welcome, Admin!");
      return;
    }
    const farmer = farmers.find(f => f.email === form.email && f.password === form.password);
    if (farmer) {
      if (!farmer.approved) { showToast("Your account is pending approval.", "error"); return; }
      setCurrentUser({ type: "farmer", ...farmer });
      setPage("dashboard");
      showToast(`Welcome back, ${farmer.name.split(" ")[0]}!`);
    } else {
      showToast("Invalid email or password.", "error");
    }
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "#f0f7f0" }}>
      <div style={{ background: "white", borderRadius: 20, padding: 48, width: "100%", maxWidth: 420, boxShadow: "0 8px 40px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🌿</div>
          <h1 className="serif" style={{ fontSize: 28, color: "#1a3d1a" }}>Farmer Login</h1>
          <p style={{ color: "#888", marginTop: 8, fontFamily: "'Source Sans 3', sans-serif", fontSize: 14 }}>Access your farm dashboard</p>
        </div>
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#333", fontFamily: "'Source Sans 3', sans-serif" }}>Email Address</label>
            <input style={inp} type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="farmer@example.com" required />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#333", fontFamily: "'Source Sans 3', sans-serif" }}>Password</label>
            <input style={inp} type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn" style={{ background: "#2d6a2d", color: "white", padding: 14, borderRadius: 10, fontSize: 15, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600, marginTop: 8 }}>Login →</button>
        </form>
        <div style={{ textAlign: "center", marginTop: 24, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif", color: "#888" }}>
          Don't have an account? <span onClick={() => setPage("register")} style={{ color: "#2d6a2d", cursor: "pointer", fontWeight: 600 }}>Register here</span>
        </div>
        <div style={{ marginTop: 24, background: "#f5f5f5", borderRadius: 10, padding: 14, fontSize: 12, fontFamily: "'Source Sans 3', sans-serif", color: "#888" }}>
          <strong>Demo:</strong> admin@kirinyaga.ke / admin123<br />
          <strong>Farmer:</strong> grace@farm.ke / pass123
        </div>
      </div>
    </div>
  );
}

// ─── Register Page ────────────────────────────────────────────────────────────
function RegisterPage({ farmers, setFarmers, setPage, showToast }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", location: "", password: "", confirm: "" });
  const inp = { width: "100%", padding: "12px 14px", border: "2px solid #e0e0e0", borderRadius: 10, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", marginTop: 5 };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.email || !form.location || !form.password) { showToast("Please fill all fields.", "error"); return; }
    if (form.password !== form.confirm) { showToast("Passwords do not match.", "error"); return; }
    if (farmers.find(f => f.email === form.email)) { showToast("Email already registered.", "error"); return; }
    const newFarmer = { id: Date.now(), name: form.name, phone: form.phone, email: form.email, location: form.location, password: form.password, approved: true };
    setFarmers([...farmers, newFarmer]);
    showToast("Registration successful! You can now login.");
    setPage("login");
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: "#f0f7f0" }}>
      <div style={{ background: "white", borderRadius: 20, padding: 48, width: "100%", maxWidth: 500, boxShadow: "0 8px 40px rgba(0,0,0,0.1)" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👨‍🌾</div>
          <h1 className="serif" style={{ fontSize: 28, color: "#1a3d1a" }}>Join as a Farmer</h1>
          <p style={{ color: "#888", marginTop: 8, fontFamily: "'Source Sans 3', sans-serif", fontSize: 14 }}>Start selling your produce today</p>
        </div>
        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { key: "name", label: "Full Name", placeholder: "e.g. Grace Wanjiku", type: "text" },
            { key: "phone", label: "Phone / WhatsApp", placeholder: "+254 7XX XXX XXX", type: "tel" },
            { key: "email", label: "Email Address", placeholder: "farmer@example.com", type: "email" },
            { key: "location", label: "Farm Location", placeholder: "e.g. Kerugoya, Kirinyaga", type: "text" },
            { key: "password", label: "Password", placeholder: "Min 6 characters", type: "password" },
            { key: "confirm", label: "Confirm Password", placeholder: "Repeat password", type: "password" },
          ].map(f => (
            <div key={f.key}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#333", fontFamily: "'Source Sans 3', sans-serif" }}>{f.label}</label>
              <input style={inp} type={f.type} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} required />
            </div>
          ))}
          <button type="submit" className="btn" style={{ background: "#2d6a2d", color: "white", padding: 14, borderRadius: 10, fontSize: 15, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600, marginTop: 8 }}>Create Account →</button>
        </form>
        <div style={{ textAlign: "center", marginTop: 20, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif", color: "#888" }}>
          Already registered? <span onClick={() => setPage("login")} style={{ color: "#2d6a2d", cursor: "pointer", fontWeight: 600 }}>Login here</span>
        </div>
      </div>
    </div>
  );
}

// ─── Farmer Dashboard ─────────────────────────────────────────────────────────
function DashboardPage({ currentUser, products, setProducts, showToast }) {
  const myProducts = products.filter(p => p.farmerId === currentUser.id);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const emojis = { Vegetables: "🥬", Fruits: "🍎", Grains: "🌾", Dairy: "🥛", Poultry: "🐔", Legumes: "🫘", Herbs: "🌿", Tubers: "🍠" };

  const blank = { name: "", category: "Vegetables", price: "", quantity: "", unit: "kg", description: "", featured: false };
  const [form, setForm] = useState(blank);

  const openAdd = () => { setForm(blank); setEditProduct(null); setShowForm(true); };
  const openEdit = (p) => { setForm({ ...p }); setEditProduct(p.id); setShowForm(true); };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.quantity) { showToast("Fill all required fields", "error"); return; }
    const emoji = emojis[form.category] || "🌱";
    if (editProduct) {
      setProducts(products.map(p => p.id === editProduct ? { ...form, id: editProduct, farmerId: currentUser.id, emoji } : p));
      showToast("Product updated!");
    } else {
      setProducts([...products, { ...form, id: Date.now(), farmerId: currentUser.id, emoji, price: Number(form.price), quantity: Number(form.quantity) }]);
      showToast("Product added!");
    }
    setShowForm(false);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this product?")) return;
    setProducts(products.filter(p => p.id !== id));
    showToast("Product deleted.");
  };

  const inp = { width: "100%", padding: "11px 14px", border: "2px solid #e0e0e0", borderRadius: 8, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ fontSize: 13, letterSpacing: 2, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>FARMER DASHBOARD</div>
          <h1 className="serif" style={{ fontSize: 36, color: "#1a3d1a" }}>Welcome, {currentUser.name.split(" ")[0]}</h1>
          <p style={{ color: "#888", fontFamily: "'Source Sans 3', sans-serif", marginTop: 4 }}>📍 {currentUser.location} · 📞 {currentUser.phone}</p>
        </div>
        <button className="btn" onClick={openAdd} style={{ background: "#2d6a2d", color: "white", padding: "12px 24px", borderRadius: 10, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif", display: "flex", alignItems: "center", gap: 8 }}>
          + Add New Product
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 32 }}>
        {[
          { label: "My Products", value: myProducts.length, icon: "📦" },
          { label: "Categories", value: [...new Set(myProducts.map(p => p.category))].length, icon: "🏷" },
          { label: "Total Stock", value: myProducts.reduce((s, p) => s + Number(p.quantity), 0), icon: "📊" },
          { label: "Avg. Price (KES)", value: myProducts.length ? Math.round(myProducts.reduce((s, p) => s + Number(p.price), 0) / myProducts.length) : 0, icon: "💰" },
        ].map((s, i) => (
          <div key={i} style={{ background: "white", borderRadius: 14, padding: 20, boxShadow: "0 2px 16px rgba(0,0,0,0.06)", textAlign: "center" }}>
            <div style={{ fontSize: 28, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>{s.value}</div>
            <div style={{ fontSize: 12, color: "#999", fontFamily: "'Source Sans 3', sans-serif" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Product List */}
      {myProducts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 24px", background: "white", borderRadius: 20 }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🌱</div>
          <div className="serif" style={{ fontSize: 24, color: "#1a3d1a", marginBottom: 8 }}>No products yet</div>
          <div style={{ color: "#999", fontFamily: "'Source Sans 3', sans-serif", marginBottom: 24 }}>Start listing your farm produce</div>
          <button className="btn" onClick={openAdd} style={{ background: "#2d6a2d", color: "white", padding: "12px 28px", borderRadius: 10, fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" }}>Add First Product</button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {myProducts.map(p => (
            <div key={p.id} style={{ background: "white", borderRadius: 14, padding: 20, boxShadow: "0 2px 16px rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
              <div style={{ fontSize: 40, flexShrink: 0 }}>{p.emoji}</div>
              <div style={{ flex: 1, minWidth: 160 }}>
                <div className="serif" style={{ fontSize: 18, color: "#1a3d1a" }}>{p.name}</div>
                <div style={{ fontSize: 13, color: "#888", fontFamily: "'Source Sans 3', sans-serif" }}>{p.category} · {p.quantity} {p.unit} available</div>
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>KES {p.price}</div>
                <div style={{ fontSize: 12, color: "#999", fontFamily: "'Source Sans 3', sans-serif" }}>per {p.unit}</div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn" onClick={() => openEdit(p)} style={{ background: "#e8f5e9", color: "#2d6a2d", padding: "8px 16px", borderRadius: 8, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>✏ Edit</button>
                <button className="btn" onClick={() => handleDelete(p.id)} style={{ background: "#ffebee", color: "#c0392b", padding: "8px 16px", borderRadius: 8, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>🗑 Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 className="serif" style={{ fontSize: 22, color: "#1a3d1a" }}>{editProduct ? "Edit Product" : "Add New Product"}</h2>
              <button className="btn" onClick={() => setShowForm(false)} style={{ background: "#f5f5f5", color: "#333", width: 32, height: 32, borderRadius: "50%", fontSize: 16 }}>✕</button>
            </div>
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif" }}>Product Name *</label>
                <input style={{ ...inp, marginTop: 5 }} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Fresh Tomatoes" required />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif" }}>Category *</label>
                  <select style={{ ...inp, marginTop: 5 }} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif" }}>Unit</label>
                  <select style={{ ...inp, marginTop: 5 }} value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                    {["kg", "g", "piece", "bunch", "crate", "bag", "litre"].map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif" }}>Price (KES) *</label>
                  <input style={{ ...inp, marginTop: 5 }} type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0" required />
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif" }}>Quantity *</label>
                  <input style={{ ...inp, marginTop: 5 }} type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="0" required />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif" }}>Description</label>
                <textarea style={{ ...inp, marginTop: 5, height: 90, resize: "vertical" }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe your produce..." />
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 14, fontFamily: "'Source Sans 3', sans-serif" }}>
                <input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} />
                Feature this product on homepage
              </label>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="button" className="btn" onClick={() => setShowForm(false)} style={{ flex: 1, background: "#f5f5f5", color: "#333", padding: 12, borderRadius: 10, fontFamily: "'Source Sans 3', sans-serif" }}>Cancel</button>
                <button type="submit" className="btn" style={{ flex: 2, background: "#2d6a2d", color: "white", padding: 12, borderRadius: 10, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600 }}>{editProduct ? "Update Product" : "Add Product"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Admin Panel ──────────────────────────────────────────────────────────────
function AdminPage({ farmers, setFarmers, products, setProducts, showToast }) {
  const [activeTab, setActiveTab] = useState("farmers");

  const removeFarmer = (id) => {
    if (!window.confirm("Remove this farmer and all their products?")) return;
    setFarmers(farmers.filter(f => f.id !== id));
    setProducts(products.filter(p => p.farmerId !== id));
    showToast("Farmer removed.");
  };

  const removeProduct = (id) => {
    if (!window.confirm("Remove this product?")) return;
    setProducts(products.filter(p => p.id !== id));
    showToast("Product removed.");
  };

  const getFarmerName = (id) => farmers.find(f => f.id === id)?.name || "Unknown";

  const tabStyle = (t) => ({ padding: "12px 24px", borderRadius: "8px 8px 0 0", background: activeTab === t ? "white" : "#e8f5e9", color: activeTab === t ? "#1a3d1a" : "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600, cursor: "pointer", border: "none", fontSize: 14 });

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 13, letterSpacing: 2, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>⚙ ADMIN PANEL</div>
        <h1 className="serif" style={{ fontSize: 36, color: "#1a3d1a" }}>Platform Management</h1>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, marginBottom: 32 }}>
        {[
          { label: "Total Farmers", value: farmers.length, icon: "👨‍🌾" },
          { label: "Total Products", value: products.length, icon: "📦" },
          { label: "Categories", value: [...new Set(products.map(p => p.category))].length, icon: "🏷" },
          { label: "Featured Items", value: products.filter(p => p.featured).length, icon: "⭐" },
        ].map((s, i) => (
          <div key={i} style={{ background: "white", borderRadius: 14, padding: 20, boxShadow: "0 2px 16px rgba(0,0,0,0.06)", textAlign: "center" }}>
            <div style={{ fontSize: 28 }}>{s.icon}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>{s.value}</div>
            <div style={{ fontSize: 12, color: "#999", fontFamily: "'Source Sans 3', sans-serif" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 0 }}>
        <button className="btn" style={tabStyle("farmers")} onClick={() => setActiveTab("farmers")}>👨‍🌾 Farmers ({farmers.length})</button>
        <button className="btn" style={tabStyle("products")} onClick={() => setActiveTab("products")}>📦 Products ({products.length})</button>
      </div>

      <div style={{ background: "white", borderRadius: "0 16px 16px 16px", padding: 24, boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
        {activeTab === "farmers" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {farmers.map(f => (
              <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px", border: "1px solid #f0f0f0", borderRadius: 12, flexWrap: "wrap" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg, #2d6a2d, #4caf50)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 18, fontWeight: 700, flexShrink: 0 }}>{f.name.charAt(0)}</div>
                <div style={{ flex: 1, minWidth: 150 }}>
                  <div style={{ fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif", color: "#1a3d1a" }}>{f.name}</div>
                  <div style={{ fontSize: 13, color: "#888", fontFamily: "'Source Sans 3', sans-serif" }}>{f.email} · 📍 {f.location}</div>
                </div>
                <div style={{ fontSize: 13, color: "#666", fontFamily: "'Source Sans 3', sans-serif" }}>📞 {f.phone}</div>
                <div style={{ background: "#e8f5e9", color: "#2d6a2d", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontFamily: "'Source Sans 3', sans-serif" }}>
                  {products.filter(p => p.farmerId === f.id).length} products
                </div>
                <button className="btn" onClick={() => removeFarmer(f.id)} style={{ background: "#ffebee", color: "#c0392b", padding: "8px 14px", borderRadius: 8, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>Remove</button>
              </div>
            ))}
          </div>
        )}

        {activeTab === "products" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {products.map(p => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px", border: "1px solid #f0f0f0", borderRadius: 12, flexWrap: "wrap" }}>
                <div style={{ fontSize: 32, flexShrink: 0 }}>{p.emoji}</div>
                <div style={{ flex: 1, minWidth: 150 }}>
                  <div style={{ fontWeight: 600, fontFamily: "'Source Sans 3', sans-serif", color: "#1a3d1a" }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: "#888", fontFamily: "'Source Sans 3', sans-serif" }}>by {getFarmerName(p.farmerId)} · {p.category}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 700, color: "#2d6a2d", fontFamily: "'Source Sans 3', sans-serif" }}>KES {p.price}/{p.unit}</div>
                  <div style={{ fontSize: 12, color: "#999", fontFamily: "'Source Sans 3', sans-serif" }}>Qty: {p.quantity}</div>
                </div>
                {p.featured && <span style={{ background: "#fff8e1", color: "#f57f17", padding: "4px 10px", borderRadius: 20, fontSize: 11, fontFamily: "'Source Sans 3', sans-serif" }}>⭐ Featured</span>}
                <button className="btn" onClick={() => removeProduct(p.id)} style={{ background: "#ffebee", color: "#c0392b", padding: "8px 14px", borderRadius: 8, fontSize: 13, fontFamily: "'Source Sans 3', sans-serif" }}>Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
