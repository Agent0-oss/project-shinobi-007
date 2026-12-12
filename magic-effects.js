
// SHINOBI 007 — Magic Effects

const background = document.querySelector(".background-effects");

if (background) {
  // Petites particules lumineuses
  for (let i = 0; i < 45; i++) {
    const particle = document.createElement("span");

    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 8 + "s";
    particle.style.animationDuration = 5 + Math.random() * 8 + "s";

    background.appendChild(particle);
  }
}

// Petit effet lumineux au déplacement de la souris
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
