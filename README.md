# 🏏 DPL — DEVJINAGAR PREMIER LEAGUE · SEASON 2

Premium player registration & auction platform. Cinematic IPL-style frontend, secure admin
dashboard, real Excel exports. **₹0 mandatory cost** — everything runs on free tiers.

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (React 18) + TypeScript + Tailwind CSS |
| Animation | Framer Motion + GSAP-style canvas effects (all free/open-source) |
| Backend | Next.js API Routes (Node.js) |
| Database | Supabase (PostgreSQL) — free tier |
| Image storage | Supabase Storage (private bucket) — free tier |
| Excel | ExcelJS (open source) |
| Auth | bcrypt password hashing + iron-session encrypted cookies |
| Icons | Lucide React |
| Hosting | Vercel free tier |

---

## 📁 Project structure

```
dpl-season-2/
├─ app/
│  ├─ page.tsx                     # Public site (intro, hero, form, sponsors, footer)
│  ├─ layout.tsx / globals.css
│  ├─ admin/page.tsx               # Admin login
│  ├─ admin/dashboard/page.tsx     # Admin dashboard (players, auction, exports, sponsors)
│  └─ api/
│     ├─ register/route.ts         # Player registration (validation, upload, duplicate check)
│     ├─ settings/route.ts         # Public: is registration open?
│     └─ admin/
│        ├─ login/route.ts         # Login/logout (bcrypt + session cookie)
│        ├─ bootstrap/route.ts     # First-admin creation (runs once)
│        ├─ stats/route.ts         # Dashboard overview
│        ├─ players/route.ts       # List + search + filter + sort
│        ├─ players/[id]/route.ts  # Edit / delete / status changes
│        ├─ players/[id]/photo/    # Signed photo URLs (private bucket)
│        ├─ export/route.ts        # Excel + CSV exports (ExcelJS)
│        ├─ sponsors/route.ts      # Sponsor logo upload/list
│        └─ settings/route.ts      # Toggle registration open/closed
├─ components/                     # Intro, Atmosphere (canvas VFX), Hero, Form, Sponsors, Footer
├─ database/schema.sql             # ⭐ Run this once in Supabase
├─ scripts/generate-admin-hash.mjs # Bcrypt hash generator
├─ public/logos/                   # Your original sponsor logos (bundled)
├─ .env.example                    # Copy to .env.local and fill in
└─ README.md
```

---

## 🚀 SETUP — PART 1: RUN LOCALLY (on your computer)

### Step 1 — Install Node.js

Download the **LTS** version from <https://nodejs.org> and install it (free).
Check it works: open **Command Prompt** and run `node --version`.

### Step 2 — Install project dependencies

Open Command Prompt **inside the `dpl-season-2` folder** and run:

```
npm install
```

### Step 3 — Create a free Supabase account

1. Go to <https://supabase.com> → **Start your project** → sign up free (GitHub login works).
2. Click **New project**. Name it `dpl-season-2`. Choose a region near you (e.g. Mumbai `ap-south-1`).
3. Set a database password (save it somewhere). The **free tier needs no credit card**.

### Step 4 — Run the database setup SQL

1. In your Supabase project: **SQL Editor** → **New query**.
2. Open the file `database/schema.sql` from this project, copy **all** of it, paste it, click **Run**.
   This creates: players table, admin table, settings, auto registration-IDs (`DPL2-00001`…),
   Row Level Security (public can read NOTHING), storage buckets and triggers.
3. The SQL creates a first admin account:
   - username: `admin`
   - password: `ChangeMe-DPL2`
   - **⚠️ Change this password immediately** (see Step 7).

### Step 5 — Get your Supabase keys

In Supabase: **Project Settings → API**. Copy three values:

- `Project URL` → this is `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (**secret — server only**)

### Step 6 — Configure environment variables

1. Rename `.env.example` to `.env.local` (in the `dpl-season-2` folder).
2. Fill in your three Supabase values.
3. Set `SESSION_SECRET` to any long random string (32+ characters).
   You can generate one at <https://generate-secret.vercel.app/32>.

### Step 7 — Set your own admin password (recommended)

In Command Prompt inside the project:

```
node scripts/generate-admin-hash.mjs "YourNewPassword123"
```

Copy the printed hash. In Supabase **SQL Editor**, run:

```sql
UPDATE admin_users SET password_hash = 'PASTE_HASH_HERE' WHERE username = 'admin';
```

### Step 8 — Start the website

```
npm run dev
```

Open <http://localhost:3000> — the site is live.
Admin dashboard: <http://localhost:3000/admin>

### Step 9 — Test the full workflow (matches your checklist)

1. ✅ Open the website → cinematic intro plays → hero appears.
2. ✅ Fill the registration form (every field is mandatory), upload a photo, tick the ₹100 declaration.
3. ✅ Submit → success animation with your Registration ID (`DPL2-00001`).
4. ✅ Data is in Supabase: **Table Editor → players**.
5. ✅ Go to `/admin`, log in.
6. ✅ Dashboard shows the player in overview + player list.
7. ✅ Click ✏️ to edit player info, save.
8. ✅ Auction tab → mark SOLD → pick a team → toggle ₹100 fee PAID.
9. ✅ Excel/Data tab → **Export All Players to Excel** → open the file — real data is inside.
10. ✅ Mobile: open the site on your phone (same Wi-Fi: `http://YOUR-PC-IP:3000`) — the form is mobile-first.
11. ✅ Security: open `/admin/dashboard` in a logged-out browser → you are bounced to login. Player mobile numbers/photos are never public (RLS + private bucket).

---

## 🌐 SETUP — PART 2: FREE DEPLOYMENT (GitHub + Vercel, ₹0)

### Step 1 — GitHub (free)

1. Create a free account at <https://github.com>.
2. Create a new **private** repository named `dpl-season-2`.
3. In Command Prompt, inside the `dpl-season-2` folder:

```
git init
git add .
git commit -m "DPL Season 2 launch"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/dpl-season-2.git
git push -u origin main
```

> `.gitignore` already excludes `.env.local` and `node_modules` — your secrets never go to GitHub.

### Step 2 — Vercel (free, no card needed)

1. Go to <https://vercel.com> → **Sign Up with GitHub** (free Hobby plan).
2. **Add New → Project** → import your `dpl-season-2` repository.
3. Before clicking Deploy, open **Environment Variables** and add all five from your `.env.local`:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | your project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | your service-role key |
   | `SESSION_SECRET` | same long random string |
   | `ADMIN_USERNAME` / `ADMIN_PASSWORD` | optional (only used by SQL/bootstrap flow) |

4. Click **Deploy**. In ~2 minutes you get a free URL like:
   `https://dpl-season-2.vercel.app`

### Step 3 — One Supabase setting

In Supabase: **Project Settings → API → Project URL** works as-is. But go to
**Authentication → URL Configuration** and add your Vercel URL under Redirect URLs
(not strictly required for this app, but good hygiene).

### Step 4 — Verify the live site

Open your Vercel URL on your phone → register a real player → check Supabase →
log in at `your-url.vercel.app/admin` → export Excel. 🎉

Every future `git push` automatically redeploys the site.

---

## 🔐 Security — what's already built in

- **Row Level Security**: the public can read *zero* player rows. All data flows through
  server API routes using the service-role key, which never reaches the browser.
- **Private photo bucket**: player photos live in a private Supabase bucket; admins view
  them via 10-minute signed URLs only. Mobile numbers are never exposed publicly.
- **Passwords**: bcrypt-hashed, never stored in plain text. Session cookies are encrypted
  (iron-session), HttpOnly, SameSite, Secure in production, expire after 8h.
- **Rate limiting**: 5 registrations / 10 min / IP, 8 login attempts / 15 min / IP.
- **Server-side validation** of every field (client validation is UX only, never trusted).
- **Duplicate prevention**: one registration per mobile number (checked server-side + DB constraint).
- **Upload validation**: type (JPG/PNG/WEBP) + size (≤5 MB) enforced on the server; files
  stored under random UUID names, never player names.
- **Registration gate**: admins can close registration globally from the dashboard.

---

## 🛠️ Admin quick reference

| Task | Where |
|---|---|
| Toggle registration open/closed | Dashboard top bar switch |
| Search / filter / sort players | Players tab |
| Edit player | ✏️ button on player card |
| Delete player | 🗑 button (asks confirmation) |
| Auction: mark Sold/Unsold/Available, team, amount | Auction tab |
| ₹100 fee: Pending ⇄ Paid | Auction tab, fee button on each player |
| Export Excel (all / by role / auction) | Excel / Data tab |
| Export CSV | Excel / Data tab, last button |
| Replace sponsor logos | Sponsor Logos tab |

## ❓ Troubleshooting

- **"Server is not configured"** → `.env.local` missing/empty, or dev server not restarted after creating it.
- **Excel button downloads nothing** → make sure you're logged in as admin and Supabase keys are set.
- **Photos not showing in admin** → the `player-photos` bucket must exist (created by schema.sql).
- **Login always fails** → re-run the `UPDATE admin_users ...` SQL from Step 7, or use the
  "CREATE FIRST ADMIN ACCOUNT" button on the login page if no admin exists yet.
