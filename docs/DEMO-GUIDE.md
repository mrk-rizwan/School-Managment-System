# Giving a demo of ASMS

For whoever presents ASMS to a prospective school. The demo runs on the development laptop and is
shown in a web browser. ASMS is not on a public server yet (see "What is left" below).

To set ASMS up on a different PC (platform console, website and app), follow
[RUN-ON-YOUR-PC.md](RUN-ON-YOUR-PC.md).

## 1. Start it (about 3 minutes)

On the development laptop, in Git Bash, inside the project folder:

1. Start **Docker Desktop** from the Start menu and wait until it says it is running.
2. Start the database and the other services:
   ```sh
   docker compose up -d postgres redis mailpit minio
   ```
3. Start the website and the API (leave this window open):
   ```sh
   pnpm dev
   ```
4. In a **second** Git Bash window, start the background worker (leave it open too):
   ```sh
   pnpm --filter @asms/api worker
   ```
5. Open **http://localhost:3460/login** in Chrome. The first page load takes about a minute
   while the site compiles. After that it is fast.

To stop everything, close both windows (or press Ctrl+C in each).

## 2. Sign in

The demo school is **South Punjab Public School**. Its school code is **`sth3200`**.

Every demo account's password is the same as its username. The numbers are made up.

| Sign in as | Username and password | What they see |
|---|---|---|
| Principal | `3520200000001` | Everything: home figures, approvals, fees, reports, settings |
| Office assistant | `3520200000002` | Admissions, fee collection, attendance, certificates |
| Teacher (Ayesha Malik, class teacher of Class 1 A) | `3520200000011` | Their own classes, register, marks, diary |
| Parent (of the first child in Class 1 A) | `3520200000101` | Their child's attendance, fees and results |

Teachers 2 to 10 are `3520200000012` to `3520200000020`. Parents 2 and 3 are
`3520200000102` and `3520200000103`.

To switch from one role to another, sign out first. Alternatively, use a second browser or an
incognito window for the second role.

## 3. What is in the demo school

- Classes 1 to 5, each with sections A and B. There are 60 students, 10 teachers, an office
  assistant and the principal.
- Fees from April to December. Most families have paid up to October. November and December are
  owing, so fee collection has something real to collect.
- Attendance for ten days in October. There is no attendance since then, so mark today's register
  during the demo.
- A monthly test with marks in every subject.
- Six expenses. One (paint for the gate) is above the Rs 5,000 limit and is waiting in the
  principal's approvals.

## 4. A 15-minute demo script

1. **Principal**: the Home page (today's figures and the to-do list). Open **Approvals** and
   approve the gate-paint expense.
2. **Students**: search for a child and open their record. It shows their class, guardians, fees
   and attendance on one page.
3. **Fees**: collect a fee for a family that owes November and December. The receipt is
   numbered and printable. Show the day's cash report.
4. **Attendance**: mark today's register for a section. Absent children's parents would be
   alerted. In this demo, messages are recorded but not sent.
5. **Teacher**: sign in as the teacher and show their own class only. Then show marks entry.
6. **Parent**: sign in as the parent and show their child's attendance, fees owed and results.
7. **Reports**: show the financial statement and the attendance reports. Every report downloads
   as CSV.

Points worth saying:
- Each school's data is completely separate from every other school's.
- Nothing is ever deleted. Every correction is recorded with a reason.
- Parents on keypad phones are reached by SMS, and smartphone users by WhatsApp or the app.
- Logins are CNIC-based, created by the office. Parents do not need to register.

## 5. If something goes wrong

| Problem | Fix |
|---|---|
| The page will not open | Docker Desktop is not running, or `pnpm dev` stopped. Repeat steps 1 to 3. |
| Sign-in says the school is not found | Check the school code: `sth3200`. |
| "Too many attempts" | Sign-in locks after repeated wrong passwords. Wait 15 minutes, or use another account. |
| A fee or attendance action seems stuck | The worker window (step 4) is not running. Start it. |

Emails the system sends, such as password resets, are captured at **http://127.0.0.1:8025** and
never leave the laptop.

## 6. The Android app, on the laptop

The app runs on a virtual phone on the laptop, inside **Expo Go**, and uses the same demo school.
First do steps 1 to 4 above.

1. Open **Android Studio**, then **Device Manager**, and press Play next to **Medium_Phone**.
   Wait until the phone shows its home screen.
2. In a third Git Bash window, inside the project folder:
   ```sh
   cd apps/mobile
   npx expo start --go --android
   ```
   The first time, it installs Expo Go on the virtual phone. Then it opens the app (about a
   minute).
3. If the phone stays on "Bundling 89%", run these in another window. They connect the phone to
   the laptop directly, then reopen the app:
   ```sh
   ADB="$LOCALAPPDATA/Android/Sdk/platform-tools/adb.exe"
   "$ADB" reverse tcp:8081 tcp:8081
   "$ADB" shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8081" host.exp.exponent
   ```
4. Sign in with the same school code and accounts as the website. To switch roles, use
   **Account**, then **Sign out**.

A note about push notifications appears at the bottom of the app. Push notifications do not work
inside Expo Go; dismiss the note with its ×.

The app cannot be installed on a real phone yet (see below).

## 7. Not part of this demo

- **Real WhatsApp and SMS sending.** No account is connected, so nothing leaves the laptop.
- **The platform console** (how we manage all schools). It needs the owner's authenticator app.

## 8. What is left before a real school can use it

All the planned features (Phases 1 to 5) are built and tested. What remains is putting ASMS on a
server, and the accounts and decisions only the owner can provide:

1. **WhatsApp and SMS accounts** *(owner)*:
   - a Sendpk SMS account and PTA registration of the sender name, which takes 15 to 30 days, so
     start it first;
   - a host for WhatsApp (WAHA), or the Meta WhatsApp Business account;
   - then one real message of each kind is sent and checked before going live.
2. **A server and domain** *(owner)*: choose the hosting, buy the domain and an email-sending
   service (Resend). The deployment files are ready (Docker images, HTTPS proxy, nightly
   backups with a tested restore). Monitoring and alerts still need adding once the server
   exists.
3. **The Android app on Play Store** *(owner)*: a Firebase project (for notifications) and a Google
   Play developer account. Then a release build is made and published.
4. **Owner decisions** (listed in `docs/WORKLOG.md`, "Left to do", items 4 and 5). These include:
   - whether principals can be restricted;
   - whether a principal gets a one-time random password instead of their CNIC;
   - how to handle dates outside the academic year;
   - CNIC corrections after a login exists.
5. **The first school**: import its students, opening fee balances and past results, using the
   built importers. Then train the principal and office, and run a week alongside their paper
   registers.

Promised for after go-live (not built yet): merging duplicate guardians, reading payment
screenshots sent on WhatsApp, online admission applications, and an iPhone app.
