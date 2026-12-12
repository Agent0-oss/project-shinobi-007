
(() => {
  "use strict";

  const categories = [
    { id: "adventure", name: "Aventure", count: 15, effect: "wind" },
    { id: "dark", name: "Sombre et épique", count: 15, effect: "embers" },
    { id: "magic", name: "Magie et fantasy", count: 15, effect: "magic" },
    { id: "hero", name: "Héroïque", count: 15, effect: "energy" },
    { id: "psychedelic", name: "Psychédélique", count: 10, effect: "color" },
    { id: "poetic", name: "Quotidien poétique", count: 10, effect: "rain" },
    { id: "cinematic", name: "Cinématique", count: 20, effect: "stars" }
  ];

  const wallpapers = [];
  let number = 1;

  categories.forEach(category => {
    for (let i = 0; i < category.count; i++) {
      wallpapers.push({
        id: number,
        title: `${category.name} ${String(i + 1).padStart(2, "0")}`,
        category: category.id,
        effect: category.effect,
        image: `wallpapers/anime-${String(number).padStart(3, "0")}.jpg`
      });
      number++;
    }
  });

  const style = document.createElement("style");

  style.textContent = `
    .anime-gallery-tools {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 22px 0;
    }

    .anime-gallery-tools button {
      padding: 10px 15px;
      border: 1px solid rgba(255,255,255,.2);
      border-radius: 12px;
      background: rgba(20,25,45,.8);
      color: white;
      cursor: pointer;
      transition: .25s;
    }

    .anime-gallery-tools button:hover,
    .anime-gallery-tools button.active {
      border-color: #00e6a0;
      background: rgba(0,230,160,.2);
      box-shadow: 0 0 18px rgba(0,230,160,.2);
    }

    .anime-wallpaper-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit,minmax(230px,1fr));
      gap: 20px;
    }

    .anime-wallpaper-card {
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(255,255,255,.15);
      border-radius: 16px;
      background: #101323;
      transition: transform .3s, box-shadow .3s;
    }

    .anime-wallpaper-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 12px 35px rgba(0,0,0,.4);
    }

    .anime-wallpaper-image {
      position: relative;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background: linear-gradient(135deg,#151b35,#33204c);
    }

    .anime-wallpaper-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform .6s;
    }

    .anime-wallpaper-card:hover img {
      transform: scale(1.07);
    }

    .anime-wallpaper-image::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: .35;
      background: linear-gradient(120deg,transparent,rgba(255,255,255,.15),transparent);
      transform: translateX(-120%);
      animation: animeShimmer 7s infinite;
    }

    @keyframes animeShimmer {
      0%,65% { transform: translateX(-120%); }
      100% { transform: translateX(120%); }
    }

    .anime-wallpaper-card[data-effect="magic"] {
      box-shadow: inset 0 0 25px rgba(150,90,255,.2);
    }

    .anime-wallpaper-card[data-effect="embers"] {
      box-shadow: inset 0 0 25px rgba(255,90,30,.15);
    }

    .anime-wallpaper-card[data-effect="energy"] {
      box-shadow: inset 0 0 25px rgba(0,170,255,.2);
    }

    .anime-wallpaper-card[data-effect="color"] {
      box-shadow: inset 0 0 25px rgba(255,60,180,.2);
    }

    .anime-wallpaper-card[data-effect="stars"] {
      box-shadow: inset 0 0 25px rgba(120,160,255,.2);
    }

    .anime-wallpaper-info {
      padding: 14px;
    }

    .anime-wallpaper-info h3 {
      margin: 0 0 6px;
      color: white;
      font-size: 16px;
    }

    .anime-wallpaper-info p {
      margin: 0 0 12px;
      color: #aab4ca;
      font-size: 13px;
    }

    .anime-wallpaper-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .anime-wallpaper-actions button {
      flex: 1;
      min-width: 90px;
      padding: 9px;
      border: 1px solid rgba(255,255,255,.15);
      border-radius: 9px;
      background: #202944;
      color: white;
      cursor: pointer;
    }

    .anime-wallpaper-actions button:hover {
      background: #176b58;
    }

    .anime-image-missing {
      display: grid;
      place-items: center;
      height: 100%;
      min-height: 130px;
      padding: 15px;
      color: #d3d9ec;
      text-align: center;
      font-size: 13px;
    }

    #anime-gallery-search {
      width: 100%;
      max-width: 420px;
      padding: 12px;
      border-radius: 10px;
      border: 1px solid rgba(255,255,255,.2);
      background: #101323;
      color: white;
      margin: 10px 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .anime-wallpaper-card,
      .anime-wallpaper-image img,
      .anime-wallpaper-image::after {
        animation: none !important;
        transition: none !important;
      }
    }
  `;

  document.head.appendChild(style);

  function initGallery() {
    const grid = document.getElementById("wallpaper-gallery-grid");
    if (!grid) {
      console.warn("SHINOBI : galerie introuvable.");
      return;
    }

    const section = grid.closest(".panel") || grid.parentElement;

    const tools = document.createElement("div");
    tools.className = "anime-gallery-tools";

    const search = document.createElement("input");
    search.id = "anime-gallery-search";
    search.type = "search";
    search.placeholder = "Rechercher un wallpaper...";

    const filters = document.createElement("div");
    filters.className = "anime-gallery-tools";

    const allButton = document.createElement("button");
    allButton.textContent = "Toutes les collections";
    allButton.classList.add("active");
    filters.appendChild(allButton);

    let activeCategory = "all";
    let favoritesOnly = false;
    let favorites = [];

    try {
      favorites = JSON.parse(
        localStorage.getItem("shinobi007-favorites") || "[]"
      );
    } catch {
      favorites = [];
    }

    categories.forEach(category => {
      const button = document.createElement("button");
      button.textContent = category.name;

      button.addEventListener("click", () => {
        activeCategory = category.id;
        favoritesOnly = false;
        updateFilters(button);
        render();
      });

      filters.appendChild(button);
    });

    function updateFilters(activeButton) {
      filters.querySelectorAll("button").forEach(button => {
        button.classList.toggle("active", button === activeButton);
      });
    }

    allButton.addEventListener("click", () => {
      activeCategory = "all";
      favoritesOnly = false;
      updateFilters(allButton);
      render();
    });

    const favoriteButton = document.createElement("button");
    favoriteButton.textContent = "♥ Mes favoris";

    favoriteButton.addEventListener("click", () => {
      favoritesOnly = !favoritesOnly;
      favoriteButton.classList.toggle("active", favoritesOnly);
      render();
    });

    const randomButton = document.createElement("button");
    randomButton.textContent = "✨ Découverte aléatoire";

    randomButton.addEventListener("click", () => {
      const available = wallpapers.filter(item =>
        activeCategory === "all" || item.category === activeCategory
      );

      const chosen = available[
        Math.floor(Math.random() * available.length)
      ];

      if (chosen) {
        const card = grid.querySelector(
          `[data-wallpaper-id="${chosen.id}"]`
        );

        if (card) {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
          card.style.outline = "2px solid #00e6a0";
          setTimeout(() => card.style.outline = "", 1800);
        }
      }
    });

    tools.append(favoriteButton, randomButton);
    section.insertBefore(search, grid);
    section.insertBefore(filters, grid);
    section.insertBefore(tools, grid);

    grid.classList.add("anime-wallpaper-grid");

    function render() {
      grid.innerHTML = "";

      const query = search.value.toLowerCase().trim();

      const results = wallpapers.filter(item => {
        const matchesCategory =
          activeCategory === "all" || item.category === activeCategory;

        const matchesSearch = item.title.toLowerCase().includes(query);

        const matchesFavorite =
          !favoritesOnly || favorites.includes(item.id);

        return matchesCategory && matchesSearch && matchesFavorite;
      });

      results.forEach(item => {
        const card = document.createElement("article");
        card.className = "anime-wallpaper-card";
        card.dataset.effect = item.effect;
        card.dataset.wallpaperId = item.id;

        const imageBox = document.createElement("div");
        imageBox.className = "anime-wallpaper-image";

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = `Illustration anime originale : ${item.title}`;
        img.loading = "lazy";

        img.onerror = () => {
          imageBox.innerHTML = "";
          const missing = document.createElement("div");
          missing.className = "anime-image-missing";
          missing.textContent =
            `Illustration à ajouter : ${item.image}`;
          imageBox.appendChild(missing);
        };

        imageBox.appendChild(img);

        const info = document.createElement("div");
        info.className = "anime-wallpaper-info";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const category = categories.find(c => c.id === item.category);

        const description = document.createElement("p");
        description.textContent = category.name;

        const actions = document.createElement("div");
        actions.className = "anime-wallpaper-actions";

        const download = document.createElement("button");
        download.textContent = "Télécharger";
        download.addEventListener("click", () => {
          const link = document.createElement("a");
          link.href = item.image;
          link.download = `SHINOBI-007-${String(item.id).padStart(3,"0")}.jpg`;
          link.click();
        });

        const favorite = document.createElement("button");
        favorite.textContent = favorites.includes(item.id)
          ? "♥ Favori"
          : "♡ Favori";

        favorite.addEventListener("click", () => {
          if (favorites.includes(item.id)) {
            favorites = favorites.filter(id => id !== item.id);
          } else {
            favorites.push(item.id);
          }

          localStorage.setItem(
            "shinobi007-favorites",
            JSON.stringify(favorites)
          );

          render();
        });

        actions.append(download, favorite);
        info.append(title, description, actions);
        card.append(imageBox, info);
        grid.appendChild(card);
      });

      const oldMessage = section.querySelector(".anime-gallery-empty");
      if (oldMessage) oldMessage.remove();

      if (results.length === 0) {
        const message = document.createElement("p");
        message.className = "anime-gallery-empty";
        message.textContent = "Aucun wallpaper trouvé.";
        grid.after(message);
      }
    }

    search.addEventListener("input", render);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGallery);
  } else {
    initGallery();
  }
})();
