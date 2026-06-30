# COMP 4610 GUI I — HW4

**Author:** Khaled Abdelrahman
**Email:** khaled_abdelrahman@student.uml.edu

This assignment extends HW3 (the dynamic multiplication table) in two parts.
Each part is self-contained in its own folder and can be hosted/submitted
separately, as the assignment requires.

---

## Submission links (fill these in)

**Part 1**
- GitHub repository: `https://github.com/KhaledAbdel-Dev/jQuery-dynamic-table`
- Live page (GitHub Pages): `https://khaledabdel-dev.github.io/jQuery-dynamic-table/part1/`

**Part 2**
- GitHub repository: `https://github.com/KhaledAbdel-Dev/jQuery-dynamic-table`
- Live page (GitHub Pages): `https://khaledabdel-dev.github.io/jQuery-dynamic-table/part2/`

---

## Part 1 — jQuery Validation Plugin (`/part1`)

All form validation is done with the **jQuery Validation plugin** instead of the
hand-written checks from HW3.

- Two custom rules: `integer` (whole numbers, including negatives) and `notLess`
  (each maximum must be ≥ its matching minimum).
- `required` + `range: [-50, 50]` on all four fields.
- Custom messages that name the field, say what is wrong, and suggest a fix.
- `errorPlacement` puts each message directly under its field; `highlight`
  outlines the offending input in red.
- The table is regenerated only when everything is valid (`submitHandler`
  returns `false`, so the page never reloads on an error).
- Partner fields re-validate live, so fixing a minimum clears a stale maximum
  error immediately.

## Part 2 — jQuery UI Sliders + Tabs (`/part2`)

Builds on Part 1 (the validation plugin is still active) and adds **jQuery UI**:

- A **slider** beside each input with full **two-way binding** — dragging a
  slider updates its box, and typing a valid number moves the slider.
- A **live preview** table that re-draws on every slider move or keystroke
  (only while all four values are valid).
- A **jQuery UI tabbed interface**: "Generate Table" snapshots the current
  values into a new tab labelled with the four parameters. The first tab holds
  the controls.
- **Individual deletion**: an `x` on each tab, plus a per-table Delete button.
- **Bulk deletion**: tick tables in the "Manage Tables" list and use
  "Delete Selected", or "Delete All".

---

## Libraries (loaded from CDNs — internet required to run)

- jQuery 3.7.1
- jQuery Validation plugin 1.19.5
- jQuery UI 1.13.2 (JS + the `smoothness` theme CSS)

No build step is needed; just open `index.html` (or host the folder on GitHub
Pages).
