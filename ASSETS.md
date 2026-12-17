# WineNot assets

All runtime images and fonts are bundled locally. There are no image or font CDN requests.

## Bottle photographs

The following fictional-wine cutouts were created with the built-in ImageGen tool and preserve their generated alpha transparency:

- `assets/bottles/soleil.png`: dark green Rhône bottle, burgundy capsule, cream sun-emblem label, “Soleil”, “GRENACHE · SYRAH”, “2022”.
- `assets/bottles/mare.png`: pale golden white wine, blue capsule, ivory wave-emblem label, “Mare”, “VERMENTINO”, “2024”.
- `assets/bottles/flora.png`: pale rosé, pink capsule, ivory flower label, “Flora”, “GRENACHE ROSÉ”, “2024”.
- `assets/bottles/festa.png`: dark sparkling bottle, gold foil, green and cream star-emblem label, “Festa”, “PROSECCO”, “2024”.

Shared prompt: Single photorealistic premium wine-bottle cutout on a genuine transparent alpha background. Whole upright bottle, refined tactile paper label, realistic studio highlights, tall portrait framing. No rectangular photo background, surface, ground shadow, or additional objects. Each wine adds its exact packaging specification above. Soleil was derived from the original WineNot editorial image; the others were generated independently. These are fictional products.

## Walnut studio

Saved asset: `assets/environment/walnut-studio.png`.

Generated with the built-in ImageGen tool, not the API/CLI fallback. Final prompt:

> Use case: product-mockup. Asset type: photorealistic empty studio backdrop for a premium tablet wine showcase. Create a very dark, cinematic, minimalist product photography set, wide landscape 3:2 composition. The upper 75 percent is near-black charcoal with extremely subtle warm bronze light falloff, generous empty negative space. Along the lower quarter is a rich smoked walnut tabletop, very fine natural horizontal grain, satin finish, warm restrained amber grazing light from upper right, a thin softly lit front edge at the very bottom. Camera eye level, tabletop recedes gently into darkness with no hard room corner, realistic depth and expensive material. Moody luxury, precision and calm, not rustic. The brightest tabletop area is centered slightly right; left stays dark enough for ivory text. This is ONLY an empty photographic environment to composite native interactive bottles over. Absolutely no bottles, wine glasses, people, decorations, graphics, writing, logos, UI, borders, or watermarks. Near black overall, beautiful subtle wood texture.

The user's supplied photograph was a composition reference for depth and focus, not a bundled app asset. The carousel is built from independently moving bottle layers, not the reference photograph.

## Code and fonts

Lighting gradients, contact shadows, arrows and navigation details use native SVG components. DM Sans is supplied by `@expo-google-fonts/dm-sans`; its license is distributed with the package. Only the two used font weights are bundled. The app icon is original code-native artwork in `assets/icon.svg`, rasterized into `assets/icon.png`.
