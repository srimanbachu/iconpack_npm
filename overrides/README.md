# Overrides

Hand-tuned icons. Any `<name>.svg` here replaces the automatically
generated version of that icon (or adds a brand-new icon).

Files use the signature format on a 24×24 grid:

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" …>
  <g fill="currentColor" stroke="none" opacity="0.46">   <!-- duotone fill layer -->
    <path d="…" />
  </g>
  <path d="…" />                                          <!-- line work -->
</svg>
```

The easiest way to create one is from Figma: draw the icon in a 40×40
frame (like the files in `/references`), give closed bodies a solid fill
and line work a stroke, export as SVG, then run

```sh
npm run import-figma -- ~/Downloads/my-export.svg icon-name
npm run icons:sync
```

Export the whole square frame rather than the cropped group so the icon
keeps its exact position on the grid.
