import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Subjects from "./pages/Subjects";
import Sections from "./pages/Sections";
import Enrollments from "./pages/Enrollments";
import Profile from "./pages/Profile";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/students", label: "Students" },
  { to: "/subjects", label: "Subjects" },
  { to: "/sections", label: "Sections" },
  { to: "/enrollments", label: "Enrollments" },
  { to: "/profile", label: "Profile" },
];

function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const current = navItems.find((n) =>
    n.to === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(n.to)
  );

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#f5f5f0", fontFamily: "'Inter', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lora:wght@500;600&family=Inter:wght@400;500;600&display=swap');
      `}</style>

      {/* HEADER (RESPONSIVE FIXED) */}
      <header
        style={{ background: "#ffffff", borderBottom: "1px solid #ddd8d0" }}
        className="
          px-4
          sm:px-6
          md:px-8
          py-4
          flex
          items-center
          justify-between
          gap-3
        "
      >
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden"
            style={{ color: "#6b6560" }}
          >
            <svg
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                d="M3 12h18M3 6h18M3 18h18"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <span
            style={{
              fontFamily: "'Lora', serif",
              fontSize: "1.05rem",
              fontWeight: 600,
            }}
          >
            Enrollment System
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span
            className="hidden sm:block"
            style={{ fontSize: "0.8rem", color: "#8c8680" }}
          >
            {new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>

          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {mobileOpen && (
          <div
            className="fixed inset-0 z-20 bg-black bg-opacity-20 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* SIDEBAR (WIDTH FIXED) */}
        <aside
          style={{ background: "#ffffff", borderRight: "1px solid #ddd8d0" }}
          className={`
            fixed top-0 left-0 h-full z-30
            w-64 sm:w-72 md:w-52
            pt-20 px-5 pb-8 flex flex-col
            transition-transform duration-200
            ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
            md:translate-x-0 md:static md:z-auto md:pt-8
          `}
        >
          <p
            style={{
              fontSize: "0.7rem",
              fontWeight: 600,
              color: "#a09890",
              marginBottom: "0.6rem",
            }}
          >
            Navigation
          </p>

          <nav className="flex flex-col gap-1">
            {navItems.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setMobileOpen(false)}
                style={({ isActive }) => ({
                  padding: "0.5rem 0.75rem",
                  borderRadius: "0.375rem",
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? "#1a1814" : "#6b6560",
                  background: isActive ? "#eeebe6" : "transparent",
                  textDecoration: "none",
                })}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* MAIN (PADDING FIXED) */}
        <main className="flex-1 px-4 py-6 sm:px-6 md:px-10">
          <h2 style={{ marginBottom: "2rem", fontSize: "1.5rem" }}>
            {current?.label ?? ""}
          </h2>

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/sections" element={<Sections />} />
            <Route path="/enrollments" element={<Enrollments />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* PROTECTED */}
        <Route path="/*" element={<Layout />} />
      </Routes>
    </BrowserRouter>
  );
}