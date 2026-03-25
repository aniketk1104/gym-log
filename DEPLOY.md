# Deploy Gym Log (Vercel + Supabase)

This app is designed to run on the **Vercel** free tier with **Supabase** free tier.

## 1. Create a Supabase project

1. Go to [https://supabase.com](https://supabase.com) and create a project (free).
2. In **Project Settings → API**, copy:
   - **Project URL**
   - **`anon` `public` key** (not the service role key)

## 2. Create the database table

1. Open **SQL Editor** in the Supabase dashboard.
2. Paste and run the contents of `supabase/migrations/001_workouts.sql` from this repo.

This creates the `workouts` table and row-level security policies so each user only sees their own rows.

## 3. Enable authentication

### Anonymous sign-ins (quick start)

1. **Authentication → Providers → Anonymous** → enable.

Users can tap **Continue as guest** on `/login`.

### Google sign-in (optional)

1. **Authentication → Providers → Google** → enable and add your Google OAuth client ID/secret from [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Under **Authentication → URL Configuration**, set **Site URL** to your production URL (e.g. `https://your-app.vercel.app`).
3. Add redirect URL: `https://your-app.vercel.app/auth/callback` (and `http://localhost:3000/auth/callback` for local dev).

## 4. Local environment

```bash
cp .env.local.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

Optional: set `NEXT_PUBLIC_SITE_URL` to your production URL so OAuth redirects stay explicit (otherwise Vercel’s `VERCEL_URL` is used when present).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You should be redirected to `/login` until you sign in.

## 5. Deploy to Vercel

1. Push this `gym-app` folder to a Git repository (GitHub/GitLab/Bitbucket).
2. In [Vercel](https://vercel.com), **Import** the repo and select the `gym-app` directory as the root if the repo contains other files.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - (Optional) `NEXT_PUBLIC_SITE_URL` = `https://your-deployment.vercel.app`
4. Deploy. After the first deploy, confirm Supabase **redirect URLs** include `https://<your-vercel-domain>/auth/callback`.

## 6. Smoke test after deploy

1. Open the live URL → sign in (Google or guest).
2. **Log** a workout with at least one exercise and set.
3. Confirm it appears on the home screen and on **Progress** after choosing that exercise.

---

**Costs:** Vercel Hobby and Supabase Free are sufficient for personal use. Stay within each product’s free limits as listed on their sites.
