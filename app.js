// Cấu trúc: stories.json chỉ là mục lục.
// Mỗi truyện có 1 thư mục riêng trong stories/, ví dụ stories/mua-dong-cua-ha/
// trong đó mỗi tập là 1 file riêng: tap-1.json, tap-2.json...
// Mỗi tập có 1 trang tĩnh riêng (tap-N.html) để copy link gửi cho người khác.
// File này chỉ đọc mục lục rồi tải file truyện / file tập khi cần.
// QUAN TRỌNG: không bao giờ đổi thanh địa chỉ sang trang tĩnh bằng replaceState,
// vì fetch tương đối sẽ hỏng. Thanh địa chỉ của trang đọc luôn ở thư mục gốc
// dạng ?story=mua-dong-cua-ha&tap=1, còn link copy thì dùng trang tĩnh.

// Thư mục gốc của trang (chụp 1 lần lúc tải trang, trước mọi lần đổi URL).
var SITE_BASE = (function () {
  var u = window.location.href.split("?")[0].split("#")[0];
  u = u.replace(/index\.html$/, "");
  if (u.charAt(u.length - 1) !== "/") u += "/";
  return u;
})();

const FACEBOOK_PAGE_URL = "https://www.facebook.com/profile.php?id=61597436511767";

let data = null;
let currentStory = null;
let currentEpisode = null;
let storyCache = {};

async function loadStory(storyMeta) {
  if (storyCache[storyMeta.id]) return storyCache[storyMeta.id];
  const res = await fetch(SITE_BASE + storyMeta.file);
  const full = await res.json();
  storyCache[storyMeta.id] = full;
  return full;
}

function episodeLink(storyId, episodeNumber) {
  // Link thật của từng tập là 1 trang tĩnh riêng, dùng để COPY/GỬI cho người khác.
  return SITE_BASE + "stories/" + encodeURIComponent(storyId) + "/tap-" + episodeNumber + ".html";
}

function setEpisodeUrl(storyId, episodeNumber) {
  // Thanh địa chỉ của trang đọc phải Ở LẠI thư mục gốc (?story=&tap=),
  // không được đổi sang trang tĩnh, nếu không fetch tương đối sẽ 404.
  try {
    window.history.replaceState(null, "", SITE_BASE + "?story=" + encodeURIComponent(storyId) + "&tap=" + episodeNumber);
  } catch (e) {}
}

async function copyEpisodeLink(storyId, episodeNumber) {
  const link = episodeLink(storyId, episodeNumber);
  try {
    await navigator.clipboard.writeText(link);
    return true;
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = link;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e2) {}
    document.body.removeChild(ta);
    return true;
  }
}

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(iso) {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}

function renderHome() {
  const app = document.getElementById("app");
  let html = "";
  data.stories.forEach(function (story) {
    html += '<section class="story-card">';
    html += "<h2>" + esc(story.title) + "</h2>";
    if (story.description) {
      html += "<p>" + esc(story.description) + "</p>";
    }
    html += '<ul class="episode-list">';
    story.episodes.forEach(function (ep) {
      html += "<li>";
      if (ep.status === "published") {
        html += '<button data-story="' + esc(story.id) + '" data-episode="' + ep.number + '">'
          + "Tập " + ep.number + ": " + esc(ep.title)
          + "</button>";
      } else {
        html += '<button disabled>' + "Tập " + ep.number + ": " + esc(ep.title) + "</button>";
        html += '<span class="badge">Sắp ra</span>';
      }
      if (ep.status === "published") {
        html += '<button class="copy-list-btn" data-copy-story="' + esc(story.id) + '" data-copy-episode="' + ep.number + '" title="Copy link tập này để gửi cho người khác">Copy link</button>';
      }
      html += '<span class="episode-date">' + esc(formatDate(ep.date)) + "</span>";
      html += "</li>";
    });
    html += "</ul></section>";
  });
  app.innerHTML = html;

  app.querySelectorAll("button[data-episode]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openEpisode(btn.getAttribute("data-story"), parseInt(btn.getAttribute("data-episode"), 10));
    });
  });

  app.querySelectorAll("button[data-copy-episode]").forEach(function (btn) {
    btn.addEventListener("click", async function (e) {
      e.stopPropagation();
      const storyId = btn.getAttribute("data-copy-story");
      const epNum = parseInt(btn.getAttribute("data-copy-episode"), 10);
      await copyEpisodeLink(storyId, epNum);
      const oldText = btn.textContent;
      btn.textContent = "Đã copy!";
      setTimeout(function () { btn.textContent = oldText; }, 2000);
    });
  });
}

function renderReader() {
  const app = document.getElementById("app");
  const ep = currentEpisode;
  const idx = currentStory.episodes.findIndex(function (e) { return e.number === ep.number; });
  const prev = currentStory.episodes[idx - 1];
  const next = currentStory.episodes[idx + 1];

  let html = '<div class="reader">';
  html += '<button class="back-btn" id="backBtn">← Danh sách tập</button>';
  html += "<h2>Tập " + ep.number + ": " + esc(ep.title) + "</h2>";
  html += '<p class="episode-meta">' + esc(currentStory.title) + " • " + esc(formatDate(ep.date)) + "</p>";
  html += '<p><button class="copy-link-btn" id="copyLinkBtnTop">Copy link tập này</button> <span id="copyMsgTop"></span></p>';
  html += '<p><input class="share-link-input" id="shareLinkInput" readonly value="' + esc(episodeLink(currentStory.id, ep.number)) + '"></p>';
  html += '<div class="reader-text" id="readerText">';
  ep.paragraphs.forEach(function (p) {
    html += "<p>" + esc(p) + "</p>";
  });
  html += "</div>";
  html += '<p class="copy-note">Nội dung chỉ để đọc trên trang này, đã tắt sao chép. Đây chỉ là biện pháp chống sao chép cơ bản, không chặn được mọi cách.</p>';
  html += '<div class="reader-nav">';
  html += '<button id="prevBtn"' + (prev && prev.status === "published" ? "" : " disabled") + ">← Tập trước</button>";
  html += '<button id="nextBtn"' + (next && next.status === "published" ? "" : " disabled") + ">Tập sau →</button>";
  html += "</div>";
  if (ep.facebook_url) {
    html += '<p class="fb-link"><a href="' + esc(ep.facebook_url) + '" target="_blank" rel="noopener">Đọc tập này trên Facebook</a></p>';
  }
  html += '<p class="fb-link"><button class="copy-link-btn" id="copyLinkBtn">Copy link tập này</button> <span id="copyMsg"></span></p>';
  html += "</div>";
  app.innerHTML = html;

  document.getElementById("backBtn").addEventListener("click", function () {
    try {
      window.history.replaceState(null, "", SITE_BASE);
    } catch (e) {}
    renderHome();
  });
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  if (prev && prev.status === "published") {
    prevBtn.addEventListener("click", function () { openEpisode(currentStory.id, prev.number); });
  }
  if (next && next.status === "published") {
    nextBtn.addEventListener("click", function () { openEpisode(currentStory.id, next.number); });
  }

  const copyBtn = document.getElementById("copyLinkBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async function () {
      await copyEpisodeLink(currentStory.id, ep.number);
      const msg = document.getElementById("copyMsg");
      if (msg) msg.textContent = "Đã copy link rồi!";
    });
  }
  const shareInput = document.getElementById("shareLinkInput");
  if (shareInput) {
    shareInput.addEventListener("click", function () { shareInput.select(); });
  }
  const copyBtnTop = document.getElementById("copyLinkBtnTop");
  if (copyBtnTop) {
    copyBtnTop.addEventListener("click", async function () {
      await copyEpisodeLink(currentStory.id, ep.number);
      const msg = document.getElementById("copyMsgTop");
      if (msg) msg.textContent = "Đã copy link rồi!";
    });
  }

  applyCopyProtection();
  window.scrollTo(0, 0);
}

async function openEpisode(storyId, episodeNumber) {
  const storyMeta = data.stories.find(function (s) { return s.id === storyId; });
  if (!storyMeta) return;
  const metaEp = storyMeta.episodes.find(function (e) { return e.number === episodeNumber; });
  if (!metaEp || metaEp.status !== "published") return;
  try {
    currentStory = await loadStory(storyMeta);
  } catch (e) {
    document.getElementById("app").innerHTML = "<p class=\"loading\">Không tải được tập này. Vui lòng tải lại trang.</p>";
    return;
  }
  // File của tập nằm trong file mục lục của truyện (currentStory), không nằm trong stories.json.
  // stories.json chỉ có number/title/date/status, nên lấy file từ currentStory.episodes.
  const storyEp = currentStory.episodes.find(function (e) { return e.number === episodeNumber; });
  const epFile = (storyEp && storyEp.file) || ("stories/" + storyId + "/tap-" + episodeNumber + ".json");
  try {
    const res = await fetch(SITE_BASE + epFile);
    if (!res.ok) throw new Error("HTTP " + res.status);
    currentEpisode = await res.json();
  } catch (e) {
    document.getElementById("app").innerHTML = "<p class=\"loading\">Không tải được tập này. Vui lòng tải lại trang.</p>";
    return;
  }
  if (!currentEpisode || currentEpisode.status !== "published") return;
  setEpisodeUrl(storyId, episodeNumber);
  renderReader();
}

function applyCopyProtection() {
  const reader = document.getElementById("readerText");
  if (!reader) return;
  reader.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  reader.addEventListener("copy", function (e) { e.preventDefault(); });
  reader.addEventListener("cut", function (e) { e.preventDefault(); });
  reader.addEventListener("dragstart", function (e) { e.preventDefault(); });
  reader.addEventListener("selectstart", function (e) { e.preventDefault(); });
}

document.addEventListener("keydown", function (e) {
  if ((e.ctrlKey || e.metaKey) && ["c", "u", "s", "a", "x"].indexOf(e.key.toLowerCase()) !== -1) {
    const reader = document.getElementById("readerText");
    if (reader) e.preventDefault();
  }
});

document.addEventListener("contextmenu", function (e) {
  if (e.target.closest && e.target.closest("#readerText")) e.preventDefault();
});

fetch(SITE_BASE + "stories.json")
  .then(function (res) { return res.json(); })
  .then(function (json) {
    data = json;
    let deepStory = null;
    let deepTap = 0;
    try {
      const params = new URLSearchParams(window.location.search);
      deepStory = params.get("story");
      deepTap = parseInt(params.get("tap"), 10);
    } catch (e) {}
    renderHome();
    if (deepStory && deepTap) openEpisode(deepStory, deepTap);
  })
  .catch(function () {
    document.getElementById("app").innerHTML = "<p class=\"loading\">Không tải được truyện. Vui lòng tải lại trang.</p>";
  });
