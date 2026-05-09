# Sidecar Health Booth Scheduler — Vercel Deployment Guide

> **For:** Eric Calderon  
> **Purpose:** Host the booth meeting scheduler as a stable, shareable internal URL  
> **Time to deploy:** ~15 minutes  
> **What you need:** A Vercel account (free tier works), the two files in this folder

---

## What's in this package

```
sidecar-scheduler/
├── public/
│   └── index.html      ← The full scheduler app (all-in-one, no dependencies)
└── vercel.json         ← Routing config so Vercel serves index.html correctly
```

---

## Step 1 — Install Vercel CLI (if you haven't already)

Open your terminal and run:

```bash
npm install -g vercel
```

Then log in:

```bash
vercel login
```

It will open a browser window — authenticate with your Vercel account.

---

## Step 2 — Deploy

Navigate to the project folder and deploy:

```bash
cd sidecar-scheduler
vercel --prod
```

Vercel will ask a few questions the first time:

| Question                         | Answer                                           |
| -------------------------------- | ------------------------------------------------ |
| Set up and deploy?               | `Y`                                              |
| Which scope?                     | Your personal account or Sidecar Health team     |
| Link to existing project?        | `N` (it's new)                                   |
| Project name                     | `sidecar-booth-scheduler` (or whatever you want) |
| In which directory is your code? | `.` (just press Enter)                           |
| Want to override settings?       | `N`                                              |

It will give you a URL like:  
`https://sidecar-booth-scheduler.vercel.app`

That's your live link. Share it with Jody and the SDR team.

---

## Step 3 — (Optional) Add a custom subdomain

If you want it on `meetings.sidecearhealth.com` or similar:

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click the project → **Settings** → **Domains**
3. Add your subdomain (e.g. `booth.sidecarhealth.com`)
4. Vercel gives you a DNS CNAME record to add in your domain registrar
5. Once DNS propagates (~5 min on most registrars), the custom URL is live

---

## Step 4 — Future updates

If Jody or anyone needs slot times adjusted, agenda changes, etc:

1. Edit `public/index.html` (the `EVENTS` object near the top of the `<script>` section controls all dates and time slots)
2. From the project folder, run:

```bash
vercel --prod
```

That's it. Redeploy takes ~10 seconds.

---

## How the data works (important to know)

**Current setup:** Bookings are stored in Claude's shared artifact storage — this works fine for the MVP window (now through September). The CSV export in the "Team View" dashboard is the output mechanism.

**If you want to upgrade the backend** (push to Salesforce/HubSpot), here's the path:

### Option A — Airtable (easiest, ~1 hour)
1. Create a free Airtable base with columns matching the CSV headers
2. Get an Airtable API key
3. In `index.html`, replace the `saveBookings()` function to POST to the Airtable REST API instead of (or in addition to) Claude storage
4. Airtable then becomes the live database — shareable, filterable, and has native Salesforce/HubSpot sync via Zapier

### Option B — Supabase + direct Salesforce push (most robust, ~half day)
1. Create a free Supabase project — gives you a Postgres database with REST API out of the box
2. Create a `bookings` table matching the fields
3. Replace `saveBookings()` / `loadBookings()` to call Supabase's API
4. Set up a Supabase Edge Function or Zapier zap to push new rows to Salesforce on insert
5. Host the updated HTML on Vercel

### Option C — Ask Claude to vibe-code it
Paste the `index.html` into a new Claude conversation and say:  
*"Rebuild this as a Next.js app using Supabase for the database and deploy it to Vercel. When a booking is submitted, also POST it to Salesforce via their REST API."*  
Claude will scaffold the full project. Then use V0 to polish the UI if needed.

---

## Reminder fields in the booking (from Kevin's ask)

The SDR flow is: book the meeting in this tool → separately create an Outreach calendar event for the same time → the prospect gets automated Day-before + 1-hour-before email reminders through Outreach's standard meeting reminder workflow. No additional reminder infrastructure needed on this app.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Blank page after deploy | Check that `vercel.json` is in the root folder (same level as `public/`) |
| "Command not found: vercel" | Run `npm install -g vercel` again, or use `npx vercel --prod` |
| Slots not loading | The app loads bookings from Claude's storage API — this only works when opened inside Claude.ai. For Vercel hosting, swap to Airtable or Supabase (see Option A/B above) |
| Want to reset all bookings | Open the Claude artifact, open Team View, there's no bulk delete yet — easiest is to clear via Claude's storage console or deploy a fresh version |

---

*Built in Claude · May 2026 · Sidecar Health Events Team*
