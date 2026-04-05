# FinPilot Finance Dashboard

FinPilot is a responsive finance dashboard built as a frontend internship project using separate `HTML`, `CSS`, and `JavaScript` files. It presents financial summaries, transaction management, role-based UI behavior, insights, and persistent local state in a polished single-page interface.

## Project Highlights

- Professional dashboard overview with cards for total balance, income, expenses, and savings rate
- Time-based balance trend chart built with `canvas`
- Categorical spending breakdown chart built with `canvas`
- Transactions section with search, type filter, category filter, and sorting
- Simulated role-based UI with `Viewer` read-only access and `Admin` add, edit, delete access
- Insights section with highest spending category, month-to-month comparison, and a smart observation
- Local storage persistence for transaction data, selected role, and selected theme
- Dark mode toggle
- JSON export
- Graceful empty states for charts and filtered transaction views
- Fully responsive behavior for desktop, tablet, and mobile screens

## Tech Approach

- `index.html` contains the semantic dashboard structure, sections, filters, data table, and admin modal
- `style.css` contains the visual system, layout, responsive breakpoints, and theme styling
- `script.js` manages app state, rendering, local storage, filtering, chart drawing, and transaction CRUD

The project uses vanilla JavaScript with a structured state object for simplicity and clarity. This keeps the code lightweight while still handling all required dashboard interactions in a maintainable way.

## Features Breakdown

### 1. Dashboard Overview

- Summary cards for total balance, income, expenses, and savings rate
- Balance trend chart to show time-based financial movement
- Spending breakdown chart to show category-based expense distribution

### 2. Transactions Section

- Transaction list with date, amount, category, type, and note
- Search by category or note
- Filter by transaction type
- Filter by category
- Sort by newest, oldest, highest amount, or lowest amount

### 3. Role-Based UI

- `Viewer` mode disables add, edit, and delete actions
- `Admin` mode unlocks transaction management from the frontend
- Role switching is demonstrated through a dropdown in the sidebar

### 4. Insights Section

- Highest spending category
- Monthly net comparison
- Automatic financial observation based on the currently visible data

### 5. State Management

- Central app state is managed inside `script.js`
- UI automatically rerenders when state changes
- State includes transactions, active filters, selected role, and selected theme

## How to Run

1. Open the project folder.
2. Launch [index.html](C:\Users\aakar\OneDrive\Desktop\intern 2\index.html) in any modern browser.
3. Use the role dropdown to switch between `Viewer` and `Admin`.
4. Add, edit, or delete records in `Admin` mode.
5. Use the filters, theme toggle, export button, and reset button to explore the full functionality.

## Submission Notes

- This is a frontend-only implementation, so RBAC is simulated on the UI
- No backend or database is required
- The dashboard starts with sample finance data for demonstration
- Data changes persist in browser `localStorage`
- Reset restores the original sample dataset
