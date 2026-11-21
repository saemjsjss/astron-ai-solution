# ASTRON AI Solution

Landing page for ASTRON: WhatsApp, Messenger, 096 cloud calling, Bangla AI and an admissions / order pipeline in one workspace, built in Dhaka.

## What's inside

| Part | Details |
|---|---|
| Hero | Pill navbar, agency-focused headline, and a video screen with two HyperFrames films (Agencies, Businesses) |
| Live workspace | Clickable demo for agencies, universities and online stores |
| Deadline board | Interactive board for applications, DHL shipments, visa dates, payments and documents, plus a before / after table of agency daily tasks |
| Platform | Animated inbox scene, 096 call bars, count-up reports, cursor glow |
| Pricing, FAQ, demo booking | Monthly / annual toggle, accordion FAQ, booking modal |

## Run it

```bash
npm install
npm run dev      # local preview
npm run build    # production build in dist/
```

## Files

- `src/App.tsx` – the whole page
- `public/videos/` – the hero films (`astron-hero-agency.mp4`, `astron-hero-store.mp4`; `astron-hero-student.mp4` is kept but not used)

## Before going live

- Replace the sample figures in the reports box (৳1,840, 3m 10s, 96%) with real numbers.
- The Agencies film still shows a "New from Student Portal" label. Re-make it without the portal before launch.
