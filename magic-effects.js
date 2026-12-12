
/* SHINOBI 007 — Cinematic Atmosphere */

document.addEventListener("DOMContentLoaded", () => {
  const background = document.querySelector(".background-effects");

  if (!background) return;

  // Halo solaire
  const sun = document.createElement("div");
  sun.className = "sun-glow";
  background.appendChild(sun);

  // Particules naturelles flottantes
  for (let i = 0; i < 16; i++) {
    const mote = document.createElement("span");

    mote.className = "nature-mote";
    mote.style.left = Math.random() * 100 + "%";
    mote.style.top = Math.random() * 100 + "%";
    mote.style.animationDelay = Math.random() * 12 + "s";
    mote.style.animationDuration = 8 + Math.random() * 12 + "s";

    background.appendChild(mote);
  }

  // Lumière qui suit doucement le pointeur
  let frame = null;

  document.addEventListener("pointermove", event => {
    if (frame) cancelAnimationFrame(frame);

    frame = requestAnimationFrame(() => {
      document.documentElement.style.setProperty(
        "--mouse-x",
        event.clientX + "px"
      );

      document.documentElement.style.setProperty(
        "--mouse-y",
        event.clientY + "px"
      );
    });
  });
});
