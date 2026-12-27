const dates = [
  "2026-12-04", "2026-12-07", "2026-12-09", "2026-12-11", "2026-12-14",
  "2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-25",
]

const students = [
  { id: "s1", name: "Maya Chen", email: "maya.chen@northstar.edu", role: "student", studentNumber: "ST-2401", courseIds: ["c1", "c2", "c3"] },
  { id: "s2", name: "Ethan Brooks", email: "ethan.brooks@northstar.edu", role: "student", studentNumber: "ST-2402", courseIds: ["c1", "c2"] },
  { id: "s3", name: "Amara Okafor", email: "amara.okafor@northstar.edu", role: "student", studentNumber: "ST-2403", courseIds: ["c1", "c3"] },
  { id: "s4", name: "Leo Martinez", email: "leo.martinez@northstar.edu", role: "student", studentNumber: "ST-2404", courseIds: ["c1", "c2", "c3"] },
  { id: "s5", name: "Sofia Patel", email: "sofia.patel@northstar.edu", role: "student", studentNumber: "ST-2405", courseIds: ["c2", "c3"] },
  { id: "s6", name: "Noah Williams", email: "noah.williams@northstar.edu", role: "student", studentNumber: "ST-2406", courseIds: ["c1", "c2"] },
  { id: "s7", name: "Isabella Rossi", email: "isabella.rossi@northstar.edu", role: "student", studentNumber: "ST-2407", courseIds: ["c1", "c3"] },
  { id: "s8", name: "Oliver Kim", email: "oliver.kim@northstar.edu", role: "student", studentNumber: "ST-2408", courseIds: ["c1", "c2", "c3"] },
]

const courses = [
  { id: "c1", code: "BIO 204", name: "Human Biology", teacherId: "t1", studentIds: ["s1", "s2", "s3", "s4", "s6", "s7", "s8"] },
  { id: "c2", code: "MAT 118", name: "Applied Statistics", teacherId: "t2", studentIds: ["s1", "s2", "s4", "s5", "s6", "s8"] },
  { id: "c3", code: "HIS 231", name: "Modern World History", teacherId: "t1", studentIds: ["s1", "s3", "s4", "s5", "s7", "s8"] },
]

const statusFor = (studentIndex, dateIndex, courseIndex) => {
  if (studentIndex === 6 && courseIndex === 1 && [1, 4, 7].includes(dateIndex)) return "Absent"
  const score = (studentIndex * 7 + dateIndex * 3 + courseIndex * 5) % 13
  if (score === 0 || score === 4) return "Absent"
  if (score === 7) return "Late"
  return "Present"
}

const records = courses.flatMap((course, courseIndex) =>
  dates.map((date, dateIndex) => course.studentIds.map((studentId) => ({
    id: `${course.id}-${date}-${studentId}`,
    courseId: course.id,
    studentId,
    date,
    status: statusFor(Number(studentId.slice(1)), dateIndex, courseIndex),
    updatedAt: `${date}T09:00:00.000Z`,
    updatedBy: course.teacherId,
  }))).flat(),
)

const users = [
  ...students,
  { id: "t1", name: "Jordan Lee", email: "jordan.lee@northstar.edu", role: "teacher", courseIds: ["c1", "c3"] },
  { id: "t2", name: "Priya Shah", email: "priya.shah@northstar.edu", role: "teacher", courseIds: ["c2"] },
  { id: "a1", name: "Alex Morgan", email: "alex.morgan@northstar.edu", role: "admin", courseIds: [] },
]

const requests = [
  { id: "r1", studentId: "s1", courseId: "c1", date: "2026-12-21", requestedStatus: "Present", reason: "I arrived before class started, but I was marked absent. Please check the sign-in sheet.", status: "Pending", createdAt: "2026-12-22" },
  { id: "r2", studentId: "s4", courseId: "c2", date: "2026-12-18", requestedStatus: "Late", reason: "The attendance record does not match the class register.", status: "Pending", createdAt: "2026-12-19" },
]

export function createSeedData() {
  return {
    users: structuredClone(users),
    courses: structuredClone(courses),
    records: structuredClone(records),
    requests: structuredClone(requests),
    audit: [
      { id: "a-1", date: "2026-12-25T09:03:00.000Z", actorId: "t1", action: "Saved attendance", detail: "Human Biology · 2026-12-25 · 7 students" },
      { id: "a-2", date: "2026-12-23T09:02:00.000Z", actorId: "t2", action: "Saved attendance", detail: "Applied Statistics · 2026-12-23 · 6 students" },
      { id: "a-3", date: "2026-12-22T13:15:00.000Z", actorId: "a1", action: "Created correction request", detail: "Maya Chen · Human Biology · 2026-12-21" },
    ],
  }
}
