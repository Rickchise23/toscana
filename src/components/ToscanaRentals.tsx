import { useState } from "react";
import { properties, amenityIcons } from "@/data/properties";
import type { Property } from "@/types/property";
import { scoreLabels } from "@/types/property";

function buildGallery(images: string[]) {
  const main = images[0] ?? "";
  const rest = images.slice(1, 5);
  const pad = images[images.length - 1] ?? main;
  const thumbs: string[] = [];
  for (let i = 0; i < 4; i++) thumbs.push(rest[i] ?? pad);
  return { main, thumbs };
}

// ─── MAIN ───
export default function ToscanaRentals() {
  const [view, setView] = useState<"home" | "detail">("home");
  const [selectedProp, setSelectedProp] = useState<Property | null>(null);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingForm, setBookingForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [bookingSent, setBookingSent] = useState(false);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    checkIn: "",
    checkOut: "",
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [filterBeds, setFilterBeds] = useState(0);

  const openProperty = (p: Property) => {
    setSelectedProp(p);
    setView("detail");
    setShowBooking(false);
    setBookingSent(false);
    setBookingError(null);
    window.scrollTo?.(0, 0);
  };
  const goHome = () => {
    setView("home");
    setSelectedProp(null);
    setShowBooking(false);
    setBookingError(null);
  };

  const filtered = properties.filter((p) => filterBeds === 0 || p.beds >= filterBeds);

  const calcNights = () => {
    if (!checkIn || !checkOut) return 0;
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    return Math.max(0, Math.floor(diff / 86400000));
  };

  async function postInquiry(payload: Record<string, unknown>) {
    const res = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(data.error || "Request failed");
  }

  const submitContact = async () => {
    setContactError(null);
    setContactSubmitting(true);
    try {
      await postInquiry({
        kind: "contact",
        name: contactForm.name,
        email: contactForm.email,
        phone: contactForm.phone,
        message: contactForm.message,
        checkIn: contactForm.checkIn,
        checkOut: contactForm.checkOut,
      });
      setContactSent(true);
    } catch (e) {
      setContactError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setContactSubmitting(false);
    }
  };

  const submitBooking = async () => {
    if (!selectedProp) return;
    setBookingError(null);
    setBookingSubmitting(true);
    try {
      await postInquiry({
        kind: "booking",
        name: bookingForm.name,
        email: bookingForm.email,
        phone: bookingForm.phone,
        message: bookingForm.message,
        unit: selectedProp.unit,
        checkIn,
        checkOut,
        guests,
      });
      setBookingSent(true);
    } catch (e) {
      setBookingError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBookingSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: "#fff", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", color: "#222" }}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .animate-in { animation: fadeIn 0.4s ease both; }
        .prop-card { transition: all 0.3s ease; }
        .prop-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.12); }
        ::selection { background: #e8d5c4; }
      `}</style>

      {/* NAV */}
      <nav className="sticky top-0 z-50 px-6 py-4 flex items-center justify-between" style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(20px)", borderBottom: "1px solid #f0f0f0" }}>
        <button onClick={goHome} className="flex items-center gap-2">
          <div>
            <div style={{ fontFamily: "'Cinzel', serif", fontWeight: 600, fontSize: "22px", color: "#b8860b", letterSpacing: "0.15em", lineHeight: 1.1 }}>TOSCANA</div>
            <div style={{ fontFamily: "'Cinzel', serif", fontWeight: 500, fontSize: "11px", color: "#bbb", letterSpacing: "0.45em", lineHeight: 1, marginTop: 2 }}>DESERT RIDGE</div>
          </div>
        </button>
        <div className="hidden md:flex items-center gap-8">
          <button onClick={goHome} className="text-sm" style={{ color: view === "home" ? "#222" : "#888", fontWeight: 500 }}>Properties</button>
          <button onClick={() => { goHome(); setTimeout(() => document.getElementById("amenities")?.scrollIntoView({ behavior: "smooth" }), 100); }} className="text-sm" style={{ color: "#888", fontWeight: 500 }}>Amenities</button>
          <button onClick={() => { goHome(); setTimeout(() => document.getElementById("location")?.scrollIntoView({ behavior: "smooth" }), 100); }} className="text-sm" style={{ color: "#888", fontWeight: 500 }}>Location</button>
          <button onClick={() => { goHome(); setTimeout(() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), 100); }} className="px-5 py-2 rounded-full text-sm font-medium" style={{ background: "#b8860b", color: "#fff" }}>Book Direct</button>
        </div>
      </nav>

      {/* ─── HOME VIEW ─── */}
      {view === "home" && (
        <div>
          {/* Hero */}
          <div className="relative px-6 py-20 md:py-32 text-center" style={{ background: "linear-gradient(135deg, #faf7f2 0%, #f5efe6 100%)" }}>
            <div className="max-w-3xl mx-auto animate-in">
              <h1 className="text-4xl md:text-6xl mb-4" style={{ fontWeight: 700, letterSpacing: "-0.03em", color: "#222" }}>
                Your Private Resort<br/><span style={{ color: "#b8860b" }}>in the Heart of Phoenix.</span>
              </h1>
              <p className="text-lg mb-8" style={{ color: "#666", fontWeight: 400, lineHeight: 1.7 }}>
                Three heated pools. Fire pits under the stars. 50+ restaurants you can walk to. Guard-gated luxury condos at Toscana of Desert Ridge. Book direct and keep 15% that Airbnb would have taken.
              </p>
              {/* Search bar */}
              <div className="inline-flex items-center gap-3 p-2 rounded-full" style={{ background: "#fff", boxShadow: "0 4px 24px rgba(0,0,0,0.08)", border: "1px solid #eee" }}>
                <div className="px-4 py-2 text-left" style={{ borderRight: "1px solid #eee" }}>
                  <div className="text-[10px] font-semibold uppercase" style={{ color: "#999" }}>Check in</div>
                  <input type="date" suppressHydrationWarning value={checkIn} onChange={e => setCheckIn(e.target.value)} className="text-sm outline-none" style={{ color: "#222", fontFamily: "inherit" }}/>
                </div>
                <div className="px-4 py-2 text-left" style={{ borderRight: "1px solid #eee" }}>
                  <div className="text-[10px] font-semibold uppercase" style={{ color: "#999" }}>Check out</div>
                  <input type="date" suppressHydrationWarning value={checkOut} onChange={e => setCheckOut(e.target.value)} className="text-sm outline-none" style={{ color: "#222", fontFamily: "inherit" }}/>
                </div>
                <div className="px-4 py-2 text-left">
                  <div className="text-[10px] font-semibold uppercase" style={{ color: "#999" }}>Guests</div>
                  <select value={guests} onChange={e => setGuests(+e.target.value)} className="text-sm outline-none bg-transparent" style={{ color: "#222" }}>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} guest{n > 1 ? "s" : ""}</option>)}
                  </select>
                </div>
                <button className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "#b8860b" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" className="w-4 h-4"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </button>
              </div>
            </div>
          </div>

          {/* Filter */}
          <div className="max-w-6xl mx-auto px-6 py-6 flex items-center gap-3">
            <span className="text-sm" style={{ color: "#888" }}>Filter:</span>
            {[{ l: "All", v: 0 }, { l: "1+ Bed", v: 1 }, { l: "2+ Beds", v: 2 }].map(f => (
              <button key={f.v} onClick={() => setFilterBeds(f.v)} className="px-4 py-1.5 rounded-full text-sm transition-all"
                style={{ background: filterBeds === f.v ? "#222" : "#f5f5f5", color: filterBeds === f.v ? "#fff" : "#666", fontWeight: 500 }}>{f.l}</button>
            ))}
            <span className="ml-auto text-sm" style={{ color: "#888" }}>{filtered.length} properties</span>
          </div>

          {/* Properties Grid */}
          <div className="max-w-6xl mx-auto px-6 pb-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p, i) => (
                <button key={p.id} onClick={() => openProperty(p)} className="text-left rounded-2xl overflow-hidden prop-card animate-in" style={{ background: "#fff", border: "1px solid #f0f0f0", animationDelay: `${i * 80}ms` }}>
                  <div className="relative overflow-hidden" style={{ height: 220, background: "#f5f0e8" }}>
                    <img
                      src={p.images[0] ?? ""}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {p.priceType === "month" && (
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium" style={{ background: "#b8860b", color: "#fff" }}>Monthly Only</div>
                    )}
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.9)" }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#222" strokeWidth="2" className="w-4 h-4"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium" style={{ color: "#222" }}>{p.title}</span>
                    </div>
                    <div className="text-xs mb-2" style={{ color: "#888" }}>{p.beds} bed{p.beds > 1 ? "s" : ""} · {p.baths} baths · {p.sqft} sqft</div>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {p.highlights.map((h, j) => (
                        <span key={j} className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: "#faf7f2", color: "#b8860b", fontWeight: 500 }}>{h}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-2" style={{ borderTop: "1px solid #f5f5f5" }}>
                      <div>
                        <span className="text-lg font-semibold" style={{ color: "#222" }}>${p.price}</span>
                        <span className="text-sm" style={{ color: "#888" }}> / {p.priceType || "night"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <svg viewBox="0 0 24 24" fill="#b8860b" className="w-3.5 h-3.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        <span className="text-sm font-medium">{p.rating}</span>
                        <span className="text-xs" style={{ color: "#999" }}>({p.reviewCount})</span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Guest Reviews Summary */}
          <div className="py-16 px-6">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-10">
                <div className="flex items-center justify-center gap-2 mb-3">
                  {[1,2,3,4,5].map(i => <svg key={i} viewBox="0 0 24 24" fill="#b8860b" className="w-5 h-5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>)}
                </div>
                <h2 className="text-3xl font-bold mb-2" style={{ letterSpacing: "-0.02em" }}>Don't Take Our Word For It</h2>
                <p style={{ color: "#888" }}>96+ five-star reviews. Two Superhosts. Guests who keep coming back year after year.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {properties.filter(p => p.reviews?.length > 0).slice(0, 3).map(p => p.reviews[0]).map((review, i) => (
                  <div key={i} className="rounded-2xl p-6" style={{ background: "#faf7f2", border: "1px solid #f0ebe3" }}>
                    <div className="flex items-center gap-0.5 mb-3">
                      {Array.from({ length: review.rating }).map((_, j) => (
                        <svg key={j} viewBox="0 0 24 24" fill="#b8860b" className="w-3.5 h-3.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                      ))}
                    </div>
                    <p className="text-sm mb-4 italic leading-relaxed" style={{ color: "#444" }}>"{review.text}"</p>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold" style={{ background: "#e8d5c4", color: "#b8860b" }}>
                        {review.name.split(" ").map(n => n[0]).join("").substring(0, 2)}
                      </div>
                      <div>
                        <div className="text-xs font-medium">{review.name}</div>
                        <div className="text-[10px]" style={{ color: "#999" }}>{review.date}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div id="amenities" className="py-16 px-6" style={{ background: "#faf7f2" }}>
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-3" style={{ letterSpacing: "-0.02em" }}>This Isn't a Rental. It's a Resort.</h2>
              <p className="text-center mb-12 max-w-2xl mx-auto" style={{ color: "#888", lineHeight: 1.7 }}>Most vacation rentals hand you a key and wish you luck. At Toscana, you get a full-time concierge, a weekly activities calendar, and amenities that put most four-star hotels to shame.</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { icon: "🏊", title: "3 Heated Pools & Spas", desc: "Resort-style with lounge chairs, cabanas, and fire pits for cool desert evenings" },
                  { icon: "💪", title: "2 Full Fitness Centers", desc: "State-of-the-art equipment, steam rooms, lockers, and group fitness classes" },
                  { icon: "🏛️", title: "3 Grand Clubhouses", desc: "Billiards, game rooms, resident lounges with Direct TV, and hosted events weekly" },
                  { icon: "🔒", title: "24/7 Guard-Gated Entry", desc: "Round-the-clock security. Sleep soundly knowing your safety is never a question." },
                  { icon: "🎾", title: "Tennis & Pickleball", desc: "Professionally maintained courts. Grab a racket and play under the Arizona sun." },
                  { icon: "🔥", title: "Outdoor BBQ & Fire Pits", desc: "Grill stations throughout the grounds. Fire pits poolside for starlit evenings." },
                  { icon: "🚗", title: "Underground Parking", desc: "Your car stays cool in covered, secure underground parking. No Arizona sun damage." },
                  { icon: "🎉", title: "Full-Time Concierge", desc: "Activities director, VIP local discounts, event planning, and a warm welcome every time." },
                ].map((a, i) => (
                  <div key={i} className="p-5 rounded-2xl text-center" style={{ background: "#fff", border: "1px solid #f0ebe3" }}>
                    <div className="text-2xl mb-2">{a.icon}</div>
                    <div className="text-sm font-semibold mb-1">{a.title}</div>
                    <div className="text-xs" style={{ color: "#888" }}>{a.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Neighborhood Guide */}
          <div id="location" className="py-20 px-6">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-3" style={{ letterSpacing: "-0.02em" }}>Your Backyard Is Everyone Else's Vacation</h2>
              <p className="text-center mb-12 max-w-2xl mx-auto" style={{ color: "#888", lineHeight: 1.7 }}>Most people fly to Phoenix and spend half their trip in a rental car. You walk out the front gate and you're already there. Two world-class destinations sit directly across the street from Toscana.</p>

              {/* High Street */}
              <div className="rounded-2xl p-8 mb-6" style={{ background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)", color: "#fff" }}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}>3 MIN WALK</span>
                </div>
                <h3 className="text-2xl font-bold mb-2">High Street</h3>
                <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.6)", lineHeight: 1.7 }}>
                  North Phoenix's most eclectic outdoor entertainment district. Open-air patios, live music, craft cocktails, and chef-driven restaurants lining a walkable pedestrian street. This is where locals go on date night. And it's a three-minute walk from your front door.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { name: "Ocean Prime", type: "Upscale seafood & steaks" },
                    { name: "Blue Martini", type: "Live music & cocktails" },
                    { name: "Hula's Modern Tiki", type: "Tropical cocktails & plates" },
                    { name: "Modern Margarita", type: "Rooftop margaritas & tacos" },
                    { name: "Cook & Craft", type: "American gastropub" },
                    { name: "Humble Oysters & Bubbles", type: "Raw bar & champagne" },
                    { name: "Pocha 54", type: "Korean tapas & soju" },
                    { name: "Star 78 Speakeasy", type: "Hidden cocktail lounge" },
                  ].map((r, i) => (
                    <div key={i} className="p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.06)" }}>
                      <div className="text-sm font-medium text-white">{r.name}</div>
                      <div className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>{r.type}</div>
                    </div>
                  ))}
                </div>
                <p className="text-xs mt-4" style={{ color: "rgba(255,255,255,0.3)" }}>Plus: Mellow Mushroom, Soda Jerk Milkshake Bar, The Grove Cafe, Yogis Grill, Humble Bistro, and a weekly Farmers Market every Saturday morning.</p>
              </div>

              {/* Desert Ridge Marketplace */}
              <div className="rounded-2xl p-8 mb-6" style={{ background: "#faf7f2", border: "1px solid #f0ebe3" }}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: "rgba(184,134,11,0.1)", color: "#b8860b" }}>2 MIN WALK</span>
                  <span className="text-xs" style={{ color: "#999" }}>Voted Best Shopping Center 2025</span>
                </div>
                <h3 className="text-2xl font-bold mb-2" style={{ color: "#222" }}>Desert Ridge Marketplace</h3>
                <p className="text-sm mb-6" style={{ color: "#666", lineHeight: 1.7 }}>
                  Over 100 brands in an open-air shopping village. Chef-driven restaurants with patio seating. Live music in the District on weekends. A Sip & Stroll program where you can grab a cocktail and walk the grounds. This isn't a strip mall. This is where Desert Ridge comes alive.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-xs font-semibold uppercase mb-2" style={{ color: "#b8860b", letterSpacing: "0.1em" }}>Dining</div>
                    <div className="space-y-1.5">
                      {["Kona Grill", "Barrio Queen", "BJ's Brewhouse", "Yard House", "Flower Child", "Backyard", "Foley Ranch", "Jin Jia", "Kajiken Ramen"].map((r, i) => (
                        <div key={i} className="text-sm" style={{ color: "#555" }}>{r}</div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase mb-2" style={{ color: "#b8860b", letterSpacing: "0.1em" }}>Entertainment</div>
                    <div className="space-y-1.5">
                      {["AMC Theatre", "Dave & Buster's", "Desert Ridge Improv", "Live music on weekends", "Sip & Stroll"].map((r, i) => (
                        <div key={i} className="text-sm" style={{ color: "#555" }}>{r}</div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase mb-2" style={{ color: "#b8860b", letterSpacing: "0.1em" }}>Shopping & More</div>
                    <div className="space-y-1.5">
                      {["Barnes & Noble", "IT'SUGAR", "Target", "In-N-Out Burger", "Einstein Bagels", "Cold Stone Creamery", "Nekter Juice Bar", "Nautical Bowls", "Cafe Zupas"].map((r, i) => (
                        <div key={i} className="text-sm" style={{ color: "#555" }}>{r}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick distances */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { place: "JW Marriott Wildfire Golf", time: "5 min", icon: "⛳" },
                  { place: "Mayo Clinic Hospital", time: "3 min", icon: "🏥" },
                  { place: "Loop 101 Freeway", time: "2 min", icon: "🛣️" },
                  { place: "Sky Harbor Airport", time: "25 min", icon: "✈️" },
                ].map((d, i) => (
                  <div key={i} className="p-4 rounded-xl text-center" style={{ background: "#faf7f2", border: "1px solid #f0ebe3" }}>
                    <div className="text-xl mb-1">{d.icon}</div>
                    <div className="text-sm font-semibold mb-0.5">{d.place}</div>
                    <div className="text-xs" style={{ color: "#b8860b" }}>{d.time} drive</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Why Book Direct */}
          <div className="py-16 px-6" style={{ background: "#222", color: "#fff" }}>
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-3" style={{ letterSpacing: "-0.02em" }}>Same Condos. Same Hosts. Way Less Money.</h2>
              <p className="text-sm mb-10" style={{ color: "rgba(255,255,255,0.45)", maxWidth: 500, margin: "0 auto 2.5rem" }}>These are the exact same properties you'll find on Airbnb. The only difference? You're not paying Airbnb's cut.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { icon: "💰", title: "Keep 15% in Your Pocket", desc: "Airbnb charges you a service fee on every booking. Book here and that money stays with you. On a week-long stay, that's $100+ saved." },
                  { icon: "📞", title: "Text Your Host Directly", desc: "No corporate middleman. Need an early check-in? Want restaurant recommendations? You're texting the person who owns the place." },
                  { icon: "🔑", title: "Stays on Your Terms", desc: "Need a month? Six months? A custom check-in at 10pm? We'll make it work. Try getting that flexibility from a platform." },
                ].map((b, i) => (
                  <div key={i} className="text-center">
                    <div className="text-3xl mb-3">{b.icon}</div>
                    <div className="text-lg font-semibold mb-2">{b.title}</div>
                    <div className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>{b.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Contact / Book */}
          <div id="contact" className="py-16 px-6" style={{ background: "#faf7f2" }}>
            <div className="max-w-xl mx-auto text-center">
              <h2 className="text-3xl font-bold mb-3">Your Desert Getaway Is One Message Away</h2>
              <p className="mb-8" style={{ color: "#888", lineHeight: 1.7 }}>Tell us when you're coming. We'll handle the rest. No deposits, no commitments, no hoops to jump through. Just send your dates and we'll get back to you with availability and your direct-book price.</p>
              <div className="rounded-2xl p-8 text-left" style={{ background: "#fff", border: "1px solid #f0ebe3" }}>
                {contactSent ? (
                  <div className="text-center py-6">
                    <div className="text-3xl mb-3">✓</div>
                    <p className="text-sm font-medium" style={{ color: "#222" }}>Thanks. We will reply soon with availability and your direct book price.</p>
                    <button
                      type="button"
                      onClick={() => setContactSent(false)}
                      className="mt-4 text-sm underline"
                      style={{ color: "#b8860b" }}
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-xs font-medium block mb-1" style={{ color: "#888" }}>Name</label>
                        <input
                          value={contactForm.name}
                          onChange={(e) => setContactForm((c) => ({ ...c, name: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                          style={{ border: "1px solid #e5e5e5" }}
                          placeholder="Your name"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium block mb-1" style={{ color: "#888" }}>Email</label>
                        <input
                          value={contactForm.email}
                          onChange={(e) => setContactForm((c) => ({ ...c, email: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                          style={{ border: "1px solid #e5e5e5" }}
                          placeholder="Email"
                          type="email"
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="text-xs font-medium block mb-1" style={{ color: "#888" }}>Phone (optional)</label>
                      <input
                        value={contactForm.phone}
                        onChange={(e) => setContactForm((c) => ({ ...c, phone: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                        style={{ border: "1px solid #e5e5e5" }}
                        placeholder="Phone"
                        type="tel"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-xs font-medium block mb-1" style={{ color: "#888" }}>Check In</label>
                        <input
                          type="date"
                          suppressHydrationWarning
                          value={contactForm.checkIn}
                          onChange={(e) => setContactForm((c) => ({ ...c, checkIn: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                          style={{ border: "1px solid #e5e5e5" }}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium block mb-1" style={{ color: "#888" }}>Check Out</label>
                        <input
                          type="date"
                          suppressHydrationWarning
                          value={contactForm.checkOut}
                          onChange={(e) => setContactForm((c) => ({ ...c, checkOut: e.target.value }))}
                          className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                          style={{ border: "1px solid #e5e5e5" }}
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="text-xs font-medium block mb-1" style={{ color: "#888" }}>Message (optional)</label>
                      <textarea
                        value={contactForm.message}
                        onChange={(e) => setContactForm((c) => ({ ...c, message: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                        style={{ border: "1px solid #e5e5e5" }}
                        rows={3}
                        placeholder="Traveling for work? Planning a family trip? Snowbirding for the winter? Let us know and we'll find the perfect condo for you."
                      />
                    </div>
                    {contactError && <p className="text-sm mb-3" style={{ color: "#b45309" }}>{contactError}</p>}
                    <button
                      type="button"
                      onClick={() => void submitContact()}
                      disabled={contactSubmitting}
                      className="w-full py-3 rounded-xl text-sm font-semibold disabled:opacity-60"
                      style={{ background: "#b8860b", color: "#fff" }}
                    >
                      {contactSubmitting ? "Sending…" : "Check Availability"}
                    </button>
                    <p className="text-center mt-3 text-xs" style={{ color: "#999" }}>No credit card needed. We typically respond within the hour.</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── PROPERTY DETAIL VIEW ─── */}
      {view === "detail" && selectedProp && (
        <div className="animate-in">
          {/* Back */}
          <div className="max-w-5xl mx-auto px-6 py-4">
            <button onClick={goHome} className="flex items-center gap-2 text-sm" style={{ color: "#888" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polyline points="15 18 9 12 15 6"/></svg>
              Back to all properties
            </button>
          </div>

          <div className="max-w-5xl mx-auto px-6 mb-8">
            {(() => {
              const { main, thumbs } = buildGallery(selectedProp.images);
              return (
                <div className="grid grid-cols-4 gap-2 rounded-2xl overflow-hidden" style={{ height: 360 }}>
                  <div className="col-span-2 row-span-2 relative bg-[#f5f0e8]">
                    <img src={main} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  </div>
                  {thumbs.map((src, idx) => (
                    <div key={idx} className="relative bg-[#f5f0e8] min-h-0">
                      <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          <div className="max-w-5xl mx-auto px-6 pb-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {/* Left: Details */}
              <div className="md:col-span-2">
                <h1 className="text-3xl font-bold mb-2" style={{ letterSpacing: "-0.02em" }}>{selectedProp.title}</h1>
                <div className="flex items-center gap-3 mb-4">
                  <span className="flex items-center gap-1 text-sm"><svg viewBox="0 0 24 24" fill="#b8860b" className="w-4 h-4"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> {selectedProp.rating} <span style={{ color: "#888" }}>({selectedProp.reviewCount} reviews)</span></span>
                  {selectedProp.superhost && <span className="text-xs px-2.5 py-1 rounded-full" style={{ background: "#faf7f2", color: "#b8860b", fontWeight: 500 }}>Superhost</span>}
                  {selectedProp.guestFavorite && <span className="text-xs px-2.5 py-1 rounded-full" style={{ background: "#faf7f2", color: "#b8860b", fontWeight: 500 }}>Guest Favorite</span>}
                </div>
                <div className="text-sm mb-4" style={{ color: "#666" }}>Hosted by <strong style={{ color: "#222" }}>{selectedProp.hostName}</strong> · {selectedProp.beds} bed{selectedProp.beds > 1 ? "s" : ""} · {selectedProp.baths} baths · {selectedProp.sqft} sqft · {selectedProp.address}</div>

                <div className="h-px mb-6" style={{ background: "#f0f0f0" }}/>

                <p className="text-base mb-6" style={{ color: "#444", lineHeight: 1.8 }}>{selectedProp.description}</p>

                <h3 className="text-lg font-semibold mb-4">What this place offers</h3>
                <div className="grid grid-cols-2 gap-3 mb-8">
                  {selectedProp.amenities.map((a, i) => (
                    <div key={i} className="flex items-center gap-3 py-2">
                      <span className="text-lg">{amenityIcons[a] || "✓"}</span>
                      <span className="text-sm">{a}</span>
                    </div>
                  ))}
                </div>

                <div className="h-px mb-6" style={{ background: "#f0f0f0" }}/>

                <h3 className="text-lg font-semibold mb-4">You're Not Just Renting a Condo. You're Getting a Resort.</h3>
                <p className="text-sm mb-4" style={{ color: "#666", lineHeight: 1.7 }}>
                  Toscana of Desert Ridge is a guard-gated luxury community that most guests mistake for a five-star resort. Three heated pools with hot tubs and fire pits. Two state-of-the-art fitness centers with steam rooms and personal lockers. Three grand clubhouses with billiards tables, game rooms, and a full-time activities director who plans events every week. EV chargers, a business center, tennis courts, BBQ stations scattered across manicured grounds, and a concierge team that knows every great restaurant within walking distance.
                </p>
                <p className="text-sm" style={{ color: "#666", lineHeight: 1.7 }}>
                  Step outside the gate and you're at Desert Ridge Marketplace and High Street. Over 50 restaurants, rooftop bars with live music, AMC Theatre, Target, and more. Five minutes down the road: championship golf at the JW Marriott Wildfire Golf Club. Three minutes to Mayo Clinic Hospital. Two minutes to the Loop 101. This is the single best location for a vacation rental in North Phoenix. Period.
                </p>

                {/* Reviews Section */}
                <div className="h-px my-8" style={{ background: "#f0f0f0" }}/>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <svg viewBox="0 0 24 24" fill="#b8860b" className="w-5 h-5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    {selectedProp.rating} · {selectedProp.reviewCount} reviews
                  </h3>
                  {selectedProp.guestFavorite && (
                    <span className="text-xs px-3 py-1.5 rounded-full font-medium" style={{ background: "#faf7f2", border: "1px solid #f0ebe3", color: "#b8860b" }}>Guest Favorite</span>
                  )}
                </div>

                {/* Score breakdown */}
                {selectedProp.scores && (
                  <div className="grid grid-cols-2 gap-x-8 gap-y-3 mb-8">
                    {(Object.entries(selectedProp.scores) as [keyof typeof scoreLabels, number][]).map(([key, val]) => (
                        <div key={key} className="flex items-center justify-between">
                          <span className="text-sm" style={{ color: "#444" }}>{scoreLabels[key]}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-1 rounded-full overflow-hidden" style={{ background: "#f0f0f0" }}>
                              <div className="h-full rounded-full" style={{ width: `${(val / 5) * 100}%`, background: "#222" }}/>
                            </div>
                            <span className="text-xs font-medium w-6 text-right">{val}</span>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {/* Individual reviews */}
                <div className="space-y-6">
                  {(selectedProp.reviews || []).map((review, i) => (
                    <div key={i} className="pb-6" style={{ borderBottom: i < selectedProp.reviews.length - 1 ? "1px solid #f5f5f5" : "none" }}>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold" style={{ background: "#f0ebe3", color: "#b8860b" }}>
                          {review.name.split(" ").map(n => n[0]).join("").substring(0, 2)}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{review.name}</div>
                          <div className="text-xs" style={{ color: "#999" }}>{review.date}</div>
                        </div>
                        <div className="ml-auto flex items-center gap-0.5">
                          {Array.from({ length: review.rating }).map((_, j) => (
                            <svg key={j} viewBox="0 0 24 24" fill="#b8860b" className="w-3 h-3"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                          ))}
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: "#444" }}>{review.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Booking Card */}
              <div>
                <div className="sticky top-24 rounded-2xl p-6" style={{ background: "#fff", border: "1px solid #e5e5e5", boxShadow: "0 6px 24px rgba(0,0,0,0.08)" }}>
                  <div className="flex items-center justify-between mb-4">
                    <div><span className="text-2xl font-bold">${selectedProp.price}</span><span className="text-sm" style={{ color: "#888" }}> / {selectedProp.priceType || "night"}</span></div>
                    <div className="flex items-center gap-1"><svg viewBox="0 0 24 24" fill="#b8860b" className="w-4 h-4"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg><span className="text-sm font-medium">{selectedProp.rating}</span><span className="text-xs" style={{ color: "#999" }}>({selectedProp.reviewCount})</span></div>
                  </div>

                  <div className="rounded-xl overflow-hidden mb-4" style={{ border: "1px solid #ddd" }}>
                    <div className="grid grid-cols-2">
                      <div className="p-3" style={{ borderRight: "1px solid #ddd" }}>
                        <div className="text-[10px] font-semibold uppercase" style={{ color: "#888" }}>Check-in</div>
                        <input type="date" suppressHydrationWarning value={checkIn} onChange={e => setCheckIn(e.target.value)} className="text-sm outline-none w-full" style={{ fontFamily: "inherit" }}/>
                      </div>
                      <div className="p-3">
                        <div className="text-[10px] font-semibold uppercase" style={{ color: "#888" }}>Checkout</div>
                        <input type="date" suppressHydrationWarning value={checkOut} onChange={e => setCheckOut(e.target.value)} className="text-sm outline-none w-full" style={{ fontFamily: "inherit" }}/>
                      </div>
                    </div>
                    <div className="p-3" style={{ borderTop: "1px solid #ddd" }}>
                      <div className="text-[10px] font-semibold uppercase" style={{ color: "#888" }}>Guests</div>
                      <select value={guests} onChange={e => setGuests(+e.target.value)} className="text-sm outline-none bg-transparent w-full">
                        {Array.from({ length: selectedProp.maxGuests }, (_, i) => i + 1).map(n => (
                          <option key={n} value={n}>{n} guest{n > 1 ? "s" : ""}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button onClick={() => setShowBooking(true)} className="w-full py-3 rounded-xl text-sm font-semibold mb-3" style={{ background: "linear-gradient(135deg, #b8860b, #9a7209)", color: "#fff" }}>
                    {selectedProp.priceType === "month" ? "Inquire About Monthly Rental" : "Reserve"}
                  </button>

                  {calcNights() > 0 && !selectedProp.priceType && (
                    <div className="space-y-2 pt-3" style={{ borderTop: "1px solid #f0f0f0" }}>
                      <div className="flex justify-between text-sm"><span style={{ color: "#666" }}>${selectedProp.price} × {calcNights()} nights</span><span>${selectedProp.price * calcNights()}</span></div>
                      <div className="flex justify-between text-sm"><span style={{ color: "#666" }}>Cleaning fee</span><span>$85</span></div>
                      <div className="flex justify-between text-sm"><span style={{ color: "#666" }}>Airbnb fee you're saving</span><span style={{ color: "#b8860b", fontWeight: 600 }}>-${Math.round(selectedProp.price * calcNights() * 0.14)}</span></div>
                      <div className="flex justify-between text-sm font-bold pt-2" style={{ borderTop: "1px solid #f0f0f0" }}>
                        <span>Total</span><span>${selectedProp.price * calcNights() + 85}</span>
                      </div>
                    </div>
                  )}

                  <p className="text-center mt-3 text-xs" style={{ color: "#999" }}>
                    {selectedProp.priceType === "month" ? "6 month minimum. Pricing based on season." : `${selectedProp.minStay} night minimum stay`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {showBooking && selectedProp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6" style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => { setShowBooking(false); setBookingError(null); }}>
          <div className="w-full max-w-md rounded-2xl p-8 animate-in" style={{ background: "#fff" }} onClick={e => e.stopPropagation()}>
            {bookingSent ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">✓</div>
                <h3 className="text-xl font-bold mb-2">You're Almost There!</h3>
                <p className="text-sm" style={{ color: "#888" }}>We'll check availability and get back to you within the hour with your direct-book pricing. Start packing.</p>
                <button onClick={() => { setShowBooking(false); setBookingSent(false); setBookingError(null); }} className="mt-6 px-6 py-2 rounded-full text-sm font-medium" style={{ background: "#b8860b", color: "#fff" }}>Done</button>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-bold mb-1">Reserve {selectedProp.unit}</h3>
                <p className="text-sm mb-6" style={{ color: "#888" }}>You're one step away from pool days, fire pit nights, and zero Airbnb fees.</p>
                <div className="space-y-3">
                  <input value={bookingForm.name} onChange={e => setBookingForm(p => ({ ...p, name: e.target.value }))} placeholder="Full name"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{ border: "1px solid #e5e5e5" }}/>
                  <input value={bookingForm.email} onChange={e => setBookingForm(p => ({ ...p, email: e.target.value }))} placeholder="Email" type="email"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{ border: "1px solid #e5e5e5" }}/>
                  <input value={bookingForm.phone} onChange={e => setBookingForm(p => ({ ...p, phone: e.target.value }))} placeholder="Phone number"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none" style={{ border: "1px solid #e5e5e5" }}/>
                  <textarea value={bookingForm.message} onChange={e => setBookingForm(p => ({ ...p, message: e.target.value }))} placeholder="Any special requests?"
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none" style={{ border: "1px solid #e5e5e5" }} rows={3}/>
                </div>
                {bookingError && <p className="text-sm mt-2" style={{ color: "#b45309" }}>{bookingError}</p>}
                <button type="button" onClick={() => void submitBooking()} disabled={bookingSubmitting} className="w-full py-3 rounded-xl text-sm font-semibold mt-4 disabled:opacity-60" style={{ background: "#b8860b", color: "#fff" }}>{bookingSubmitting ? "Sending…" : "Send Booking Request"}</button>
                <p className="text-center mt-3 text-xs" style={{ color: "#999" }}>No charge until we confirm your dates. You're saving ~15% by booking direct with us.</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="py-10 px-6" style={{ borderTop: "1px solid #f0f0f0" }}>
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div style={{ fontFamily: "'Cinzel', serif", fontWeight: 600, fontSize: "18px", color: "#b8860b", letterSpacing: "0.15em", lineHeight: 1.1 }}>TOSCANA</div>
            <div style={{ fontFamily: "'Cinzel', serif", fontWeight: 500, fontSize: "10px", color: "#bbb", letterSpacing: "0.42em", lineHeight: 1, marginTop: 2 }}>DESERT RIDGE</div>
          </div>
          <div className="text-xs" style={{ color: "#999" }}>5450 E Deer Valley Dr, Phoenix, AZ 85054 · © 2026</div>
        </div>
      </footer>
    </div>
  );
}
