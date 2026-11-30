# The Gleam · Design & Try On

Customer platform for The Gleam (Bits by Beads): customers design a name bracelet, bag charm or keychain, see it in 3D with real physics, try it on with the camera, and send the order.

- Design page: https://doraaa96.github.io/thegleam-tryon/
- Live try-on: https://doraaa96.github.io/thegleam-tryon/tryon.html

## Files

| File | What it is |
|---|---|
| `index.html` | Design page: product, name, letter colours, charms, ring and ribbon, price, order |
| `tryon.html` | Camera try-on: bracelet on the wrist, charms on the hand, or pinned to a real bag |
| `gleam.js` | Shared parts library: 3D letters, charms, rings, physics. Both pages use it |
| `catalog.json` | The shop's settings, charms and products. Edit this, not the code |
| `charms/` | Scanned 3D charms (`.glb`) |

## Design links

Every design is a link, and both pages read the same link:

    ?product=bagcharm&name=MIA&palette=rainbow&top=smiley,flower&bottom=heart&ring=yellow&ribbon=pink
    ?product=keychain&name=RYKE&palette=ocean&top=flower&bottom=pearl&ring=green&ribbon=pink&spacer=pastel
    ?product=bracelet&name=SOPHIA&palette=pastel&left=star&right=pearl

`top` / `bottom` take up to 3 charms each (comma separated); `left` / `right` take one dangle each. `none` leaves a slot empty.

## catalog.json

    {
      "shop":    { "name": "The Gleam", "instagram": "thegleam_bitsbybeads", "whatsapp": "60123456789" },
      "pricing": { "currency": "RM", "letter": 1.2, "charm": 3 },
      "charms":  { "bunny": { "label": "Bunny", "glb": "charms/bunny.glb", "h": 0.8, "w": 0.6, "price": 4 } },
      "products": { "phonestrap": { "label": "Phone strap", "mode": "hang", "price": 16,
                    "parts": ["splitring", "charms:top", "letters", "charms:bottom", "cordend"],
                    "slots": { "top": { "label": "Above the name", "max": 2 }, "bottom": { "label": "Below the name", "max": 2 } } } },
      "palettes": { "mint": { "label": "Mint", "colors": ["#9ee3c8", "#ffffff"] } },
      "ribbons":  { "lilac": { "label": "Lilac", "color": "#b39ddb" } },
      "colors":   { "mint": "#9ee3c8" }
    }

- **whatsapp**: fill in the shop's number (country code, no +) to show an "Order on WhatsApp" button. Empty = orders go through Instagram DM.
- **Charms**: `h` = height and `w` = width in charm units (1 unit ≈ 1.6 cm). Beads are strung side to side, so `w` is how much cord a charm takes up. `price` overrides the default charm price. A new charm appears on both pages with its own 3D thumbnail.
- **Spacers**: `spacer=none|pastel|silver|pearl` puts a spacer bead between the letters (products with `"spacers": true`).
- **Ribbons**: the beads on bag charms and keychains are threaded on a 1 cm gingham ribbon, squeezed through the tiny bead holes and tied in a knot under the last bead with two V-cut tails (yellow, red, rose, pink, purple, mint, blue, navy, black built in). Add a colour under `ribbons`. The ribbon twists between beads and the beads turn with it.
- **Products**: `mode` is `wrist` (worn on the wrist) or `hang`. Parts, top to bottom: `clipring`, `clasp` (lobster clasp), `splitring`, `link`, `ribbon`, `tag`, `charms:<slot>`, `letters`, `cordend`. Add `"ring": true` / `"ribbon": true` to let customers pick those colours. `"cord": "ribbon"` (default) threads the beads on the ribbon; `"cord": "thread"` uses a thin round cord.

## Try-on modes

- **Bracelet**: follows the wrist with hand tracking; turning the arm shows the back of the bracelet.
- **On my hand**: hangs from the index finger (or pinch to hold the ring).
- **On a bag**: tap a spot on a real bag. The charm stays pinned to that spot as the bag or phone moves, hides when the spot leaves the view, and finds it again when it comes back.
