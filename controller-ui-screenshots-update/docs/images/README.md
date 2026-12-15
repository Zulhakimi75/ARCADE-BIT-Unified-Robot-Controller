# Images

| File | Shows |
|---|---|
| `controller1-ui-no-link.png` | Controller 1 with no robot answering: red **NO LINK**, stopped (red centre square) |
| `controller1-ui-forward.png` | Controller 1 linked, ▲ pressed, FORWARD at 59% (speed 150) |
| `controller1-ui-spin-right.png` | Controller 1 linked, ▶ pressed, SPIN RIGHT at 78% (speed 200) |
| `controller2-ui-fwd-left.png` | Controller 2 (**ROBOT 2 DRIVE** header) linked, ▲+◀ pressed, FWD-LEFT at 100% (speed 255) |

**How these were made:** they are rendered previews, not photos. A script repeats the controller code's
drawing commands (`fillRect`, `drawRect`, `print` at the same coordinates) on a 160×120 canvas with
the MakeCode Arcade default palette, then scales the image up 4×. The layout and colours match the
code. The lettering is a stand-in for Arcade's pixel fonts (`font8`, `font5`), so the real screen looks
blockier.

To replace them with real screenshots, take a screenshot of the MakeCode Arcade simulator (or a photo of
the ARCADE:BIT) and save it here under the same file name.
