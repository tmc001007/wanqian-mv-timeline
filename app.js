const { stats, years, videos } = window.WANQIAN_VIDEO_DATA;

const grid = document.querySelector("#videoGrid");
const searchInput = document.querySelector("#searchInput");
const yearSelect = document.querySelector("#yearSelect");
const resultCount = document.querySelector("#resultCount");
const emptyState = document.querySelector("#emptyState");
const heroMedia = document.querySelector("#heroMedia");
const detailDialog = document.querySelector("#detailDialog");
const closeDialog = document.querySelector("#closeDialog");
const copyFilename = document.querySelector("#copyFilename");
const dialogThumb = document.querySelector("#dialogThumb");
const dialogDate = document.querySelector("#dialogDate");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogFilename = document.querySelector("#dialogFilename");
const dialogSize = document.querySelector("#dialogSize");
const dialogExt = document.querySelector("#dialogExt");
const dialogSource = document.querySelector("#dialogSource");

let currentView = "grid";
let activeVideo = null;

document.querySelector("#statCount").textContent = stats.count;
document.querySelector("#statYears").textContent = `${stats.firstYear}-${stats.lastYear}`;
document.querySelector("#statSize").textContent = `约 ${stats.totalGB}GB`;

for (const year of years) {
  const option = document.createElement("option");
  option.value = year;
  option.textContent = year;
  yearSelect.append(option);
}

function renderHero() {
  const picks = videos.filter((video) => video.thumbnail).slice(0, 32);
  heroMedia.innerHTML = picks
    .map(
      (video) =>
        `<img src="${video.thumbnail}" alt="" loading="eager" onerror="this.remove()" />`,
    )
    .join("");
}

function normalized(text) {
  return String(text || "").toLocaleLowerCase("zh-Hans-CN");
}

function formatSize(size) {
  return size >= 1024 ? `${(size / 1024).toFixed(1)}GB` : `${size}MB`;
}

function filteredVideos() {
  const query = normalized(searchInput.value.trim());
  const year = yearSelect.value;

  return videos.filter((video) => {
    const matchesYear = year === "all" || video.year === year;
    const haystack = normalized(
      `${video.title} ${video.filename} ${video.dateLabel} ${video.extension}`,
    );
    return matchesYear && (!query || haystack.includes(query));
  });
}

function card(video) {
  const img = video.thumbnail
    ? `<img src="${video.thumbnail}" alt="${video.title}" loading="lazy" onerror="this.closest('.video-card__thumb').classList.add('is-missing'); this.remove();" />`
    : "";

  return `
    <article class="video-card" data-id="${video.id}">
      <div class="video-card__thumb">
        ${img}
        <span class="badge">${video.timelineIndex.toString().padStart(3, "0")}</span>
      </div>
      <div class="video-card__body">
        <div class="video-card__meta">
          <span>${video.dateLabel}</span>
          <span>${video.extension} · ${formatSize(video.sizeMB)}</span>
        </div>
        <h3>${video.title}</h3>
        <p class="video-card__file">${video.filename}</p>
        <div class="video-card__actions">
          <button type="button" data-action="detail">详情</button>
          <a href="${video.sourceUrl}" target="_blank" rel="noreferrer">网盘</a>
        </div>
      </div>
    </article>
  `;
}

function render() {
  const items = filteredVideos();
  grid.classList.toggle("is-timeline", currentView === "timeline");
  grid.innerHTML = items.map(card).join("");
  resultCount.textContent = `${items.length} 个条目`;
  emptyState.hidden = items.length > 0;
}

function openDetail(video) {
  activeVideo = video;
  dialogThumb.src = video.thumbnail;
  dialogThumb.alt = video.title;
  dialogDate.textContent = video.dateLabel;
  dialogTitle.textContent = video.title;
  dialogFilename.textContent = video.filename;
  dialogSize.textContent = formatSize(video.sizeMB);
  dialogExt.textContent = video.extension;
  dialogSource.href = video.sourceUrl;

  if (typeof detailDialog.showModal === "function") {
    detailDialog.showModal();
  }
}

grid.addEventListener("click", (event) => {
  const detailButton = event.target.closest("[data-action='detail']");
  if (!detailButton) return;

  const id = event.target.closest(".video-card")?.dataset.id;
  const video = videos.find((item) => item.id === id);
  if (video) openDetail(video);
});

searchInput.addEventListener("input", render);
yearSelect.addEventListener("change", render);

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;
    document
      .querySelectorAll("[data-view]")
      .forEach((item) => item.classList.toggle("is-active", item === button));
    render();
  });
});

closeDialog.addEventListener("click", () => detailDialog.close());

detailDialog.addEventListener("click", (event) => {
  if (event.target === detailDialog) detailDialog.close();
});

copyFilename.addEventListener("click", async () => {
  if (!activeVideo) return;

  try {
    await navigator.clipboard.writeText(activeVideo.filename);
    copyFilename.textContent = "已复制";
    setTimeout(() => {
      copyFilename.textContent = "复制文件名";
    }, 1200);
  } catch {
    copyFilename.textContent = "复制失败";
    setTimeout(() => {
      copyFilename.textContent = "复制文件名";
    }, 1200);
  }
});

renderHero();
render();
