// Cấu trúc mới: stories.json chỉ là mục lục (tên truyện + danh sách tập, không có nội dung).
// Nội dung từng truyện nằm riêng trong thư mục stories/, mỗi truyện 1 file,
// trong file đó các tập chia riêng từng mục, không gom chung 1 cục.
// File này chỉ đọc mục lục rồi tải file truyện khi cần, không chứa nội dung tập truyện.

const FACEBOOK_PAGE_URL = "https://www.facebook.com/profile.php?id=61597436511767";

let data = null;
let currentStory = null;
let currentEpisode = null;
let storyCache = {};

async function loadStory(storyMeta) {
  if (storyCache[storyMeta.id]) return storyCache[storyMeta.id];
  const res = await fetch(storyMeta.file);
  const full = await res.json();
  storyCache[storyMeta.id] = full;
  return full;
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
  html += "</div>";
  app.innerHTML = html;

  document.getElementById("backBtn").addEventListener("click", renderHome);
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  if (prev && prev.status === "published") {
    prevBtn.addEventListener("click", function () { openEpisode(currentStory.id, prev.number); });
  }
  if (next && next.status === "published") {
    nextBtn.addEventListener("click", function () { openEpisode(currentStory.id, next.number); });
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
  currentEpisode = currentStory.episodes.find(function (e) { return e.number === episodeNumber; });
  if (!currentEpisode || currentEpisode.status !== "published") return;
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

fetch("stories.json")
  .then(function (res) { return res.json(); })
  .then(function (json) { data = json; renderHome(); })
  .catch(function () {
    document.getElementById("app").innerHTML = "<p class=\"loading\">Không tải được truyện. Vui lòng tải lại trang.</p>";
  });
