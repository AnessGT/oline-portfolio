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
    filename: "oline-jkt48-hero.jpg",
    path: "assets/oline-hero.jpg",
    usage: "Hero Section (Overlapping PORTFOLIO)"
  },
  {
    key: "bio",
    title: "02. Bio & Qualifications Portrait",
    filename: "oline-jkt48-bio.jpg",
    path: "assets/oline-bio.jpg",
    usage: "Who Am I & Qualifications Card"
  },
  {
    key: "campaign",
    title: "03. Social Media & Campaign Moodboard",
    filename: "oline-jkt48-campaign.jpg",
    path: "assets/oline-campaign.jpg",
    usage: "My Work Includes & Case Study 01/02"
  },
  {
    key: "reel",
    title: "04. Vertical Videography Reel Frame",
    filename: "oline-jkt48-reel.jpg",
    path: "assets/oline-reel.jpg",
    usage: "Videography 9:16 & Video Content 03"
  }
];

// =========================================================
// 1. FALLBACK SVG & ASSET UPLOADER
// =========================================================
function createThemedFallbackSVG(label, bgHex = "#8c8782") {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">',
    `<rect width="600" height="800" fill="${bgHex}"/>`,
    '<circle cx="300" cy="290" r="110" fill="#ebe8e4" fill-opacity="0.22"/>',
    '<path d="M150 680 C150 510, 450 510, 450 680 Z" fill="#ebe8e4" fill-opacity="0.22"/>',
    '<text x="300" y="420" text-anchor="middle" fill="#f4f1ed" font-family="sans-serif" font-size="28" font-weight="800">OLINE\'S PORTFOLIO</text>',
    `<text x="300" y="458" text-anchor="middle" fill="#ebe8e4" font-family="sans-serif" font-size="18">${label}</text>`,
    '<text x="300" y="495" text-anchor="middle" fill="#d6d1cb" font-family="sans-serif" font-size="14">Klik "Unduh Semua Foto" untuk ganti gambar</text>',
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
    if (
      currentSrc.includes(assetObj.path) ||
      assetName === assetObj.path.replace("assets/", "")
    ) {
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

// =========================================================
// 2. TOAST NOTIFICATION & LOCALSTORAGE
// =========================================================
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