
// ==========================================
// SHINOBI 007 — INTERACTIVE EFFECTS
// Effets sonores et particules
// ==========================================

(() => {
  "use strict";

  // Évite de lancer le script deux fois
  if (window.shinobiEffectsLoaded) return;
  window.shinobiEffectsLoaded = true;

  let soundEnabled = false;
  let soundVolume = 0.16;
  let audioContext = null;

  // Crée le bouton son dans la barre du haut
  const topActions = document.querySelector(".top-actions");

  if (topActions) {
    const soundButton = document.createElement("button");
    soundButton.id = "shinobiSoundBtn";
    soundButton.type = "button";
    soundButton.textContent = "♫ Son : OFF";
    soundButton.setAttribute("aria-pressed", "false");
    soundButton.setAttribute("aria-label", "Activer ou couper les effets sonores");

    const volume = document.createElement("input");
    volume.type = "range";
    volume.min = "0";
    volume.max = "0.35";
    volume.step = "0.01";
    volume.value = String(soundVolume);
    volume.title = "Volume des effets sonores";
    volume.setAttribute("aria-label", "Volume des effets sonores");
    volume.style.width = "75px";
    volume.style.accentColor = "#00e68a";

    topActions.append(soundButton, volume);

    soundButton.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      soundButton.textContent = soundEnabled ? "♫ Son : ON" : "♫ Son : OFF";
      soundButton.setAttribute("aria-pressed", String(soundEnabled));

      if (soundEnabled) {
        playTone(520, 0.09, "sine");
      }
    });

    volume.addEventListener("input", () => {
      soundVolume = Number(volume.value);
    });
  }

  // Initialise le moteur audio seulement après une interaction
  function getAudioContext() {
    if (!audioContext) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    return audioContext;
  }

  // Petit son électronique original
  function playTone(frequency, duration, type = "sine") {
    if (!soundEnabled || soundVolume <= 0) return;

    const context = getAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);

    gain.gain.setValueAtTime(0.001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      soundVolume,
      context.currentTime + 0.015
    );
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + duration + 0.02);
  }

  // Sons différents selon l'interaction
  document.addEventListener("click", (event) => {
    const target = event.target.closest(
      ".nav-link, .feature-card, .primary-btn, .secondary-btn, .file-button, .quick-links a, #fullscreenBtn"
    );

    if (!target) return;

    if (target.classList.contains("nav-link")) {
      playTone(620, 0.07, "sine");
    } else if (target.classList.contains("feature-card")) {
      playTone(740, 0.1, "triangle");
    } else {
      playTone(480, 0.06, "sine");
    }
  });

  // Animation légère au changement d'onglet
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      document.body.classList.remove("shinobi-transition");

      requestAnimationFrame(() => {
        document.body.classList.add("shinobi-transition");
      });

      window.setTimeout(() => {
        document.body.classList.remove("shinobi-transition");
      }, 450);
    });
  });

  // Génère les particules dans le décor
  const particleLayer = document.createElement("div");
  particleLayer.id = "shinobi-particles";
  particleLayer.setAttribute("aria-hidden", "true");
  document.body.appendChild(particleLayer);

  const particleCount = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches ? 0 : 32;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("span");
    particle.className = "shinobi-particle";

    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${9 + Math.random() * 13}s`;
    particle.style.animationDelay = `${Math.random() * 15}s`;
    particle.style.opacity = String(0.25 + Math.random() * 0.65);

    const size = 2 + Math.random() * 3;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;

    particleLayer.appendChild(particle);
  }
})();
