# User testing with fictional data

Notice what helps, confuses, or gets in the way. Mark each workflow **Pass / Confusing / Bug / Not tested**.

## Start and sign in

Install Node.js 24, Git, and Docker Desktop; start Docker. These commands assume macOS/Linux or a Windows WSL2 terminal. For a fresh laptop checkout:

```sh
git clone --branch work https://github.com/jayAgr/Jay_Repository.git
cd Jay_Repository
npm ci
npm run db:start
npm run db:env
npm run dev
```

Open the app address printed in the terminal (normally `http://localhost:3000`). Open local Supabase Studio at `http://127.0.0.1:54323`, choose Authentication → Users, and create a fictional password-based user such as `tester@example.test`. Confirm its email if the creation dialog offers that option. Choose a test-only password; do not record it here. Sign in through the app. Public signup is disabled, and the two seeded accounts have no passwords.

**Expected:** a new user sees an empty private workspace. Reloading preserves sign-in. Signing out prevents access to Dashboard, Opportunities, and Files.

For later sessions, run `npm run db:start` and `npm run dev` from the checkout. Skip `db:env` if `.env.local` already exists. Stop Next.js with Ctrl+C; `npm run db:stop` preserves database data. Managed-cloud startup needs the extra commands in the [README](../README.md#managed-cloud-environment).

## Walk through the product

Use fictional names throughout. Choose dates relative to today; dashboard dates use America/New_York. Do not enter real CVs, transcripts, credentials, or personal records.

| Workflow | Try this | Expected behavior |
| --- | --- | --- |
| Opportunity | Opportunities → Add opportunity. Name it **Fictional Cedar Lab**, category Research, status Idea, with an upcoming deadline. Save, open Edit opportunity, change status to Active and add notes. | Changes survive reload; category/status/search filters find it. Editing creates no duplicate. |
| Contact | People → Add contact: **Fictional Morgan Reed**, relationship Mentor, email `morgan@example.test`. Return to the opportunity, choose Existing contact → Link contact. | Links work in both directions through Connected records. No duplicate person is created. |
| Task | Tasks → Add task: **Send fictional CV**, state To do, due today. Link it through the opportunity's Existing task control. Leave it unfinished until the dashboard check below. | The same task appears in Tasks and as the opportunity’s next action. |
| Dashboard and completion | Overview: find the due task in Needs action and the opportunity in Active opportunities. Create another task in Waiting with a follow-up date. Then edit the original task to Done. | Waiting appears separately. The done task disappears from Needs action and is no longer the opportunity's next outstanding action; it remains saved in Tasks. Priorities use dates/manual priority, not AI. |
| Experiences | Experiences → Add experience three times: **Fictional research lab**, **Fictional clinic**, **Fictional service program**. Choose Research, Clinical, and Service respectively. Add dates; optionally connect the lab to your opportunity/mentor. | Kinds, connections and dates persist. The Kind filter separates the three activities. |
| Hours | Hours → Add hours entry for each experience: 60, 30, and 90 minutes on a test date. Check Analytics and the experience details. | Totals increase by 1.00 research hour, 0.50 clinical hour, and 1.50 service hours. Entries remain individually accessible. Minutes, not decimal hours, are entered. |
| Project | Projects → Add project: **Fictional recovery tool**, kind Entrepreneurship, status Planning. In Milestones, add **Fictional prototype review**, a future target date, and select that project. | Project and milestone persist; the project shows its connected milestone and shared task controls. |
| Academics/degree | Courses → add **Fictional neuroscience course**, term Test term, 3 credits, status Completed. Requirements → add **Fictional science elective**, 3 credits required. Link the course on the requirement detail page. | Analytics gains 3 completed credits. Requirement status is manual; linking does not certify official requirements. |
| MCAT milestone | MCAT → add **Fictional MCAT plan**, goal 510, future exam date. Milestones → add **Register for fictional MCAT**, with a target date. Optionally add a Study session tied to the plan. | The exam target and open milestone appear on the timeline/calendar. Study sessions belong to the selected plan. The milestone is standalone: direct milestone–MCAT linking is not implemented. |
| Application milestone | Applications → add **Fictional school application**, school Fictional Medical School, cycle Test cycle, upcoming deadline. Milestones → add **Review fictional application** with a target date. | Application deadline and open milestone appear in dated views. The milestone is standalone; use the application's linked tasks for directly connected actions. Nothing is submitted to a school. |
| Calendar/timeline | Calendar → navigate to your test dates' month. Open a dated record, then check Timeline. Mark a milestone Done and revisit. | Dated views link to source records. Done milestones leave open views but remain saved. `.ics` export is a snapshot, not synchronization. |
| Private attachment | Files → upload a text file containing **Fictional document only**, linked to your opportunity. Download it. Sign out and try its copied download address. Optionally create `tester-two@example.test` in Studio and sign in separately. | Downloaded contents match. Signed-out access redirects to login. A second fictional user cannot see your records/files. No public file sharing is enabled. |
| Exports | Backup → download records JSON, opportunity CSV, and full ZIP. Open them outside the repository. | JSON includes your fictional records/links and version 2. CSV includes the opportunity. ZIP contains `records.json`, a file manifest, and document bytes. JSON alone does not include documents. |
| Mobile and keyboard | Resize the browser or use browser developer tools' device mode at about 390 px wide. Visit Overview, a form, Files, and Calendar. Use Tab/Shift+Tab and Enter. | Controls remain readable/reachable; focus is visible. Navigation may scroll horizontally, but the whole page should not require sideways scrolling. Required empty fields should prevent saving. |

## Recovery: test without deleting your workspace

1. Keep your downloaded records JSON outside the repository.
2. In your populated account, open Backup, choose that JSON, check the confirmation, and click Restore records.
3. **Expected:** restore is refused because the workspace is not empty; existing records remain unchanged.

Successful recovery requires an empty destination and original IDs no longer present in that database (or a separate fresh database). A second empty account alone is insufficient while the source records still exist. Do **not** reset the database or delete your testing account to work around this.

For the successful round trip, use the existing isolated browser test from the checkout:

```sh
npm run build
npx playwright install chromium
npm run test:auth -- --grep "record export restores"
```

**Expected:** one passing test. It creates temporary fictional users/linked records, exports them through the app, deletes only its generated source account, restores into a new temporary user, verifies links/ownership, and cleans up. Your manually entered account/records remain untouched. On a desktop, append `--headed` to the last command to watch. In the managed cloud, use installed Chromium as described in the README.

This success check is automated rather than a manual restore into your existing account. ZIP documents currently require manual re-upload; automatic binary restore is not implemented. See [recovery details](files-and-recovery.md).

The full database assertion suite expects untouched seed-only fixtures; do not reset your manual workspace just to satisfy that suite.

## Record feedback

Use fictional examples only. Do not include passwords, keys, exported records, or real personal information. Screenshots should show fictional data and exclude credentials.

| Category | Your notes |
| --- | --- |
| Confusing interactions | |
| Missing information | |
| Unnecessary features | |
| Features expected but not found | |
| Visual/design issues | |
| Bugs | |
| Ideas for later | |

Copy this small template for each specific finding:

```text
Workflow/page:
Browser and screen size:
Steps I took:
What I expected:
What happened:
Impact: blocked / inconvenient / cosmetic
Screenshot filename (optional, fictional data only):
Possible idea (optional, not an approved requirement):
```

Email, AI, automated discovery, live calendar sync and background notifications remain unconnected. In-app reminders appear on visits. Record observations now; save redesign decisions for the next review.
