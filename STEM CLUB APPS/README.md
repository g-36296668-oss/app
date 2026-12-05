# STEM Room Booking

A single-file booking page for the school STEM room. Hourly slots from 06:50 to 16:30,
teacher approval on every request, and an announcement banner for maintenance or exam weeks.

Everything is in **`index.html`** — no build step, no npm, no server code.

---

## 1. Deploy it (2 minutes)

The page works the moment it is deployed. Without a Firebase config it runs in
**demo mode**: bookings save only in the browser that made them, which is fine for
trying it out. Step 2 turns it into a real shared schedule.

### GitHub Pages

1. Create a repository, e.g. `stem-room-booking`.
2. Upload `index.html` and `README.md` to the repository root.
3. **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*,
   Branch = `main`, Folder = `/ (root)`. Save.
4. Wait about a minute. The site appears at
   `https://<your-username>.github.io/stem-room-booking/`.

### Vercel

1. Push the same repository to GitHub.
2. On vercel.com → **Add New → Project** → import the repository.
3. Framework Preset = **Other**. Leave Build Command empty and Output Directory empty.
4. Deploy. You get a `https://<project>.vercel.app` URL, and every future `git push`
   redeploys automatically.

No `vercel.json` or config file is needed — Vercel serves `index.html` at the root.

---

## 2. Make the schedule shared (5 minutes)

Static hosting can't store data, so bookings live in **Firebase Firestore**. The free
Spark plan is far more than a school needs.

1. Go to <https://console.firebase.google.com> → **Add project**. Skip Google Analytics.
2. **Build → Firestore Database → Create database**. Choose *Production mode* and a
   region near you (`asia-southeast1` for Malaysia).
3. **Build → Authentication → Get started → Sign-in method → Anonymous → Enable.**
   This lets the page read and write without anyone logging in, while still keeping the
   database closed to the open internet.
4. **Project settings (gear icon) → General → Your apps → Web (`</>`)**. Register the app.
   Firebase shows a `firebaseConfig` object.
5. Open `index.html`, find `FIREBASE_CONFIG` near the bottom of the file (it is the first
   thing in the `SETTINGS` block), and replace every `PASTE_…` value with yours:

   ```js
   var FIREBASE_CONFIG = {
     apiKey:            "AIza…",
     authDomain:        "stem-room-1234.firebaseapp.com",
     projectId:         "stem-room-1234",
     storageBucket:     "stem-room-1234.appspot.com",
     messagingSenderId: "123456789012",
     appId:             "1:1234:web:abcd"
   };
   ```

   These values are meant to be public — they identify your project, they are not secrets.
   What protects the data is the rules in step 6.

6. **Firestore Database → Rules**, replace everything with this, then **Publish**:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {

       // Booking requests: anyone signed in may read, create, or cancel.
       // Nobody may edit a request after it is sent.
       match /bookings/{doc} {
         allow read, create, delete: if request.auth != null;
         allow update: if false;
       }

       // Approvals and announcements.
       match /decisions/{doc} { allow read, write: if request.auth != null; }
       match /settings/{doc}  { allow read, write: if request.auth != null; }
     }
   }
   ```

7. Commit and push. Done — everyone on the link now sees the same schedule, updating live.

---

## 3. Set the teacher passcode

In the `SETTINGS` block of `index.html`:

```js
var TEACHER_PASSCODE = "stem2026";
```

Change it before you share the link. Click **Teacher mode** in the top-right corner and
enter it to unlock approvals, announcements, and room details. The browser remembers it
until you click **Exit**.

**Be aware:** the passcode sits in the page source, so a student who opens developer tools
can find it. It stops casual meddling, not a determined person. If you need approvals to be
properly locked down, switch Anonymous sign-in for **Google sign-in** and change the rules
for `decisions` and `settings` to check the signed-in email:

```
allow write: if request.auth.token.email in ['you@moe-dl.edu.my', 'cikgu2@moe-dl.edu.my'];
```

That is enforced by Firestore itself and cannot be bypassed from the browser.

---

## What's in the app

**For students and teachers booking**

- Mon–Fri week strip; each day shows at a glance which hours are taken (teal) or waiting (amber).
- Nine bookable hours: 06:50–07:50, 07:50–08:50, 08:50–09:50, 10:20–11:20, 11:20–12:20,
  12:20–13:20, 13:20–14:20, then 14:30–15:30 and 15:30–16:30 after school.
  Rehat 09:50–10:20 is not bookable; hours already past are closed.
- Request form: name, school email (required and validated), teacher or student, class,
  pax up to 50, purpose, and equipment (3D printer / Arduino sets / projector).
- Requests arrive as **Waiting**. A **Your requests** panel tracks the ones made from that
  browser and lets the person cancel them.

**For the teacher in charge**

- **Approvals** queue for the whole week, with a mailto link for each requester.
  Approving an hour automatically declines the other requests for that same hour, so the
  room can never be double-booked.
- **Announcement**: pick Notice / Under maintenance / Exam period, write a message, set a
  date range, and optionally tick *Close the room for these dates* — the banner appears for
  everyone, those days turn red, and new requests are refused. **Take down** clears it.
- **Room details**: rename the room and edit the capacity and facilities line.
- **Remove sample bookings** clears the demo rows.

## Editing the schedule

Slot times live in one array near the top of the script in `index.html`:

```js
var SLOTS = [
  {id:"s1", start:"06:50", end:"07:50"},
  ...
  {id:"rehat", start:"09:50", end:"10:20", brk:true, label:"Rehat — room closed"},
  ...
];
```

Keep the `id` values stable — existing bookings refer to them. Adding a slot means adding a
new unique `id`.
