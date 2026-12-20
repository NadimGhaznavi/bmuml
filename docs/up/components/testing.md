# UC-TESTING · Evaluate a collaboration view

[UC-001](../UC-001.md) · [Testing 0.2.0](../../../.agents/skills/bmforge-testing/references/specification.md) · [Graph contract](visualization.md)

## Required observations

The architect owns the notation decision. The BMUml maintainer verifies
the distribution and standalone browser experience. The BMForge integrator
observes the same flows inside Qt WebEngine and verifies trace resolution.
Each target needs separate evidence. One successful run cannot settle another.

| Rule and source | Outcome | Target | Cases |
| --- | --- | --- | --- |
| V1 · Brief §§3 and 5, UC-001.A | Distinct instances, links and messages, including reverse traffic | Browser and Qt | AC-01, AC-02 |
| V2 · Brief §6, UC-001.A | Repeatable, legible layout with stable anchors | Browser and Qt | AC-03, AC-04 |
| V3 · Brief §7, UC-001.B | Exact ID and one change event from pointer, keys and programmatic selection | Browser and Qt host | AC-05, AC-06 |
| V4 · Brief §§7 and 8, UC-001.C | Atomic rejection, inert labels and no mutation | Browser and Qt | AC-07, AC-08 |
| V5 · Brief §§2 and 9, UC-001.C | Instances remain independent and usable offline | Browser and Qt | AC-09, AC-10 |

## Cases and procedures

Use the [case definitions on page 8](../review/BMUml-UC-001-review.pdf)
with the following procedures. Test both the four-participant example
and the branching fixture described in [UC-001](../UC-001.md).

1. **AC-01 and AC-02**. Trace the example in grayscale. Vary L2 from zero to
   four alternating messages. Check link count, number strings, direction
   and each hit target against the input, including 1.10 after 1.2.
2. **AC-03 and AC-04**. Compare ten layouts at each specified size with
   identical fonts and device scale. Inspect text bounds, long lines and
   fixed positions. Verify anchors during pan, zoom, resize, fit and reset.
3. **AC-05 and AC-06**. Record the host panel events when selecting L2, M2
   and M4. Use different detail values for each. Repeat with a keyboard
   and by ID. Repeating a selection must be silent. Unsubscribe and repeat.
4. **AC-07 and AC-08**. Start with M4 selected in a valid view. Submit one
   defect at a time. Compare diagnostics and the original view, selection,
   camera and focus. Use frozen inputs with markup-like labels and inspect
   the DOM and request log. A blank or unresponsive view fails this check.
5. **AC-09 and AC-10**. Block network access. Keep B open through 50
   render, update and destroy cycles on A. Compare each host's events
   and surfaces separately. Close both hosts and check cleanup.

## Evaluation

AC-01 through AC-10 are **NOT RUN** for the standalone browser and **NOT RUN**
for Qt WebEngine. No executable renderer is present at design review.
Record build, fixture, viewport, device scale, browser or Qt version,
screenshots, console and network observations per target. Retest failed
cases and every case using the same layout, selection or lifetime logic.
