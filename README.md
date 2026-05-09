# sidecar-scheduler-vercel

Static Vercel app for Sidecar Health booth meeting scheduling.

## Airtable setup

Create one Airtable table named `Bookings` with these fields:

- `Booking ID`
- `Slot Key`
- `Event ID`
- `Event`
- `Date`
- `Time`
- `First`
- `Last`
- `Company`
- `Title`
- `Email`
- `Phone`
- `State`
- `Size`
- `LinkedIn`
- `Notes`
- `SDR (Booked By)`
- `Booked At`

All fields can be plain text / long text for the MVP.

## Vercel environment variables

Set these in Vercel project settings:

- `AIRTABLE_TOKEN`: Airtable personal access token with `data.records:read` and `data.records:write`
- `AIRTABLE_BASE_ID`: Airtable base ID, usually starts with `app`
- `AIRTABLE_TABLE_NAME`: optional; defaults to `Bookings`

The browser calls `/api/bookings`; Airtable credentials stay server-side in Vercel.
