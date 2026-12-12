
/* =====================================================
   SHINOBI 007 — CINEMATIC UNIVERSE
   Your Name inspired atmosphere
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const STORAGE_KEY = "shinobi007-data";

  const defaultData = {
    portfolio: [],
    projects: [],
    anime: [],
    notes: [],
    wallpapers: [],
    accent: "#00e59b"
  };

  function loadData() {
    try {
      return {
        ...defaultData,
        ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
      };
    } catch {
      return { ...defaultData };
    }
  }

  let data = loadData();

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      alert("Stockage plein. Pense à exporter tes données.");
    }
  }

  const $ = id => document.getElementById(id);

  function makeElement(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
  }

  /* =====================================================
     1. NAVIGATION CINÉMATOGRAPHIQUE
  ===================================================== */

  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".panel");

  function openSection(id) {
    if (!$(id)) return;

    tabs.forEach(tab => {
      const active = tab.dataset.target === id;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    panels.forEach(panel => {
      panel.classList.toggle("active", panel.id === id);
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      openSection(tab.dataset.target);
    });
  });

  /* =====================================================
     2. CIEL ÉTOILÉ ET PARTICULES
  ===================================================== */

  const background = document.querySelector(".background-effects");

  if (background) {
    for (let i = 0; i < 65; i++) {
      const star = makeElement("span", "particle");

      star.style.left = Math.random() * 100 + "%";
      star.style.top = Math.random() * 100 + "%";
      star.style.animationDelay = Math.random() * 8 + "s";
      star.style.animationDuration =
        5 + Math.random() * 10 + "s";

      background.appendChild(star);
    }
  }

  /* =====================================================
     3. EFFET DE LUMIÈRE À LA SOURIS
  ===================================================== */

  let pointerTimer;

  document.addEventListener("pointermove", event => {
    document.documentElement.style.setProperty(
      "--mouse-x",
      event.clientX + "px"
    );

    document.documentElement.style.setProperty(
      "--mouse-y",
      event.clientY + "px"
    );

    clearTimeout(pointerTimer);

    document.documentElement.classList.add("light-active");

    pointerTimer = setTimeout(() => {
      document.documentElement.classList.remove("light-active");
    }, 500);
  });

  /* =====================================================
     4. FONCTION DE CRÉATION DES CARTES
  ===================================================== */

  function createCard(title, description, onDelete) {
    const card = makeElement("article", "item-card");
    const heading = makeElement("h3", "", title);
    const paragraph = makeElement("p", "", description);
    const button = makeElement("button", "delete-button", "Supprimer");

    button.type = "button";
    button.addEventListener("click", onDelete);

    card.append(heading, paragraph, button);
    return card;
  }

  /* =====================================================
     5. PORTFOLIO
  ===================================================== */

  function renderPortfolio() {
    const list = $("portfolio-list");
    if (!list) return;

    list.replaceChildren();

    data.portfolio.forEach((item, index) => {
      list.appendChild(createCard(
        item.title,
        item.description,
        () => {
          data.portfolio.splice(index, 1);
          saveData();
          renderPortfolio();
        }
      ));
    });
  }

  $("save-portfolio")?.addEventListener("click", () => {
    const title = $("portfolio-title")?.value.trim();
    const description = $("portfolio-description")?.value.trim();

    if (!title) {
      alert("Donne un titre à ta création.");
      return;
    }

    data.portfolio.push({
      title,
      description,
      date: new Date().toISOString()
    });

    saveData();
    renderPortfolio();

    $("portfolio-title").value = "";
    $("portfolio-description").value = "";
  });

  /* =====================================================
     6. STUDIO DE CRÉATION
  ===================================================== */

  function renderProjects() {
    const list = $("project-list");
    if (!list) return;

    list.replaceChildren();

    data.projects.forEach((project, index) => {
      list.appendChild(createCard(
        project.title,
        project.description,
        () => {
          data.projects.splice(index, 1);
          saveData();
          renderProjects();
        }
      ));
    });
  }

  $("save-project")?.addEventListener("click", () => {
    const title = $("project-name")?.value.trim();
    const description = $("project-description")?.value.trim();

    if (!title) {
      alert("Donne un nom à ton projet.");
      return;
    }

    data.projects.push({ title, description });

    saveData();
    renderProjects();

    $("project-name").value = "";
    $("project-description").value = "";
  });

  /* =====================================================
     7. BIBLIOTHÈQUE ANIME
  ===================================================== */

  function renderAnime() {
    const list = $("anime-list");
    if (!list) return;

    list.replaceChildren();

    data.anime.forEach((anime, index) => {
      list.appendChild(createCard(
        anime.title,
        anime.category || "Anime",
        () => {
          data.anime.splice(index, 1);
          saveData();
          renderAnime();
        }
      ));
    });
  }

  $("save-anime")?.addEventListener("click", () => {
    const title = $("anime-name")?.value.trim();

    if (!title) {
      alert("Entre un titre d'anime.");
      return;
    }

    data.anime.push({ title });

    saveData();
    renderAnime();

    $("anime-name").value = "";
  });

  /* =====================================================
     8. NOTES PERSONNELLES
  ===================================================== */

  function renderNotes() {
    const list = $("note-list");
    if (!list) return;

    list.replaceChildren();

    data.notes.forEach((note, index) => {
      list.appendChild(createCard(
        note.content,
        note.date,
        () => {
          data.notes.splice(index, 1);
          saveData();
          renderNotes();
        }
      ));
    });
  }

  $("save-note")?.addEventListener("click", () => {
    const content = $("note-content")?.value.trim();

    if (!content) {
      alert("Écris une note avant de sauvegarder.");
      return;
    }

    data.notes.push({
      content,
      date: new Date().toLocaleString("fr-FR")
    });

    saveData();
    renderNotes();

    $("note-content").value = "";
  });

  /* =====================================================
     9. LECTEUR MUSICAL CHILL
  ===================================================== */

  const audio = $("background-music");
  const playButton = $("music-play");
  const nextButton = $("music-next");
  const volumeControl = $("music-volume");
  const trackName = $("music-title");

  const tracks = [
    { name: "Chill Atmosphere", src: "music/chill-1.mp3" },
    { name: "Dreaming Night", src: "music/chill-2.mp3" },
    { name: "Silent Universe", src: "music/chill-3.mp3" }
  ];

  let currentTrack = 0;

  function loadTrack() {
    if (!audio) return;

    audio.src = tracks[currentTrack].src;
    audio.load();

    if (trackName) {
      trackName.textContent = tracks[currentTrack].name;
    }
  }

  async function playMusic() {
    if (!audio) return;

    try {
      await audio.play();

      if (playButton) {
        playButton.textContent = "⏸ Pause";
      }
    } catch {
      alert("Ajoute les fichiers MP3 dans le dossier music.");
    }
  }

  function pauseMusic() {
    if (!audio) return;

    audio.pause();

    if (playButton) {
      playButton.textContent = "▶ Lecture";
    }
  }

  playButton?.addEventListener("click", () => {
    if (!audio) return;

    audio.paused ? playMusic() : pauseMusic();
  });

  nextButton?.addEventListener("click", () => {
    if (!audio) return;

    currentTrack = (currentTrack + 1) % tracks.length;
    loadTrack();
    playMusic();
  });

  audio?.addEventListener("ended", () => {
    currentTrack = (currentTrack + 1) % tracks.length;
    loadTrack();
    playMusic();
  });

  volumeControl?.addEventListener("input", () => {
    if (audio) audio.volume = Number(volumeControl.value);
  });

  if (audio) {
    audio.volume = volumeControl
      ? Number(volumeControl.value)
      : 0.25;

    loadTrack();
  }

  /* =====================================================
     10. FONDS D'ÉCRAN
  ===================================================== */

  function renderWallpapers() {
    const list = $("wallpaper-list");
    if (!list) return;

    list.replaceChildren();

    data.wallpapers.forEach((wallpaper, index) => {
      const card = makeElement("article", "item-card");
      const image = document.createElement("img");

      image.src = wallpaper.data;
      image.alt = wallpaper.name;
      image.className = "wallpaper-preview";
      image.loading = "lazy";

      const remove = makeElement("button", "delete-button", "Supprimer");

      remove.addEventListener("click", () => {
        data.wallpapers.splice(index, 1);
        saveData();
        renderWallpapers();
      });

      card.append(
        image,
        makeElement("p", "", wallpaper.name),
        remove
      );

      list.appendChild(card);
    });
  }

  $("wallpaper-file")?.addEventListener("change", event => {
    Array.from(event.target.files || []).forEach(file => {
      if (!file.type.startsWith("image/")) return;

      if (file.size > 2 * 1024 * 1024) {
        alert("Chaque image doit faire moins de 2 Mo.");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        data.wallpapers.push({
          name: file.name,
          data: reader.result
        });

        saveData();
        renderWallpapers();
      };

      reader.readAsDataURL(file);
    });

    event.target.value = "";
  });

  /* =====================================================
     11. COULEURS PERSONNALISÉES
  ===================================================== */

  const accentColor = $("accent-color");

  function applyAccent() {
    document.documentElement.style.setProperty(
      "--accent",
      data.accent
    );

    if (accentColor) {
      accentColor.value = data.accent;
    }
  }

  accentColor?.addEventListener("input", () => {
    data.accent = accentColor.value;
    applyAccent();
    saveData();
  });

  applyAccent();

  /* =====================================================
     12. EXPORT ET IMPORT DES DONNÉES
  ===================================================== */

  $("export-data")?.addEventListener("click", () => {
    const file = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "SHINOBI-007-backup.json";
    link.click();

    URL.revokeObjectURL(url);
  });

  /* =====================================================
     13. RÉINITIALISATION
  ===================================================== */

  $("reset-data")?.addEventListener("click", () => {
    if (!confirm("Supprimer toutes les données de SHINOBI 007 ?")) {
      return;
    }

    data = {
      ...defaultData,
      wallpapers: []
    };

    saveData();

    renderPortfolio();
    renderProjects();
    renderAnime();
    renderNotes();
    renderWallpapers();
    applyAccent();

    pauseMusic();
  });

  /* =====================================================
     14. HORLOGE DE L'UNIVERS
  ===================================================== */

  const clock = $("universe-clock");

  function updateClock() {
    if (!clock) return;

    clock.textContent = new Date().toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  updateClock();
  setInterval(updateClock, 1000);

  /* =====================================================
     15. DÉMARRAGE DU SYSTÈME
  ===================================================== */

  renderPortfolio();
  renderProjects();
  renderAnime();
  renderNotes();
  renderWallpapers();

  console.log("SHINOBI 007 — CINEMATIC SYSTEM ONLINE");

});
