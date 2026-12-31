/**
 * Anniversary keepsake — interactions, gallery, reasons, music, reveals
 */
(function () {
  // ---------- Customization (edit these) ----------
  const CONFIG = {
    name1: "You",
    name2: "Me",
    // Optional: path to a local photo for the hero circle
    heroPhoto: "assets/images/img7.jpg", // Replace img7.jpg with your main/hero photo
    // Optional background music (mp3/ogg URL or relative path)
    musicSrc: "assets/music/song.mp3", // Replace song.mp3 with your own MP3 file
    reasons: [
      "The way your smile softens a whole room",
      "How you remember the tiny things I forget",
      "Late-night talks that feel like home",
      "Your patience when the world is loud",
      "The quiet courage you carry",
      "How ordinary moments feel special with you",
      "Your laugh — my favourite sound",
      "The way you choose kindness, every time",
      "Shared silence that never feels empty",
      "Simply… being us",
    ],
    galleryImages: [
      "assets/images/img1.jpg",
      "assets/images/img2.jpg",
      "assets/images/img3.jpg",
      "assets/images/img4.jpg",
      "assets/images/img5.jpg",
      "assets/images/img6.jpg",
    ],
    galleryCaptions: [
      "A soft afternoon",
      "Us, laughing",
      "That one trip",
      "Quiet morning",
      "Favourite light",
      "Still my favourite view",
    ],
  };

  // ---------- DOM ----------
  const intro = document.getElementById("intro");
  const main = document.getElementById("main");
  const openGift = document.getElementById("openGift");
  const waitBtn = document.getElementById("waitBtn");
  const waitHint = document.getElementById("waitHint");
  const musicBtn = document.getElementById("musicBtn");
  const progress = document.getElementById("scrollProgress");
  const confettiBtn = document.getElementById("confettiBtn");
  const galleryGrid = document.getElementById("galleryGrid");
  const reasonsList = document.getElementById("reasonsList");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  // Apply names
  const n1 = document.getElementById("name1");
  const n2 = document.getElementById("name2");
  if (n1) n1.textContent = CONFIG.name1;
  if (n2) n2.textContent = CONFIG.name2;

  // Hero photo
  const heroPhoto = document.getElementById("heroPhoto");
  if (heroPhoto && CONFIG.heroPhoto) {
    heroPhoto.innerHTML = "";
    const img = document.createElement("img");
    img.src = CONFIG.heroPhoto;
    img.alt = "Us";
    heroPhoto.appendChild(img);
  }

  // ---------- Intro gate ----------
  openGift?.addEventListener("click", () => {
    intro.classList.add("is-leaving");
    setTimeout(() => {
      intro.hidden = true;
      main.hidden = false;
      document.body.style.overflow = "";
      window.burstConfetti?.(70);
      observeReveals();
      tryPlayMusic();
    }, 700);
  });

  waitBtn?.addEventListener("click", () => {
    waitHint.hidden = false;
  });

  // ---------- Music ----------
  let audio = null;
  let musicOn = false;

  function tryPlayMusic() {
    if (!CONFIG.musicSrc) return;
    if (!audio) {
      audio = new Audio(CONFIG.musicSrc);
      audio.loop = true;
      audio.volume = 0.45;
    }
    audio
      .play()
      .then(() => {
        musicOn = true;
        musicBtn?.classList.add("is-playing");
      })
      .catch(() => {
        // Autoplay blocked — user can tap the button
      });
  }

  musicBtn?.addEventListener("click", () => {
    if (!CONFIG.musicSrc) {
      // No track set — gentle visual pulse only
      musicBtn.classList.toggle("is-playing");
      return;
    }
    if (!audio) {
      audio = new Audio(CONFIG.musicSrc);
      audio.loop = true;
      audio.volume = 0.45;
    }
    if (musicOn) {
      audio.pause();
      musicOn = false;
      musicBtn.classList.remove("is-playing");
    } else {
      audio.play().then(() => {
        musicOn = true;
        musicBtn.classList.add("is-playing");
      });
    }
  });

  // ---------- Gallery ----------
  function buildGallery() {
    if (!galleryGrid) return;
    galleryGrid.innerHTML = "";
    const count = 6;
    for (let i = 0; i < count; i++) {
      const item = document.createElement("div");
      item.className = "gallery__item reveal";
      item.dataset.index = i;

      // Replace assets/images/img1.jpg through img6.jpg with your own photos.
      const img = document.createElement("img");
      img.src = CONFIG.galleryImages[i];
      img.alt = CONFIG.galleryCaptions[i] || `Memory ${i + 1}`;
      img.loading = "lazy";
      item.appendChild(img);
      const label = document.createElement("span");
      label.className = "gallery__item-label";
      label.textContent = CONFIG.galleryCaptions[i] || `Memory ${i + 1}`;
      item.appendChild(label);

      item.addEventListener("click", () => openLightbox(i));
      galleryGrid.appendChild(item);
    }
  }

  function openLightbox(index) {
    // Open the matching gallery photo in the lightbox.
    lightboxImg.src = CONFIG.galleryImages[index] || "";
    lightboxImg.alt = CONFIG.galleryCaptions[index] || "";
    lightboxCaption.textContent =
      CONFIG.galleryCaptions[index] || "A memory of us";
    lightbox.hidden = false;
  }

  lightboxClose?.addEventListener("click", () => {
    lightbox.hidden = true;
  });
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });

  // ---------- Reasons ----------
  function buildReasons() {
    if (!reasonsList) return;
    reasonsList.innerHTML = "";
    CONFIG.reasons.forEach((text, i) => {
      const el = document.createElement("div");
      el.className = "reason reveal";
      el.innerHTML = `
        <span class="reason__num">${i + 1}</span>
        <span class="reason__text">${text}</span>
      `;
      reasonsList.appendChild(el);
    });
  }

  // ---------- Scroll progress ----------
  function updateProgress() {
    const doc = document.documentElement;
    const scrollTop = doc.scrollTop || document.body.scrollTop;
    const height = doc.scrollHeight - doc.clientHeight;
    const pct = height > 0 ? (scrollTop / height) * 100 : 0;
    if (progress) progress.style.width = pct + "%";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });

  // ---------- Reveal on scroll ----------
  function observeReveals() {
    // Bring the main visual sections and their cards in with a soft 3D pop.
    document.querySelectorAll(".hero__photo-frame, .garden-wrap, .bouquet__meaning, .section__header, .timeline__card, .letter__paper, .closing__inner").forEach((el) => el.classList.add("reveal"));
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  // ---------- Confetti button ----------
  confettiBtn?.addEventListener("click", () => {
    window.burstConfetti?.(100);
  });

  // ---------- Init ----------
  buildGallery();
  buildReasons();

  // Mark section headers for reveal
  document.querySelectorAll(".section__header, .timeline__item, .letter, .closing__inner").forEach((el) => {
    el.classList.add("reveal");
  });
})();
