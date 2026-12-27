import { NavLink, Outlet, useNavigate } from "react-router-dom"
import { BookOpenCheck, LogOut } from "lucide-react"
import { useAttendance } from "./useAttendance"
import { ResetButton } from "../components/attendance/Shared"

const navigation = {
  student: [{ label: "Overview", to: "overview" }, { label: "Attendance history", to: "history" }, { label: "Corrections", to: "corrections" }],
  teacher: [{ label: "Mark attendance", to: "overview" }, { label: "Requests", to: "requests" }, { label: "Course report", to: "report" }],
  admin: [{ label: "Overview", to: "overview" }, { label: "Users & courses", to: "manage" }, { label: "Attendance records", to: "records" }, { label: "Low attendance", to: "low-attendance" }, { label: "Audit log", to: "audit" }],
}

export default function DashboardLayout() {
  const { currentUser, signOut, resetDemo, storageError, setStorageError } = useAttendance()
  const navigate = useNavigate()
  const role = currentUser?.role || "student"
  const initials = currentUser?.name?.split(" ").map((part) => part[0]).join("").slice(0, 2) || "?"
  const handleSignOut = () => { signOut(); navigate("/login") }

  return <div className="app-shell"><header className="topbar"><div className="topbar-inner">
    <NavLink to={`/${role}/overview`} className="brand"><span className="brand-mark"><BookOpenCheck size={18} /></span><span>Northstar<small>Attendance management</small></span></NavLink>
    <nav className="top-nav" aria-label="Main navigation">{navigation[role].map((item) => <NavLink key={item.to} to={`/${role}/${item.to}`} className={({ isActive }) => isActive ? "active" : ""}>{item.label}</NavLink>)}</nav>
    <div className="user-tools"><span className="avatar" aria-hidden="true">{initials}</span><span><span className="user-name">{currentUser?.name}</span><span className="user-role">{role.charAt(0).toUpperCase() + role.slice(1)}</span></span><button type="button" className="button button-quiet button-small" onClick={handleSignOut} aria-label="Sign out"><LogOut size={16} /><span className="signout-text">Sign out</span></button></div>
  </div></header>
  <main className="page-wrap">{storageError && <div className="notice notice-error" role="alert">{storageError} <button type="button" className="button button-quiet button-small" onClick={() => setStorageError("")}>Dismiss</button></div>}<Outlet /></main>
  <div className="footer-note">Demo workspace · Data is saved locally in this browser <span className="reset-holder"><ResetButton onReset={resetDemo} /></span></div>
  </div>
}
