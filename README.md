# ASTRON

Sales page for study-abroad agencies: a 13-step pipeline, Korean visa bots, a document checker, an agency calendar and demo videos of every tool.

All students and figures in the demos are invented. The page has no backend: the demo form opens WhatsApp, and the document checker reads files only in the visitor's browser.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
node --test tests/
```

## Files

- `src/App.jsx`: the page
- `src/config.js`: business WhatsApp and phone number
- `src/tools.js`: every tool, its pipeline steps and its demo video
- `src/DocumentChecker.jsx`, `src/docRules.js`: document checker and its rules
- `src/AgencyCalendar.jsx`, `src/calendarRules.js`: calendar and its date rules
