# The Gleam · Try On

Live AR try-on for The Gleam (Bits by Beads): name bracelets, bag charms and keychains with real physics.

Open: https://doraaa96.github.io/thegleam-tryon/

## Links with a design filled in

    ?product=bracelet&name=SOPHIA&palette=pastel&left=star&right=pearl
    ?product=bagcharm&name=MIA&palette=rainbow&top=smiley&bottom=heart&ring=yellow&ribbon=pink
    ?product=keychain&name=LEO&palette=ocean&top=star&bottom=heart

Palettes: rainbow, pastel, classic, ocean, berry.
Built-in charms: smiley, flower, heart, star, checker, pearl. From catalog.json: mouse (made from a photo scan).
Ring / ribbon colors: yellow, pink, lilac, sky, white, green, red, navy, black, blue (or any #hex).

## Adding things (no code changes)

Edit `catalog.json`.

Add a scanned charm: upload the `.glb` file into a `charms/` folder, then add

    "charms": {
      "bunny": { "label": "Bunny", "glb": "charms/bunny.glb", "h": 0.7 }
    }

`h` is the charm's height in charm units (1 unit ≈ 1.6 cm).

Add a product: list its parts from top to bottom.

    "products": {
      "phonestrap": { "label": "Phone strap", "mode": "hang",
        "parts": ["splitring", "charm:top", "letters", "charm:bottom", "cordend"] }
    }

Parts: `clipring`, `splitring`, `link`, `ribbon`, `tag`, `letters`, `charm:top`, `charm:bottom`, `cordend`.
Modes: `wrist` (worn on the wrist) or `hang` (hangs from a finger, or pinned to a spot you tap on a real bag; the page follows that spot as the bag or phone moves, hides the charm when it leaves the view and finds it again when it comes back).
