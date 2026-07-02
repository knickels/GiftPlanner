# 🎄 Christmas Gift Planner

A single-page web app for splitting several grandparents' gift budgets across
several kids, keeping each giver inside their budget while keeping the kids
treated equitably. Drag-and-drop presents between kids **and** givers; totals
update live.

No build step, no dependencies, no server — just three static files. Data is
saved in your browser's `localStorage`.

## Use it

Open `index.html` in any modern browser (Chrome, Safari, Firefox, Edge), or
serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

It loads with demo data: four givers (Aunt Laura, Uncle Joe, Papa & Gran,
Oma & Opa) and four kids (Mark, John, Catherine, Margaret).

## How it works

- **Matrix layout** — rows are givers (budget holders), columns are kids.
  Each cell holds the presents *that giver* is buying *for that kid*.
- **Unassigned / wishlist row** at the top holds presents not yet funded by a
  giver. New presents land here.
- **Drag a present card** into any cell to set *both* who receives it and who
  pays. Drag it back up to the Unassigned row to unfund it.
- **Giver row header** shows the running total vs. that giver's budget, with a
  progress bar. The total turns **red** when over budget (a soft warning — it
  never blocks you).
- **Kid column footer** shows each kid's total; the highest is outlined in gold
  so you can spot inequity at a glance. The summary bar reports the spread
  (max − min) across kids.
- **Click a card** to edit its name, cost, link, notes, or which kid it's for,
  or to delete it.
- **⚙️ Setup** changes the number of givers/kids, their names, and each giver's
  budget.

## Data & privacy

Everything stays in your browser. Clearing site data or using a different
browser/device starts fresh. Use **Reset to demo** to restore the sample data
or **Clear all** to remove all presents.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Markup and dialogs |
| `styles.css` | All styling |
| `app.js` | State, rendering, drag-and-drop, persistence |

## License

MIT — see [LICENSE](LICENSE).
