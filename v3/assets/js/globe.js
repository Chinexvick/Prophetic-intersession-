/* Hero globe — cobe (WebGL, ~5 KB): smooth dotted world with glowing markers.
   Falls back to the canvas globe in app3.js if WebGL or the CDN is unavailable. */
const canvas = document.getElementById("globe");
const fallback = () => { if (window.PI_globeFallback) window.PI_globeFallback(); };

if (canvas) {
  try {
    const { default: createGlobe } = await import("https://cdn.jsdelivr.net/npm/cobe@0.6.5/+esm");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const toAngles = (lat, lon) => [Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2), (lat * Math.PI) / 180];
    let [phi, theta] = toAngles(6, 4);          // open facing Africa
    theta = Math.max(0.12, Math.min(0.5, theta + 0.12));
    let width = canvas.offsetWidth, dragX = null, dragPhi = 0, velocity = 0;

    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: width * 2,
      height: width * 2,
      phi, theta,
      dark: 1,
      diffuse: 1.25,
      mapSamples: 20000,
      mapBrightness: 5.5,
      mapBaseBrightness: 0.02,
      baseColor: [0.22, 0.12, 0.27],
      markerColor: [0.94, 0.36, 0.56],
      glowColor: [0.45, 0.17, 0.33],
      opacity: 0.92,
      markers: [
        { location: [4.05, 9.7], size: 0.11 },     // Douala, Cameroon
        { location: [38.9, -77.0], size: 0.06 },   // North America
        { location: [43.7, -79.4], size: 0.04 },
        { location: [6.5, 3.4], size: 0.05 },      // West Africa
        { location: [-1.3, 36.8], size: 0.04 },    // East Africa
        { location: [51.5, -0.1], size: 0.04 },    // Europe
        { location: [-26.2, 28.0], size: 0.04 },   // Southern Africa
      ],
      onRender: (state) => {
        if (dragX === null) {
          velocity *= 0.95;
          phi += (reduce ? 0 : 0.0028) + velocity;
        }
        state.phi = phi + dragPhi;
        state.theta = theta;
        state.width = width * 2;
        state.height = width * 2;
      },
    });

    canvas.style.opacity = "0";
    requestAnimationFrame(() => { canvas.style.transition = "opacity 1.2s ease"; canvas.style.opacity = "1"; });
    window.addEventListener("resize", () => { width = canvas.offsetWidth; });

    // drag to spin, with gentle momentum
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", (e) => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; });
    canvas.addEventListener("pointermove", (e) => {
      if (dragX === null) return;
      const d = (e.clientX - dragX) / 220;
      velocity = (d - dragPhi) * 0.25;
      dragPhi = d;
    });
    const end = () => { if (dragX === null) return; phi += dragPhi; dragPhi = 0; dragX = null; canvas.style.cursor = "grab"; };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    window.PI_globe = globe;
  } catch (err) {
    fallback();
  }
}
