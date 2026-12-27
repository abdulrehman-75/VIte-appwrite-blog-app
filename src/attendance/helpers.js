export const today = "2026-12-27"
export const formatDate = (value) => value ? new Date(`${value}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"
export const getUser = (data, id) => data.users.find((user) => user.id === id)
export const getCourse = (data, id) => data.courses.find((course) => course.id === id)
export const statusCounts = (records) => ({
  total: records.length,
  present: records.filter((record) => record.status === "Present").length,
  late: records.filter((record) => record.status === "Late").length,
  absent: records.filter((record) => record.status === "Absent").length,
})
export const attendanceRate = (records) => records.length ? Math.round((records.filter((record) => record.status !== "Absent").length / records.length) * 100) : 0
export const averageAttendance = (data, userId) => {
  const records = data.records.filter((record) => record.studentId === userId)
  return attendanceRate(records)
}
export const courseRecordsFor = (data, courseId, studentId) => data.records.filter((record) => record.courseId === courseId && (!studentId || record.studentId === studentId))
