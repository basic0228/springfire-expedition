# Internal temporary art pass 2 — source provenance
Received 11 self-drawn SVG sources from the art-team delegation as filename → SVG JSON text. Saved as UTF-8 without geometry modification. Original Library ZIP: libfile_47f7edb7ad408191b5935cef4a54d3d6; its cloud-only materialization could not transfer bytes to Windows. This local copy was reconstructed from the supplied SVG text, so the original ZIP SHA-256 is not claimed for it. Per-SVG hashes are in qa/second-pass/received-svg-hashes.json.

The art team reports inspecting the supplied guide's embedded official still/product pixels as visual references only. Those original images are not included. Delivered SVG paths are newly authored geometry. Character identity/motifs remain third-party IP; poses, wand gameplay, roles and original wisp enemies are temporary proposals, not official powers or licensed production art.

Transparent SVG sizes: player/support 128×128; mob 96×96; boss 256×256; icons 32×32. Character origin (0.5,1), icons (0.5,0.5). Feet end near y122, with about 6px baseline padding. Existing logical collision and timing never derive from visual bounds. Five player states are single poses; no walk-cycle animation is claimed. State priority: hurt > dodge > attack > move > idle.

Unsupported: directional facings, multi-frame walk cycles, death/transformation, boss attack animations. No backdrop, telegraph shapes or official audio are embedded. PNG derivatives from the cloud pack were not received; runtime uses the authoritative SVG sources through the Phaser SVG loader. Browser rendering and local integration verification are recorded separately by programming/QA.

