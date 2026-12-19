import { useState } from "react";
import axios from "axios";

export default function App() {
  const backendURL = "http://localhost:3000";

  const today = new Date();
  const minBookingDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const [loginPage, setLoginPage] = useState(null);
  const [user, setUser] = useState(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [labs, setLabs] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [selectedLab, setSelectedLab] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [bookingDate, setBookingDate] = useState("");

  const [labName, setLabName] = useState("");
  const [labLocation, setLabLocation] = useState("");
  const [labSlots, setLabSlots] = useState("");
  const [adminPage, setAdminPage] = useState("home");
  const [userPage, setUserPage] = useState("home");

  // LOAD DASHBOARD DATA
  const loadDashboard = async (loggedInUser) => {
    try {
      const labsRes = await axios.get(`${backendURL}/labs`);
      setLabs(labsRes.data);

      if (loggedInUser.role === "admin") {
        const bookingRes = await axios.get(`${backendURL}/bookings`);
        setBookings(bookingRes.data);
      } else {
        const bookingRes = await axios.get(
          `${backendURL}/history/${loggedInUser.userId}`,
        );
        setBookings(bookingRes.data);
      }
    } catch (error) {
      alert("Unable to load dashboard data");
    }
  };

  // LOGIN
  const handleLogin = async () => {
    try {
      const res = await axios.post(`${backendURL}/login`, {
        username,
        password,
        role: loginPage,
      });

      setUser(res.data);

      alert("Login success ✅");

      await loadDashboard(res.data);
    } catch (error) {
      alert(error.response?.data?.message || "Login failed ❌");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    setUser(null);
    setLoginPage(null);
    setUsername("");
    setPassword("");
    setLabs([]);
    setBookings([]);
    setSelectedLab("");
    setSelectedSlot("");
    setBookingDate("");
  };

  // BOOK LAB
  const handleBooking = async () => {
    if (!selectedLab || !selectedSlot || !bookingDate) {
      alert("Please select laboratory, time slot and booking date.");
      return;
    }

    try {
      const res = await axios.post(`${backendURL}/labs/book`, {
        userId: user.userId,
        labId: Number(selectedLab),
        slot: selectedSlot,
        bookingDate: bookingDate,
      });

      alert(res.data.message);

      setSelectedLab("");
      setSelectedSlot("");
      setBookingDate("");

      await loadDashboard(user);
    } catch (error) {
      alert(error.response?.data?.message || "Booking failed ❌");
    }
  };

  // CANCEL BOOKING
  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmCancel) return;

    try {
      const res = await axios.delete(`${backendURL}/bookings/${bookingId}`);

      alert(res.data.message);

      await loadDashboard(user);
    } catch (error) {
      alert("Unable to cancel booking");
    }
  };

  // ADD LAB (ADMIN)
  const handleAddLab = async () => {
    if (!labName || !labLocation || !labSlots) {
      alert("Please fill all laboratory details");
      return;
    }

    const slotsArray = labSlots
      .split(",")
      .map((slot) => slot.trim())
      .filter(Boolean);

    try {
      const res = await axios.post(
        `${backendURL}/labs/add`,
        {
          name: labName,
          location: labLocation,
          slots: slotsArray,
        },
        {
          headers: {
            role: "admin",
          },
        },
      );

      alert(res.data.message);

      setLabName("");
      setLabLocation("");
      setLabSlots("");

      await loadDashboard(user);
    } catch (error) {
      alert(error.response?.data?.message || "Unable to add lab");
    }
  };

  // LOGIN AND LOGIN-TYPE SELECTION
  if (!user) {
    const isAdmin = loginPage === "admin";

    return (
      <div className="lms-login-page">
        <style>{`
          * { box-sizing: border-box; }
          .lms-login-page { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:32px 18px; position:relative; overflow:hidden; font-family:Arial, sans-serif; background:linear-gradient(135deg,#071b3a 0%,#123d75 48%,#5b3aa8 100%); }
          .lms-login-page:before,.lms-login-page:after { content:""; position:absolute; border-radius:50%; filter:blur(3px); opacity:.22; }
          .lms-login-page:before { width:360px; height:360px; background:#22d3ee; top:-140px; left:-110px; }
          .lms-login-page:after { width:420px; height:420px; background:#a78bfa; bottom:-190px; right:-120px; }
          .lms-login-shell { width:min(1050px,100%); min-height:610px; display:grid; grid-template-columns:1fr 1fr; position:relative; z-index:1; overflow:hidden; border-radius:28px; background:#fff; box-shadow:0 28px 80px rgba(0,0,0,.35); }
          .lms-brand-panel { position:relative; min-height:610px; padding:48px 42px; display:flex; flex-direction:column; justify-content:space-between; color:#fff; overflow:hidden; background:#102e59; }
          .lms-brand-photo { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:.28; }
          .lms-brand-shade { position:absolute; inset:0; background:linear-gradient(145deg,rgba(5,24,58,.96),rgba(16,73,129,.82),rgba(36,25,95,.78)); }
          .lms-brand-content,.lms-brand-footer { position:relative; z-index:1; }
          .lms-logo { width:66px; height:66px; display:flex; align-items:center; justify-content:center; border-radius:20px; background:linear-gradient(135deg,#67e8f9,#60a5fa); color:#082f49; font-size:34px; box-shadow:0 10px 30px rgba(34,211,238,.25); }
          .lms-eyebrow { margin:25px 0 10px; color:#a5f3fc; font-size:12px; font-weight:800; letter-spacing:3px; text-transform:uppercase; }
          .lms-brand-title { margin:0; font-size:clamp(34px,4vw,48px); line-height:1.12; font-weight:800; }
          .lms-brand-title span { display:block; color:#67e8f9; }
          .lms-brand-copy { max-width:390px; margin-top:20px; color:#e0f2fe; font-size:16px; line-height:1.8; }
          .lms-brand-footer { padding:18px 20px; border:1px solid rgba(255,255,255,.25); border-radius:17px; background:rgba(255,255,255,.12); backdrop-filter:blur(8px); }
          .lms-brand-footer strong { display:block; margin-bottom:5px; font-size:16px; }
          .lms-brand-footer span { color:#dbeafe; font-size:13px; line-height:1.6; }
          .lms-form-panel { display:flex; align-items:center; justify-content:center; padding:48px 44px; background:linear-gradient(145deg,#fff,#f1f7ff); }
          .lms-form-inner { width:100%; max-width:390px; }
          .lms-mobile-brand { display:none; align-items:center; gap:12px; margin-bottom:30px; }
          .lms-mobile-brand .lms-logo { width:48px; height:48px; border-radius:14px; font-size:25px; }
          .lms-mobile-brand strong { display:block; color:#102a56; font-size:17px; }
          .lms-mobile-brand small { color:#2563eb; font-weight:700; letter-spacing:2px; }
          .lms-form-eyebrow { margin:0 0 8px; color:#2563eb; font-size:12px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase; }
          .lms-form-title { margin:0; color:#10213f; font-size:34px; font-weight:800; }
          .lms-form-copy { margin:10px 0 28px; color:#64748b; font-size:15px; line-height:1.6; }
          .lms-choice { width:100%; display:flex; align-items:center; gap:16px; padding:19px; margin:14px 0; border:1px solid #dbe5f1; border-radius:18px; background:#fff; text-align:left; cursor:pointer; transition:.2s ease; box-shadow:0 5px 15px rgba(15,23,42,.04); }
          .lms-choice:hover { transform:translateY(-3px); border-color:#93c5fd; box-shadow:0 14px 28px rgba(37,99,235,.13); }
          .lms-choice-icon { width:56px; height:56px; flex-shrink:0; display:flex; align-items:center; justify-content:center; border-radius:16px; font-size:29px; }
          .lms-choice-icon.admin { background:#ede9fe; }
          .lms-choice-icon.user { background:#cffafe; }
          .lms-choice-text { flex:1; }
          .lms-choice-text strong { display:block; color:#172554; font-size:17px; }
          .lms-choice-text small { display:block; margin-top:5px; color:#64748b; font-size:13px; }
          .lms-arrow { color:#2563eb; font-size:28px; }
          .lms-back { margin:0 0 25px; padding:0; border:0; background:transparent; color:#2563eb; font-size:14px; font-weight:700; cursor:pointer; }
          .lms-role-icon { width:58px; height:58px; display:flex; align-items:center; justify-content:center; margin-bottom:18px; border-radius:17px; font-size:30px; }
          .lms-role-icon.admin { background:#ede9fe; }
          .lms-role-icon.user { background:#cffafe; }
          .lms-field { margin:18px 0; }
          .lms-field label { display:block; margin-bottom:8px; color:#334155; font-size:14px; font-weight:700; }
          .lms-field input { width:100%; padding:14px 15px; border:1px solid #cbd5e1; border-radius:12px; outline:none; background:#fff; color:#0f172a; font-size:15px; }
          .lms-field input:focus { border-color:#3b82f6; box-shadow:0 0 0 4px rgba(59,130,246,.13); }
          .lms-submit { width:100%; margin-top:8px; padding:15px; border:0; border-radius:12px; color:white; font-size:15px; font-weight:800; cursor:pointer; background:linear-gradient(100deg,#2563eb,#0891b2); box-shadow:0 10px 22px rgba(37,99,235,.2); transition:.2s; }
          .lms-submit.admin { background:linear-gradient(100deg,#6d28d9,#4f46e5); }
          .lms-submit:hover { transform:translateY(-2px); filter:brightness(1.06); }
          .lms-caption { margin-top:26px; color:#94a3b8; font-size:12px; text-align:center; }
          @media(max-width:760px) { .lms-login-shell { grid-template-columns:1fr; min-height:0; max-width:520px; } .lms-brand-panel { display:none; } .lms-form-panel { padding:35px 25px; } .lms-mobile-brand { display:flex; } .lms-form-title { font-size:30px; } }
          @media(max-width:420px) { .lms-login-page { padding:14px; } .lms-form-panel { padding:28px 19px; } .lms-choice { padding:14px; gap:11px; } .lms-choice-icon { width:48px; height:48px; font-size:25px; } }
        `}</style>

        <div className="lms-login-shell">
          <section className="lms-brand-panel">
            <img
              className="lms-brand-photo"
              src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=85"
              alt="Modern laboratory"
            />
            <div className="lms-brand-shade" />
            <div className="lms-brand-content">
              <div className="lms-logo">🧪</div>
              <p className="lms-eyebrow">Smart Campus Solution</p>
              <h1 className="lms-brand-title">
                Lab Management <span>System</span>
              </h1>
              <p className="lms-brand-copy">
                Explore laboratories, manage schedules and book practical
                sessions through one simple campus platform.
              </p>
            </div>
            <div className="lms-brand-footer">
              <strong>Everything in one place.</strong>
              <span>
                Easy access&nbsp; · &nbsp;Organized schedules&nbsp; ·
                &nbsp;Simple bookings
              </span>
            </div>
          </section>

          <section className="lms-form-panel">
            <div className="lms-form-inner">
              <div className="lms-mobile-brand">
                <div className="lms-logo">🧪</div>
                <div>
                  <strong>Lab Management</strong>
                  <small>SYSTEM</small>
                </div>
              </div>

              {!loginPage ? (
                <>
                  <p className="lms-form-eyebrow">Welcome</p>
                  <h2 className="lms-form-title">Get started</h2>
                  <p className="lms-form-copy">
                    Choose how you want to access the system.
                  </p>

                  <button
                    className="lms-choice"
                    onClick={() => setLoginPage("admin")}
                  >
                    <span className="lms-choice-icon admin">🛡️</span>
                    <span className="lms-choice-text">
                      <strong>Admin Login</strong>
                      <small>Manage laboratories and view all bookings</small>
                    </span>
                    <span className="lms-arrow">›</span>
                  </button>

                  <button
                    className="lms-choice"
                    onClick={() => setLoginPage("user")}
                  >
                    <span className="lms-choice-icon user">🎓</span>
                    <span className="lms-choice-text">
                      <strong>User Login</strong>
                      <small>Explore laboratories and book time slots</small>
                    </span>
                    <span className="lms-arrow">›</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="lms-back"
                    onClick={() => {
                      setLoginPage(null);
                      setUsername("");
                      setPassword("");
                    }}
                  >
                    ← Back to login options
                  </button>
                  <div
                    className={`lms-role-icon ${isAdmin ? "admin" : "user"}`}
                  >
                    {isAdmin ? "🛡️" : "🎓"}
                  </div>
                  <p className="lms-form-eyebrow">Secure access</p>
                  <h2 className="lms-form-title">
                    {isAdmin ? "Admin Login" : "User Login"}
                  </h2>
                  <p className="lms-form-copy">
                    Enter your credentials to continue.
                  </p>

                  <div className="lms-field">
                    <label htmlFor="lms-username">Username</label>
                    <input
                      id="lms-username"
                      placeholder="Enter your username"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                  <div className="lms-field">
                    <label htmlFor="lms-password">Password</label>
                    <input
                      id="lms-password"
                      type="password"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleLogin();
                      }}
                    />
                  </div>
                  <button
                    className={`lms-submit ${isAdmin ? "admin" : ""}`}
                    onClick={handleLogin}
                  >
                    Sign in as {isAdmin ? "Admin" : "User"} →
                  </button>
                  <p className="lms-caption">
                    Lab Management System · Campus access portal
                  </p>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ADMIN DASHBOARD
  if (user.role === "admin") {
    const totalLabs = labs.length;
    const totalBookings = bookings.length;
    const confirmedBookings = bookings.filter(
      (booking) => booking.status === "Confirmed",
    ).length;

    const adminNavItems = [
      { id: "home", label: "Home", icon: "🏠" },
      { id: "laboratories", label: "All Laboratories", icon: "🏫" },
      { id: "addLab", label: "Add Laboratory", icon: "➕" },
      { id: "bookings", label: "All Bookings", icon: "📋" },
    ];

    return (
      <div className="min-h-screen bg-slate-100 text-slate-800 md:flex">
        <style>{`
          .admin-sidebar { background:linear-gradient(180deg,#101d3b,#172d56); }
          .admin-nav-btn { width:100%; display:flex; align-items:center; gap:12px; padding:13px 15px; margin:5px 0; border:0; border-radius:11px; color:#dbeafe; background:transparent; text-align:left; cursor:pointer; transition:.2s; }
          .admin-nav-btn:hover { background:rgba(255,255,255,.10); }
          .admin-nav-btn.active { color:#fff; background:linear-gradient(100deg,#2563eb,#4f46e5); box-shadow:0 8px 20px rgba(37,99,235,.25); }
          .admin-stat-card { background:#fff; border:1px solid #e2e8f0; border-radius:17px; padding:22px; box-shadow:0 5px 18px rgba(15,23,42,.04); }
          .admin-panel { background:#fff; border:1px solid #e2e8f0; border-radius:17px; padding:24px; box-shadow:0 5px 18px rgba(15,23,42,.04); }
          .admin-input { width:100%; padding:12px 14px; margin:7px 0 16px; border:1px solid #cbd5e1; border-radius:10px; color:#0f172a; background:#fff; outline:none; }
          .admin-input:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,.12); }
          .admin-primary-btn { padding:11px 18px; border:0; border-radius:10px; color:#fff; font-weight:700; background:linear-gradient(100deg,#2563eb,#4f46e5); cursor:pointer; }
          .admin-table th { padding:14px; color:#475569; background:#f1f5f9; font-size:13px; text-align:left; white-space:nowrap; }
          .admin-table td { padding:14px; border-top:1px solid #e2e8f0; font-size:14px; }
          @media(max-width:767px) { .admin-sidebar { width:100%; } }
        `}</style>

        <aside className="admin-sidebar w-full md:w-64 md:min-h-screen md:fixed md:left-0 md:top-0 p-5 text-white">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-300 text-2xl text-slate-900">
              🧪
            </div>
            <div>
              <h1 className="text-lg font-bold">Lab Management</h1>
              <p className="text-xs tracking-widest text-blue-200">
                ADMIN PORTAL
              </p>
            </div>
          </div>

          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-blue-200">
            Menu
          </p>
          {adminNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setAdminPage(item.id)}
              className={`admin-nav-btn ${adminPage === item.id ? "active" : ""}`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-semibold">{item.label}</span>
            </button>
          ))}

          <div className="mt-8 border-t border-white/15 pt-5">
            <p className="mb-3 px-3 text-sm text-blue-100">
              Signed in as Admin
            </p>
            <button
              onClick={handleLogout}
              className="w-full rounded-xl bg-red-500 px-4 py-3 font-semibold text-white hover:bg-red-600"
            >
              ↪ Logout
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 md:ml-64 md:p-8">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                ADMINISTRATION
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                {adminNavItems.find((item) => item.id === adminPage)?.label ||
                  "Dashboard"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage laboratories and monitor bookings.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm">
              🛡️ Administrator
            </div>
          </header>

          {adminPage === "home" && (
            <div>
              <div className="mb-7 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-7 text-white shadow-lg">
                <p className="text-sm font-semibold text-blue-100">
                  WELCOME BACK
                </p>
                <h3 className="mt-2 text-2xl font-bold">Admin Dashboard</h3>
                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  View your laboratory system at a glance and use the menu to
                  manage each section separately.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <div className="admin-stat-card">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-500">
                      Total Laboratories
                    </p>
                    <span className="text-3xl">🏫</span>
                  </div>
                  <p className="mt-4 text-4xl font-bold text-slate-900">
                    {totalLabs}
                  </p>
                  <button
                    onClick={() => setAdminPage("laboratories")}
                    className="mt-4 text-sm font-semibold text-blue-600"
                  >
                    View laboratories →
                  </button>
                </div>
                <div className="admin-stat-card">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-500">
                      Total Bookings
                    </p>
                    <span className="text-3xl">📋</span>
                  </div>
                  <p className="mt-4 text-4xl font-bold text-slate-900">
                    {totalBookings}
                  </p>
                  <button
                    onClick={() => setAdminPage("bookings")}
                    className="mt-4 text-sm font-semibold text-blue-600"
                  >
                    View bookings →
                  </button>
                </div>
                <div className="admin-stat-card">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-500">
                      Confirmed Bookings
                    </p>
                    <span className="text-3xl">✅</span>
                  </div>
                  <p className="mt-4 text-4xl font-bold text-slate-900">
                    {confirmedBookings}
                  </p>
                  <button
                    onClick={() => setAdminPage("bookings")}
                    className="mt-4 text-sm font-semibold text-blue-600"
                  >
                    View details →
                  </button>
                </div>
              </div>

              <div className="admin-panel mt-7">
                <h3 className="text-lg font-bold text-slate-900">
                  Quick Actions
                </h3>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() => setAdminPage("addLab")}
                    className="admin-primary-btn"
                  >
                    ＋ Add Laboratory
                  </button>
                  <button
                    onClick={() => setAdminPage("laboratories")}
                    className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
                  >
                    View Laboratories
                  </button>
                  <button
                    onClick={() => setAdminPage("bookings")}
                    className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
                  >
                    View All Bookings
                  </button>
                </div>
              </div>
            </div>
          )}

          {adminPage === "laboratories" && (
            <section>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-slate-500">
                  All laboratories registered in the system.
                </p>
                <button
                  onClick={() => setAdminPage("addLab")}
                  className="admin-primary-btn"
                >
                  ＋ Add Laboratory
                </button>
              </div>
              {labs.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {labs.map((lab) => (
                    <div
                      key={lab.labId ?? lab.id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                        🏫
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {lab.name}
                      </h3>
                      <p className="mt-2 text-sm text-slate-500">
                        📍 {lab.location}
                      </p>
                      <div className="mt-4 border-t border-slate-100 pt-4">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                          Time Slots
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {(lab.slots || []).map((slot) => (
                            <span
                              key={slot}
                              className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                            >
                              {slot}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="admin-panel text-center text-slate-500">
                  No laboratories available yet.
                </div>
              )}
            </section>
          )}

          {adminPage === "addLab" && (
            <section className="admin-panel max-w-2xl">
              <div className="mb-6">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                  ➕
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Add New Laboratory
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the laboratory details and available time slots.
                </p>
              </div>
              <label className="text-sm font-semibold text-slate-700">
                Laboratory Name
              </label>
              <input
                className="admin-input"
                placeholder="Enter laboratory name"
                value={labName}
                onChange={(e) => setLabName(e.target.value)}
              />
              <label className="text-sm font-semibold text-slate-700">
                Location
              </label>
              <input
                className="admin-input"
                placeholder="Enter laboratory location"
                value={labLocation}
                onChange={(e) => setLabLocation(e.target.value)}
              />
              <label className="text-sm font-semibold text-slate-700">
                Time Slots
              </label>
              <input
                className="admin-input"
                placeholder="Example: 9-11, 11-1, 2-4"
                value={labSlots}
                onChange={(e) => setLabSlots(e.target.value)}
              />
              <p className="-mt-2 mb-5 text-xs text-slate-500">
                Separate each time slot with a comma.
              </p>
              <div className="flex flex-wrap gap-3">
                <button onClick={handleAddLab} className="admin-primary-btn">
                  Save Laboratory
                </button>
                <button
                  onClick={() => setAdminPage("laboratories")}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
                >
                  Cancel
                </button>
              </div>
            </section>
          )}

          {adminPage === "bookings" && (
            <section className="admin-panel">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    All Laboratory Bookings
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Booking records submitted by users.
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
                  {totalBookings} bookings
                </span>
              </div>
              {bookings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="admin-table w-full min-w-[700px] border-collapse">
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>User</th>
                        <th>Laboratory</th>
                        <th>Date</th>
                        <th>Time Slot</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking, index) => (
                        <tr key={booking.bookingId ?? booking.id ?? index}>
                          <td className="font-semibold text-slate-700">
                            {booking.bookingId ?? booking.id ?? "—"}
                          </td>
                          <td>
                            {booking.username ||
                              booking.userName ||
                              booking.userId ||
                              "—"}
                          </td>
                          <td>{booking.labName || booking.name || "—"}</td>
                          <td>{booking.bookingDate || booking.date || "—"}</td>
                          <td>{booking.slot || "—"}</td>
                          <td>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${booking.status === "Confirmed" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}
                            >
                              {booking.status || "—"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-10 text-center text-slate-500">
                  No bookings available.
                </p>
              )}
            </section>
          )}
        </main>
      </div>
    );
  }

  // USER DASHBOARD
  const userNavItems = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "laboratories", label: "Available Labs", icon: "🏫" },
    { id: "bookLab", label: "Book a Lab", icon: "📅" },
    { id: "myBookings", label: "My Bookings", icon: "📋" },
  ];

  const confirmedUserBookings = bookings.filter(
    (booking) => booking.status === "Confirmed",
  ).length;

  const selectedLabData = labs.find(
    (lab) => Number(lab.labId ?? lab.id) === Number(selectedLab),
  );

  return (
    <div className="user-dashboard">
      <style>{`
        .user-dashboard { min-height:100vh; display:flex; background:#f4f7fc; color:#172554; font-family:Arial,sans-serif; }
        .user-sidebar { width:260px; flex-shrink:0; min-height:100vh; padding:25px 18px; color:white; background:linear-gradient(180deg,#102e59,#174b83 65%,#1e3a8a); }
        .user-nav-btn { width:100%; display:flex; align-items:center; gap:13px; padding:14px 15px; margin:7px 0; border:0; border-radius:12px; color:#dbeafe; background:transparent; text-align:left; cursor:pointer; transition:.2s; }
        .user-nav-btn:hover,.user-nav-btn.active { color:#fff; background:rgba(255,255,255,.17); }
        .user-panel { padding:23px; border:1px solid #e2e8f0; border-radius:18px; background:#fff; box-shadow:0 5px 18px rgba(15,23,42,.045); }
        .user-stat-card { padding:22px; border:1px solid #e2e8f0; border-radius:17px; background:#fff; box-shadow:0 5px 18px rgba(15,23,42,.045); }
        .user-primary-btn { padding:11px 18px; border:0; border-radius:10px; color:#fff; font-weight:700; background:linear-gradient(100deg,#2563eb,#0891b2); cursor:pointer; }
        .user-input { width:100%; margin:8px 0 19px; padding:13px 14px; border:1px solid #cbd5e1; border-radius:10px; outline:none; background:#fff; color:#0f172a; }
        .user-input:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,.12); }
        @media(max-width:767px) { .user-dashboard { display:block; } .user-sidebar { width:100%; min-height:auto; } .user-main { margin-left:0!important; } }
      `}</style>

      <aside className="user-sidebar">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-300 text-2xl text-slate-900">
            🧪
          </div>
          <div>
            <h1 className="text-lg font-bold">Lab Management</h1>
            <p className="text-xs tracking-widest text-blue-200">USER PORTAL</p>
          </div>
        </div>

        <p className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-blue-200">
          Menu
        </p>
        {userNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setUserPage(item.id)}
            className={`user-nav-btn ${userPage === item.id ? "active" : ""}`}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-semibold">{item.label}</span>
          </button>
        ))}

        <div className="mt-8 border-t border-white/15 pt-5">
          <p className="mb-3 px-3 text-sm text-blue-100">
            Signed in as {user.username || "User"}
          </p>
          <button
            onClick={handleLogout}
            className="w-full rounded-xl bg-red-500 px-4 py-3 font-semibold text-white hover:bg-red-600"
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="user-main min-w-0 flex-1 p-5 md:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-blue-600">USER PORTAL</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
              {userNavItems.find((item) => item.id === userPage)?.label ||
                "Dashboard"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Explore laboratories and manage your bookings.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
            👤 {user.username || "User"}
          </div>
        </header>

        {userPage === "home" && (
          <section>
            <div className="mb-7 rounded-2xl bg-gradient-to-r from-blue-700 to-cyan-700 p-7 text-white shadow-lg">
              <p className="text-sm font-semibold text-blue-100">
                WELCOME BACK
              </p>
              <h3 className="mt-2 text-2xl font-bold">User Dashboard</h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                Find a laboratory, choose a suitable time slot and keep track of
                your bookings.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <div className="user-stat-card">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-500">
                    Available Laboratories
                  </p>
                  <span className="text-3xl">🏫</span>
                </div>
                <p className="mt-4 text-4xl font-bold text-slate-900">
                  {labs.length}
                </p>
                <button
                  onClick={() => setUserPage("laboratories")}
                  className="mt-4 text-sm font-semibold text-blue-600"
                >
                  Explore labs →
                </button>
              </div>
              <div className="user-stat-card">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-500">My Bookings</p>
                  <span className="text-3xl">📋</span>
                </div>
                <p className="mt-4 text-4xl font-bold text-slate-900">
                  {bookings.length}
                </p>
                <button
                  onClick={() => setUserPage("myBookings")}
                  className="mt-4 text-sm font-semibold text-blue-600"
                >
                  View bookings →
                </button>
              </div>
              <div className="user-stat-card">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-500">
                    Confirmed Bookings
                  </p>
                  <span className="text-3xl">✅</span>
                </div>
                <p className="mt-4 text-4xl font-bold text-slate-900">
                  {confirmedUserBookings}
                </p>
                <button
                  onClick={() => setUserPage("myBookings")}
                  className="mt-4 text-sm font-semibold text-blue-600"
                >
                  View details →
                </button>
              </div>
            </div>

            <div className="user-panel mt-7">
              <h3 className="text-lg font-bold text-slate-900">
                Quick Actions
              </h3>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={() => setUserPage("bookLab")}
                  className="user-primary-btn"
                >
                  ＋ Book a Laboratory
                </button>
                <button
                  onClick={() => setUserPage("laboratories")}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
                >
                  View Available Labs
                </button>
                <button
                  onClick={() => setUserPage("myBookings")}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
                >
                  My Bookings
                </button>
              </div>
            </div>
          </section>
        )}

        {userPage === "laboratories" && (
          <section>
            <p className="mb-5 text-slate-500">
              Browse the laboratories and their available time slots.
            </p>
            {labs.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {labs.map((lab) => (
                  <div
                    key={lab.labId ?? lab.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                      🏫
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {lab.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      📍 {lab.location}
                    </p>
                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Available Time Slots
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(lab.slots || []).map((slot) => (
                          <span
                            key={slot}
                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                          >
                            {slot}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedLab(String(lab.labId ?? lab.id));
                        setSelectedSlot("");
                        setUserPage("bookLab");
                      }}
                      className="user-primary-btn mt-5 w-full"
                    >
                      Book this Lab
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="user-panel text-center text-slate-500">
                No laboratories are available right now.
              </div>
            )}
          </section>
        )}

        {userPage === "bookLab" && (
          <section className="user-panel max-w-2xl">
            <div className="mb-6">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                📅
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Book a Laboratory
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Select a laboratory, time slot and date for your booking.
              </p>
            </div>

            <label className="text-sm font-semibold text-slate-700">
              Select Laboratory
            </label>
            <select
              className="user-input"
              value={selectedLab}
              onChange={(e) => {
                setSelectedLab(e.target.value);
                setSelectedSlot("");
              }}
            >
              <option value="">Select Laboratory</option>
              {labs.map((lab) => (
                <option key={lab.labId ?? lab.id} value={lab.labId ?? lab.id}>
                  {lab.name}
                </option>
              ))}
            </select>

            <label className="text-sm font-semibold text-slate-700">
              Select Time Slot
            </label>
            <select
              className="user-input"
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              disabled={!selectedLab}
            >
              <option value="">Select Time Slot</option>
              {(selectedLabData?.slots || []).map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>

            <label className="text-sm font-semibold text-slate-700">
              Select Booking Date
            </label>
            <input
              type="date"
              className="user-input"
              value={bookingDate}
              min={minBookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
            />

            <div className="flex flex-wrap gap-3">
              <button onClick={handleBooking} className="user-primary-btn">
                Confirm Booking
              </button>
              <button
                onClick={() => setUserPage("laboratories")}
                className="rounded-xl border border-slate-300 px-4 py-2 font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>
          </section>
        )}

        {userPage === "myBookings" && (
          <section>
            <div className="user-panel">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    My Laboratory Bookings
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    View and manage the laboratories you have booked.
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700">
                  {bookings.length} bookings
                </span>
              </div>

              {bookings.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {bookings.map((booking, index) => (
                    <div
                      key={booking.bookingId ?? booking.id ?? index}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Booking #
                          {booking.bookingId ?? booking.id ?? index + 1}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${booking.status === "Confirmed" ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-600"}`}
                        >
                          {booking.status || "Pending"}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {booking.labName || booking.name || "Laboratory"}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600">
                        📍 {booking.location || "Location not available"}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        📅 Date:{" "}
                        {booking.bookingDate || booking.date || "Not available"}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        ⏰ Slot: {booking.slot || "Not available"}
                      </p>
                      {booking.status === "Confirmed" && (
                        <button
                          onClick={() =>
                            handleCancelBooking(booking.bookingId ?? booking.id)
                          }
                          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center text-slate-500">
                  <p className="text-4xl">📋</p>
                  <p className="mt-3 font-semibold">
                    You have no bookings yet.
                  </p>
                  <button
                    onClick={() => setUserPage("bookLab")}
                    className="user-primary-btn mt-4"
                  >
                    Book a Laboratory
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
