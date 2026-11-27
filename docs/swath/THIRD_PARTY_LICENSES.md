# Third-party material in SWATH

Everything else in the game (code, shapes, sound) is made for it and carries no third-party licence.

## Azeret Mono (typeface)

- **Use**: the game's only face, for every text on screen (U3, 2026-11-22). Embedded in `font.js` as base64; the same bytes
  are `assets/fonts/AzeretMono-Bold-ascii.woff2`.
- **Authors**: The Azeret Project Authors (Displaay, Martin Vácha), https://github.com/displaay/azeret
- **Licence**: SIL Open Font License 1.1, full text in `licenses/fonts/AzeretMono-OFL.txt`. The copyright line declares no
  Reserved Font Name.
- **Source**: `ofl/azeretmono/AzeretMono[wght].ttf` from https://github.com/google/fonts (branch `main`, fetched
  2026-11-22), sha256 `f13962c26c1baa864aff7768364001f9bca6e506f41b9a3037c0d6a31e2ca736`; licence text from
  `ofl/azeretmono/OFL.txt` in the same repository.
- **Modified**: instanced at weight 700 and cut to printable ASCII (U+0020 to U+007E) with `subset-font` 2 (harfbuzz),
  written as WOFF2 (9,300 bytes). Under OFL 1.1 the modified font keeps the same licence. It is registered in the page as
  `SWATH Azeret`.
