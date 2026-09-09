# Life Dashboard

A personal dashboard built on Google Apps Script, deployed as a web app and
installed to an iPhone home screen.

## What it does

- **Weather** — Open-Meteo (no API key), current conditions plus a 5-day
  forecast for a fixed location.
- **Schedule** — events on the default Google Calendar, today or the next
  7 days.
- **Training** — push-ups, walking lunges, and sprints. Reads and writes the
  `Bodyweight_Tracker` sheet directly.
- **Weeklies** — a recurring checklist (chores, habits, whatever) that
  resets itself every week. Reads and writes the `Weeklies` sheet.
- **Reminders** — receives a `POST` from an iOS Shortcut, since Apple has no
  read API for Reminders. Read-only on the dashboard side.

## Files

| File | Contents |
| --- | --- |
| `Config.gs` | Constants, Script Properties accessors, `setupDashboard()` |
| `Main.gs` | `doGet`, `doPost`, `getAll` — the web app entry points |
| `Training.gs` | Push-ups, lunges, sprints, and the shared sheet-reading helpers |
| `Weather.gs` | `getWeather()` |
| `Calendar.gs` | `getEvents()` |
| `Reminders.gs` | `getReminders()` |
| `Weeklies.gs` | `getWeeklies()`, `toggleWeekly()` |
| `Index.html` | The entire front end — inline CSS/JS, no build step |

## Configuration

No IDs, tokens, or personal data live in source. Everything lives in Script
Properties, populated by `setupDashboard()` in `Config.gs`:

- `FOLDER_ID` — the "Life Dashboard" Drive folder
- `TRACKER_ID` — the `Bodyweight_Tracker` spreadsheet
- `WEEKLY_ID` — the `Weeklies` spreadsheet
- `SHORTCUT_TOKEN` — shared secret for opening the page and for the iOS
  Shortcut's `POST`

### First-time setup

1. In Drive, make sure there's a folder named **Life Dashboard** containing
   two spreadsheets named **Bodyweight_Tracker** and **Weeklies**.
2. `clasp push` this project.
3. Open the project in the Apps Script editor, select `setupDashboard` from
   the function dropdown, and click **Run**. Approve the permissions prompt.
4. Check the execution log (View → Logs) for your dashboard token.
5. Open the deployed web app URL with `?token=<that value>` appended, and
   use that full URL for the iPhone home screen icon.
6. In the iOS Shortcut that pushes Reminders, send the same token as
   `token` in the JSON body.

### The `doGet` token guard

`doGet` in `Main.gs` checks `e.parameter.token` against `SHORTCUT_TOKEN`
before rendering the page. A request without a matching token gets a plain
"Forbidden" response instead of the dashboard.

## The Weeklies sheet

One row per item, first tab, header row exactly:

```
Item | Category | Active | Last Done | Week Done | Times Done
```

- `Active` — set to `FALSE` to hide an item without deleting it.
- `Week Done` — the week key (`YYYY-ww`, America/New_York) of the week the
  item was last checked off. A new week means it no longer matches, so
  every item shows unchecked without anything having to reset it.
- `Times Done` — a running total, incremented/decremented as the box is
  checked/unchecked.

## Data-write behaviour

Training writes locate the row by matching today's date; Weeklies writes
locate the row by matching the item name. Both **throw rather than guess**
if no matching row exists, so a save never lands in the wrong place. Don't
change this to "append if missing."

## Known limitation

The `Daily Log` tab on `Bodyweight_Tracker` has dated rows only through the
end of the 8-week program (late October 2026). Training saves will fail
by design after that — extend the sheet before then if you want to keep
logging.

## Development

- Plain ES5-style JS — Apps Script doesn't support modules or `import`.
- A trailing underscore means a private helper (`weekKey_`, `book_`).
- Every sheet write calls `SpreadsheetApp.flush()`.
- No bundler, no framework — `Index.html` stays a single file with inline
  CSS and JS.

```bash
clasp login      # once, opens a browser for Google OAuth
clasp clone <scriptId>
clasp push
clasp deploy
```

`.clasp.json` is gitignored — it contains the script ID.
