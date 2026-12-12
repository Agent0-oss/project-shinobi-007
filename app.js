
"use strict";

// PROJECT SHINOBI // 007
// Version 2.0

const $ = (selector) => document.querySelector(selector);

const STORAGE_KEY = "shinobi007_data_v2";
const DB_NAME = "shinobi007_images";
const DB_STORE = "images";

const defaultData = {
  projects: [],
  anime: [],
  notes: "",
  accent: "#00e68a",
  light: false
};

let data = loadData();
let currentAudioUrl = null;
let audioFiles = [];

function loadData() {
  try {
    return { ...defaultData, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") };
  } catch {
    return { ...defaultData };
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function safeText(value) {
  return String(value ?? "");
}

function emptyMessage(container, message) {
  container.innerHTML = "";
  const div = document.createElement("div");
  div.className = "empty-state";
  div.textContent = message;
  container.appendChild(div);
}

// CLOCK
function updateClock() {
  const now = new Date();
  $("#clock").textContent = now.toLocaleTimeString("fr-FR");
  $("#date").textContent = now.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}
updateClock();
setInterval(updateClock, 1000);

// NAVIGATION
function updateNavigation() {
  const current = location.hash || "#home";
  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === current);
  });
}

window.addEventListener("hashchange", updateNavigation);
updateNavigation();

$("#navigation").addEventListener("click", event => {
  if (event.target.closest("a")) {
    updateNavigation();
  }
});

// SEARCH
$("#searchInput").addEventListener("input", event => {
  const query = event.target.value.toLowerCase().trim();

  document.querySelectorAll(".feature-card").forEach(card => {
    const text = (card.innerText + " " + card.dataset.search).toLowerCase();
    card.style.display = text.includes(query) ? "" : "none";
  });
});

// FULLSCREEN
$("#fullscreenBtn").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    alert("Le mode plein écran n'est pas disponible ici.");
  }
});

// INDEXEDDB FOR IMAGES
function openImageDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DB_STORE)) {
        db.createObjectStore(DB_STORE, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveImage(file, category) {
  const db = await openImageDB();
  const record = {
    id: makeId(),
    name: file.name,
    category,
    blob: file,
    created: new Date().toISOString()
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(DB_STORE, "readwrite");
    transaction.objectStore(DB_STORE).put(record);
    transaction.oncomplete = () => resolve(record);
    transaction.onerror = () => reject(transaction.error);
  });
}

async function getImages(category) {
  const db = await openImageDB();

  return new Promise((resolve, reject) => {
    const request = db.transaction(DB_STORE, "readonly")
      .objectStore(DB_STORE).getAll();

    request.onsuccess = () => {
      resolve(request.result.filter(item => item.category === category));
    };
    request.onerror = () => reject(request.error);
  });
}

async function deleteImage(id) {
  const db = await openImageDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(DB_STORE, "readwrite");
    transaction.objectStore(DB_STORE).delete(id);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}

async function clearImages() {
  const db = await openImageDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(DB_STORE, "readwrite");
    transaction.objectStore(DB_STORE).clear();
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}

function createImageCard(record, category, url) {
  const card = document.createElement("article");
  card.className = "image-card";

  const img = document.createElement("img");
  img.src = url;
  img.alt = record.name;

  const actions = document.createElement("div");
  actions.className = "image-actions";

  if (category === "wallpaper") {
    const apply = document.createElement("button");
    apply.textContent = "Appliquer";
    apply.addEventListener("click", () => {
      document.body.style.backgroundImage =
        `linear-gradient(#050807d9,#050807e8), url("${url}")`;
      document.body.style.backgroundSize = "cover";
      document.body.style.backgroundAttachment = "fixed";
      localStorage.setItem("shinobi_wallpaper_id", record.id);
    });
    actions.appendChild(apply);
  }

  const remove = document.createElement("button");
  remove.textContent = "Supprimer";
  remove.addEventListener("click", async () => {
    if (!confirm("Supprimer cette image ?")) return;
    await deleteImage(record.id);
    await renderImages(category);
  });

  actions.appendChild(remove);
  card.append(img, actions);
  return card;
}

async function renderImages(category) {
  const container = category === "art" ? $("#artGallery") : $("#wallpaperGallery");
  container.innerHTML = "";

  try {
    const records = await getImages(category);

    if (category === "art") {
      $("#artCount").textContent =
        records.length + (records.length > 1 ? " créations" : " création");
    }

    if (!records.length) {
      emptyMessage(container, "Aucune image pour le moment. Ajoute ta première création !");
      return;
    }

    records.forEach(record => {
      const url = URL.createObjectURL(record.blob);
      container.appendChild(createImageCard(record, category, url));
    });
  } catch {
    emptyMessage(container, "Impossible de charger les images.");
  }
}

async function handleImageUpload(input, category) {
  const files = Array.from(input.files || [])
    .filter(file => file.type.startsWith("image/"));

  for (const file of files) {
    try {
      await saveImage(file, category);
    } catch {
      alert("Une image n'a pas pu être enregistrée. L'espace de stockage du navigateur est peut-être plein.");
      break;
    }
  }

  input.value = "";
  await renderImages(category);
}

$("#artInput").addEventListener("change", event => {
  handleImageUpload(event.target, "art");
});

$("#wallpaperInput").addEventListener("change", event => {
  handleImageUpload(event.target, "wallpaper");
});

$("#clearWallpaper").addEventListener("click", () => {
  document.body.style.backgroundImage = "";
  document.body.style.backgroundAttachment = "";
  localStorage.removeItem("shinobi_wallpaper_id");
});

// PROJECTS
function renderProjects() {
  const container = $("#projectList");
  container.innerHTML = "";

  if (!data.projects.length) {
    emptyMessage(container, "Aucun projet créé. Ajoute ta première idée !");
    return;
  }

  data.projects.forEach(project => {
    const card = document.createElement("article");
    card.className = "entry-card";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = project.name;

    const description = document.createElement("p");
    description.textContent = project.description || "Aucune description.";

    const status = document.createElement("p");
    status.textContent = project.done ? "✓ Projet terminé" : "◷ En cours";

    info.append(title, description, status);

    const actions = document.createElement("div");
    actions.className = "entry-actions";

    const toggle = document.createElement("button");
    toggle.textContent = project.done ? "Réouvrir" : "Terminer";
    toggle.addEventListener("click", () => {
      project.done = !project.done;
      saveData();
      renderProjects();
    });

    const remove = document.createElement("button");
    remove.textContent = "Supprimer";
    remove.addEventListener("click", () => {
      if (!confirm("Supprimer ce projet ?")) return;
      data.projects = data.projects.filter(item => item.id !== project.id);
      saveData();
      renderProjects();
    });

    actions.append(toggle, remove);
    card.append(info, actions);
    container.appendChild(card);
  });
}

$("#projectForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("#projectName").value.trim();
  const description = $("#projectDescription").value.trim();

  if (!name) return;

  data.projects.unshift({
    id: makeId(),
    name,
    description,
    done: false
  });

  saveData();
  event.target.reset();
  renderProjects();
});

// ANIME LIBRARY
function renderAnime() {
  const container = $("#animeList");
  container.innerHTML = "";

  if (!data.anime.length) {
    emptyMessage(container, "Ta bibliothèque est vide. Ajoute ton premier anime !");
    return;
  }

  const sorted = [...data.anime].sort((a, b) =>
    Number(b.favorite) - Number(a.favorite)
  );

  sorted.forEach(anime => {
    const card = document.createElement("article");
    card.className = "entry-card";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = anime.name;

    const note = document.createElement("p");
    note.textContent = anime.note || "Aucun commentaire.";

    info.append(title, note);

    const actions = document.createElement("div");
    actions.className = "entry-actions";

    const favorite = document.createElement("button");
    favorite.textContent = anime.favorite ? "★ Favori" : "☆ Favori";
    favorite.addEventListener("click", () => {
      anime.favorite = !anime.favorite;
      saveData();
      renderAnime();
    });

    const remove = document.createElement("button");
    remove.textContent = "Supprimer";
    remove.addEventListener("click", () => {
      if (!confirm("Supprimer cet anime ?")) return;
      data.anime = data.anime.filter(item => item.id !== anime.id);
      saveData();
      renderAnime();
    });

    actions.append(favorite, remove);
    card.append(info, actions);
    container.appendChild(card);
  });
}

$("#animeForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("#animeName").value.trim();
  const note = $("#animeNote").value.trim();

  if (!name) return;

  data.anime.unshift({
    id: makeId(),
    name,
    note,
    favorite: false
  });

  saveData();
  event.target.reset();
  renderAnime();
});

// NOTES
$("#notesArea").value = data.notes;

let noteSaveTimeout;

$("#notesArea").addEventListener("input", event => {
  $("#saveStatus").textContent = "Sauvegarde...";
  clearTimeout(noteSaveTimeout);

  const value = event.target.value;
  noteSaveTimeout = setTimeout(() => {
    data.notes = value;
    saveData();
    $("#saveStatus").textContent = "✓ Sauvegardé automatiquement";
  }, 400);
});

// MUSIC PLAYER
$("#audioInput").addEventListener("change", event => {
  const files = Array.from(event.target.files || [])
    .filter(file => file.type.startsWith("audio/"));

  audioFiles.push(...files);
  renderAudio();
  event.target.value = "";
});

function renderAudio() {
  const container = $("#audioList");
  container.innerHTML = "";

  if (!audioFiles.length) {
    emptyMessage(container, "Aucune musique sélectionnée pour cette session.");
    return;
  }

  audioFiles.forEach((file, index) => {
    const card = document.createElement("article");
    card.className = "entry-card";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = file.name;
    const desc = document.createElement("p");
    desc.textContent = "Fichier audio local";

    info.append(title, desc);

    const actions = document.createElement("div");
    actions.className = "entry-actions";

    const play = document.createElement("button");
    play.textContent = "▶ Écouter";
    play.addEventListener("click", () => {
      if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = URL.createObjectURL(file);
      $("#audioPlayer").src = currentAudioUrl;
      $("#audioPlayer").play();
    });

    const remove = document.createElement("button");
    remove.textContent = "Retirer";
    remove.addEventListener("click", () => {
      audioFiles.splice(index, 1);
      renderAudio();
    });

    actions.append(play, remove);
    card.append(info, actions);
    container.appendChild(card);
  });
}

// SETTINGS
function applySettings() {
  document.documentElement.style.setProperty("--green", data.accent);
  document.body.classList.toggle("light", Boolean(data.light));
}

document.querySelectorAll(".color-choice").forEach(button => {
  button.addEventListener("click", () => {
    data.accent = button.dataset.color;
    saveData();
    applySettings();
  });
});

$("#themeBtn").addEventListener("click", () => {
  data.light = !data.light;
  saveData();
  applySettings();
});

// EXPORT
$("#exportBtn").addEventListener("click", () => {
  const backup = {
    ...data,
    exportedAt: new Date().toISOString()
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "project-shinobi-backup.json";
  link.click();
  URL.revokeObjectURL(url);
});

// IMPORT
$("#importInput").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const imported = JSON.parse(await file.text());

    if (
      !imported ||
      !Array.isArray(imported.projects) ||
      !Array.isArray(imported.anime) ||
      typeof imported.notes !== "string"
    ) {
      throw new Error("Format invalide");
    }

    if (!confirm("Importer cette sauvegarde et remplacer les données actuelles ?")) {
      event.target.value = "";
      return;
    }

    data = {
      ...defaultData,
      projects: imported.projects,
      anime: imported.anime,
      notes: imported.notes,
      accent: typeof imported.accent === "string" ? imported.accent : defaultData.accent,
      light: Boolean(imported.light)
    };

    saveData();
    $("#notesArea").value = data.notes;
    applySettings();
    renderProjects();
    renderAnime();
    alert("Sauvegarde importée !");
  } catch {
    alert("Ce fichier de sauvegarde est invalide.");
  }

  event.target.value = "";
});

// RESET
$("#resetBtn").addEventListener("click", async () => {
  const confirmed = confirm(
    "Attention : cela supprimera tes projets, tes animes, tes notes et les images enregistrées dans ce navigateur. Continuer ?"
  );

  if (!confirmed) return;

  data = { ...defaultData };
  saveData();
  $("#notesArea").value = "";
  $("#saveStatus").textContent = "Données réinitialisées.";
  await clearImages();

  document.body.style.backgroundImage = "";
  localStorage.removeItem("shinobi_wallpaper_id");

  applySettings();
  renderProjects();
  renderAnime();
  renderImages("art");
  renderImages("wallpaper");
  alert("Réinitialisation terminée.");
});

// STARTUP
async function startApp() {
  applySettings();
  renderProjects();
  renderAnime();
  renderAudio();
  await renderImages("art");
  await renderImages("wallpaper");

  const savedWallpaper = localStorage.getItem("shinobi_wallpaper_id");

  if (savedWallpaper) {
    try {
      const records = await getImages("wallpaper");
      const record = records.find(item => item.id === savedWallpaper);

      if (record) {
        const url = URL.createObjectURL(record.blob);
        document.body.style.backgroundImage =
          `linear-gradient(#050807d9,#050807e8), url("${url}")`;
        document.body.style.backgroundSize = "cover";
        document.body.style.backgroundAttachment = "fixed";
      }
    } catch {
      console.warn("Fond d'écran non restauré.");
    }
  }
}

startApp();
