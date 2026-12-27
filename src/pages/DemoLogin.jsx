import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { BookOpenCheck, Check, GraduationCap, ShieldCheck, UsersRound } from "lucide-react"
import { useAttendance } from "../attendance/useAttendance"

const roles = [
  { id: "student", label: "Student", description: "View your attendance and request corrections", icon: GraduationCap },
  { id: "teacher", label: "Teacher", description: "Take class attendance and review requests", icon: UsersRound },
  { id: "admin", label: "Administrator", description: "Manage users, courses, and records", icon: ShieldCheck },
]

export default function DemoLogin() {
  const { data, signIn } = useAttendance()
  const [role, setRole] = useState("student")
  const [userId, setUserId] = useState("s1")
  const navigate = useNavigate()
  const users = useMemo(() => data.users.filter((user) => user.role === role), [data.users, role])
  const chooseRole = (nextRole) => {
    setRole(nextRole)
    const first = data.users.find((user) => user.role === nextRole)
    setUserId(first?.id || "")
  }
  const submit = (event) => {
    event.preventDefault()
    if (!userId) return
    signIn(userId)
    navigate(`/${role}/overview`)
  }

  return <main className="login-screen"><section className="login-card" aria-labelledby="login-title">
    <div className="brand"><span className="brand-mark"><BookOpenCheck size={20} /></span><span>UET Attendance Management<small>Version B · University of Engineering and Technology</small></span></div>
    <h1 id="login-title">Welcome to attendance</h1><p>Choose your role, then select your account to continue.</p>
    <div className="role-picker" role="group" aria-label="Choose a demo role">{roles.map((item) => { const Icon = item.icon; return <button className={`role-option ${role === item.id ? "selected" : ""}`} type="button" key={item.id} onClick={() => chooseRole(item.id)} aria-pressed={role === item.id}><span className="role-icon"><Icon size={26} aria-hidden="true" /></span><strong>{item.label}</strong><span>{item.description}</span></button> })}</div>
    <form onSubmit={submit}><div className="field"><span>Sample account</span><div className="login-user-list">{users.length ? users.map((user) => <button type="button" key={user.id} className={`login-user ${userId === user.id ? "selected" : ""}`} onClick={() => setUserId(user.id)} aria-pressed={userId === user.id}><span><strong>{user.name}</strong><small>{user.email}</small></span>{userId === user.id && <Check className="check" size={17} />}</button>) : <div className="notice">No demo accounts are available for this role.</div>}</div></div>
      <button className="button" type="submit" disabled={!userId} style={{ width: "100%" }}>Continue as {roles.find((item) => item.id === role)?.label}</button>
    </form>
    <div className="login-note">Demo only · No password or backend · Changes are stored in this browser</div>
  </section></main>
}
