import { useState } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { useAttendance } from "./useAttendance"
import { ResetButton } from "../components/attendance/Shared"

const navigation = {
  student: [{ label: "Correction requests", to: "corrections" }, { label: "Overview", to: "overview" }, { label: "Attendance history", to: "history" }],
  teacher: [{ label: "Course report", to: "report" }, { label: "Mark attendance", to: "overview" }, { label: "Correction requests", to: "requests" }],
  admin: [{ label: "Attendance records", to: "records" }, { label: "Audit log", to: "audit" }, { label: "Users & courses", to: "manage" }, { label: "Overview", to: "overview" }, { label: "Low attendance", to: "low-attendance" }],
}

export default function DashboardLayout() {
  const { currentUser, signOut, resetDemo, storageError, setStorageError } = useAttendance()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const role = currentUser?.role || "student"
  const handleSignOut = () => { signOut(); navigate("/login") }

  return <div className="app-shell"><a className="skip-link" href="#main-content">Skip to main content</a><header className="topbar"><div className="topbar-inner">
    <NavLink to={`/${role}/overview`} className="brand"><span>UET Attendance Management<small>Version A · University of Engineering and Technology</small></span></NavLink>
    <button type="button" className="menu-toggle" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? "Close menu" : "Menu"}</button>
    <nav id="main-navigation" className={`top-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">{navigation[role].map((item) => <NavLink key={item.to} to={`/${role}/${item.to}`} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "active" : ""}><span>{item.label}</span></NavLink>)}</nav>
    <div className="user-tools"><span className="user-name">{currentUser?.name}</span><span className="user-role">{role.charAt(0).toUpperCase() + role.slice(1)}</span><button type="button" className="button button-quiet button-small" onClick={handleSignOut} aria-label="Sign out"><span className="signout-text">Sign out</span></button></div>
  </div></header>
  <main className="page-wrap" id="main-content" tabIndex={-1}>{storageError && <div className="notice notice-error" role="alert">{storageError} <button type="button" className="button button-quiet button-small" onClick={() => setStorageError("")}>Dismiss</button></div>}<Outlet /></main>
  <div className="footer-note">Demo workspace · Data is saved locally in this browser <span className="reset-holder"><ResetButton onReset={resetDemo} /></span></div>
  </div>
}
