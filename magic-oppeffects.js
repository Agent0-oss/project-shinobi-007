
document.addEventListener("DOMContentLoaded", () => {
  const background = document.querySelector(".background-effects");

  if (!background) return;

  for (let i = 0; i < 35; i++) {
    const particle = document.createElement("span");

    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "%";
    particle.style.top = Math.random() * 100 + "%";
    particle.style.animationDelay = Math.random() * 8 + "s";
    particle.style.animationDuration = 5 + Math.random() * 8 + "s";

    background.appendChild(particle);
  }
});

