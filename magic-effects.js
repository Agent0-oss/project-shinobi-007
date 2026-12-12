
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
/* SHINOBI 007 — 100 WALLPAPERS */

const gallery = document.getElementById("wallpaper-gallery-grid");

if (gallery) {
  const categories = [
    { id: "sky", name: "Céleste", count: 20 },
    { id: "nature", name: "Nature", count: 20 },
    { id: "future", name: "Futuriste", count: 20 },
    { id: "anime", name: "Anime", count: 20 },
    { id: "fantasy", name: "Fantastique", count: 20 }
  ];

  const wallpapers = [];

  categories.forEach(category => {
    for (let i = 1; i <= category.count; i++) {
      const number = String(
        (categories.indexOf(category) * 20) + i
      ).padStart(3, "0");

      wallpapers.push({
        number,
        category: category.id,
        name: `${category.name} — ${i}`,
        image: `wallpapers/fond-${number}.jpg`
      });
    }
  });

  function displayWallpapers(items) {
    gallery.innerHTML = "";

    items.forEach(item => {
      const card = document.createElement("article");
      card.className = "wallpaper-card";

      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.name;
      image.loading = "lazy";

      const placeholder = document.createElement("div");
      placeholder.className = "wallpaper-placeholder";
      placeholder.textContent = `${item.name} — Image à ajouter`;

      image.onerror = () => {
        image.replaceWith(placeholder);
      };

      const title = document.createElement("p");
      title.textContent = item.name;

      card.append(image, title);
      gallery.appendChild(card);
    });
  }

  displayWallpapers(wallpapers);

  document.querySelectorAll(".gallery-filter").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".gallery-filter")
        .forEach(b => b.classList.remove("active"));

      button.classList.add("active");

      const category = button.dataset.category;

      const filtered = category === "all"
        ? wallpapers
        : wallpapers.filter(w => w.category === category);

      displayWallpapers(filtered);
    });
  });

  const search = document.getElementById("wallpaper-search");

  search.addEventListener("input", () => {
    const query = search.value.toLowerCase();

    const filtered = wallpapers.filter(w =>
      w.name.toLowerCase().includes(query)
    );

    displayWallpapers(filtered);
  });
}
