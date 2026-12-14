# DY theme switcher

A local Figma plugin that switches the selected layers between dark and light.

Figma's free plan allows one mode per variable collection, so the themes are two collections that mirror each other's paths: `Portfolio Color` (`dy/color/…`, dark) and `Portfolio Light` (`dy/light/color/…`). The plugin rebinds every fill, stroke and elevation style to its counterpart, so it stands in for Figma's mode switch.

## Install

In the Figma desktop app: **Plugins → Development → Import plugin from manifest…** and pick [`manifest.json`](manifest.json).

## Use

Select frames, then run **Plugins → Development → DY theme switcher → Switch selection to light** (or **dark**). Undo reverts it.

- Switch copies of pages, not components: components stay dark, and a light page is a set of overrides on their instances.
- Swapping an instance's variant, or adding a new instance, can bring dark layers back. Run the switch again.
- Editing a component can collapse the cards that contain it on a switched page. Running the switch again also restores their height.
- Images don't switch. Use the black logos from "Logos" on light surfaces.
- A section meant to stay dark inside a light page can be switched back on its own.
