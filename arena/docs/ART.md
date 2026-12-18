# Cobalt edition

The original illustrations below were generated with the built-in imagegen tool in text-to-image mode. Source PNGs are kept in `docs/design-history/plates`. The website serves JPEGs from `public/art`. The historical instruments are illustrative reconstructions. Their decorative inscriptions are separate from the calculated alphabet and interactive diagrams.

The regional illustrations are in a three-by-three sheet. The first seven positions follow the region IDs, followed by the printing press and rotor machine. Portraits and collectibles use two-by-two sheets. Saved avatar indices retain their existing positions.

`src/platform/Engraving.tsx` maps ink coverage into a palette, samples a grid and applies a four-by-four ordered threshold matrix to character density. The atlas rosette uses the same renderer with a mathematical drawing function. Plates load on intersection, stop animating when idle and show the finished rendering immediately for reduced motion.

## regions

`public/art/regions.jpg`

A perfectly aligned square atlas sheet of NINE miniature isolated scientific engravings arranged as EXACTLY THREE ROWS BY THREE COLUMNS identical square cells with white gutters, no dividing lines. Each centered drawing occupies 80% of its cell. Top row: a classical Roman temple ruin on a hill with cypress trees; a geometric brass compass over a mathematical manuscript; an early telegraph key and wired vintage transistor computer. Middle row: an antique brass bank vault with massive circular door; three-dimensional geometric elliptic curve model on axes; a suspended dilution refrigerator for quantum computing. Bottom row: a crystalline mathematical lattice of connected balls; a Renaissance printing press; a WWII mechanical cipher machine with keys and rotors. All nine objects entirely visible. Square format. Entirely monochrome saturated cobalt blue ink on flat pure white paper. Original antique 19th century encyclopedia intaglio copperplate style. Exquisite precise thin engraved strokes, hatching, stipple, no painted washes, no other colors. No captions, labels, numbers outside equipment, watermarks or borders.

## specimens

`public/art/specimens.jpg`

A perfectly aligned square 2 by 2 sheet of FOUR isolated highly detailed engravings each centered in its own equal square quadrant, no lines between. Top left a beautiful large circular Roman cipher wheel front view perfectly round with intricate Roman alphabet rings engraved metal, central pointer and bolt. Top right an ornate Renaissance mathematical slide rule with engraved scale and slider in perspective. Bottom left 1960s bank of eight bit flip switches on a small slanted instrument box. Bottom right a quantum chip with fine gold pins rendered in blue. Each object uses 86% of its square with complete unbroken white margins. Square format. Entirely monochrome saturated cobalt blue ink on flat pure white paper. Original antique 19th century encyclopedia intaglio copperplate style. Exquisite precise thin engraved strokes, hatching, stipple, no painted washes, no other colors. No captions, labels, numbers outside equipment, watermarks or borders.

## frontispiece

`public/art/frontispiece.jpg`

One lavish full-page square engraving, atmospheric perspective looking down a historical cryptographic research laboratory gallery, a scholar in a lab coat working at a mechanical cryptographic machine at an oak table in foreground left, towering tape computers on right, arched windows with sunlight, cipher disk and geometric schematics, magnificent crosshatched shadows, full bleed scene filling the whole image. Square format. Entirely monochrome saturated cobalt blue ink on flat pure white paper. Original antique 19th century encyclopedia intaglio copperplate style. Exquisite precise thin engraved strokes, hatching, stipple, no painted washes, no other colors. No captions, labels, numbers outside equipment, watermarks or borders.

## portraits

`public/art/portraits.jpg`

A precise 2x2 sheet of engraved head and shoulders portraits, each filling an equal square quadrant against white with no border. TOP LEFT older Black man with silver beard and glasses. TOP RIGHT East Asian woman short bob haircut. BOTTOM LEFT young man curly hair dark turtleneck. BOTTOM RIGHT older woman glasses white hair in bun. Scientific researchers in a biographical encyclopedia. Keep faces readable small. Square format. Entirely monochrome saturated cobalt blue ink on flat pure white paper. Original antique 19th century encyclopedia intaglio copperplate style. Exquisite precise thin engraved strokes, hatching, stipple, no painted washes, no other colors. No captions, labels, numbers outside equipment, watermarks or borders.
