import { useState } from "react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { BookOpenCheck, CalendarCheck2, ClipboardList, FileBarChart2, GraduationCap, History, LogOut, Menu, ShieldCheck, UsersRound, X } from "lucide-react"
import { useAttendance } from "./useAttendance"
import { ResetButton } from "../components/attendance/Shared"

const navigation = {
  student: [{ label: "Overview", to: "overview", icon: GraduationCap }, { label: "Attendance history", to: "history", icon: History }, { label: "Correction requests", to: "corrections", icon: ClipboardList }],
  teacher: [{ label: "Mark attendance", to: "overview", icon: CalendarCheck2 }, { label: "Correction requests", to: "requests", icon: ClipboardList }, { label: "Course report", to: "report", icon: FileBarChart2 }],
  admin: [{ label: "Overview", to: "overview", icon: CalendarCheck2 }, { label: "Users & courses", to: "manage", icon: UsersRound }, { label: "Attendance records", to: "records", icon: History }, { label: "Low attendance", to: "low-attendance", icon: GraduationCap }, { label: "Audit log", to: "audit", icon: ShieldCheck }],
}

export default function DashboardLayout() {
  const { currentUser, signOut, resetDemo, storageError, setStorageError } = useAttendance()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const role = currentUser?.role || "student"
  const initials = currentUser?.name?.split(" ").map((part) => part[0]).join("").slice(0, 2) || "?"
  const handleSignOut = () => { signOut(); navigate("/login") }

  return <div className="app-shell"><a className="skip-link" href="#main-content">Skip to main content</a><header className="topbar"><div className="topbar-inner">
    <NavLink to={`/${role}/overview`} className="brand"><span className="brand-mark"><BookOpenCheck size={20} /></span><span>UET Attendance Management<small>Version B · University of Engineering and Technology</small></span></NavLink>
    <button type="button" className="menu-toggle" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen((open) => !open)}><span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>{menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}</button>
    <nav id="main-navigation" className={`top-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">{navigation[role].map((item) => { const Icon = item.icon; return <NavLink key={item.to} to={`/${role}/${item.to}`} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "active" : ""}><Icon size={18} aria-hidden="true" /><span>{item.label}</span></NavLink> })}</nav>
    <div className="user-tools"><span className="avatar" aria-hidden="true">{initials}</span><span><span className="user-name">{currentUser?.name}</span><span className="user-role">{role.charAt(0).toUpperCase() + role.slice(1)}</span></span><button type="button" className="button button-quiet button-small" onClick={handleSignOut} aria-label="Sign out"><LogOut size={18} /><span className="signout-text">Sign out</span></button></div>
  </div></header>
  <main className="page-wrap" id="main-content" tabIndex={-1}>{storageError && <div className="notice notice-error" role="alert">{storageError} <button type="button" className="button button-quiet button-small" onClick={() => setStorageError("")}>Dismiss</button></div>}<Outlet /></main>
  <div className="footer-note">Demo workspace · Data is saved locally in this browser <span className="reset-holder"><ResetButton onReset={resetDemo} /></span></div>
  </div>
}
