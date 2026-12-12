
const wallpaperCategories = [
  { id: "adventure", name: "Adventure", count: 15 },
  { id: "dark", name: "Dark & Epic", count: 15 },
  { id: "magic", name: "Magic & Fantasy", count: 15 },
  { id: "hero", name: "Heroic", count: 15 },
  { id: "psychedelic", name: "Psychedelic", count: 10 },
  { id: "poetic", name: "Poetic Everyday Life", count: 10 },
  { id: "cinematic", name: "Cinematic", count: 20 }
];

const wallpaperGrid = document.getElementById("wallpaper-gallery-grid");
const wallpaperSearch = document.getElementById("wallpaper-search");
const selectedWallpaper = document.getElementById("selected-wallpaper");

let currentCategory = "all";
let showFavoritesOnly = false;

const favorites = new Set(
  JSON.parse(localStorage.getItem("shinobi007-favorites") || "[]")
);

const wallpapers = [];
let number = 1;

wallpaperCategories.forEach(category => {
  for (let i = 0; i < category.count; i++) {
    wallpapers.push({
      id: `anime-${String(number).padStart(3, "0")}`,
      image: `wallpapers/anime-${String(number).padStart(3, "0")}.jpg`,
      category: category.id,
      categoryName: category.name,
      title: `${category.name} — Wallpaper ${String(number).padStart(3, "0")}`
    });
    number++;
  }
});

function saveFavorites() {
  localStorage.setItem(
    "shinobi007-favorites",
    JSON.stringify([...favorites])
  );
}

function renderWallpapers() {
  if (!wallpaperGrid) return;

  const search = wallpaperSearch
    ? wallpaperSearch.value.toLowerCase().trim()
    : "";

  const filtered = wallpapers.filter(wallpaper => {
    const matchesCategory =
      currentCategory === "all" ||
      wallpaper.category === currentCategory;

    const matchesSearch =
      wallpaper.title.toLowerCase().includes(search) ||
      wallpaper.categoryName.toLowerCase().includes(search);

    const matchesFavorites =
      !showFavoritesOnly || favorites.has(wallpaper.id);

    return matchesCategory && matchesSearch && matchesFavorites;
  });

  wallpaperGrid.innerHTML = "";

  if (filtered.length === 0) {
    wallpaperGrid.innerHTML =
      "<p class='empty-gallery'>Aucun fond d'écran trouvé.</p>";
    return;
  }

  filtered.forEach(wallpaper => {
    const card = document.createElement("article");
    card.className = "wallpaper-card";

    const image = document.createElement("img");
    image.src = wallpaper.image;
    image.alt = wallpaper.title;
    image.loading = "lazy";

    image.onerror = () => {
      image.style.display = "none";
      card.classList.add("wallpaper-missing");
      const message = document.createElement("p");
      message.textContent = "Illustration à ajouter";
      card.appendChild(message);
    };

    const title = document.createElement("h3");
    title.textContent = wallpaper.title;

    const category = document.createElement("p");
    category.textContent = wallpaper.categoryName;

    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.textContent = favorites.has(wallpaper.id)
      ? "★ Favori"
      : "☆ Ajouter aux favoris";

    favoriteButton.addEventListener("click", () => {
      if (favorites.has(wallpaper.id)) {
        favorites.delete(wallpaper.id);
      } else {
        favorites.add(wallpaper.id);
      }

      saveFavorites();
      renderWallpapers();
    });

    const download = document.createElement("a");
    download.href = wallpaper.image;
    download.download = `${wallpaper.id}.jpg`;
    download.textContent = "Télécharger";
    
    card.append(image, title, category, favoriteButton, download);
    wallpaperGrid.appendChild(card);
  });
}

document.querySelectorAll(".gallery-filter").forEach(button => {
  button.addEventListener("click", () => {
    currentCategory = button.dataset.category || "all";

    document.querySelectorAll(".gallery-filter").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    showFavoritesOnly = false;
    renderWallpapers();
  });
});

if (wallpaperSearch) {
  wallpaperSearch.addEventListener("input", renderWallpapers);
}

const randomButton = document.getElementById("random-wallpaper");

if (randomButton) {
  randomButton.addEventListener("click", () => {
    const available = wallpapers.filter(w =>
      currentCategory === "all" || w.category === currentCategory
    );

    const choice = available[
      Math.floor(Math.random() * available.length)
    ];

    if (choice && selectedWallpaper) {
      selectedWallpaper.textContent =
        `Sélection aléatoire : ${choice.title}`;
    }
  });
}

const favoritesButton = document.getElementById("show-favorites");

if (favoritesButton) {
  favoritesButton.addEventListener("click", () => {
    showFavoritesOnly = true;
    renderWallpapers();
  });
}

const allButton = document.getElementById("show-all-wallpapers");

if (allButton) {
  allButton.addEventListener("click", () => {
    currentCategory = "all";
    showFavoritesOnly = false;

    document.querySelectorAll(".gallery-filter").forEach(button => {
      button.classList.toggle(
        "active",
        (button.dataset.category || "all") === "all"
      );
    });

    renderWallpapers();
  });
}

renderWallpapers();

