<div align="center">
<h1 align="center">⚙️ How @sgx4u/color-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Your input is never changed, and nothing throws](#contract)
- [How a color string is read](#parsing)
- [How a color is written](#formatting)
- [Colors outside sRGB](#gamut)
- [Color spaces](#spaces)
- [Changing and mixing](#adjusting)
- [Scales and palettes](#palettes)
- [Names and image colors](#names)
- [See-through layers](#layers)
- [Color difference](#difference)
- [Color blindness](#blindness)
- [Confusable palette colors](#confusable)
- [What you can import](#import)

<br />

<h2 id="contract">🧊 Your input is never changed, and nothing throws</h2>

No function changes a value you pass in, and none throws. A function takes what its types say, and TypeScript tells you about a wrong call. If your data is not checked yet, such as parsed JSON, check it before the call.

<br />

<h2 id="parsing">🔤 How a color string is read</h2>

`parseColor` reads these notations, in any letter case:

- `#rgb`, `#rgba`, `#rrggbb` and `#rrggbbaa`
- `rgb()` and `rgba()`
- `hsl()` and `hsla()`
- `oklch()` and `oklab()`
- the 148 CSS color names, and `transparent`

The result is the red, green and blue channels from 0 to 255 and an alpha from 0 to 1:

```ts
import { parseColor } from "@sgx4u/color-toolkit";

parseColor("rgb(0 0 255 / 50%)");
// { red: 0, green: 0, blue: 255, alpha: 0.5 }

parseColor("hsl(210 50% 40%)");
// { red: 51, green: 102, blue: 153.00000000000003, alpha: 1 }

parseColor("hwb(0 0% 0%)");
// undefined
```

The rules it follows:

- **Space or comma.** `rgb()` and `hsl()` take both `rgb(0 0 255 / 50%)` and `rgb(0, 0, 255, 0.5)`. `oklch()` and `oklab()` take the space form only.
- **Percentages and units.** A percentage is read as CSS reads it: `100%` is 255 for an `rgb()` channel, 1 for an alpha or an OK lightness, and 0.4 for an OK chroma, `a` or `b`. A hue takes a plain number or `deg`, `rad`, `grad` or `turn`, and wraps around.
- **Out of range is clamped.** A value past its range is moved to the nearest end, as CSS does. `rgb(300 -5 0)` is `{ red: 255, green: 0, blue: 0, alpha: 1 }`, and an alpha of 2 becomes 1. An `hsl()` saturation or lightness is clamped to 0% to 100%, so `hsl(0 200% 25%)` is the same color as `hsl(0 100% 25%)`, and an OK lightness is clamped to 0 to 1. A negative `oklch()` chroma counts as 0.
- **Plain ASCII only.** Only the five CSS whitespace characters (space, tab, line feed, carriage return and form feed) count as whitespace. A string with any other character outside printable ASCII is not a color. That includes a no-break space, so `"rgb(0 0 0)\u00a0"` gives `undefined`.
- **Strict numbers.** `5.` is not a number, and a number past the JavaScript number range, such as `1e309`, is not a color.
- **Not read.** `hwb()`, `lab()`, `lch()`, `color()`, `currentcolor`, system colors and the keyword `none` give `undefined`, and so does any string that is not a color.

`transparent` is black with an alpha of 0.

<br />

<h2 id="formatting">✍️ How a color is written</h2>

`formatColor` writes a color as CSS text. A channel of a color object outside 0 to 255, or an alpha outside 0 to 1, is clipped to that range. The channels are then rounded to 8-bit, so `parseColor` of the result reads back the same 8-bit red, green and blue. Hex is lowercase `#rrggbb`, or `#rrggbbaa` when the alpha is below 1. `rgb()`, `hsl()` and `oklch()` use the modern space-separated syntax, and add ` / alpha` only when the alpha is below 1. An `hsl()` hue, saturation and lightness keep 1 decimal; an `oklch()` lightness, chroma and hue keep 5. Trailing zeros are dropped. A gray has hue 0 in `hsl()` and `oklch()`.

```ts
import { formatColor } from "@sgx4u/color-toolkit";

formatColor({ color: "red", format: "hex" }); // "#ff0000"
formatColor({ color: "rgb(0 0 255 / 50%)", format: "hex" }); // "#0000ff80"
formatColor({ color: "#336699", format: "rgb" }); // "rgb(51 102 153)"
formatColor({ color: "white", format: "hsl" }); // "hsl(0 0% 100%)"
formatColor({ color: "black", format: "oklch" }); // "oklch(0 0 0)"
```

<br />

<h2 id="gamut">🌈 Colors outside sRGB</h2>

An `oklch()` or `oklab()` color can name a color that an sRGB screen cannot show. `parseColor`, `formatColor`, `blendColors`, `getColorDifference`, `findConfusableColors` and `simulateColorBlindness` clip each of its channels to 0 or 255, which is fast but can change the hue. `clampToGamut` lowers the chroma instead, as CSS Color 4 does, so lightness and hue stay close. Every other function of this package lowers the chroma in the same way.

```ts
import { parseColor } from "@sgx4u/color-toolkit";

parseColor("oklch(0.7 0.4 150)");
// { red: 0, green: 213.85679358480087, blue: 0, alpha: 1 }
```

```ts
import { clampToGamut, formatColor, isInGamut } from "@sgx4u/color-toolkit";

isInGamut("oklch(0.7 0.4 150)"); // false

formatColor({
    color: clampToGamut("oklch(0.7 0.4 150)")!,
    format: "hex",
});
// "#00c248"
```

<br />

<h2 id="spaces">🧮 Color spaces</h2>

`convertColor` returns the numbers of a color as `rgb`, `hsl`, `hsv`, `oklab` or `oklch`. `oklab` and `oklch` can hold a color outside sRGB and keep it. The other three cannot, so such a color is mapped first.

```ts
import { convertColor } from "@sgx4u/color-toolkit";

convertColor({ color: "#ff0000", space: "hsl" });
// { hue: 0, saturation: 100, lightness: 50, alpha: 1 }
```

<br />

<h2 id="adjusting">🎚️ Changing and mixing</h2>

`lighten` and `darken` move OKLCH lightness by an amount from 0 to 1. `saturate` and `desaturate` move chroma, which reaches about 0.32 in sRGB. `rotateHue` turns the hue in degrees, and `setColorChannel` sets one channel of any space. A gray has no hue, so saturating or rotating it changes nothing. `mixColors` mixes in OKLCH unless you choose `oklab` or `srgb`; `srgb` matches CSS `color-mix(in srgb, …)`.

```ts
import { desaturate, formatColor, mixColors } from "@sgx4u/color-toolkit";

formatColor({
    color: desaturate({ color: "#336699", amount: 1 })!,
    format: "hex",
});
// "#636363"

mixColors({ colors: ["red", "blue"], space: "srgb" });
// { red: 127.5, green: 0, blue: 127.5, alpha: 1 }
```

<br />

<h2 id="palettes">🖌️ Scales and palettes</h2>

`createColorScale` gives evenly spaced colors between stops, and `getColorAtPosition` gives the one color at a place from 0 to 1, with stop positions if you need them. `createShades` gives the steps 50 to 950 of one color; the color itself is the step nearest its lightness. `getHarmonyColors` gives complementary, analogous, triadic, split-complementary or tetradic hues. `createCategoricalPalette` gives chart colors of equal lightness, about eight of which are easy to tell apart.

```ts
import { createColorScale, formatColor } from "@sgx4u/color-toolkit";

createColorScale({ stops: ["white", "black"], count: 3 })?.map((color) =>
    formatColor({ color, format: "hex" }),
);
// ["#ffffff", "#636363", "#000000"]
```

<br />

<h2 id="names">🏷️ Names and image colors</h2>

`getColorName` gives the CSS name that looks nearest. `getDominantColors` reads red, green, blue and alpha bytes, such as `ImageData.data` of a canvas, groups similar shades, skips pixels under half opacity, and returns each color with its share. Scale a large photo down before the call.

```ts
import { getDominantColors } from "@sgx4u/color-toolkit";

getDominantColors({ pixels: [255, 0, 0, 255, 0, 0, 255, 0], count: 1 });
// [{ color: { red: 255, green: 0, blue: 0, alpha: 1 }, share: 1 }]
```

<br />

<h2 id="layers">🪟 See-through layers</h2>

Blend the lowest layer first, and pass each result as the next background.

```ts
import { blendColors } from "@sgx4u/color-toolkit";

const card = blendColors({
    foreground: "rgb(255 255 255 / 50%)",
    background: "black",
});

blendColors({
    foreground: "rgb(255 0 0 / 50%)",
    background: card ?? "black",
});
// { red: 191.25, green: 63.75, blue: 63.75, alpha: 1 }
```

<br />

<h2 id="difference">📐 Color difference</h2>

`getColorDifference` returns the CIEDE2000 difference of two colors. The colors are read as sRGB, converted to CIE L*a*b* under D65, and compared with kL = kC = kH = 1. The result is 0 for a color on itself. Alpha plays no part. A string that is not a color gives `undefined`.

```ts
import { getColorDifference } from "@sgx4u/color-toolkit";

getColorDifference({ first: "black", second: "black" }); // 0
getColorDifference({ first: "red", second: "blue" }); // 52.88...
```

<br />

<h2 id="blindness">👁️ Color blindness</h2>

`simulateColorBlindness` returns a color object as a vision type sees it. `"protanopia"`, `"deuteranopia"` and `"tritanopia"` use the Machado, Oliveira and Fernandes 2009 matrices in linear RGB. `"achromatopsia"` moves the color toward the gray of the same WCAG relative luminance. Severity runs from 0 (the color as given) to 1 (the full deficiency). A severity between two published Machado steps uses the linear blend of those two matrices. Alpha is kept. Channels are not rounded.

```ts
import { simulateColorBlindness } from "@sgx4u/color-toolkit";

simulateColorBlindness({ color: "#ff0000", vision: "protanopia" });
// { red: 108.78..., green: 95.02..., blue: 0, alpha: 1 }
```

<br />

<h2 id="confusable">🎨 Confusable palette colors</h2>

`findConfusableColors` lists the pairs of a palette whose CIEDE2000 difference is under a threshold, for normal vision and for each simulated color blindness. The default threshold is 10: a difference of about 1 is just noticeable under controlled viewing, and a difference under 10 is still easy to confuse when the colors are not placed side by side. Each row names the two colors as they were passed, their indexes, the vision type and the difference. An option picks the vision types. A `threshold` of `NaN` gives `undefined`. Every pair is compared, so a palette of n colors costs n(n − 1)/2 comparisons per vision type.

```ts
import { findConfusableColors } from "@sgx4u/color-toolkit";

findConfusableColors({
    colors: ["#ff0000", "#fe0000", "#0000ff"],
    visions: ["normal"],
});
// [{ first: "#ff0000", second: "#fe0000", firstIndex: 0, secondIndex: 1, vision: "normal", difference: 0.207... }]
```

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/color-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The package has no dependencies. The JSDoc above each function documents it, and the arguments are described on the fields of its `.type.ts`.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
