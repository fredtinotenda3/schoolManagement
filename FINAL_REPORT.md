# Final Report

## Summary

This project (a Next.js 14 + Prisma + Clerk School Management Dashboard)
was roughly 70% complete when received: five of eleven entities had
full Create/Read/Update/Delete support, but the other six (Parent,
Lesson, Assignment, Result, Event, Announcement) had list/view pages
only - their Create/Update buttons would crash, and their Delete
buttons were miswired to delete a *Subject* instead. Several
authorization checks were commented out, database writes weren't
refreshing the UI, and there was no way to create demo/admin logins or
realistic seed data. None of the seeded records in the original
`prisma/seed.ts` had real login accounts, so nothing could actually be
demonstrated end-to-end.

This pass completes the missing CRUD, fixes the authorization and
data-integrity bugs found along the way, and adds the credential/seed/
documentation tooling needed to run a live customer demo.

## Files changed

**Rewritten (bug fixes / new functionality in existing files):**
- `src/lib/actions.ts` - re-enabled authorization checks that were
  commented out (Exam mutations); added the same teacher-ownership
  scoping to new Assignment/Result actions; fixed every mutation's
  `revalidatePath` (previously commented out, so pages didn't refresh
  after writes); added full create/update/delete for Parent, Lesson,
  Assignment, Result, Event, Announcement.
- `src/lib/formValidationSchemas.ts` - added `parentSchema`,
  `lessonSchema`, `assignmentSchema`, `resultSchema`, `eventSchema`,
  `announcementSchema`.
- `src/components/FormContainer.tsx` - added the related-data lookups
  (dropdown options) the six new forms need, with teacher-scoped
  filtering for exam/assignment/result options when a teacher is
  logged in.
- `src/components/FormModal.tsx` - fixed `deleteActionMap` (was
  routing Parent/Lesson/Assignment/Result/Event/Announcement deletes
  to `deleteSubject` - a live data-corruption bug); registered the six
  new form components; delete failures now show a message instead of
  failing silently.
- `src/components/forms/ExamForm.tsx` - fixed a datetime-local
  prefill bug (raw `Date` objects don't render in that input type) and
  a copy-paste bug where the lesson dropdown's default value read
  `data?.teachers` instead of `data?.lessonId`.
- `src/middleware.ts` - removed a leftover `console.log(matchers)`
  debug statement; fixed a redirect bug where an unauthenticated or
  roleless user would be sent to a broken `/undefined` URL instead of
  the sign-in page.
- `next.config.mjs` - added `res.cloudinary.com` to the allowed image
  hosts (uploaded student photos would otherwise fail to render, since
  only `img.clerk.com` was previously whitelisted).
- `src/app/(dashboard)/list/assignments/page.tsx` - fixed an operator-
  precedence bug (`role === "admin" || (role === "teacher" && <Form/>)`)
  that meant admins never saw the "create assignment" button; switched
  from calling `FormModal` directly (with no related data) to
  `FormContainer`, which the new AssignmentForm requires.
- `src/app/(dashboard)/list/results/page.tsx` - added `studentId`/
  `examId`/`assignmentId` to the row data passed to the update form (so
  editing a result correctly preselects the current student/exam/
  assignment instead of defaulting to the first option); fixed a
  display bug that printed a student's first name twice instead of
  first name + surname.
- `src/components/FinanceChart.tsx` - labeled the chart "Sample data"
  so it can't be mistaken for real figures in front of a customer (see
  "Known limitations" below - there is no fee/finance module backing
  it).
- `package.json` - added `typecheck`, `db:seed`, `db:reset`,
  `create-super-admin`, `reset-super-admin` scripts; switched the
  Prisma seed runner from `ts-node` (referenced in `package.json` but
  never actually installed, so seeding would have failed with "cannot
  find module") to `tsx`; added `tsx` and `dotenv` as dev dependencies.
- `prisma/seed.ts` - complete rewrite (see "Seed data" below).

**New files:**
- `src/components/forms/ParentForm.tsx`
- `src/components/forms/LessonForm.tsx`
- `src/components/forms/AssignmentForm.tsx`
- `src/components/forms/ResultForm.tsx`
- `src/components/forms/EventForm.tsx`
- `src/components/forms/AnnouncementForm.tsx`
- `scripts/createSuperAdmin.ts`
- `.env.example`
- `DEPLOYMENT.md`
- `USER_GUIDE.md`
- `DEMO_GUIDE.md`
- `FINAL_REPORT.md` (this file)

## Authentication

This app authenticates entirely through **Clerk** - there is no
separate password table to reset, so "forgotten credentials" is solved
by creating/resetting Clerk accounts, not by a database migration.

- **Super Admin**: `npm run create-super-admin`, configured via
  `SUPER_ADMIN_USERNAME` / `SUPER_ADMIN_PASSWORD` / `SUPER_ADMIN_EMAIL`
  / `SUPER_ADMIN_FIRST_NAME` / `SUPER_ADMIN_LAST_NAME` in your `.env`.
  It looks up the username in Clerk first; if found, it resets the
  password and role instead of creating a duplicate account, so it's
  safe to run repeatedly (e.g. whenever you forget the password again).
  It also upserts the matching `Admin` row in Postgres. No plaintext
  password is ever written to the database - Clerk owns credential
  storage/hashing; Postgres only stores an id/username pointer.
- **Demo accounts**: three real, loggable-in Clerk accounts
  (`teacher.demo`, `parent.demo`, `student.demo`) are created by
  `prisma/seed.ts`, configured via `DEMO_TEACHER_PASSWORD` /
  `DEMO_PARENT_PASSWORD` / `DEMO_STUDENT_PASSWORD`. Like the admin
  script, re-running the seed reuses the existing Clerk account for
  each (by username) rather than creating duplicates, so credentials
  stay valid across reseeds.
- No second authentication system was introduced; both scripts use the
  same `@clerk/clerk-sdk-node` client the app itself uses.

## Seed data

`npm run db:seed` (guarded by `ALLOW_DB_RESET=true` - see "Database
safety" below) now creates:

- 6 grades, 9 classes (with realistic capacities)
- 10 subjects
- 12 teachers (1 real login: `teacher.demo`; 11 with synthetic IDs for
  populating lists)
- 23 parents (1 real login: `parent.demo`; 22 synthetic)
- 55 students (1 real login: `student.demo`; 54 synthetic), distributed
  across classes with parent links
- 29 lessons across all classes/subjects/teachers
- 12 exams, 12 assignments, ~62 results (a mix of exam- and
  assignment-based, realistic score spread)
- Attendance history for the last 4 school weeks (~230 records, skips
  weekends, ~85-90% presence rate)
- 6 events and 6 announcements, several scoped to the demo class (5A)
  and several whole-school

The three demo-login accounts are deliberately linked into one
coherent story (see `DEMO_GUIDE.md`): Emma Johnson (student) is in
class 5A; her father Michael Johnson is the linked parent; her
Mathematics teacher, Sarah Bennett, also supervises class 5A. This
lets a single login-swap during a demo show the same data from three
different angles.

Only the three named accounts have real Clerk logins - the remaining
~100 seeded people exist purely to make dashboards, counts, and charts
look like a genuinely busy school. Documented clearly in
`DEMO_GUIDE.md` so nobody is surprised mid-demo.

**Resetting**: `npm run db:seed` again (with the required env vars) wipes
and regenerates every seeded table except `Admin`, which is managed
solely by the Super Admin script. `npm run db:reset` runs
`prisma migrate reset` (drops and recreates the dev database via
migrations) and then auto-runs the seed.

## Security / RBAC fixes

- **Exam mutations** (`createExam`, `updateExam`, `deleteExam`) had
  their role/ownership checks commented out in the code as received -
  meaning any authenticated user who called those server actions
  directly (bypassing the UI, which only shows the buttons to
  admins/teachers) could create, edit, or delete any exam. Re-enabled,
  and `deleteExam` now also enforces that a teacher can only delete
  exams belonging to their own lessons (previously it checked create/
  update ownership but not delete).
- Extended the same "teacher may only touch their own lessons" pattern
  to the newly-implemented **Assignment** and **Result** actions,
  since those are exactly the kind of mutation a teacher should be
  scoped to.
- **Every mutation now re-checks the caller's role/id from the Clerk
  session server-side** before touching the database - the UI hiding a
  button for the wrong role was never sufficient on its own, since
  Next.js Server Actions are directly callable.
- Fixed the **delete-action mismatch** described above (Parent/Lesson/
  Assignment/Result/Event/Announcement deletes were all wired to
  `deleteSubject`) - this was a live data-corruption risk, not just a
  missing feature.
- Fixed the **middleware redirect bug** that could send an
  unauthenticated or roleless request to a broken `/undefined` route.

## UI/UX

- Fixed the admin-visibility bug on the Assignments page (operator
  precedence meant admins never saw the "create" button).
- Fixed a datetime prefill bug on the Exam form and applied the same
  fix proactively to the new Lesson/Assignment/Event forms (all use
  `datetime-local` inputs).
- Fixed a copy/paste bug in the Exam form's lesson dropdown default
  value.
- Fixed a Results-page display bug (was showing "Firstname Firstname"
  instead of "Firstname Surname").
- Added `res.cloudinary.com` to the Next.js image allow-list so
  uploaded student photos actually render instead of throwing a Next
  Image error.
- Labeled the admin dashboard's Finance chart as sample data (see
  "Known limitations") so it isn't presented to a customer as real
  figures.
- Delete confirmations now show a specific error message on failure
  (e.g. "still referenced by other records") instead of failing
  silently.

## Deployment

See `DEPLOYMENT.md` for the full walkthrough. In short: install
dependencies, configure `.env` from `.env.example`, run
`prisma migrate deploy` + `prisma generate`, run
`npm run create-super-admin`, optionally seed demo data, then
`npm run build && npm run start` (or deploy to Vercel with the same
environment variables configured in the dashboard).

## Environment variables

Documented in full, with inline explanations, in `.env.example`.
Required for the app to run at all: `DATABASE_URL`,
`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`. Optional:
Cloudinary variables (photo upload widget only) and
`NEXT_PUBLIC_APP_URL`. Script-only variables (`SUPER_ADMIN_*`,
`DEMO_*_PASSWORD`, `ALLOW_DB_RESET`) are also documented there, clearly
separated from the app's own runtime configuration. No real secrets
were found committed in the repository, and none were added.

## Database safety

The seed script is destructive by design (it needs to regenerate a
consistent demo dataset), so it:
- Refuses to run at all unless `ALLOW_DB_RESET=true` is explicitly set.
- Never touches the `Admin` table or Clerk admin accounts - Super Admin
  management is entirely separate, via `scripts/createSuperAdmin.ts`.
- Reuses (rather than recreates) the three demo Clerk accounts across
  reseeds, so repeated demo prep doesn't pile up duplicate Clerk users.

`npm run db:reset` (which runs `prisma migrate reset`) is Prisma's own
destructive dev command and is only appropriate for local/dev
databases, as documented in `DEPLOYMENT.md`.

## Testing

Run in this environment:
- `npm install` - succeeded.
- `npx tsc --noEmit` - **could not complete**: it requires a generated
  Prisma client, and `npx prisma generate` failed here because this
  sandbox's network allowlist blocks `binaries.prisma.sh` (Prisma's
  engine-binary CDN), returning `403 Forbidden` even with
  `PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1` set. This is a restriction
  of the sandbox this work was done in, not a code issue - a normal
  developer machine, CI runner, or Vercel's build environment all have
  the network access `prisma generate` needs. **Please run
  `npx prisma generate && npx tsc --noEmit` yourself after pulling
  these changes** to get a real typecheck result.
- As a partial substitute, every new/rewritten TypeScript/TSX file was
  parsed with the TypeScript ESLint parser (`npx eslint <files> --parser
  @typescript-eslint/parser`) to catch gross syntax errors - all passed
  with no parse errors. This does **not** catch type-level mistakes
  (e.g. a wrong Prisma field name), so treat it as a syntax sanity
  check, not a substitute for the full typecheck above.
- `npm run lint` / `npm run build` / `npm test` - **not run**, for the
  same Prisma-engine reason (`build` depends on `prisma generate`; no
  test suite exists in this repository to run).
- I did not claim any of the above passed beyond what's stated here.
  Please run `npm run build` yourself before your demo to confirm a
  clean build in your own environment.
- Manual code review: traced every new server action against its
  calling form and list page to confirm field names, related-data
  shapes, and role checks line up (documented inline in "Files
  changed" above); cross-checked the seed script's creation order
  against foreign-key dependencies (grades before classes, classes
  before lessons/students, etc.).

## Known limitations

- **No fee/billing, library, or transport modules exist in the Prisma
  schema.** The admin dashboard's "Finance" chart is static sample data
  left over from the original template - it is now labeled as such
  rather than removed, since removing it would reduce visual richness
  for no functional gain, but it should not be presented as real
  figures. Adding real fee/library/transport modules would require new
  Prisma models, migrations, and UI - out of scope for this pass, which
  focused on completing and fixing the modules the schema already
  defines, per your instruction not to invent unsupported modules.
- **No dedicated "take attendance" page.** Attendance rows exist in the
  schema and are seeded/displayed (charts, student profiles), but
  there's no admin/teacher UI to mark today's attendance. This is a
  reasonably large addition (a new form + action + page) that wasn't
  included in this pass; flagged in `USER_GUIDE.md` and `DEMO_GUIDE.md`
  so it's not a surprise if asked about live.
- **Only 3 seeded accounts have real logins** (`teacher.demo`,
  `parent.demo`, `student.demo`); the rest of the ~100 seeded
  teachers/students/parents exist for populating lists/dashboards only
  and cannot sign in. Extending every seeded record to a real Clerk
  account is straightforward but would multiply Clerk API calls and
  seeding time considerably, and wasn't necessary for a coherent demo
  story.
- **Build/typecheck could not be fully verified in this environment**
  due to the sandbox's network restriction on Prisma's engine CDN (see
  "Testing" above). Please run `npm run build` yourself before the
  demo.
- `@clerk/clerk-sdk-node` (used for user management in `actions.ts` and
  the two scripts) is Clerk's older Node SDK; Clerk's current
  recommendation is `@clerk/backend`. It was kept as-is per the
  instruction to continue from the existing architecture rather than
  replace working functionality - flagging it here as a
  forward-looking modernization item, not a bug.

## Demo readiness

With the fixes above, the previously-broken flows (creating an
announcement, event, parent, lesson, assignment, or result; deleting
any of those without corrupting a Subject; exam mutations bypassing
authorization; pages not refreshing after a write) are resolved, and
there is now a real, repeatable path from a fresh clone to a
logged-in, populated demo (`DEPLOYMENT.md` -> `create-super-admin` ->
`db:seed` -> `DEMO_GUIDE.md`). The one thing I cannot personally
confirm from this sandbox is a clean `npm run build` output, purely
because of the network restriction described above - please run it
yourself once before tomorrow's demo, and everything else here has
been traced through manually and should build cleanly.
