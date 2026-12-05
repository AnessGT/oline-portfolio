// =========================================================
// OLINE'S EDITORIAL BENTO PORTFOLIO — COMPLETE PRO SCRIPT
// =========================================================

const STORAGE_KEY = "oline_bento_portfolio_v2";
const WHATSAPP_NUMBER = "6281234567890"; // Ganti dengan nomor WA aktif (format 628...)
const CONTACT_EMAIL = "hello@olinemanuel.id"; // Ganti dengan email aktif

const OLINE_ASSETS = [
  {
    key: "hero",
    title: "01. Hero Editorial Portrait",
    filename: "oline-hero.jpg",
    path: "oline-hero.jpg",
    usage: "Hero Section (Overlapping PORTFOLIO)"
  },
  {
    key: "bio",
    title: "02. Bio & Qualifications Portrait",
    filename: "oline-bio.jpg",
    path: "oline-bio.jpg",
    usage: "Who Am I & Qualifications Card"
  },
  {
    key: "campaign",
    title: "03. Social Media & Campaign Moodboard",
    filename: "oline-campaign.jpg",
    path: "oline-campaign.jpg",
    usage: "My Work Includes & Case Study 01/02"
  },
  {
    key: "reel",
    title: "04. Vertical Videography Reel Frame",
    filename: "oline-reel.jpg",
    path: "oline-reel.jpg",
    usage: "Videography 9:16 & Video Content 03"
  }
];

function createThemedFallbackSVG(label, bgHex = "#8c8782") {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">',
    `<rect width="600" height="800" fill="${bgHex}"/>`,
    '<circle cx="300" cy="290" r="110" fill="#ebe8e4" fill-opacity="0.22"/>',
    '<path d="M150 680 C150 510, 450 510, 450 680 Z" fill="#ebe8e4" fill-opacity="0.22"/>',
    '<text x="300" y="420" text-anchor="middle" fill="#f4f1ed" font-family="sans-serif" font-size="28" font-weight="800">OLINE\'S PORTFOLIO</text>',
    `<text x="300" y="458" text-anchor="middle" fill="#ebe8e4" font-family="sans-serif" font-size="18">${label}</text>`,
    '<text x="300" y="495" text-anchor="middle" fill="#d6d1cb" font-family="sans-serif" font-size="14">Klik "Kelola Foto" untuk ganti gambar</text>',
    "</svg>"
  ].join("");
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

window.handleImgFallback = function (imgEl, type) {
  if (!imgEl || imgEl.dataset.fallbackApplied === "true") return;
  imgEl.dataset.fallbackApplied = "true";

  const map = {
    hero: createThemedFallbackSVG("Hero Portrait Cutout", "#9c9894"),
    bio: createThemedFallbackSVG("Bio & Profile Portrait", "#6e6964"),
    campaign: createThemedFallbackSVG("Social Media Moodboard", "#5c5854"),
    reel: createThemedFallbackSVG("9:16 Reel Videography", "#474441")
  };

  const fallbackUri = map[type] || map.hero;
  imgEl.src = fallbackUri;

  const parent = imgEl.parentElement;
  if (parent) {
    const dlLink = parent.querySelector("a[download]");
    if (dlLink) dlLink.href = fallbackUri;
  }
};

function applyUploadedAsset(assetObj, dataUrl) {
  assetObj.customUrl = dataUrl;
  document.querySelectorAll("img").forEach((img) => {
    const currentSrc = img.getAttribute("src") || "";
    const assetName = img.dataset.assetName || "";
    if (currentSrc.includes(assetObj.path) || assetName === assetObj.path) {
      img.dataset.fallbackApplied = "false";
      img.src = dataUrl;
      const parent = img.parentElement;
      if (parent) {
        const dlLink = parent.querySelector("a[download]");
        if (dlLink) dlLink.href = dataUrl;
      }
    }
  });
}

function showToast(message) {
  let toast = document.getElementById("proToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "proToast";
    toast.className = "pro-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function savePortfolioEdits() {
  const data = {};
  document.querySelectorAll("[data-editable-id]").forEach((el) => {
    data[el.dataset.editableId] = el.innerHTML;
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn("Gagal menyimpan ke localStorage:", err);
  }
}

function loadPortfolioEdits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    document.querySelectorAll("[data-editable-id]").forEach((el) => {
      const id = el.dataset.editableId;
      if (data[id] !== undefined) {
        el.innerHTML = data[id];
      }
    });
  } catch (err) {
    console.warn("Gagal memuat data tersimpan:", err);
  }
}

function setupLightbox() {
  const lightbox = document.createElement("div");
  lightbox.id = "proLightbox";
  lightbox.className = "modal-backdrop";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.hidden = true;
  lightbox.innerHTML = `
    <div class="modal-card lightbox-card">
      <div class="modal-head">
        <span class="lightbox-badge" id="lbCategory">PORTFOLIO PREVIEW</span>
        <button type="button" class="close-btn" id="closeLightboxBtn" aria-label="Tutup preview">✕</button>
      </div>
      <div class="lightbox-body">
        <div class="lightbox-media" id="lbMediaContainer">
          <img id="lbImage" src="" alt="Preview" />
          <video id="lbVideo" controls playsinline style="display:none;width:100%;height:100%;object-fit:cover;"></video>
        </div>
        <div class="lightbox-info">
          <h3 id="lbTitle">Judul Proyek</h3>
          <p id="lbDesc">Deskripsi detail kampanye dan hasil performa.</p>
          <div class="lightbox-stats" id="lbStats"></div>
          <div class="lightbox-actions">
            <a id="lbDownloadBtn" href="#" download="portfolio-preview.jpg" class="asset-dl-btn">↓ Unduh Visual</a>
            <button type="button" id="lbBookSimilarBtn" class="tool-btn">Pesan Konsep Serupa →</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(lightbox);

  const closeBtn = document.getElementById("closeLightboxBtn");
  const bookBtn = document.getElementById("lbBookSimilarBtn");
  const lbImage = document.getElementById("lbImage");
  const lbVideo = document.getElementById("lbVideo");

  function closeLightbox() {
    lightbox.hidden = true;
    if (lbVideo) {
      lbVideo.pause();
      lbVideo.removeAttribute("src");
      lbVideo.style.display = "none";
    }
    if (lbImage) lbImage.style.display = "block";
  }

  closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
  });

  bookBtn.addEventListener("click", () => {
    const title = document.getElementById("lbTitle").textContent;
    closeLightbox();
    const contactSec = document.getElementById("contact");
    const nameInput = document.getElementById("clientName");
    if (contactSec) contactSec.scrollIntoView({ behavior: "smooth" });
    if (nameInput) nameInput.focus();
    showToast(`Siap diskusi konsep: "${title}"`);
  });

  function openCardPreview(card) {
    const img = card.querySelector("img");
    const titleEl = card.querySelector(".client-tag, .work-tag, .overlay-caption");
    const descEl = card.querySelector("p");
    const badgeEl = card.querySelector(".reel-badge");
    const videoUrl = card.dataset.videoUrl || "";

    if (!img) return;
    lbImage.src = img.src;
    document.getElementById("lbDownloadBtn").href = img.src;
    document.getElementById("lbTitle").textContent = titleEl
      ? titleEl.textContent.trim()
      : "Campaign Showcase";
    document.getElementById("lbDesc").textContent = descEl
      ? descEl.textContent.trim()
      : "Strategi konten visual editorial dengan pendekatan storytelling organik untuk meningkatkan interaksi audiens.";
    document.getElementById("lbCategory").textContent = card.classList.contains("reel-card")
      ? "VERTICAL REEL / TIKTOK"
      : "CAMPAIGN DELIVERABLE";
    document.getElementById("lbStats").innerHTML = badgeEl
      ? `<span><strong>Performa:</strong> ${badgeEl.textContent}</span>`
      : "<span><strong>Format:</strong> Editorial Social Media Kit</span>";

    if (videoUrl && lbVideo) {
      lbImage.style.display = "none";
      lbVideo.style.display = "block";
      lbVideo.src = videoUrl;
      lbVideo.play().catch(() => {});
    } else if (lbVideo) {
      lbVideo.style.display = "none";
      lbImage.style.display = "block";
    }

    lightbox.hidden = false;
  }

  document.querySelectorAll(".reel-card, .work-item, .case-media-box").forEach((card) => {
    card.style.cursor = "pointer";
    card.setAttribute("tabindex", "0");
    card.addEventListener("click", (e) => {
      if (e.target.closest("a[download]")) return;
      openCardPreview(card);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCardPreview(card);
      }
    });
  });

  document.querySelectorAll(".rate-list li").forEach((item) => {
    item.setAttribute("tabindex", "0");
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        item.click();
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document
    .querySelectorAll(
      ".hero-script, .hero-kicker, .hero-tagline, .body-muted, .metric-item strong, .work-item p, .reel-card p, .testimonial-item p"
    )
    .forEach((el, idx) => {
      el.dataset.editableId = `edit_field_${idx}`;
    });

  loadPortfolioEdits();
  setupLightbox();

  const caseTabs = document.querySelectorAll(".case-tab");
  const caseBlocks = document.querySelectorAll(".case-block");

  caseTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      caseTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      const filter = tab.dataset.filter;
      caseBlocks.forEach((block) => {
        block.hidden = !(filter === "all" || block.dataset.category === filter);
      });
    });
  });

  document.querySelectorAll(".rate-list li").forEach((item) => {
    item.style.cursor = "pointer";
    item.title = "Klik untuk memilih paket ini";
    item.addEventListener("click", () => {
      const pkgTitle = item.querySelector("strong")?.textContent.trim() || "";
      const selectEl = document.getElementById("clientPackage");
      const contactSec = document.getElementById("contact");

      if (selectEl) {
        let matched = false;
        Array.from(selectEl.options).forEach((opt) => {
          if (pkgTitle.toLowerCase().includes(opt.value.toLowerCase())) {
            selectEl.value = opt.value;
            matched = true;
          }
        });
        if (!matched) {
          const newOpt = new Option(`Paket: ${pkgTitle}`, pkgTitle, true, true);
          selectEl.add(newOpt);
        }
      }

      if (contactSec) contactSec.scrollIntoView({ behavior: "smooth" });
      showToast(`Paket "${pkgTitle}" dipilih!`);
    });
  });

  const openDrawerBtn = document.getElementById("openAssetDrawerBtn");
  const closeDrawerBtn = document.getElementById("closeAssetDrawerBtn");
  const assetDrawer = document.getElementById("assetDrawer");
  const assetGrid = document.getElementById("assetDownloadGrid");

  function renderAssetModalCards() {
    if (!assetGrid) return;
    assetGrid.innerHTML = "";
    OLINE_ASSETS.forEach((item) => {
      const activeSrc = item.customUrl || item.path;
      const card = document.createElement("div");
      card.className = "asset-dl-card";
      card.innerHTML = `
        <img src="${activeSrc}" alt="${item.title}" onerror="handleImgFallback(this, '${item.key}')" />
        <strong>${item.title}</strong>
        <small style="font-size:0.68rem;color:#524e4a;">${item.usage}</small>
        <label class="asset-upload-label" style="display:block;text-align:center;background:#ebe8e4;border:1px solid #191817;padding:6px;border-radius:4px;font-size:0.7rem;font-weight:700;cursor:pointer;">
          📷 Ganti Foto dari File
          <input type="file" accept="image/*" hidden />
        </label>
        <a href="${activeSrc}" download="${item.filename}" class="asset-dl-btn">↓ Download ${item.filename}</a>
      `;

      const fileInput = card.querySelector('input[type="file"]');
      const previewImg = card.querySelector("img");
      const dlBtn = card.querySelector(".asset-dl-btn");

      fileInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const resultUrl = reader.result;
          previewImg.dataset.fallbackApplied = "false";
          previewImg.src = resultUrl;
          dlBtn.href = resultUrl;
          applyUploadedAsset(item, resultUrl);
          showToast(`Foto "${item.title}" berhasil diperbarui!`);
        };
        reader.readAsDataURL(file);
      });

      assetGrid.appendChild(card);
    });
  }

  if (openDrawerBtn && assetDrawer) {
    openDrawerBtn.addEventListener("click", () => {
      renderAssetModalCards();
      assetDrawer.hidden = false;
    });
  }

  if (closeDrawerBtn && assetDrawer) {
    closeDrawerBtn.addEventListener("click", () => {
      assetDrawer.hidden = true;
    });
  }

  if (assetDrawer) {
    assetDrawer.addEventListener("click", (e) => {
      if (e.target === assetDrawer) assetDrawer.hidden = true;
    });
  }

  const toggleEditBtn = document.getElementById("toggleEditModeBtn");
  let isEditing = false;

  if (toggleEditBtn) {
    toggleEditBtn.addEventListener("click", () => {
      isEditing = !isEditing;
      const editableEls = document.querySelectorAll("[data-editable-id]");
      editableEls.forEach((el) => {
        el.setAttribute("contenteditable", String(isEditing));
        el.style.outline = isEditing ? "1.5px dashed #ebe8e4" : "none";
        el.style.borderRadius = isEditing ? "3px" : "";
      });

      if (!isEditing) {
        savePortfolioEdits();
        showToast("✓ Semua perubahan teks tersimpan otomatis di browser!");
      } else {
        showToast("✎ Klik teks mana saja untuk mengedit langsung.");
      }

      toggleEditBtn.innerHTML = isEditing
        ? "<span>✓ Simpan Perubahan</span>"
        : "<span>✎ Mode Edit Teks</span>";
    });
  }

  const collabForm = document.getElementById("collabForm");
  const formFeedback = document.getElementById("formFeedback");
  const copyEmailBtn = document.getElementById("copyEmailBtn");

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(CONTACT_EMAIL).catch(() => {});
      showToast(`✓ Email ${CONTACT_EMAIL} disalin!`);
    });
  }

  if (collabForm) {
    collabForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const channel = e.submitter?.dataset.channel || "whatsapp";
      const name = document.getElementById("clientName").value.trim();
      const email = document.getElementById("clientEmail").value.trim();
      const pkg = document.getElementById("clientPackage").value;
      const notesEl = document.getElementById("clientNotes");
      const notes = notesEl ? notesEl.value.trim() : "";

      const message = [
        "Halo Oline! 👋",
        `Saya *${name}* (${email}) tertarik berkolaborasi:`,
        `• *Paket:* ${pkg}`,
        notes ? `• *Detail Kampanye:* ${notes}` : ""
      ]
        .filter(Boolean)
        .join("\n");

      if (channel === "whatsapp") {
        const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
        if (formFeedback) {
          formFeedback.textContent = `✓ Membuka WhatsApp untuk mengirim inquiry dari ${name}...`;
        }
      } else {
        const mailUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
          `Collaboration Inquiry: ${pkg} — ${name}`
        )}&body=${encodeURIComponent(message.replace(/\*/g, ""))}`;
        window.location.href = mailUrl;
        if (formFeedback) {
          formFeedback.textContent = `✓ Membuka aplikasi Email untuk mengirim inquiry dari ${name}...`;
        }
      }

      showToast("Inquiry kolaborasi siap dikirim!");
    });
  }

  const toolbar = document.querySelector(".floating-toolbar");
  if (toolbar) {
    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "tool-btn";
    printBtn.innerHTML = "<span>🖨 Save PDF</span>";
    printBtn.title = "Simpan Portofolio sebagai PDF Media-Kit";
    printBtn.addEventListener("click", () => window.print());
    toolbar.appendChild(printBtn);
  }
});
