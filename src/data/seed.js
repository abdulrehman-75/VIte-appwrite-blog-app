const dates = [
  "2026-12-04", "2026-12-07", "2026-12-09", "2026-12-11", "2026-12-14",
  "2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-25",
]

const students = [
  { id: "s1", name: "Sara Ali", email: "sara.ali@uet.edu", role: "student", studentNumber: "2024-CS-701", courseIds: ["c1", "c2", "c3"] },
  { id: "s2", name: "Iftikhar Chaudhary", email: "iftikhar.chaudhary@uet.edu", role: "student", studentNumber: "2024-CS-702", courseIds: ["c1", "c2"] },
  { id: "s3", name: "Alia Tanweer", email: "alia.tanweer@uet.edu", role: "student", studentNumber: "2024-CS-703", courseIds: ["c1", "c3"] },
  { id: "s4", name: "Asadullah Mughal", email: "asadullah.mughal@uet.edu", role: "student", studentNumber: "2024-CS-704", courseIds: ["c1", "c2", "c3"] },
  { id: "s5", name: "Yasmeen Ali", email: "yasmeen.ali@uet.edu", role: "student", studentNumber: "2024-CS-705", courseIds: ["c2", "c3"] },
  { id: "s6", name: "Mushtaq Gillani", email: "mushtaq.gillani@uet.edu", role: "student", studentNumber: "2024-CS-706", courseIds: ["c1", "c2"] },
  { id: "s7", name: "Abdul Rehman", email: "abdul.rehman@uet.edu", role: "student", studentNumber: "2024-CS-707", courseIds: ["c1", "c3"] },
  { id: "s8", name: "Mukarram", email: "mukarram@uet.edu", role: "student", studentNumber: "2024-CS-708", courseIds: ["c1", "c2", "c3"] },
]

const courses = [
  { id: "c1", code: "HCI 204", name: "Human-Computer Interaction", teacherId: "t1", studentIds: ["s1", "s2", "s3", "s4", "s6", "s7", "s8"] },
  { id: "c2", code: "ML 118", name: "Machine Learning", teacherId: "t2", studentIds: ["s1", "s2", "s4", "s5", "s6", "s8"] },
  { id: "c3", code: "EAD 231", name: "Enterprise Application Development", teacherId: "t1", studentIds: ["s1", "s3", "s4", "s5", "s7", "s8"] },
]

const statusFor = (studentIndex, dateIndex, courseIndex) => {
  if (studentIndex === 6 && courseIndex === 1 && [1, 4, 7].includes(dateIndex)) return "Absent"
  const score = (studentIndex * 7 + dateIndex * 3 + courseIndex * 5) % 13
  if (score === 0 || score === 4) return "Absent"
  if (score === 7) return "Late"
  return "Present"
}

const records = courses.flatMap((course, courseIndex) =>
  dates.flatMap((date, dateIndex) =>
    course.studentIds.map((studentId) => ({
      id: `${course.id}-${date}-${studentId}`,
      courseId: course.id,
      studentId,
      date,
      status: statusFor(Number(studentId.slice(1)), dateIndex, courseIndex),
      updatedAt: `${date}T09:00:00.000Z`,
      updatedBy: course.teacherId,
    }))
  )
)

const users = [
  ...students,
  { id: "t1", name: "Aizaz Akmal", email: "aizaz.akmal@uet.edu", role: "teacher", courseIds: ["c1", "c3"] },
  { id: "t2", name: "Drakhshan Bokhat", email: "drakhshan.bokhat@uet.edu", role: "teacher", courseIds: ["c2"] },
  { id: "a1", name: "Junaid Akram", email: "junaid.akram@uet.edu", role: "admin", courseIds: [] },
]

const requests = [
  {
    id: "r1",
    studentId: "s1",
    courseId: "c1",
    date: "2026-12-21",
    requestedStatus: "Present",
    reason: "I arrived before class started, but I was marked absent. Please check the sign-in sheet.",
    status: "Pending",
    createdAt: "2026-12-22",
  },
  {
    id: "r2",
    studentId: "s4",
    courseId: "c2",
    date: "2026-12-18",
    requestedStatus: "Late",
    reason: "The attendance record does not match the class register.",
    status: "Pending",
    createdAt: "2026-12-19",
  },
]

export function createSeedData() {
  return {
    users: structuredClone(users),
    courses: structuredClone(courses),
    records: structuredClone(records),
    requests: structuredClone(requests),
    audit: [
      {
        id: "a-1",
        date: "2026-12-25T09:03:00.000Z",
        actorId: "t1",
        action: "Saved attendance",
        detail: "Human-Computer Interaction · 2026-12-25 · 7 students",
      },
      {
        id: "a-2",
        date: "2026-12-23T09:02:00.000Z",
        actorId: "t2",
        action: "Saved attendance",
        detail: "Machine Learning · 2026-12-23 · 6 students",
      },
      {
        id: "a-3",
        date: "2026-12-22T13:15:00.000Z",
        actorId: "a1",
        action: "Created correction request",
        detail: "Sara Ali · Human-Computer Interaction · 2026-12-21",
      },
    ],
  }
}
