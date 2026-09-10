# Demo Guide

A coherent walkthrough for showing this platform to a customer. It
follows one family and one class through the system so the demo tells a
story rather than feeling like random clicking.

## Before you start

1. Run the deployment steps in `DEPLOYMENT.md`.
2. Create the Super Admin (`npm run create-super-admin`).
3. Seed demo data (`npm run db:seed` with `ALLOW_DB_RESET=true` and the
   three `DEMO_*_PASSWORD` variables set - see `.env.example`).
4. Have three browser windows (or one regular + incognito) ready so you
   can show the Admin, Teacher, and Parent/Student views without
   repeatedly signing in and out.

## Demo accounts

| Role | Username | Password |
|---|---|---|
| Admin | whatever you set via `SUPER_ADMIN_USERNAME` (default `superadmin`) | `SUPER_ADMIN_PASSWORD` |
| Teacher | `teacher.demo` (Sarah Bennett) | `DEMO_TEACHER_PASSWORD` |
| Parent | `parent.demo` (Michael Johnson) | `DEMO_PARENT_PASSWORD` |
| Student | `student.demo` (Emma Johnson) | `DEMO_STUDENT_PASSWORD` |

These three demo accounts are deliberately connected: **Emma Johnson**
(student) is in class **5A**, her father is **Michael Johnson**
(parent), and her Mathematics teacher is **Sarah Bennett**, who also
supervises class 5A. Everything else seeded (dozens of other students/
teachers/parents) exists only to make the lists and charts look like a
real, busy school - those extra accounts have no login and aren't part
of the scripted demo.

## The walkthrough

**1. Login as Super Admin.**
Show the school-wide dashboard: total counts of admins/teachers/
students/parents, the student gender split, and the attendance chart
covering the whole school over the last several weeks.

**2. Show the student population.**
`List -> Students`. Point out search and class filtering. Open
**Emma Johnson**'s profile - her class (5A), her attendance record, and
her results.

**3. Show class & subject setup.**
`List -> Classes` and `List -> Subjects` - this is the structural setup
an admin does once per term (grades, class capacities, which teacher
teaches which subject).

**4. Demonstrate creating something live.**
From `List -> Announcements`, create a new announcement scoped to class
5A (e.g. "Reminder: bring signed permission slips tomorrow"). Show it
appear immediately in the list - this proves writes actually persist
and the UI refreshes, not just a static mockup.

**5. Switch to the Teacher account (Sarah Bennett).**
Show the teacher dashboard - her own schedule calendar, the classes she
teaches. Open `List -> Exams` and show the *Mid-Term Mathematics Exam*
already recorded for 5A, then open `List -> Results` and point out
Emma's exam and assignment scores. Optionally, create a new assignment
for her Mathematics lesson to show the workflow (title, dates) and note
that a teacher can only do this for lessons they actually teach - the
server enforces that even if someone tried to bypass the UI.

**6. Switch to the Parent account (Michael Johnson).**
Show that the parent dashboard mirrors what a parent actually cares
about: their child's schedule, attendance, results, and any
announcements/events for their child's class - all read-only from this
account.

**7. Show the Student account (Emma Johnson) briefly.**
Same information, from the student's own perspective.

**8. Return to Admin for the wrap-up.**
Show `List -> Events` (the school calendar of upcoming events) and
close on the dashboard again to reinforce the "one system, every role"
message.

## Things to say (and not say) about specific screens

- The **Finance** chart on the Admin dashboard is labeled "Sample
  data" - be upfront that it's illustrative, since there is no
  fee/billing module behind it yet in this build (see
  `FINAL_REPORT.md`). Don't present it as real financial data.
- Only `teacher.demo`, `parent.demo`, and `student.demo` can actually
  log in - the rest of the seeded people are for populating lists and
  charts. If asked "can I log in as any student," be clear that in this
  demo build only the three named accounts have real credentials
  (creating a real login for every seeded record is a one-line change
  to the seed script's scope, not a platform limitation).
- Attendance has no dedicated "take attendance" page yet in this build -
  it's viewed via charts/profiles, and seeded historically for the
  demo. If a customer specifically needs a daily attendance-taking
  screen, flag that as a follow-up item rather than searching for it
  live.
