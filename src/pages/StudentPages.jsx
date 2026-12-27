import { useState } from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ClipboardCheck, CalendarDays, CircleAlert, Plus } from "lucide-react"
import { useAttendance } from "../attendance/useAttendance"
import { attendanceRate, formatDate, getCourse, statusCounts } from "../attendance/helpers"
import { EmptyState, ExportActions, MetricCard, PageHeading, Panel, SelectField, StatusBadge } from "../components/attendance/Shared"

const historyColumns = [
  { label: "Date", value: (row) => formatDate(row.date) },
  { label: "Course", value: "course" },
  { label: "Course code", value: "code" },
  { label: "Status", value: "status" },
]

function useStudentRecords() {
  const { data, currentUser } = useAttendance()
  const records = data.records.filter((record) => record.studentId === currentUser.id).map((record) => ({ ...record, course: getCourse(data, record.courseId)?.name || "Unknown course", code: getCourse(data, record.courseId)?.code || "—" })).sort((a, b) => b.date.localeCompare(a.date))
  return { data, currentUser, records }
}

export function StudentOverview() {
  const { data, currentUser, records } = useStudentRecords()
  const courses = data.courses.filter((course) => currentUser.courseIds.includes(course.id))
  const counts = statusCounts(records)
  const pending = data.requests.filter((request) => request.studentId === currentUser.id && request.status === "Pending").length
  const chartData = courses.map((course) => ({ course: course.code, attendance: attendanceRate(records.filter((record) => record.courseId === course.id)) }))

  return <>
    <PageHeading eyebrow="Student workspace" title={`Good morning, ${currentUser.name.split(" ")[0]}`} description="Your attendance snapshot across current courses." />
    <div className="metrics-grid"><MetricCard label="Overall attendance" value={`${attendanceRate(records)}%`} detail="Present and late records" icon={ClipboardCheck} /><MetricCard label="Classes attended" value={counts.present + counts.late} detail={`of ${counts.total} recorded sessions`} icon={CalendarDays} /><MetricCard label="Absent sessions" value={counts.absent} detail="Across all enrolled courses" icon={CircleAlert} /><MetricCard label="Open requests" value={pending} detail="Correction requests awaiting review" icon={Plus} /></div>
    <div className="two-column"><Panel title="Attendance by course" description="Present and late count as attended."><div className="chart-box"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 10, right: 8, bottom: 0, left: -22 }}><CartesianGrid stroke="#e9edf2" vertical={false} /><XAxis dataKey="course" tickLine={false} axisLine={false} tick={{ fill: "#7a8798", fontSize: 12 }} /><YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: "#7a8798", fontSize: 11 }} tickFormatter={(value) => `${value}%`} /><Tooltip formatter={(value) => [`${value}%`, "Attendance"]} /><Bar dataKey="attendance" isAnimationActive={false} fill="#526f96" radius={[5, 5, 0, 0]} maxBarSize={48} /></BarChart></ResponsiveContainer></div></Panel>
      <Panel title="Course standing" description="Your current percentage for each course.">{courses.length ? <div className="stack">{courses.map((course) => { const courseRecords = records.filter((record) => record.courseId === course.id); const rate = attendanceRate(courseRecords); return <div key={course.id} className="course-standing"><div className="standing-top"><div><strong>{course.name}</strong><span>{course.code}</span></div><strong>{rate}%</strong></div><div className="progress-track standing-progress"><div className="progress-fill" style={{ width: `${rate}%` }} /></div><small>{courseRecords.length} sessions recorded</small></div> })}</div> : <EmptyState title="No enrolled courses" />}</Panel>
    </div>
    <Panel title="Recent attendance" description="Latest sessions across your courses."><StudentHistoryTable rows={records.slice(0, 6)} /><div className="panel-bottom-note">Use Attendance history to filter or export all records.</div></Panel>
  </>
}

function StudentHistoryTable({ rows }) {
  if (!rows.length) return <EmptyState title="No attendance records" />
  return <div className="table-wrap"><table><thead><tr><th>Date</th><th>Course</th><th>Course code</th><th>Status</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td>{formatDate(row.date)}</td><td className="primary-cell">{row.course}</td><td>{row.code}</td><td><StatusBadge status={row.status} /></td></tr>)}</tbody></table></div>
}

export function StudentHistory() {
  const { data, records } = useStudentRecords()
  const [courseId, setCourseId] = useState("all")
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const courses = data.courses.filter((course) => records.some((record) => record.courseId === course.id))
  const filtered = records.filter((record) => (courseId === "all" || record.courseId === courseId) && (!fromDate || record.date >= fromDate) && (!toDate || record.date <= toDate))
  return <>
    <PageHeading eyebrow="Student workspace" title="Attendance history" description="Review and export your recorded class attendance." action={<ExportActions rows={filtered} columns={historyColumns} filename="my-attendance-history" />} />
    <Panel title="Attendance records" description={`${filtered.length} matching session${filtered.length === 1 ? "" : "s"}`}>
      <div className="filters-row"><SelectField id="history-course" label="Course" value={courseId} onChange={setCourseId} options={[{ value: "all", label: "All courses" }, ...courses.map((course) => ({ value: course.id, label: `${course.code} · ${course.name}` }))]} /><label className="field" htmlFor="from-date"><span>From</span><input id="from-date" type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label><label className="field" htmlFor="to-date"><span>To</span><input id="to-date" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} /></label></div>
      <StudentHistoryTable rows={filtered} />
    </Panel>
  </>
}

export function StudentCorrections() {
  const { data, setData, currentUser } = useAttendance()
  const courses = data.courses.filter((course) => currentUser.courseIds.includes(course.id))
  const dates = [...new Set(data.records.filter((record) => record.studentId === currentUser.id).map((record) => record.date))].sort((a, b) => b.localeCompare(a))
  const [courseId, setCourseId] = useState(courses[0]?.id || "")
  const courseDates = dates.filter((date) => data.records.some((record) => record.studentId === currentUser.id && record.courseId === courseId && record.date === date))
  const [date, setDate] = useState(courseDates[0] || "")
  const [requestedStatus, setRequestedStatus] = useState("Present")
  const [reason, setReason] = useState("")
  const [notice, setNotice] = useState("")
  const requestList = data.requests.filter((request) => request.studentId === currentUser.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const sourceRecord = data.records.find((record) => record.studentId === currentUser.id && record.courseId === courseId && record.date === date)
  const handleCourse = (nextCourseId) => {
    setCourseId(nextCourseId)
    const nextDate = dates.find((candidate) => data.records.some((record) => record.studentId === currentUser.id && record.courseId === nextCourseId && record.date === candidate)) || ""
    setDate(nextDate)
  }
  const submit = (event) => {
    event.preventDefault()
    if (!reason.trim() || !sourceRecord) return
    const request = { id: `r-${Date.now()}`, studentId: currentUser.id, courseId, date, requestedStatus, reason: reason.trim(), status: "Pending", createdAt: new Date().toISOString().slice(0, 10) }
    setData((current) => ({ ...current, requests: [request, ...current.requests], audit: [{ id: `a-${Date.now()}`, date: new Date().toISOString(), actorId: currentUser.id, action: "Created correction request", detail: `${currentUser.name} · ${getCourse(current, courseId)?.name} · ${date}` }, ...current.audit] }))
    setReason("")
    setNotice("Your correction request was submitted for teacher review.")
  }

  return <>
    <PageHeading eyebrow="Student workspace" title="Correction requests" description="Ask your teacher to review a specific attendance entry." />
    <div className="two-column"><Panel title="Request a correction" description="Choose a recorded class, suggested status, and reason.">
      {courses.length && dates.length ? <form className="stack" onSubmit={submit}><SelectField id="request-course" label="Course" value={courseId} onChange={handleCourse} options={courses.map((course) => ({ value: course.id, label: `${course.code} · ${course.name}` }))} /><SelectField id="request-date" label="Class date" value={date} onChange={setDate} options={courseDates.map((value) => ({ value, label: formatDate(value) }))} />
        {sourceRecord && <div className="current-status">Current status <StatusBadge status={sourceRecord.status} /></div>}
        <SelectField id="request-status" label="Requested status" value={requestedStatus} onChange={setRequestedStatus} options={["Present", "Late", "Absent"].map((value) => ({ value, label: value }))} />
        <label className="field" htmlFor="request-reason"><span>Reason for request</span><textarea id="request-reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Share the details the teacher should consider…" required minLength={8} /></label>
        {notice && <div className="notice" role="status">{notice}</div>}
        <button className="button" type="submit" disabled={!sourceRecord || reason.trim().length < 8}>Submit request</button>
      </form> : <EmptyState title="No records available">You need an attendance record before you can request a correction.</EmptyState>}
    </Panel><Panel title="Your requests" description="Track review status and teacher decisions.">{requestList.length ? requestList.map((request) => <div className="request-card" key={request.id}><div className="request-top"><div><strong>{getCourse(data, request.courseId)?.code} · {getCourse(data, request.courseId)?.name}</strong><div className="secondary-cell">{formatDate(request.date)} · Requested {request.requestedStatus}</div></div><StatusBadge status={request.status} /></div><p>{request.reason}</p>{request.note && <div className="subtle">Teacher note: {request.note}</div>}</div>) : <EmptyState title="No correction requests">Requests you submit will appear here.</EmptyState>}</Panel></div>
  </>
}
