
document.addEventListener("DOMContentLoaded", () => {
  const tabs = document.querySelectorAll(".tab");
  const panels = document.querySelectorAll(".panel");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      panels.forEach(p => p.classList.remove("active"));

      tab.classList.add("active");
      document.getElementById(tab.dataset.target)?.classList.add("active");
    });
  });

  function getData(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  }

  function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  function addItem(key, item, containerId) {
    const data = getData(key);
    data.push(item);
    saveData(key, data);
    renderList(key, containerId);
  }

  function renderList(key, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = "";
    getData(key).forEach(item => {
      const card = document.createElement("article");
      card.className = "card";

      const title = document.createElement("h3");
      title.textContent = item.title;

      const description = document.createElement("p");
      description.textContent = item.description || "";

      card.append(title, description);
      container.appendChild(card);
    });
  }

  document.getElementById("save-portfolio")?.addEventListener("click", () => {
    const title = document.getElementById("portfolio-title").value.trim();
    const description = document.getElementById("portfolio-description").value.trim();
    if (!title) return alert("Ajoute un titre.");
    addItem("shinobi-portfolio", { title, description }, "portfolio-list");
    document.getElementById("portfolio-title").value = "";
    document.getElementById("portfolio-description").value = "";
  });

  document.getElementById("save-project")?.addEventListener("click", () => {
    const title = document.getElementById("project-name").value.trim();
    const description = document.getElementById("project-description").value.trim();
    if (!title) return alert("Ajoute un nom de projet.");
    addItem("shinobi-projects", { title, description }, "project-list");
    document.getElementById("project-name").value = "";
    document.getElementById("project-description").value = "";
  });

  document.getElementById("save-anime")?.addEventListener("click", () => {
    const title = document.getElementById("anime-name").value.trim();
    if (!title) return alert("Ajoute un nom.");
    addItem("shinobi-anime", { title }, "anime-list");
    document.getElementById("anime-name").value = "";
  });

  document.getElementById("save-note")?.addEventListener("click", () => {
    const content = document.getElementById("note-content").value.trim();
    if (!content) return alert("Écris une note.");
    const notes = getData("shinobi-notes");
    notes.push(content);
    saveData("shinobi-notes", notes);
    renderNotes();
    document.getElementById("note-content").value = "";
  });

  function renderNotes() {
    const container = document.getElementById("note-list");
    if (!container) return;
    container.innerHTML = "";

    getData("shinobi-notes").forEach(note => {
      const item = document.createElement("article");
      item.className = "card";
      item.textContent = note;
      container.appendChild(item);
    });
  }

  document.getElementById("audio-file")?.addEventListener("change", event => {
    const file = event.target.files[0];
    if (file) {
      document.getElementById("audio-player").src = URL.createObjectURL(file);
    }
  });

  document.getElementById("wallpaper-file")?.addEventListener("change", event => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = document.createElement("img");
      img.src = reader.result;
      img.alt = "Wallpaper";
      img.style.width = "100%";
      img.style.maxWidth = "300px";
      document.getElementById("wallpaper-list").appendChild(img);
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("accent-color")?.addEventListener("input", event => {
    document.documentElement.style.setProperty("--accent", event.target.value);
  });

  document.getElementById("export-data")?.addEventListener("click", () => {
    const keys = ["shinobi-portfolio", "shinobi-projects", "shinobi-anime", "shinobi-notes"];
    const backup = {};
    keys.forEach(key => backup[key] = getData(key));

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "shinobi-007-backup.json";
    link.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("reset-data")?.addEventListener("click", () => {
    if (!confirm("Supprimer les données enregistrées de SHINOBI 007 ?")) return;

    ["shinobi-portfolio", "shinobi-projects", "shinobi-anime", "shinobi-notes"]
      .forEach(key => localStorage.removeItem(key));

    location.reload();
  });

  renderList("shinobi-portfolio", "portfolio-list");
  renderList("shinobi-projects", "project-list");
  renderList("shinobi-anime", "anime-list");
  renderNotes();
});
