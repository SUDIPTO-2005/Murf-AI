# Day 8: Standalone Call Analytics Dashboard

This folder contains the Day 8 Call Analytics Dashboard implementation for the Vyapar AI / LiveKit project.

## Constraint & Integration Compliance

> **Strict Non-Modification Rule:**
> "Automatic integration requires an existing file to be modified, which is prohibited by the requirements."
> 
> Absolutely **ZERO** existing files in the Vyapar AI project were modified or edited. The existing agent, memory database, Next.js frontend, and LiveKit configuration remain 100% untouched.

---

## Directory Structure

```
day8_analytics/
├── backend/
│   ├── analytics_server.py    # Python HTTP REST API and static web server
│   └── calls.json             # Isolated call analytics data store
└── frontend/
    ├── index.html             # Dashboard single-page HTML interface
    ├── style.css              # Glassmorphism dark mode CSS styles & status badges
    └── app.js                 # Frontend app logic (summary cards, table, duration formatting, empty state)
```

---

## Run Instructions

To launch the Day 8 Call Analytics Dashboard:

```powershell
python day8_analytics/backend/analytics_server.py
```

Then open your browser at:
`http://localhost:8080`

---

## Features Implemented

1. **Summary Metric Cards**:
   - Total Calls
   - Completed Calls
   - Failed Calls
   - Missed Calls
   - Average Call Duration (Formatted as minutes and seconds, e.g. `1m 38s`)

2. **Recent Calls Table**:
   - Call ID
   - Caller / Participant
   - Date / Time (Formatted)
   - Duration (`MM:SS`)
   - Status (Color-coded badges: Green for Completed, Red for Failed, Amber for Missed)
   - Direction (Cyan for Incoming, Purple for Outgoing)

3. **Mandatory Empty State**:
   - Displays `"No calls recorded yet."` when all calls are cleared from `calls.json`.

4. **Interactive Controls**:
   - Search by Caller Name or Call ID.
   - Status Filter Tabs (All, Completed, Failed, Missed).
   - "Simulate Call" Modal to add call records manually.
   - "Load Demo Data" & "Clear All" buttons to test empty vs populated states.
   - Live Auto-Refresh polling toggle.
