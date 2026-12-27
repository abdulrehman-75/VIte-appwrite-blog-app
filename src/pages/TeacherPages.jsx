import { useMemo, useState } from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { useToast } from "../components/ToastContext"
import { CheckCheck, Save, UsersRound } from "lucide-react"
import { useAttendance } from "../attendance/useAttendance"
import { attendanceRate, formatDate, getCourse, getUser, today } from "../attendance/helpers"
import { EmptyState, ExportActions, MetricCard, PageHeading, Panel, SearchField, SelectField, StatusBadge } from "../components/attendance/Shared"

const statuses = ["Present", "Absent", "Late"]
const reportColumns = [
  { label: "Student", value: "student" },
  { label: "Student ID", value: "studentNumber" },
  { label: "Present", value: "present" },
  { label: "Late", value: "late" },
  { label: "Absent", value: "absent" },
  { label: "Attendance", value: (row) => `${row.rate}%` },
]

export function TeacherAttendance() {
  const { data, setData, currentUser } = useAttendance()
  const showToast = useToast()
  const courses = data.courses.filter((course) => course.teacherId === currentUser.id)
  const [courseId, setCourseId] = useState(courses[0]?.id || "")
  const [date, setDate] = useState(today)
  const [query, setQuery] = useState("")
  const [draft, setDraft] = useState({})
  const course = getCourse(data, courseId)
  const roster = data.users.filter((user) => user.role === "student" && course?.studentIds.includes(user.id)).sort((a, b) => a.name.localeCompare(b.name))
  const students = roster.filter((student) => `${student.name} ${student.studentNumber} ${student.email}`.toLowerCase().includes(query.toLowerCase()))
  const getStatus = (studentId) => draft[`${courseId}-${date}-${studentId}`] ?? data.records.find((record) => record.courseId === courseId && record.date === date && record.studentId === studentId)?.status ?? "Present"
  const setStatus = (studentId, status) => setDraft((current) => ({ ...current, [`${courseId}-${date}-${studentId}`]: status }))
  const markAllPresent = () => { setDraft((current) => ({ ...current, ...Object.fromEntries((course?.studentIds || []).map((id) => [`${courseId}-${date}-${id}`, "Present"])) })); showToast("All enrolled students are set to Present. Save to record the changes.", "warning") }
  const saveAttendance = () => {
    if (!course || !roster.length) { showToast("Choose a course with enrolled students before saving.", "warning"); return }
    const timestamp = new Date().toISOString()
    const next = roster.map((student) => ({ id: `${courseId}-${date}-${student.id}`, courseId, studentId: student.id, date, status: getStatus(student.id), updatedAt: timestamp, updatedBy: currentUser.id }))
    const studentIds = new Set(course.studentIds)
    const previous = data.records.filter((record) => record.courseId === courseId && record.date === date)
    if (previous.length && !window.confirm(`Replace the saved attendance for ${course.name} on ${formatDate(date)}?`)) return
    const otherRecords = data.records.filter((record) => !(record.courseId === courseId && record.date === date && studentIds.has(record.studentId)))
    const changed = next.filter((record) => previous.find((old) => old.studentId === record.studentId)?.status !== record.status).length
    const auditEntry = { id: `a-${Date.now()}`, date: timestamp, actorId: currentUser.id, action: previous.length ? "Edited attendance" : "Saved attendance", detail: `${course.name} · ${date} · ${changed} changed` }
    setData((current) => ({ ...current, records: [...otherRecords, ...next], audit: [auditEntry, ...current.audit] }))
    showToast(`Attendance saved for ${course.name} on ${formatDate(date)}.`, "success", { label: "Undo", onClick: () => setData((current) => ({ ...current, records: [...current.records.filter((record) => !(record.courseId === courseId && record.date === date)), ...previous], audit: current.audit.filter((entry) => entry.id !== auditEntry.id) })) })
  }

  return <>
    <PageHeading eyebrow="Teacher workspace" title="Mark attendance" description="Record a session or update a past attendance sheet." action={<button type="button" className="button button-secondary" onClick={markAllPresent} disabled={!course}><CheckCheck size={16} />Mark all present</button>} />
    {courses.length ? <Panel title="Attendance sheet" description="Choose a course and class date. Existing records can be edited." action={<button className="button" type="button" onClick={saveAttendance} disabled={!students.length}><Save size={16} />Save attendance</button>}>
      <div className="filters-row"><SelectField id="teacher-course" label="Course" value={courseId} onChange={setCourseId} options={courses.map((item) => ({ value: item.id, label: `${item.code} · ${item.name}` }))} /><label className="field" htmlFor="teacher-date"><span>Class date</span><input id="teacher-date" type="date" value={date} max={today} onChange={(event) => setDate(event.target.value)} /></label><SearchField value={query} onChange={setQuery} placeholder="Search students…" /></div>
      <div className="table-toolbar"><span className="subtle">{students.length} student{students.length === 1 ? "" : "s"} · {date ? formatDate(date) : "Select a date"}</span><span className="subtle">Select Present, Absent, or Late for each student</span></div>
      {students.length ? <div className="table-wrap"><table><thead><tr><th>Student</th><th>Student ID</th><th>Attendance status</th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td><div className="primary-cell">{student.name}</div><div className="secondary-cell">{student.email}</div></td><td>{student.studentNumber}</td><td><select className="status-select" aria-label={`Attendance status for ${student.name}`} value={getStatus(student.id)} onChange={(event) => setStatus(student.id, event.target.value)}>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></td></tr>)}</tbody></table></div> : <EmptyState title="No students match">Try a different search, or check the course roster.</EmptyState>}
    </Panel> : <Panel><EmptyState title="No courses assigned">Ask an administrator to assign a course to your teacher account.</EmptyState></Panel>}
  </>
}

export function TeacherRequests() {
  const { data, setData, currentUser } = useAttendance()
  const showToast = useToast()
  const courses = data.courses.filter((course) => course.teacherId === currentUser.id)
  const requests = data.requests.filter((request) => courses.some((course) => course.id === request.courseId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const updateRequest = (request, status) => {
    if (!window.confirm(`${status} this attendance correction request?${status === "Approved" ? " The student's record will be updated." : ""}`)) return
    const timestamp = new Date().toISOString()
    const student = getUser(data, request.studentId)
    const course = getCourse(data, request.courseId)
    setData((current) => ({ ...current, requests: current.requests.map((item) => item.id === request.id ? { ...item, status, reviewedBy: currentUser.id, reviewedAt: timestamp } : item), ...(status === "Approved" ? { records: current.records.map((record) => record.studentId === request.studentId && record.courseId === request.courseId && record.date === request.date ? { ...record, status: request.requestedStatus, updatedAt: timestamp, updatedBy: currentUser.id } : record) } : {}), audit: [{ id: `a-${Date.now()}`, date: timestamp, actorId: currentUser.id, action: `${status} correction request`, detail: `${student?.name} · ${course?.name} · ${request.date} · ${request.requestedStatus}` }, ...current.audit] }))
    showToast(`Request from ${student?.name} ${status.toLowerCase()}.`, status === "Rejected" ? "warning" : "success")
  }

  return <><PageHeading eyebrow="Teacher workspace" title="Correction requests" description="Review student requests for courses you teach." /><Panel title="Requests" description={`${requests.filter((request) => request.status === "Pending").length} pending review`}>
    {requests.length ? requests.map((request) => <div className="request-card" key={request.id}><div className="request-top"><div><strong>{getUser(data, request.studentId)?.name || "Student"}</strong><div className="secondary-cell">{getCourse(data, request.courseId)?.code} · {formatDate(request.date)} · Asked for {request.requestedStatus}</div></div><StatusBadge status={request.status} /></div><p>{request.reason}</p><div className="request-meta"><span>Submitted {formatDate(request.createdAt)}</span>{request.reviewedAt && <span>Reviewed {formatDate(request.reviewedAt.slice(0, 10))}</span>}</div>{request.status === "Pending" && <div className="request-actions"><button type="button" className="button button-small" onClick={() => updateRequest(request, "Approved")}>Approve & update record</button><button type="button" className="button button-secondary button-small" onClick={() => updateRequest(request, "Rejected")}>Reject</button></div>}</div>) : <EmptyState title="No correction requests">Student requests for your courses will appear here.</EmptyState>}
  </Panel></>
}

export function TeacherReport() {
  const { data, currentUser } = useAttendance()
  const courses = data.courses.filter((course) => course.teacherId === currentUser.id)
  const [courseId, setCourseId] = useState(courses[0]?.id || "")
  const [query, setQuery] = useState("")
  const course = getCourse(data, courseId)
  const rows = useMemo(() => (course?.studentIds || []).map((studentId) => {
    const student = getUser(data, studentId)
    const records = data.records.filter((record) => record.courseId === courseId && record.studentId === studentId)
    return { student: student?.name || "Unknown", studentNumber: student?.studentNumber || "—", ...{ present: records.filter((record) => record.status === "Present").length, late: records.filter((record) => record.status === "Late").length, absent: records.filter((record) => record.status === "Absent").length }, rate: attendanceRate(records), sessions: records.length }
  }).filter((row) => row.student.toLowerCase().includes(query.toLowerCase()) || row.studentNumber.toLowerCase().includes(query.toLowerCase())).sort((a, b) => a.student.localeCompare(b.student)), [course, courseId, data, query])
  const chartRows = rows.map((row) => ({ name: row.student.split(" ")[0], attendance: row.rate }))
  const average = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.rate, 0) / rows.length) : 0
  return <><PageHeading eyebrow="Teacher workspace" title="Course report" description="Compare attendance across your course roster and export a report." action={<ExportActions rows={rows} columns={reportColumns} filename={`${course?.code || "course"}-attendance-report`} />} />
    {courses.length ? <><div className="filters-row"><SelectField id="report-course" label="Course" value={courseId} onChange={setCourseId} options={courses.map((item) => ({ value: item.id, label: `${item.code} · ${item.name}` }))} /><SearchField value={query} onChange={setQuery} placeholder="Search students…" /></div><div className="metrics-grid"><MetricCard label="Course attendance" value={`${average}%`} detail="Average for students shown" icon={UsersRound} /><MetricCard label="Students" value={rows.length} detail={course?.name} icon={UsersRound} /></div>
      <Panel title="Student attendance" description={`Attendance summary for ${course?.code} · ${course?.name}`}><div className="chart-box"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartRows} margin={{ top: 10, right: 8, bottom: 0, left: -22 }}><CartesianGrid stroke="#e9edf2" vertical={false} /><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#7a8798", fontSize: 11 }} /><YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: "#7a8798", fontSize: 11 }} tickFormatter={(value) => `${value}%`} /><Tooltip formatter={(value) => [`${value}%`, "Attendance"]} /><Bar dataKey="attendance" isAnimationActive={false} fill="#526f96" radius={[5, 5, 0, 0]} maxBarSize={42} /></BarChart></ResponsiveContainer></div>
        {rows.length ? <div className="table-wrap"><table><thead><tr><th>Student</th><th>Present</th><th>Late</th><th>Absent</th><th>Sessions</th><th>Attendance</th></tr></thead><tbody>{rows.map((row) => <tr key={row.studentNumber}><td className="primary-cell">{row.student}<div className="secondary-cell">{row.studentNumber}</div></td><td>{row.present}</td><td>{row.late}</td><td>{row.absent}</td><td>{row.sessions}</td><td><div className="progress-cell"><div className="progress-track"><div className="progress-fill" style={{ width: `${row.rate}%` }} /></div><strong>{row.rate}%</strong></div></td></tr>)}</tbody></table></div> : <EmptyState title="No matching students" />}</Panel>
    </> : <Panel><EmptyState title="No courses assigned" /></Panel>}
  </>
}
