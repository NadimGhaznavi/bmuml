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

## QBlue evaluation

Run the [acceptance page](../../../tests/browser.html) locally. Its
[assertions](../../../tests/browser.js) use the [demo scenarios](../../../demo/scenarios.js).
For delivery verification, install and upgrade in a temporary directory,
place demo and tests alongside the installed bmuml directory and open the
same page there. No checkout or skills are needed in the browser.

| Linux target | Automated results | Observations |
| --- | --- | --- |
| Chrome 159.0.8154.112, offline, 1× and 2× | AC-01 through AC-10 passed | No external requests or console errors. Real pointer, keyboard, wheel, drag, second diagram and rejected update also passed in the demo. |
| Qt WebEngine 6.12.0, offscreen, local base URL | AC-01 through AC-10 passed | No network requests. The offscreen platform reported GPU initialization warnings. The page rendered and handled interactions. |
| Python 3.13.5 | All eight [lifecycle tests](../../../tests/test_installation.py) passed | A deliberately damaged copy failed verification. The marker advanced only on a clean retry. |

Both browser runs exercised 360 × 640 and 1280 × 720 hosts with ten
repetitions per model and size. Text bounds were stable and disjoint.
The two-host check completed 50 cycles. Visual review of the [demo](../../../demo/index.html)
at 360 and 1440 CSS pixels confirmed the four symbol shapes, underlined
captions and opposing message arrows. In grayscale, L2 still reads as one
link with distinct exchanges. Fit gives an overview on a narrow host.
Use the opening scale to read labels.

The results cover the standalone library and its example host. Actual
BMForge trace resolution, screen reader speech and production deployment
remain untested. The release checkpoint identifies the reviewed commit.
