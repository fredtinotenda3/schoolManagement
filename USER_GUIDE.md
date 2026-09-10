# User Guide

This guide covers the modules that actually exist in this build. It's
written for someone who has never used the platform before.

## Signing in

Go to the site's root URL. Sign in with the username and password for
your account (there is no separate "sign up" flow for this app - all
accounts are created by an administrator). See `DEMO_GUIDE.md` for the
demo credentials if you're exploring a demo instance.

After signing in you're taken straight to your role's dashboard
(`/admin`, `/teacher`, `/student`, or `/parent`).

## Roles at a glance

| Role | Can do |
|---|---|
| **Admin** | Full access: manage teachers, students, parents, classes, subjects, lessons, exams, assignments, results, events, and announcements. |
| **Teacher** | View their own classes and students; create/update/delete exams, assignments, and results for lessons they teach; view their own schedule. |
| **Student** | View their own class, schedule, exams, assignments, results, and attendance. |
| **Parent** | View the same information as their child(ren), across all of their linked children. |

Every page is enforced on the server, not just hidden in the UI - if you
try to open a page or trigger an action your role isn't allowed to use,
the server rejects it (see `FINAL_REPORT.md` for details on the RBAC
fixes made to guarantee this).

## Dashboard overview

Each dashboard shows role-appropriate summary cards and charts:

- **Admin**: counts of admins/teachers/students/parents, a student
  gender breakdown, a school-wide attendance chart, a calendar of
  upcoming events, and the latest announcements. The "Finance" chart on
  the admin dashboard is illustrative sample data - there is no fee/
  billing module in this build (see `FINAL_REPORT.md`).
- **Teacher / Student / Parent**: a schedule calendar for the relevant
  class(es), upcoming events, and announcements.

## Student management (Admin only)

`List -> Students`. Search, filter by class, paginate. "Create" opens a
form that creates both a real login account (via Clerk) and the
student's school record in one step - the two are always kept in sync
(updating or deleting a student updates/removes their login too).
Clicking a student's name opens their profile, showing their class,
attendance, and results.

## Teacher management (Admin only)

`List -> Teachers`. Same pattern as students: creating a teacher
creates their login account and assigns the subjects they teach.
Clicking a teacher opens their profile with their subjects, classes,
and schedule.

## Parent management (Admin only)

`List -> Parents`. Create/update parent accounts and see which
students are linked to each parent. A parent cannot be deleted while
they still have students linked to them - reassign or remove the
students first.

## Classes & Subjects (Admin only)

`List -> Classes` and `List -> Subjects`. Classes have a grade, a
capacity, and an optional supervising teacher. Subjects can have
multiple teachers assigned.

## Lessons (Admin only)

`List -> Lessons`. A lesson ties a subject, a class, a teacher, a day
of the week, and a time slot together - this is what exams,
assignments, and attendance are all attached to.

## Exams, Assignments & Results

`List -> Exams`, `List -> Assignments`, `List -> Results` (visible to
Admin and Teacher; Students/Parents see only their own via their
dashboards and profile pages). Teachers can only create/update/delete
exams, assignments, and results for lessons they actually teach -
enforced on the server, not just hidden in the menu.

A Result is attached to either an Exam or an Assignment (never both) -
pick the assessment type in the form and the matching dropdown appears.

## Attendance

Attendance is recorded per student per lesson and shown as charts on
dashboards and student profiles. There is currently no standalone
"mark attendance" page in this build - see `FINAL_REPORT.md` for how to
extend this if you need one for your rollout.

## Announcements & Events (Admin manages; everyone views)

`List -> Announcements` and `List -> Events`. Both can optionally be
scoped to a single class ("Class" dropdown) or left for the whole
school. Admin can create, update, and delete; every role sees the ones
relevant to them (whole-school items, plus anything scoped to their own
class) on their dashboard sidebar.

## Timetable / calendar

Each dashboard shows a weekly calendar of the relevant lessons
(admin/teacher/parent/student views all use the same calendar
component, scoped to what's relevant to that account).

## Settings / account

There is no in-app "Settings" page for editing your own profile in this
build - profile fields are managed by an Admin via the relevant
create/update form. Password resets for a specific user can be done by
an Admin re-opening that user's "Update" form.
