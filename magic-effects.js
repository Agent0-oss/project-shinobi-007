
/* SHINOBI 007 — MAGIC EFFECTS */

const background = document.querySelector(".background-effects");

if (background) {
  // Étoiles et particules
  for (let i = 0; i < 65; i++) {
    const particle = document.createElement("span");

    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 8 + "s";
    particle.style.animationDuration = 5 + Math.random() * 10 + "s";

    background.appendChild(particle);
  }

  // Poussières lumineuses
  for (let i = 0; i < 25; i++) {
    const mote = document.createElement("span");

    mote.className = "nature-mote";
    mote.style.left = Math.random() * 100 + "%";
    mote.style.top = Math.random() * 100 + "%";
    mote.style.animationDelay = Math.random() * 10 + "s";

    background.appendChild(mote);
  }
}

// Lumière qui suit doucement le curseur
document.addEventListener("pointermove", (event) => {
  document.documentElement.style.setProperty(
    "--mouse-x",
    event.clientX + "px"
  );

  document.documentElement.style.setProperty(
    "--mouse-y",
    event.clientY + "px"
  );
});

