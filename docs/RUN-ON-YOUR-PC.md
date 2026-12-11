# Running ASMS on your own PC

This guide sets up the whole system on a Windows PC, so you can try every part of it. That
covers the **platform console** (where we manage all schools), the **school website**
(principal, office, teacher, parent) and the **Android app** (on a virtual phone).

Everything runs on your PC only. Nothing is sent to anyone, and no real SMS or WhatsApp messages
go out.

Allow about an hour the first time, mostly downloads. After that, starting it takes about two
minutes.

---

## Part 1. Install the tools (once)

Install these in order. Accept the default options unless a step says otherwise.

1. **Git for Windows**: https://git-scm.com/download/win. It includes **Git Bash**, the window
   you will type every command into below. To open it, press Start, type "Git Bash" and press
   Enter.
2. **Node.js 24 LTS**: https://nodejs.org (the Windows installer for version 24).
3. **Microsoft Visual C++ runtime** (pnpm needs it). In Git Bash:
   ```sh
   winget install Microsoft.VCRedist.2015+.x64
   ```
4. **pnpm** (the package manager). In Git Bash:
   ```sh
   npm install -g --allow-scripts=pnpm pnpm@12.3.4
   ```
   Close Git Bash and open it again. Then `pnpm -v` should print `12.3.4`.
5. **Docker Desktop**: https://www.docker.com/products/docker-desktop. It runs the database
   and the other services. Restart the PC if it asks. Open Docker Desktop once and wait until
   it says the engine is running.
6. **Android Studio** (only needed for the app): https://developer.android.com/studio. Open it
   once and let its setup wizard finish (choose "Standard"). The wizard downloads the Android
   tools.

---

## Part 2. Get the code and set it up (once)

All commands go in **Git Bash**. Paste each block and wait for it to finish before the next.

1. **Download the code** into a short folder, `C:\asms`. A long folder path makes Windows fail
   later.
   ```sh
   cd /c
   git clone https://github.com/mrk-rizwan/School-Managment-System.git asms
   cd /c/asms
   ```
2. **Create the settings file** (`.env`). It makes fresh random passwords and keys for your PC:
   ```sh
   node scripts/local-env.mjs
   ```
   It prints a **platform admin email and password**. **Write them down**, because you need
   them once, in Part 4.
   Keep `.env` private and never share it or upload it. Git is already set to ignore it.
3. **Start the database and services.** Docker Desktop must be running first.
   ```sh
   docker compose up -d --wait
   ```
4. **Install and prepare everything.** The first `pnpm install` takes 5 to 10 minutes.
   ```sh
   pnpm install
   pnpm --filter @asms/shared build
   pnpm --filter @asms/api db:generate
   pnpm --filter @asms/api db:migrate
   pnpm --filter @asms/api seed:platform-admin
   ```
   The last command prints `created`. That means your platform admin account exists.

---

## Part 3. Start the system (every time)

1. Open **Docker Desktop** and wait until it is running. Then, in Git Bash:
   ```sh
   cd /c/asms
   docker compose up -d
   ```
2. In that same window, start the website and the API. **Leave this window open.**
   ```sh
   pnpm dev
   ```
3. Open a **second** Git Bash window and start the background worker. **Leave it open too.**
   ```sh
   cd /c/asms
   pnpm --filter @asms/api worker
   ```

If Windows asks whether to allow Node.js on the network, choose **Allow** (private networks).

To stop everything, close the Git Bash windows. Your data stays saved.

---

## Part 4. The platform console, and creating a demo school

The platform console is where we, the provider, manage all the schools.

1. Open **http://localhost:3460/platform/login** in Chrome. The first load takes about a minute.
2. Sign in with the email and password from Part 2.
3. **Set up the authenticator.** The console asks you to scan a QR code with an authenticator
   app on your phone, such as Google Authenticator or Microsoft Authenticator. Scan it, then
   type the 6-digit code it shows.
4. **Choose a new password** of 12 characters or more. From now on, signing in needs your
   email, this password and the current 6-digit code from the authenticator app.
5. **Create a demo school:** go to **Schools**, then **New school**.
   - **School name:** anything, for example "Demo Public School".
   - **Short code:** 3 to 12 lower-case letters or digits, for example `demo`. **This is the
     school code people type when they sign in.**
   - Leave the time zone and fee due day as they are.
   - Tick **Fill with demo data for testing**, then press **Create school**.
6. The school's page shows the progress. **The fill takes about seven minutes.** The worker
   window from Part 3 must be open, or it stops at "Monthly charges". **Do not press "Issue
   principal login"**, because the fill creates the principal itself.

The demo school gets:
- Classes 1 to 5, each with sections A and B;
- 60 students, 10 teachers, an office assistant and a principal;
- the last ten days of attendance;
- a monthly test with marks;
- fees and payments, with some families owing;
- six expenses, one waiting for the principal's approval.

**Other things to try in the platform console:**
- **Schools**: each school's status and details.
- **Plans** and **Invoices**: the monthly subscription we charge schools.
- **Messaging**: delivery health for SMS and WhatsApp.
- **Support**: a time-limited, read-only look inside a school for helping them. The school's
  principal sees that it is open.
- **Settings**: platform defaults.

---

## Part 5. The school website

Open **http://localhost:3460/login**. Use the **school code** you chose in Part 4 (for example
`demo`).

Every demo account's username and password are the same number. The numbers are made up.

| Sign in as | Username and password |
|---|---|
| Principal | `3520200000001` |
| Office assistant | `3520200000002` |
| Teacher (class teacher of Class 1 A) | `3520200000011` |
| Parent (of the first child in Class 1 A) | `3520200000101` |

Teachers 2 to 10 are `3520200000012` to `3520200000020`. Parents 2 and 3 are `3520200000102`
and `3520200000103`.

For a suggested walkthrough (approvals, fee collection, attendance, marks, reports), see
sections 4 and 5 of `docs/DEMO-GUIDE.md`.

---

## Part 6. The Android app, on a virtual phone

1. **Create a virtual phone (once).** Open Android Studio. On its welcome screen, choose **More
   Actions**, then **Virtual Device Manager**.
   - Press **+** (Create virtual device), choose a phone (for example **Pixel 8**), then
     **Next**.
   - Pick the recommended system image and download it if it shows a download icon. Then press
     **Next**, then **Finish**.
2. **Start the virtual phone:** press **Play** next to it. Wait until it shows the phone's home
   screen.
3. With Part 3 running, open a **third** Git Bash window:
   ```sh
   cd /c/asms/apps/mobile
   export ANDROID_HOME="$LOCALAPPDATA/Android/Sdk"
   npx expo start --go --android
   ```
   - The first time, it installs **Expo Go** on the virtual phone. If it asks, press **Y**.
   - Then it opens the ASMS app, which takes about a minute.
   - Leave this window open.
4. **If the phone stays on "Bundling 89%"**, run this in another Git Bash window. It connects the
   phone to the PC directly and reopens the app:
   ```sh
   ADB="$LOCALAPPDATA/Android/Sdk/platform-tools/adb.exe"
   "$ADB" reverse tcp:8081 tcp:8081
   "$ADB" shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8081" host.exp.exponent
   ```
5. Sign in with the same **school code** and accounts as the website. To switch roles, go to
   **Account**, then **Sign out**.

**Things you may notice in the app:**
- A grey note about push notifications appears at the bottom. Push notifications do not work
  inside Expo Go; close the note with its ×.
- Screenshots of a parent's screens come out black. That is deliberate, to protect children's
  data.

---

## If something goes wrong

| Problem | What to do |
|---|---|
| `pnpm` fails with `STATUS_DLL_NOT_FOUND` | Install the Visual C++ runtime (Part 1, step 3). |
| `pnpm install` says "The system cannot find the path specified" | The folder path is too long. Clone into `C:\asms` (Part 2, step 1). |
| `docker compose` fails to connect | Docker Desktop is not running. Open it and wait. |
| A port is already in use (5432, 6379, 3460 or 3461) | Another program uses it, often a separate PostgreSQL install. Stop that program. |
| The website does not open | The `pnpm dev` window was closed or shows an error. Start it again (Part 3). |
| The demo fill stops at "Monthly charges" | The worker window (Part 3, step 3) is not running. Start it. |
| "Too many attempts" when signing in | Sign-in locks after repeated wrong passwords. Wait 15 minutes. |
| The virtual phone will not start | Turn on virtualization in the PC's BIOS. In Windows Features, enable **Windows Hypervisor Platform**, then restart. |
| The app says "No connection" | The `pnpm dev` window must be running. The virtual phone reaches the PC's API by itself. |

Emails the system sends, such as password resets, are captured at **http://127.0.0.1:8025** and
never leave the PC.

## Getting the latest version later

```sh
cd /c/asms
git pull
pnpm install
pnpm --filter @asms/shared build
pnpm --filter @asms/api db:generate
pnpm --filter @asms/api db:migrate
```
