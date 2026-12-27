import { useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { useToast } from "../components/ToastContext"
import { BookOpen, UsersRound } from "lucide-react"
import { useAttendance } from "../attendance/useAttendance"
import { attendanceRate, formatDate, getCourse, getUser } from "../attendance/helpers"
import { EmptyState, ExportActions, MetricCard, PageHeading, Panel, SearchField, SelectField, StatusBadge, TextField } from "../components/attendance/Shared"

const recordColumns = [
  { label: "Date", value: (row) => formatDate(row.date) },
  { label: "Student", value: "student" },
  { label: "Student ID", value: "studentNumber" },
  { label: "Course", value: "course" },
  { label: "Course code", value: "code" },
  { label: "Status", value: "status" },
]
const lowColumns = [
  { label: "Student", value: "student" }, { label: "Student ID", value: "studentNumber" },
  { label: "Course", value: "course" }, { label: "Sessions", value: "sessions" },
  { label: "Attendance", value: (row) => `${row.rate}%` },
]
const auditColumns = [
  { label: "Timestamp", value: (row) => new Date(row.date).toLocaleString() },
  { label: "User", value: "actor" }, { label: "Action", value: "action" }, { label: "Details", value: "detail" },
]

function getRecordRows(data) {
  return data.records.map((record) => {
    const student = getUser(data, record.studentId)
    const course = getCourse(data, record.courseId)
    return { ...record, student: student?.name || "Removed user", studentNumber: student?.studentNumber || "—", course: course?.name || "Removed course", code: course?.code || "—" }
  }).sort((a, b) => b.date.localeCompare(a.date))
}

export function AdminOverview() {
  const { data } = useAttendance()
  const students = data.users.filter((user) => user.role === "student").length
  const chartData = data.courses.map((course) => ({ course: course.code, attendance: attendanceRate(data.records.filter((record) => record.courseId === course.id)) }))
  const lowCount = data.users.filter((user) => user.role === "student" && attendanceRate(data.records.filter((record) => record.studentId === user.id)) < 75).length
  return <><PageHeading eyebrow="Administrator workspace" title="Attendance overview" description="A live snapshot of the demo institution's activity." />
    <div className="metrics-grid"><MetricCard label="Students" value={students} detail={`${data.users.filter((user) => user.role === "teacher").length} teachers`} icon={UsersRound} /><MetricCard label="Courses" value={data.courses.length} detail="Active course rosters" icon={BookOpen} /><MetricCard label="Attendance rate" value={`${attendanceRate(data.records)}%`} detail="Across all recorded sessions" icon={UsersRound} /><MetricCard label="Below 75%" value={lowCount} detail="Students to follow up" icon={UsersRound} /></div>
    <div className="two-column"><Panel title="Attendance by course" description="Present and late records count as attended.">{chartData.length ? <div className="chart-box"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 10, right: 8, bottom: 0, left: -22 }}><CartesianGrid stroke="#e9edf2" vertical={false} /><XAxis dataKey="course" tickLine={false} axisLine={false} tick={{ fill: "#7a8798", fontSize: 12 }} /><YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: "#7a8798", fontSize: 11 }} tickFormatter={(value) => `${value}%`} /><Tooltip formatter={(value) => [`${value}%`, "Attendance"]} /><Bar dataKey="attendance" isAnimationActive={false} fill="#526f96" radius={[5, 5, 0, 0]} maxBarSize={48} /></BarChart></ResponsiveContainer></div> : <EmptyState title="No courses yet" />}</Panel>
      <Panel title="Latest changes" description="Most recent attendance activity.">{data.audit.slice(0, 5).length ? data.audit.slice(0, 5).map((entry) => <div className="audit-entry" key={entry.id}><span className="audit-dot" /><div><strong>{entry.action}</strong><p>{entry.detail}</p><small>{getUser(data, entry.actorId)?.name || "Former user"} · {new Date(entry.date).toLocaleString()}</small></div></div>) : <EmptyState title="No activity yet" />}</Panel></div>
  </>
}

export function AdminManage() {
  const { data, setData, currentUser } = useAttendance()
  const showToast = useToast()
  const [userName, setUserName] = useState("")
  const [userEmail, setUserEmail] = useState("")
  const [userRole, setUserRole] = useState("student")
  const [courseCode, setCourseCode] = useState("")
  const [courseName, setCourseName] = useState("")
  const [teacherId, setTeacherId] = useState(data.users.find((user) => user.role === "teacher")?.id || "")
  const [selectedStudents, setSelectedStudents] = useState([])
  const teachers = data.users.filter((user) => user.role === "teacher")
  const students = data.users.filter((user) => user.role === "student")
  const addUser = (event) => {
    event.preventDefault()
    const email = userEmail.trim().toLowerCase()
    if (data.users.some((user) => user.email.toLowerCase() === email)) { showToast("An account with that email already exists.", "warning"); return }
    const id = `${userRole === "student" ? "s" : "t"}-${Date.now()}`
    const user = { id, name: userName.trim(), email, role: userRole, ...(userRole === "student" ? { studentNumber: `ST-${String(Date.now()).slice(-4)}` } : {}), courseIds: [] }
    setData((current) => ({ ...current, users: [...current.users, user], audit: [{ id: `a-${Date.now()}`, date: new Date().toISOString(), actorId: currentUser.id, action: "Added user", detail: `${user.name} · ${user.role}` }, ...current.audit] }))
    setUserName(""); setUserEmail(""); showToast(`${user.name} was added.`)
  }
  const addCourse = (event) => {
    event.preventDefault()
    const code = courseCode.trim().toUpperCase()
    if (data.courses.some((course) => course.code.toLowerCase() === code.toLowerCase())) { showToast("That course code is already in use.", "warning"); return }
    const id = `c-${Date.now()}`
    const course = { id, code, name: courseName.trim(), teacherId, studentIds: selectedStudents }
    setData((current) => ({ ...current, courses: [...current.courses, course], users: current.users.map((user) => user.id === teacherId ? { ...user, courseIds: [...new Set([...user.courseIds, id])] } : user), audit: [{ id: `a-${Date.now()}`, date: new Date().toISOString(), actorId: currentUser.id, action: "Added course", detail: `${course.code} · ${course.name}` }, ...current.audit] }))
    setCourseCode(""); setCourseName(""); setSelectedStudents([]); showToast(`${course.code} was added.`)
  }
  const removeUser = (user) => {
    if (!window.confirm(`Remove ${user.name} and their related demo records?`)) return
    const ownedCourseIds = user.role === "teacher" ? data.courses.filter((course) => course.teacherId === user.id).map((course) => course.id) : []
    const removedCourseIds = new Set(ownedCourseIds)
    setData((current) => ({ ...current, users: current.users.filter((item) => item.id !== user.id).map((item) => ({ ...item, courseIds: item.courseIds.filter((id) => !removedCourseIds.has(id) && id !== user.id) })), courses: current.courses.filter((course) => !removedCourseIds.has(course.id)).map((course) => ({ ...course, studentIds: course.studentIds.filter((id) => id !== user.id) })), records: current.records.filter((record) => record.studentId !== user.id && !removedCourseIds.has(record.courseId)), requests: current.requests.filter((request) => request.studentId !== user.id && !removedCourseIds.has(request.courseId)), audit: [{ id: `a-${Date.now()}`, date: new Date().toISOString(), actorId: currentUser.id, action: "Removed user", detail: `${user.name} · ${user.role}` }, ...current.audit] }))
    showToast(`${user.name} and related demo records were removed.`, "danger", { label: "Undo", onClick: () => setData(data) })
  }
  const removeCourse = (course) => {
    if (!window.confirm(`Remove ${course.code} and its attendance records?`)) return
    setData((current) => ({ ...current, courses: current.courses.filter((item) => item.id !== course.id), users: current.users.map((user) => ({ ...user, courseIds: user.courseIds.filter((id) => id !== course.id) })), records: current.records.filter((record) => record.courseId !== course.id), requests: current.requests.filter((request) => request.courseId !== course.id), audit: [{ id: `a-${Date.now()}`, date: new Date().toISOString(), actorId: currentUser.id, action: "Removed course", detail: `${course.code} · ${course.name}` }, ...current.audit] }))
    showToast(`${course.code} and its records were removed.`, "danger", { label: "Undo", onClick: () => setData(data) })
  }
  const toggleStudent = (id) => setSelectedStudents((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])

  return <><PageHeading eyebrow="Administrator workspace" title="Users & courses" description="Manage demo accounts, instructors, class rosters, and courses." />
    <div className="two-column"><Panel title="Add a user" description="Create a sample student or teacher account."><form className="stack" onSubmit={addUser}><TextField id="new-user-name" label="Full name" value={userName} onChange={setUserName} required placeholder="e.g. Taylor Reed" /><TextField id="new-user-email" label="Email address" type="email" value={userEmail} onChange={setUserEmail} required placeholder="name@uet.edu" /><SelectField id="new-user-role" label="Role" value={userRole} onChange={setUserRole} options={[{ value: "student", label: "Student" }, { value: "teacher", label: "Teacher" }]} /><button type="submit" className="button">Add user</button></form></Panel>
      <Panel title="Add a course" description="Assign a teacher and optionally enroll students.">{teachers.length ? <form className="stack" onSubmit={addCourse}><div className="inline-form"><TextField id="course-code" label="Course code" value={courseCode} onChange={setCourseCode} required placeholder="e.g. ENG 210" /><TextField id="course-name" label="Course name" value={courseName} onChange={setCourseName} required placeholder="e.g. Writing Workshop" /></div><SelectField id="course-teacher" label="Teacher" value={teacherId} onChange={setTeacherId} options={teachers.map((teacher) => ({ value: teacher.id, label: teacher.name }))} /><fieldset className="student-picker"><legend>Enroll students (optional)</legend><div className="student-picker-list">{students.map((student) => <label key={student.id} className="check-option"><input type="checkbox" checked={selectedStudents.includes(student.id)} onChange={() => toggleStudent(student.id)} /><span>{student.name}</span></label>)}</div></fieldset><button type="submit" className="button">Add course</button></form> : <EmptyState title="Add a teacher first">A course needs an assigned teacher.</EmptyState>}</Panel></div>
    <Panel title="Users" description={`${data.users.length} accounts`}><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Courses</th><th>Action</th></tr></thead><tbody>{data.users.map((user) => <tr key={user.id}><td className="primary-cell">{user.name}<div className="secondary-cell">{user.studentNumber || user.id}</div></td><td>{user.email}</td><td><span className="role-tag">{user.role}</span></td><td>{user.role === "student" ? data.courses.filter((course) => course.studentIds.includes(user.id)).length : user.role === "teacher" ? data.courses.filter((course) => course.teacherId === user.id).length : "—"}</td><td>{user.id !== currentUser.id && user.role !== "admin" && <button type="button" className="button button-secondary button-small" onClick={() => removeUser(user)}>Remove</button>}</td></tr>)}</tbody></table></div></Panel>
    <Panel title="Courses" description={`${data.courses.length} courses`}><div className="table-wrap"><table><thead><tr><th>Course</th><th>Teacher</th><th>Students</th><th>Records</th><th>Action</th></tr></thead><tbody>{data.courses.map((course) => <tr key={course.id}><td className="primary-cell">{course.code}<div className="secondary-cell">{course.name}</div></td><td>{getUser(data, course.teacherId)?.name || "Unassigned"}</td><td>{course.studentIds.length}</td><td>{data.records.filter((record) => record.courseId === course.id).length}</td><td><button type="button" className="button button-secondary button-small" onClick={() => removeCourse(course)}>Remove</button></td></tr>)}</tbody></table></div></Panel>
  </>
}

export function AdminRecords() {
  const { data } = useAttendance()
  const rows = useMemo(() => getRecordRows(data), [data])
  const [query, setQuery] = useState("")
  const [courseId, setCourseId] = useState("all")
  const [status, setStatus] = useState("all")
  const [date, setDate] = useState("")
  const filtered = rows.filter((row) => (courseId === "all" || row.courseId === courseId) && (status === "all" || row.status === status) && (!date || row.date === date) && `${row.student} ${row.studentNumber} ${row.course} ${row.code}`.toLowerCase().includes(query.toLowerCase()))
  return <><PageHeading eyebrow="Administrator workspace" title="Attendance records" description="Search and filter every recorded class session." action={<ExportActions rows={filtered} columns={recordColumns} filename="all-attendance-records" />} /><Panel title="All records" description={`${filtered.length} matching records`}><div className="filters-row"><SearchField value={query} onChange={setQuery} placeholder="Search student or course…" /><SelectField id="record-course" label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...data.courses.map((course) => ({ value: course.id, label: `${course.code} · ${course.name}` }))]} /><SelectField id="record-status" label="Status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, ...["Present", "Absent", "Late"].map((value) => ({ value, label: value }))]} /><label className="field" htmlFor="record-date"><span>Date</span><input id="record-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label></div>
    {filtered.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Status</th><th>Updated by</th></tr></thead><tbody>{filtered.map((row) => <tr key={row.id}><td>{formatDate(row.date)}</td><td className="primary-cell">{row.student}<div className="secondary-cell">{row.studentNumber}</div></td><td>{row.code}<div className="secondary-cell">{row.course}</div></td><td><StatusBadge status={row.status} /></td><td>{getUser(data, row.updatedBy)?.name || "—"}</td></tr>)}</tbody></table></div> : <EmptyState title="No records match">Try a different search or filter.</EmptyState>}
  </Panel></>
}

export function AdminLowAttendance() {
  const { data } = useAttendance()
  const [threshold, setThreshold] = useState("75")
  const [courseId, setCourseId] = useState("all")
  const [query, setQuery] = useState("")
  const rows = data.users.filter((user) => user.role === "student").flatMap((student) => (courseId === "all" ? data.courses.filter((course) => course.studentIds.includes(student.id)) : data.courses.filter((course) => course.id === courseId && course.studentIds.includes(student.id))).map((course) => {
    const records = data.records.filter((record) => record.studentId === student.id && record.courseId === course.id)
    return { student: student.name, studentNumber: student.studentNumber, course: `${course.code} · ${course.name}`, sessions: records.length, rate: attendanceRate(records), studentId: student.id, courseId: course.id }
  })).filter((row) => row.sessions > 0 && row.rate < Number(threshold) && `${row.student} ${row.studentNumber} ${row.course}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.rate - b.rate)
  return <><PageHeading eyebrow="Administrator workspace" title="Low attendance" description="Find student-course combinations below the selected attendance threshold." action={<ExportActions rows={rows} columns={lowColumns} filename="low-attendance-report" />} /><Panel title="Students below threshold" description={`${rows.length} student-course records require attention.`}><div className="filters-row"><SelectField id="low-threshold" label="Threshold" value={threshold} onChange={setThreshold} options={["50", "60", "70", "75", "80", "90"].map((value) => ({ value, label: `Below ${value}%` }))} /><SelectField id="low-course" label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...data.courses.map((course) => ({ value: course.id, label: `${course.code} · ${course.name}` }))]} /><SearchField value={query} onChange={setQuery} placeholder="Search students…" /></div>
    {rows.length ? <div className="table-wrap"><table><thead><tr><th>Student</th><th>Course</th><th>Sessions</th><th>Present</th><th>Late</th><th>Absent</th><th>Attendance</th></tr></thead><tbody>{rows.map((row) => { const records = data.records.filter((record) => record.studentId === row.studentId && record.courseId === row.courseId); return <tr key={`${row.studentId}-${row.courseId}`}><td className="primary-cell">{row.student}<div className="secondary-cell">{row.studentNumber}</div></td><td>{row.course}</td><td>{row.sessions}</td><td>{records.filter((record) => record.status === "Present").length}</td><td>{records.filter((record) => record.status === "Late").length}</td><td>{records.filter((record) => record.status === "Absent").length}</td><td><div className="progress-cell"><div className="progress-track"><div className="progress-fill" style={{ width: `${row.rate}%` }} /></div><strong>{row.rate}%</strong></div></td></tr> })}</tbody></table></div> : <EmptyState title="No students below this threshold">The current filters do not show any low-attendance records.</EmptyState>}
  </Panel></>
}

export function AdminAudit() {
  const { data } = useAttendance()
  const rows = data.audit.map((entry) => ({ ...entry, actor: getUser(data, entry.actorId)?.name || "Former user" }))
  return <><PageHeading eyebrow="Administrator workspace" title="Audit log" description="Review changes made to attendance and demo management data." action={<ExportActions rows={rows} columns={auditColumns} filename="attendance-audit-log" />} /><Panel title="Recent activity" description={`${rows.length} logged actions`}>
    {rows.length ? <div className="table-wrap"><table><thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Details</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td>{new Date(row.date).toLocaleString()}</td><td>{row.actor}</td><td className="primary-cell">{row.action}</td><td>{row.detail}</td></tr>)}</tbody></table></div> : <EmptyState title="No activity logged">Attendance and management changes will appear here.</EmptyState>}
  </Panel></>
}
