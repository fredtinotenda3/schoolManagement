/**
 * Demo / development seed data for the School Management Platform.
 *
 * WHAT THIS DOES
 * ----------------------------------------------------------------------
 * 1. Wipes all school data (students, teachers, parents, classes, lessons,
 *    exams, assignments, results, attendance, events, announcements,
 *    subjects, grades). This is a DEVELOPMENT/DEMO reset only - it never
 *    touches the Admin table or Clerk accounts other than the three demo
 *    logins described below, and it refuses to run unless
 *    ALLOW_DB_RESET=true is set, precisely so it can't be fired at a
 *    production database by accident.
 * 2. Creates three REAL, loggable-in Clerk accounts (one teacher, one
 *    parent, one student) that form a single coherent demo story - the
 *    parent's child is the student, and the teacher teaches that
 *    student's class. Credentials come from environment variables (see
 *    .env.example) so nothing is hardcoded.
 * 3. Fills out the rest of the school (more grades, classes, subjects,
 *    teachers, students, parents, lessons, exams, assignments, results,
 *    attendance history, events, announcements) with realistic-looking
 *    but fictional data, using synthetic (non-Clerk) IDs. Those bulk
 *    accounts exist to populate dashboards/reports and are NOT meant to
 *    be logged into - only the three demo accounts above have real
 *    credentials.
 *
 * NOTE: Clerk usernames may only contain letters, numbers, "-" and "_".
 * Dots are rejected with HTTP 422, so demo usernames use "-" instead
 * of "." (e.g. "teacher-demo" not "teacher.demo").
 *
 * USAGE
 *   ALLOW_DB_RESET=true npm run db:seed
 *   (or) npm run db:reset   <- runs "prisma migrate reset" which wipes
 *                              the dev DB via migrations and then runs
 *                              this seed automatically.
 *
 * Re-running this script is safe: the three demo Clerk accounts are
 * looked up by username and reused (so their login credentials keep
 * working), while all bulk demo rows are regenerated fresh.
 */
import "dotenv/config";
import { Day, PrismaClient, UserSex } from "@prisma/client";
import { clerkClient } from "@clerk/clerk-sdk-node";

const prisma = new PrismaClient();

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
};

const atHour = (date: Date, hour: number, minute = 0) => {
  const d = new Date(date);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const yearsAgo = (n: number) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - n);
  return d;
};

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const DAYS: Day[] = [
  Day.MONDAY,
  Day.TUESDAY,
  Day.WEDNESDAY,
  Day.THURSDAY,
  Day.FRIDAY,
];

const MALE_NAMES = [
  "James", "Michael", "David", "Daniel", "Joseph", "Matthew", "Andrew",
  "Christopher", "Ethan", "Samuel", "Benjamin", "Ryan", "Nathan", "Tendai",
  "Farai", "Blessing", "Tapiwa",
];
const FEMALE_NAMES = [
  "Emma", "Olivia", "Sophia", "Ava", "Isabella", "Grace", "Chloe", "Amara",
  "Rutendo", "Chiedza", "Nyasha", "Tariro", "Vimbai", "Rumbidzai",
  "Charlotte", "Amelia",
];
const SURNAMES = [
  "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Moyo", "Ncube", "Sibanda", "Chikwanha", "Mutasa", "Dube", "Mhlanga",
  "Anderson", "Thompson", "Martinez", "Robinson", "Clarke", "Walker",
];
const STREETS = [
  "Baobab Lane", "Jacaranda Ave", "Samora Machel Way", "Borrowdale Rd",
  "Cecil Ave", "Enterprise Rd", "Chinhoyi St", "Fife Ave", "Josiah Tongogara St",
  "Harare Drive", "Golden Stairs Rd", "Milton Park Cres",
];

const rand = (max: number) => Math.floor(Math.random() * max);
const pick = <T,>(arr: T[]) => arr[rand(arr.length)];
const fullAddress = () => `${1 + rand(400)} ${pick(STREETS)}, Harare`;

const SUBJECT_NAMES = [
  "Mathematics", "English Language", "Science", "History", "Geography",
  "Physical Education", "Computer Studies", "Art & Design", "Music",
  "Shona",
];

type SimpleName = { name: string; sex: UserSex };

const namePool = (count: number): SimpleName[] => {
  const out: SimpleName[] = [];
  for (let i = 0; i < count; i++) {
    const isMale = i % 2 === 0;
    out.push({
      name: isMale ? pick(MALE_NAMES) : pick(FEMALE_NAMES),
      sex: isMale ? UserSex.MALE : UserSex.FEMALE,
    });
  }
  return out;
};

// Finds (by username) or creates a real Clerk user, and sets its role.
// Reused across seed runs so demo credentials stay stable.
async function upsertClerkUser(opts: {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  role: "teacher" | "student" | "parent";
  email?: string;
}) {
  const existing = await clerkClient.users.getUserList({
    username: [opts.username],
  });

  if (existing.length > 0) {
    const user = existing[0];
    await clerkClient.users.updateUser(user.id, {
      password: opts.password,
      firstName: opts.firstName,
      lastName: opts.lastName,
      publicMetadata: { role: opts.role },
    });
    return user.id;
  }

  const user = await clerkClient.users.createUser({
    username: opts.username,
    password: opts.password,
    firstName: opts.firstName,
    lastName: opts.lastName,
    ...(opts.email ? { emailAddress: [opts.email] } : {}),
    publicMetadata: { role: opts.role },
  });
  return user.id;
}

async function main() {
  if (!process.env.CLERK_SECRET_KEY) {
    throw new Error(
      "CLERK_SECRET_KEY is not set. The seed script needs it to create the demo login accounts (see .env.example)."
    );
  }
  if (process.env.ALLOW_DB_RESET !== "true") {
    throw new Error(
      "Refusing to run: this script deletes all existing school data. " +
        "Re-run with ALLOW_DB_RESET=true once you're sure you're pointed at a development/demo database, not production."
    );
  }

  const demoTeacherPassword = process.env.DEMO_TEACHER_PASSWORD;
  const demoParentPassword = process.env.DEMO_PARENT_PASSWORD;
  const demoStudentPassword = process.env.DEMO_STUDENT_PASSWORD;

  if (!demoTeacherPassword || !demoParentPassword || !demoStudentPassword) {
    throw new Error(
      "DEMO_TEACHER_PASSWORD, DEMO_PARENT_PASSWORD and DEMO_STUDENT_PASSWORD must all be set in your .env file before seeding (see .env.example)."
    );
  }

  console.log("Clearing existing school data (dev/demo reset)...");
  await prisma.attendance.deleteMany();
  await prisma.result.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.event.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.student.deleteMany();
  await prisma.class.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.grade.deleteMany();

  // ---------------------------- GRADES & CLASSES ----------------------------
  console.log("Creating grades and classes...");
  const grades = [];
  for (let level = 1; level <= 6; level++) {
    grades.push(await prisma.grade.create({ data: { level } }));
  }

  const classes = [];
  for (const grade of grades) {
    const section = grade.level <= 3 ? ["A", "B"] : ["A"]; // more sections in lower grades
    for (const s of section) {
      classes.push(
        await prisma.class.create({
          data: {
            name: `${grade.level}${s}`,
            gradeId: grade.id,
            capacity: 20 + rand(10),
          },
        })
      );
    }
  }
  const demoClass = classes.find((c) => c.name === "5A")!;

  // ------------------------------- SUBJECTS ---------------------------------
  console.log("Creating subjects...");
  const subjects = [];
  for (const name of SUBJECT_NAMES) {
    subjects.push(await prisma.subject.create({ data: { name } }));
  }
  const mathsSubject = subjects.find((s) => s.name === "Mathematics")!;

  // ------------------------------- TEACHERS ---------------------------------
  console.log("Creating teachers (including the demo login)...");

  const demoTeacherId = await upsertClerkUser({
    username: "teacher-demo",
    password: demoTeacherPassword,
    firstName: "Sarah",
    lastName: "Bennett",
    role: "teacher",
  });

  await prisma.teacher.create({
    data: {
      id: demoTeacherId,
      username: "teacher-demo",
      name: "Sarah",
      surname: "Bennett",
      email: "sarah.bennett@fredschool.example",
      phone: "+263-77-100-0001",
      address: fullAddress(),
      bloodType: pick(BLOOD_TYPES),
      sex: UserSex.FEMALE,
      birthday: yearsAgo(34),
      subjects: { connect: [{ id: mathsSubject.id }] },
      classes: { connect: [{ id: demoClass.id }] }, // supervises the demo class
    },
  });

  const teacherNames = namePool(11);
  const teachers = [];
  for (let i = 0; i < teacherNames.length; i++) {
    const { name, sex } = teacherNames[i];
    const surname = pick(SURNAMES);
    const username = `teacher.${name.toLowerCase()}${i}`;
    teachers.push(
      await prisma.teacher.create({
        data: {
          id: `teacher-${i + 1}`,
          username,
          name,
          surname,
          email: `${username}@fredschool.example`,
          phone: `+263-77-${String(100 + i).padStart(3, "0")}-${String(
            1000 + i
          ).padStart(4, "0")}`,
          address: fullAddress(),
          bloodType: pick(BLOOD_TYPES),
          sex,
          birthday: yearsAgo(28 + rand(25)),
          subjects: { connect: [{ id: subjects[i % subjects.length].id }] },
          classes:
            i < classes.length - 1
              ? { connect: [{ id: classes[(i + 1) % classes.length].id }] }
              : undefined,
        },
      })
    );
  }
  const allTeachers = [
    { id: demoTeacherId, name: "Sarah", surname: "Bennett" },
    ...teachers,
  ];

  // -------------------------------- LESSONS ---------------------------------
  console.log("Creating lessons...");
  const lessons = [];
  // The demo lesson: Mathematics, taught by the demo teacher, for the demo class.
  const demoLesson = await prisma.lesson.create({
    data: {
      name: "Mathematics - 5A",
      day: Day.MONDAY,
      startTime: atHour(daysAgo(0), 9),
      endTime: atHour(daysAgo(0), 10),
      subjectId: mathsSubject.id,
      classId: demoClass.id,
      teacherId: demoTeacherId,
    },
  });
  lessons.push(demoLesson);

  for (let i = 0; i < 28; i++) {
    const cls = classes[i % classes.length];
    const subject = subjects[i % subjects.length];
    const teacher = allTeachers[i % allTeachers.length];
    lessons.push(
      await prisma.lesson.create({
        data: {
          name: `${subject.name} - ${cls.name}`,
          day: pick(DAYS),
          startTime: atHour(daysAgo(0), 8 + (i % 6)),
          endTime: atHour(daysAgo(0), 9 + (i % 6)),
          subjectId: subject.id,
          classId: cls.id,
          teacherId: teacher.id,
        },
      })
    );
  }

  // -------------------------------- PARENTS ---------------------------------
  console.log("Creating parents (including the demo login)...");

  const demoParentId = await upsertClerkUser({
    username: "parent-demo",
    password: demoParentPassword,
    firstName: "Michael",
    lastName: "Johnson",
    role: "parent",
  });

  await prisma.parent.create({
    data: {
      id: demoParentId,
      username: "parent-demo",
      name: "Michael",
      surname: "Johnson",
      email: "michael.johnson@example.com",
      phone: "+263-77-200-0001",
      address: fullAddress(),
    },
  });

  const parentNames = namePool(22);
  const parents = [];
  for (let i = 0; i < parentNames.length; i++) {
    const { name } = parentNames[i];
    const surname = pick(SURNAMES);
    parents.push(
      await prisma.parent.create({
        data: {
          id: `parent-${i + 1}`,
          username: `parent.${name.toLowerCase()}${i}`,
          name,
          surname,
          email: `parent.${name.toLowerCase()}${i}@example.com`,
          phone: `+263-77-${String(200 + i).padStart(3, "0")}-${String(
            2000 + i
          ).padStart(4, "0")}`,
          address: fullAddress(),
        },
      })
    );
  }
  const allParents = [{ id: demoParentId }, ...parents];

  // -------------------------------- STUDENTS ---------------------------------
  console.log("Creating students (including the demo login)...");

  const demoStudentId = await upsertClerkUser({
    username: "student-demo",
    password: demoStudentPassword,
    firstName: "Emma",
    lastName: "Johnson",
    role: "student",
  });

  await prisma.student.create({
    data: {
      id: demoStudentId,
      username: "student-demo",
      name: "Emma",
      surname: "Johnson",
      email: "emma.johnson@fredschool.example",
      phone: "+263-77-300-0001",
      address: fullAddress(),
      bloodType: pick(BLOOD_TYPES),
      sex: UserSex.FEMALE,
      birthday: yearsAgo(11),
      parentId: demoParentId,
      classId: demoClass.id,
      gradeId: demoClass.gradeId,
    },
  });

  const studentNames = namePool(54);
  const students = [];
  for (let i = 0; i < studentNames.length; i++) {
    const { name, sex } = studentNames[i];
    const surname = pick(SURNAMES);
    const cls = classes[i % classes.length];
    students.push(
      await prisma.student.create({
        data: {
          id: `student-${i + 1}`,
          username: `student.${name.toLowerCase()}${i}`,
          name,
          surname,
          email: `student.${name.toLowerCase()}${i}@fredschool.example`,
          phone: `+263-77-${String(300 + i).padStart(3, "0")}-${String(
            3000 + i
          ).padStart(4, "0")}`,
          address: fullAddress(),
          bloodType: pick(BLOOD_TYPES),
          sex,
          birthday: yearsAgo(6 + Math.floor(cls.name.charCodeAt(0) - 48)),
          parentId: pick(allParents).id,
          classId: cls.id,
          gradeId: cls.gradeId,
        },
      })
    );
  }
  const allStudents = [{ id: demoStudentId, classId: demoClass.id }, ...students];

  // ---------------------------------- EXAMS ----------------------------------
  console.log("Creating exams and assignments...");
  const demoExam = await prisma.exam.create({
    data: {
      title: "Mid-Term Mathematics Exam",
      startTime: atHour(daysAgo(-7), 9),
      endTime: atHour(daysAgo(-7), 11),
      lessonId: demoLesson.id,
    },
  });

  const exams = [demoExam];
  for (let i = 0; i < 11; i++) {
    const lesson = lessons[(i + 1) % lessons.length];
    exams.push(
      await prisma.exam.create({
        data: {
          title: `${lesson.name.split(" - ")[0]} Term Test ${i + 1}`,
          startTime: atHour(daysAgo(-3 - i), 9),
          endTime: atHour(daysAgo(-3 - i), 10),
          lessonId: lesson.id,
        },
      })
    );
  }

  const demoAssignment = await prisma.assignment.create({
    data: {
      title: "Algebra Practice Worksheet",
      startDate: daysAgo(2),
      dueDate: daysAgo(-5),
      lessonId: demoLesson.id,
    },
  });

  const assignments = [demoAssignment];
  for (let i = 0; i < 11; i++) {
    const lesson = lessons[(i + 2) % lessons.length];
    assignments.push(
      await prisma.assignment.create({
        data: {
          title: `${lesson.name.split(" - ")[0]} Homework ${i + 1}`,
          startDate: daysAgo(3 + i),
          dueDate: daysAgo(-2 - i),
          lessonId: lesson.id,
        },
      })
    );
  }

  // --------------------------------- RESULTS ----------------------------------
  console.log("Creating results...");
  await prisma.result.create({
    data: { score: 88, studentId: demoStudentId, examId: demoExam.id },
  });
  await prisma.result.create({
    data: {
      score: 95,
      studentId: demoStudentId,
      assignmentId: demoAssignment.id,
    },
  });

  const resultRows = [];
  for (let i = 0; i < 60; i++) {
    const student = pick(allStudents);
    const useExam = i % 2 === 0;
    resultRows.push({
      score: 45 + rand(56), // 45-100
      studentId: student.id,
      examId: useExam ? pick(exams).id : null,
      assignmentId: !useExam ? pick(assignments).id : null,
    });
  }
  await prisma.result.createMany({ data: resultRows });

  // ------------------------------- ATTENDANCE ---------------------------------
  console.log("Creating attendance history (last 4 school weeks)...");
  const attendanceRows = [];
  for (let dayOffset = 1; dayOffset <= 20; dayOffset++) {
    const date = daysAgo(dayOffset);
    if (date.getDay() === 0 || date.getDay() === 6) continue; // skip weekends

    // Demo student: strong but not perfect attendance for a realistic chart.
    attendanceRows.push({
      date,
      present: Math.random() > 0.1,
      studentId: demoStudentId,
      lessonId: demoLesson.id,
    });

    // A sample of other students across a handful of lessons.
    for (let i = 0; i < 15; i++) {
      const student = pick(allStudents);
      const lesson = pick(lessons);
      attendanceRows.push({
        date,
        present: Math.random() > 0.15,
        studentId: student.id,
        lessonId: lesson.id,
      });
    }
  }
  await prisma.attendance.createMany({ data: attendanceRows });

  // --------------------------------- EVENTS -----------------------------------
  console.log("Creating events and announcements...");
  const eventData = [
    {
      title: "Parent-Teacher Conference",
      description:
        "End-of-term conference to discuss student progress with class teachers.",
      classId: null,
      offset: -10,
    },
    {
      title: "Inter-House Athletics Day",
      description: "Annual athletics competition between the four school houses.",
      classId: null,
      offset: -18,
    },
    {
      title: "Grade 5 Science Fair",
      description: "Grade 5 students present their term science projects.",
      classId: demoClass.id,
      offset: -5,
    },
    {
      title: "Staff Development Day",
      description: "No classes - teachers attend curriculum training.",
      classId: null,
      offset: 6,
    },
    {
      title: "5A Class Trip - National Museum",
      description: "Class 5A field trip to the National Museum.",
      classId: demoClass.id,
      offset: -3,
    },
    {
      title: "Mid-Year Sports Gala",
      description: "Whole-school sports gala on the main field.",
      classId: null,
      offset: 14,
    },
  ];
  for (const e of eventData) {
    await prisma.event.create({
      data: {
        title: e.title,
        description: e.description,
        startTime: atHour(daysAgo(e.offset), 9),
        endTime: atHour(daysAgo(e.offset), 12),
        classId: e.classId,
      },
    });
  }

  const announcementData = [
    {
      title: "School Fees Reminder",
      description: "Term 2 fees are due by the end of the month. Contact the bursar with any questions.",
      classId: null,
      offset: -1,
    },
    {
      title: "New Library Books Available",
      description: "The library has received a new batch of fiction and reference books.",
      classId: null,
      offset: -4,
    },
    {
      title: "5A Mathematics Test Rescheduled",
      description: "The Mathematics test for class 5A has moved to next Monday.",
      classId: demoClass.id,
      offset: -2,
    },
    {
      title: "Uniform Policy Update",
      description: "Updated uniform guidelines take effect from next term - see the front office for details.",
      classId: null,
      offset: -12,
    },
    {
      title: "Road Closure Near School Gate",
      description: "Expect minor delays at drop-off this week due to nearby roadworks.",
      classId: null,
      offset: 0,
    },
    {
      title: "5A Excursion Consent Forms",
      description: "Please return signed consent forms for the museum trip by Friday.",
      classId: demoClass.id,
      offset: -6,
    },
  ];
  for (const a of announcementData) {
    await prisma.announcement.create({
      data: {
        title: a.title,
        description: a.description,
        date: daysAgo(a.offset),
        classId: a.classId,
      },
    });
  }

  console.log("\n✅ Seeding completed successfully.");
  console.log("\nDemo login accounts:");
  console.log("  Teacher: teacher-demo / (DEMO_TEACHER_PASSWORD)");
  console.log("  Parent:  parent-demo  / (DEMO_PARENT_PASSWORD)");
  console.log("  Student: student-demo / (DEMO_STUDENT_PASSWORD)");
  console.log(
    "  Admin:   created separately - run `npm run create-super-admin`"
  );
  console.log(
    "\nAll other seeded teachers/students/parents are for populating lists and dashboards only - they have no Clerk account and cannot log in."
  );
}

main()
  .catch((err) => {
    console.error("\n❌ Seeding failed:");
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });