# Deploy Gym Log (Vercel + Supabase)

This app is designed to run on the **Vercel** free tier with **Supabase** free tier.

## Moving the project (zip, USB, or another laptop)

You do **not** need to copy installed artifacts. **Leave out of the zip** (or delete before zipping):

| Folder / file | Why |
|---------------|-----|
| **`node_modules/`** | Large; reinstall with `npm install` on the new machine. |
| **`.next/`** | Build output; recreate with `npm run build` or `npm run dev`. |
| **`.env.local`** | **Secrets** (Supabase keys). Never share in a zip. On the new laptop, copy `.env.local.example` → `.env.local` and fill in **your** keys (same or new Supabase project). |
| **`.vercel/`** | Optional. Ties the folder to a Vercel account/project. Omit it so the other laptop can run `vercel link` under **their** Vercel account without conflicts. |

**Do include:** `package.json`, `package-lock.json`, `src/`, `public/`, `supabase/`, config files (`next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, etc.), `.env.local.example`, and this `DEPLOY.md`.

On the new machine: unzip → `npm install` → create `.env.local` → `npm run dev`, then deploy with **their** Git + Vercel account (§5).

Using **Git** instead of a zip is usually better (history, no manual excludes); add a `.gitignore` that already ignores the items above.

---

## 1. Supabase (browser) — first-time setup

Supabase hosts your **database** and **login** (Google + guest) for Gym Log. You do all of this in the web dashboard; nothing to install for Supabase itself.

### 1.1 Sign up and open the dashboard

1. Open **[https://supabase.com](https://supabase.com)**.
2. Click **Start your project** (or **Sign in** if you already have an account).
3. Sign up with **GitHub**, **Google**, or email — whichever you prefer.
4. After login, you should see the Supabase **dashboard** (a list of projects, or a prompt to create one). If you see “Welcome” or “New project”, continue below.

*(Supabase may ask you to pick an **organization** name the first time — any name is fine, e.g. your name or “Personal”.)*

### 1.2 Create a new project

1. Click **New project** (green button, usually top right).
2. **Organization**: leave the default or pick the one you created.
3. **Name**: e.g. `gym-log` (anything you like).
4. **Database password**: choose a **strong password** and **save it somewhere safe** (password manager). You rarely need it for this app, but Supabase requires it for the Postgres database.
5. **Region**: pick the region **closest to you** or to your users (e.g. `West US` / `London` / `Mumbai`).
6. **Pricing plan**: choose **Free** unless you know you need more.
7. Click **Create new project**.

### 1.3 Wait until the project is ready

- You’ll see a progress screen (“Setting up project”). This usually takes **1–2 minutes**.
- When it finishes, you land in the **project dashboard** for this app (left sidebar: Home, Table Editor, SQL Editor, Authentication, etc.).

### 1.4 Copy the API URL and anon key (for `.env.local` and Vercel)

These two values connect Gym Log to **your** Supabase project.

1. In the **left sidebar**, click the **gear icon** **Project Settings** (sometimes under “Settings” or at the bottom of the sidebar — label is **Project Settings**).
2. In the settings **left menu**, click **API** (under “Configuration” or “Project API”).
3. On the **API** page you’ll see:
   - **Project URL** — looks like `https://xxxxxxxxxxxxxx.supabase.co`.  
     - Click **Copy** next to it.  
     - This is your **`NEXT_PUBLIC_SUPABASE_URL`**.
   - **Project API keys** — find the key named **`anon` `public`** (the long **public** key).  
     - **Do not** use the **`service_role`** key in the app or in the browser — it bypasses security.  
     - Click **Reveal** if needed, then **Copy**.  
     - This is your **`NEXT_PUBLIC_SUPABASE_ANON_KEY`**.
4. Paste both into your app’s **`.env.local`** (see §4) and later into **Vercel environment variables** (see §5).

---

## 2. Create the database table (SQL Editor)

Gym Log stores workouts in a table called `workouts`. You create it once per Supabase project.

1. In the Supabase **left sidebar**, click **SQL Editor**.
2. Click **New query** (or a blank query tab).
3. On your computer, open the file **`supabase/migrations/001_workouts.sql`** inside this repo and **copy the entire file** (all lines).
4. **Paste** into the large SQL text box in Supabase.
5. Click **Run** (or press the shortcut shown in the UI, e.g. `Ctrl+Enter` / `Cmd+Enter`).
6. You should see **Success** (or “No rows returned”). If you see an error, copy the message and fix typos or run again — the script uses `if not exists` so it is safe to re-run in most cases.

This creates the `workouts` table, an index, and **Row Level Security** policies so each user only sees their own rows.

*(Optional check: **Table Editor** in the left sidebar → you should see a table **`workouts`**.)*

---

## 3. Enable authentication (who can log in)

Gym Log’s login page uses Supabase **Auth**. You turn providers on in the dashboard.

### 3.1 Open Authentication settings

1. In the **left sidebar**, click **Authentication** (sometimes shortened to **Auth**).
2. You’ll use two areas:
   - **Providers** (or **Sign In / Providers**) — turn Google and/or Anonymous on.
   - **URL Configuration** — tell Supabase which website URLs are allowed after login.

### 3.2 Anonymous sign-in (“Continue as guest”) — recommended to enable

1. Go to **Authentication** → **Providers** (or **Sign In / Providers**).
2. Find **Anonymous** in the list.
3. Open it and **enable** it (toggle **on**), then **Save** if the UI asks.

If Anonymous stays **off**, the **Continue as guest** button in Gym Log will fail. **Continue with Google** does not need Anonymous.

### 3.3 Google sign-in (“Continue with Google”) — optional but common

Google must send users back to **Supabase** first (not directly to Vercel). You need a small setup in **Google Cloud** and then paste keys into Supabase.

**A. Google Cloud Console**

1. Open **[Google Cloud Console](https://console.cloud.google.com/)** and sign in.
2. Create a **project** (top bar → project name → **New project**) or pick an existing one.
3. Go to **APIs & Services** → **Credentials**.
4. Click **Create credentials** → **OAuth client ID**.
5. If asked, configure the **OAuth consent screen** (User Type: **External** is fine for testing; add your email as a test user if in “Testing” mode).
6. For **Application type**, choose **Web application**.
7. Under **Authorized redirect URIs**, click **Add URI** and enter **exactly** (replace with **your** Supabase project ref from **Project URL**):

   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

   Example: if Project URL is `https://abcdefghijklmnop.supabase.co`, the redirect URI is  
   `https://abcdefghijklmnop.supabase.co/auth/v1/callback`

8. Click **Create**. Copy the **Client ID** and **Client secret**.

**B. Supabase — enable Google provider**

1. In Supabase: **Authentication** → **Providers** → **Google**.
2. Turn **Google enabled** **on**.
3. Paste **Client ID** and **Client secret** from Google.
4. **Save**.

### 3.4 URL Configuration (where your app lives)

After login, Supabase only redirects to URLs you allow.

1. Go to **Authentication** → **URL Configuration** (sometimes under **Authentication** settings).
2. **Site URL**  
   - While developing: `http://localhost:3000`  
   - After you deploy (§5): change to your real app URL, e.g. `https://your-app.vercel.app`
3. **Redirect URLs** — add **each** URL on its own line (or use **Add URL** if the UI offers it):
   - `http://localhost:3000/auth/callback` — **local** Gym Log  
   - `https://your-app.vercel.app/auth/callback` — **production** (use your real Vercel URL after first deploy)

Add **Vercel preview** URLs (`https://something-git-branch-xxx.vercel.app/auth/callback`) only if you test Google login on preview deployments.

Gym Log builds the OAuth return path from the **current site** in the browser (`…/auth/callback`). You do **not** need a `NEXT_PUBLIC_SITE_URL` variable in this project.

## 4. Local environment

```bash
cp .env.local.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With env vars set, signed-out visits redirect to `/login`. If vars are missing, the login page shows a configuration message.

## 5. Deploy to Vercel (first time)

[Vercel](https://vercel.com) builds and hosts your Next.js app. It connects to **GitHub** (or GitLab / Bitbucket) so every `git push` can trigger a new deployment.

### 5.1 Put your code on GitHub (if it is not there yet)

You need a **remote repository** on GitHub that Vercel can clone. Pick **one** of the two layouts below (A or B) and follow only that path.

---

#### Step 1 — Create the empty repository on GitHub (same for A and B)

1. Open [https://github.com](https://github.com) and sign in (create an account if needed).
2. Click the **+** menu (top right) → **New repository**.
3. **Repository name**: e.g. `gym-log` (letters, numbers, hyphens; no spaces).
4. **Description**: optional.
5. Choose **Public** or **Private** (both work with Vercel).
6. **Important:** leave **Add a README**, **Add .gitignore**, and **Choose a license** **unchecked** — you already have a project on disk, and a README created on GitHub would cause your first push to need extra steps.
7. Click **Create repository**.

GitHub shows a page titled something like **“…or push an existing repository from the command line”**. That page has the exact commands and URL you need.

---

#### Step 2 — Copy your repository URL from GitHub

On that same page (after **Create repository**):

1. Find the box that shows the remote URL. Switch to **HTTPS** if you see tabs for **HTTPS** / **SSH**.
2. The URL looks like:

   `https://github.com/YOUR_USERNAME/YOUR_REPO.git`

   - **`YOUR_USERNAME`** is your GitHub account name (e.g. `aniket`).
   - **`YOUR_REPO`** is the repository name you typed (e.g. `gym-log`).

3. Click the **copy** icon next to the URL and keep it ready — you will paste it into the terminal as `origin` in the commands below.

*(If you closed the page: open your repo on GitHub → green **Code** button → copy the **HTTPS** URL — same format ending in `.git`.)*

---

#### Layout A — Repo contains **only** the `gym-app` folder (recommended for Gym Log)

Use this when `package.json` and `src/` sit **inside** `gym-app` and you want GitHub to show that as the repo root (no parent `gym` folder in the repo).

**What “correct folder” means:** In Terminal, after `cd`, running `ls` should list things like `package.json`, `src`, `public`, `next.config.ts` — not a single subfolder named `gym-app` only.

1. Open **Terminal** (macOS: **Spotlight** → type **Terminal** → Enter).
2. Go to your app folder (adjust the path if yours is different):

   ```bash
   cd ~/Desktop/gym/gym-app
   ```

   Or, in **Finder**: open the `gym-app` folder, right-click in the window → **Services** → **New Terminal at Folder** (if available), or drag the folder onto the Terminal icon while holding a key depending on your setup — simplest is `cd` with the path you see in Finder’s title bar / **Get Info**.

3. Check you are in the right place:

   ```bash
   ls
   ```

   You should see `package.json` and `src`.

4. If this folder was never a Git repo before, run:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   ```

   If Git asks for your name/email the first time, follow the message it prints (`git config --global user.name "..."` etc.).

5. Connect GitHub and push (paste **your** copied URL instead of the placeholder):

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

6. GitHub may open a browser window to **sign in** or **authorize** (browser or credential helper). Complete that so `git push` succeeds.

7. When the push finishes, you should see something like `Branch 'main' set up to track remote branch 'main'`.

**Later on Vercel (§5.4):** leave **Root Directory** empty — the repo root **is** the Next.js app.

---

#### Layout B — Repo root is a **parent** folder (e.g. `gym` with `gym-app` inside)

Use this when your Git repository should include **more than** the Next app — for example:

```text
gym/
  goal.txt
  gym-app/          ← Next.js app here
    package.json
    src/
    ...
```

1. Open **Terminal** and `cd` to the **parent** folder (the one that **contains** `gym-app`), not inside `gym-app`:

   ```bash
   cd ~/Desktop/gym
   ```

2. Confirm structure:

   ```bash
   ls
   ```

   You should see a folder named **`gym-app`** (and maybe other files).

3. Initialize Git **here** (if not already a repo):

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   ```

4. Add the remote and push (use the URL you copied from GitHub):

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

**Later on Vercel (§5.4):** set **Root Directory** to **`gym-app`** so Vercel runs `npm install` / `next build` inside that subfolder.

---

#### Step 3 — Confirm on GitHub in the browser

1. Open [https://github.com](https://github.com) → your profile (top right) → **Repositories** → click the repo you created.
2. You should see the **main** branch and a file list:
   - **Layout A:** `package.json`, `src`, `public`, etc. at the **top level** of the repo.
   - **Layout B:** `gym-app` as a folder (and other files like `goal.txt` if you committed them).
3. If the page is empty or shows “Upload files”, the push did not finish — go back to Terminal and check for errors, then run `git push -u origin main` again after fixing **remote** URL or authentication.

**Common issues**

- **`remote origin already exists`:** You already added `origin`. Use  
  `git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPO.git`  
  then `git push -u origin main`.
- **`failed to push` / authentication:** Use GitHub’s **Personal Access Token** as the password when Git asks, or install [GitHub CLI](https://cli.github.com/) (`gh auth login`) and try again.
- **Wrong folder:** If you ran `git init` inside the wrong directory, either remove the mistaken `.git` folder (only if you know no work would be lost) and repeat in the correct folder, or ask someone before deleting `.git`.

### 5.2 Sign up for Vercel and connect GitHub

1. Open **[https://vercel.com](https://vercel.com)**.
2. Click **Sign Up** (or **Start Deploying**).
3. Choose **Continue with GitHub** (recommended). Authorize Vercel when GitHub asks.
4. After login, you should see the Vercel **dashboard** (empty or listing projects).

### 5.3 Import your repository

1. On the dashboard, click **Add New…** → **Project** (or **Import Project** / **Import Git Repository**, depending on the UI).
2. **Import Git Repository** — if this is your first time, click **Install** / **Adjust GitHub App** and give Vercel access to **all repos** or **only selected repos**, including the one you pushed in §5.1.
3. Find your repository in the list and click **Import**.

### 5.4 Configure the project (framework and root folder)

You should see **Configure Project** before the first deploy.

1. **Framework Preset** — Vercel usually detects **Next.js** automatically. Leave it as **Next.js** if shown.
2. **Root Directory**  
   - If your repo’s **root** is the `gym-app` folder contents (`package.json` at the top level), leave **Root Directory** **empty** or **`.`**.  
   - If your repo root is **above** `gym-app` (e.g. monorepo), click **Edit** next to Root Directory, type **`gym-app`**, and confirm. Vercel must see `package.json` **inside** that folder.
3. **Build and Output Settings** — defaults are fine for this app (`next build`, output handled by Next.js). Change only if you know you need to.

### 5.5 Environment variables (Supabase keys)

Still on the import / configure screen (or under **Settings → Environment Variables** after import):

1. Open the **Environment Variables** section (you may need to expand it).
2. Add each variable for **Production** (and optionally **Preview** / **Development** with the same values if you want previews to work with Supabase):

   | Name | Value |
   |------|--------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Same as in your `.env.local` — your Supabase **Project URL** (`https://xxxxx.supabase.co`). |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same as in `.env.local` — the **`anon` `public`** key from Supabase **Project Settings → API**. |

3. Paste carefully (no extra spaces). **Do not** commit `.env.local` to Git; these values live only in Vercel and locally.

### 5.6 Deploy

1. Click **Deploy** (bottom of the page).
2. Wait for the **build log** to finish (usually 1–3 minutes). Green checkmark = success.
3. When it finishes, Vercel shows **Congratulations** (or similar) with a **Visit** / **Domain** link. That is your live URL, e.g. `https://gym-log-xxx.vercel.app`.

Copy that URL — you need it for Supabase and for Google login redirects.

### 5.7 Update Supabase for your live URL

So OAuth and auth redirects work in production:

1. Open **[Supabase](https://supabase.com)** → your project.
2. Go to **Authentication** → **URL Configuration**.
3. **Site URL** — set to your Vercel URL, e.g. `https://gym-log-xxx.vercel.app` (use **your** exact domain).
4. **Redirect URLs** — add a new line:

   `https://YOUR_VERCEL_DOMAIN/auth/callback`

   Example: `https://gym-log-abc123.vercel.app/auth/callback`

   Keep `http://localhost:3000/auth/callback` if you still develop locally.

5. **Save** if the dashboard asks.

After this, open your Vercel URL, try **Sign in** (guest and/or Google), and run the smoke test in §6.

## 6. Smoke test after deploy

1. Open the live URL → sign in (Google and/or guest).
2. **Log** a workout with at least one exercise and set.
3. Confirm it appears on **Home** and on **Progress** after choosing that exercise.

---

**Costs:** Vercel Hobby and Supabase Free are sufficient for personal use. Stay within each product’s free limits as listed on their sites.
