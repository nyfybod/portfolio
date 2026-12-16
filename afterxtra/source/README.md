# AFTERXTRA — Pocket World

Use Node 22.12 or later. Run `npm ci`, then `npm run dev`. For production run `npm run build` and serve the dist directory over HTTP. Copy its contents into the parent afterxtra directory to update GitHub Pages. The optional `npm test` browser smoke test expects a development server on localhost:5173 and Chromium at /usr/bin/chromium.

## Explore

Drag or pinch on the canvas. Click the house to dim the shoji and show Work, the balcony for About, the left cherry tree for Experiments, or the left foreground lantern for Contact. Other lanterns toggle independently. Tap the cat, stream or moon. The bottom controls change weather, orbit, camera and graphics. Audio starts off. Escape dismisses content.

## Customize

Replace the project, biography and contact placeholders in main.tsx. All default meshes, shaders, sky textures and sound are generated locally. public/island.jpg is a capture of the real scene for startup and browsers without WebGL2. Fonts are locally bundled via Fontsource.

The island is nine units across, Y up. For an optional extra prop, place a GLB in public and set VITE_WORLD_PROP=/prop.glb in .env.local before building. Position and scale the asset relative to the origin in your editor. The optional loader accepts Meshopt geometry and KTX2 textures. The supplied diorama needs no downloads beyond the website itself.

## Rendering

Software WebGL automatically uses Low, merging geometry and computing simplified light per vertex. High uses instancing, physically based shading and cached shadows. Ultra adds a prefiltered environment panorama and higher pixel, particle and shadow budgets. The panorama approximates reflections. Shadow maps are cached, so fine foliage motion does not update the shadows every frame. Software rendering can be slow. Hardware WebGL2 is recommended.
