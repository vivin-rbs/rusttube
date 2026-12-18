const HOME_CHIPS = ["All", "Gaming", "Music", "GTA", "Podcasts", "Live", "Recently uploaded"];
const WATCH_CHIPS = ["All", "From the series", "From Ned Luke", "Related", "For you"];

const VIDEOS = [
  {
    id: "ned-luke-ep1",
    title: "Ned Luke Plays GTA 6 Episode 1",
    channel: "Ned Luke",
    subs: "598k subscribers",
    views: "1.1m views",
    timeAgo: "4 wk ago",
    hype: "5.1k hype points",
    likes: 26000,
    duration: "1:01:29",
    category: "GTA",
    badge: "",
    thumb: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
    desc: "Episode 1 of playing through Grand Theft Auto VI live on stream. Drop a like and hype if you want Episode 2 sooner!"
  },
  {
    id: "ned-luke-ep2",
    title: "Ned Luke Plays GTA 6 Episode 2",
    channel: "Ned Luke",
    subs: "598k subscribers",
    views: "166k",
    timeAgo: "3 wk ago",
    hype: "2.4k hype points",
    likes: 14000,
    duration: "1:12:40",
    category: "GTA",
    badge: "",
    thumb: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=80",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
    desc: "Continuing the story in Vice City. Missions, chaos, and classic commentary."
  },
  {
    id: "amazon-products",
    title: "I Let My Chat Order Me Amazon Products",
    channel: "hxsain",
    subs: "1.2m subscribers",
    views: "935k",
    timeAgo: "1 mo ago",
    hype: "3.2k hype points",
    likes: 48000,
    duration: "37:12",
    category: "Gaming",
    badge: "",
    thumb: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80",
    desc: "Chat had full control of my Amazon cart for an hour. Regrets were made immediately."
  },
  {
    id: "gta4-theme",
    title: "Gta 4 theme but its a majestic version you would d*e hearing this",
    channel: "hedamgod",
    subs: "12k subscribers",
    views: "77",
    timeAgo: "1 hr ago",
    hype: "",
    likes: 19,
    duration: "2:37",
    category: "Music",
    badge: "New",
    thumb: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80",
    avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=120&q=80",
    desc: "Slowed + orchestral majestic arrangement of the Soviet Connection theme."
  },
  {
    id: "spiderman-main-titles",
    title: "Spider-Man - Main Titles (Slowed+Reverb)",
    channel: "SkySkyZ46",
    subs: "84k subscribers",
    views: "1.4k",
    timeAgo: "2 hr ago",
    hype: "",
    likes: 140,
    duration: "4:18",
    category: "Music",
    badge: "New",
    thumb: "https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=900&q=80",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=120&q=80",
    desc: "Headphones recommended. Iconic main titles slowed down with lush hall reverb."
  }
];

let activeVideo = VIDEOS[0];
let activeHomeChip = "All";
let activeWatchChip = "All";
let isPlaying = false;
let isMuted = false;
let autoplayOn = false;
let progressPercent = 14;
let progressTimer = null;
let likedIds = new Set();
let dislikedIds = new Set();
let hypedIds = new Set();
let subscribedChannels = new Set();

const homeView = document.getElementById("homeView");
const watchView = document.getElementById("watchView");
const watchLayout = document.querySelector(".watch-layout");
const homeChips = document.getElementById("homeChips");
const watchChips = document.getElementById("watchChips");
const videoGrid = document.getElementById("videoGrid");
const relatedList = document.getElementById("relatedList");
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebarBackdrop");
const searchInput = document.getElementById("searchInput");

const playerScreen = document.getElementById("playerScreen");
const playPauseBtn = document.getElementById("playPauseBtn");
const muteBtn = document.getElementById("muteBtn");
const playIcon = document.getElementById("playIcon");
const progressFill = document.getElementById("progressFill");
const progressThumb = document.getElementById("progressThumb");
const progressBarWrap = document.getElementById("progressBarWrap");
const timeDisplay = document.getElementById("timeDisplay");
const subscribeBtn = document.getElementById("subscribeBtn");
const likeBtn = document.getElementById("likeBtn");
const dislikeBtn = document.getElementById("dislikeBtn");
const watchLikes = document.getElementById("watchLikes");

// Toast helper
const toastEl = document.createElement("div");
toastEl.className = "yt-toast";
document.body.appendChild(toastEl);
let toastTimeout = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function pulse(el) {
  el.classList.remove("pop");
  void el.offsetWidth;
  el.classList.add("pop");
}

function formatLikes(n) {
  return n >= 1000 ? `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `${n}`;
}

function parseDurationSec(str) {
  const parts = str.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return parts[0] * 60 + parts[1];
}

function formatTime(sec) {
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = n => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function renderChips(container, list, activeVal, onSelect) {
  container.innerHTML = list
    .map(c => `<button class="chip ${c === activeVal ? "active" : ""}">${c}</button>`)
    .join("");
  container.querySelectorAll(".chip").forEach(btn => {
    btn.addEventListener("click", () => onSelect(btn.textContent));
  });
}

function renderHomeGrid(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = VIDEOS.filter(v => {
    const matchChip = activeHomeChip === "All" || v.category === activeHomeChip;
    const matchQuery = !q || v.title.toLowerCase().includes(q) || v.channel.toLowerCase().includes(q);
    return matchChip && matchQuery;
  });

  if (!filtered.length) {
    videoGrid.innerHTML = `<p style="color:#aaa;padding:24px;">No videos found for "${query}".</p>`;
    return;
  }

  videoGrid.innerHTML = filtered
    .map(v => `
      <article class="video-card" data-id="${v.id}">
        <div class="thumb-wrap">
          <img src="${v.thumb}" alt="${v.title}" loading="lazy" />
          ${v.badge ? `<span class="new-badge">${v.badge}</span>` : ""}
          <span class="duration-badge">${v.duration}</span>
        </div>
        <div class="card-meta">
          <img class="card-avatar" src="${v.avatar}" alt="${v.channel}" />
          <div>
            <h3 class="card-title">${v.title}</h3>
            <div class="card-channel">${v.channel}</div>
            <div class="card-stats">${v.views} • ${v.timeAgo}</div>
          </div>
        </div>
      </article>
    `)
    .join("");

  videoGrid.querySelectorAll(".video-card").forEach(card => {
    card.addEventListener("click", () => openWatchInSameTab(card.dataset.id));
  });
}

function renderRelated() {
  let others = VIDEOS.filter(v => v.id !== activeVideo.id);
  if (activeWatchChip === "From Ned Luke") {
    others = others.filter(v => v.channel === "Ned Luke");
  } else if (activeWatchChip === "From the series") {
    others = others.filter(v => v.category === activeVideo.category);
  }

  relatedList.innerHTML = others
    .map(v => `
      <article class="related-card" data-id="${v.id}">
        <div class="related-thumb">
          <img src="${v.thumb}" alt="${v.title}" loading="lazy" />
          ${v.badge ? `<span class="new-badge">${v.badge}</span>` : ""}
          <span class="duration-badge">${v.duration}</span>
        </div>
        <div class="related-info">
          <h4 class="related-title">${v.title}</h4>
          <div class="related-channel">${v.channel}</div>
          <div class="related-stats">${v.views} ${v.timeAgo}</div>
        </div>
      </article>
    `)
    .join("");

  relatedList.querySelectorAll(".related-card").forEach(card => {
    card.addEventListener("click", () => openWatchInSameTab(card.dataset.id));
  });
}

function syncActionButtons() {
  const isLiked = likedIds.has(activeVideo.id);
  const isDisliked = dislikedIds.has(activeVideo.id);
  const isSub = subscribedChannels.has(activeVideo.channel);

  likeBtn.classList.toggle("active", isLiked);
  dislikeBtn.classList.toggle("active", isDisliked);
  watchLikes.textContent = formatLikes(activeVideo.likes + (isLiked ? 1 : 0));

  subscribeBtn.classList.toggle("subscribed", isSub);
  subscribeBtn.textContent = isSub ? "Subscribed" : "Subscribe";
}

function openWatchInSameTab(videoId) {
  const found = VIDEOS.find(v => v.id === videoId);
  if (!found) return;
  activeVideo = found;

  document.getElementById("playerPoster").src = found.thumb;
  document.getElementById("watchTitle").textContent = found.title;
  document.getElementById("watchChannelAvatar").src = found.avatar;
  document.getElementById("watchChannelName").textContent = found.channel;
  document.getElementById("watchChannelSubs").textContent = found.subs;
  document.getElementById("watchStats").textContent =
    `${found.views}  ${found.timeAgo}${found.hype ? "  " + found.hype : ""}`;
  document.getElementById("watchDesc").textContent = found.desc;

  syncActionButtons();
  progressPercent = 0;
  updateProgressUI();
  setPlaying(true);

  homeView.classList.remove("active");
  watchView.classList.add("active");
  document.title = `${found.title} - YouTube`;
  window.scrollTo({ top: 0, behavior: "smooth" });

  renderChips(watchChips, WATCH_CHIPS, activeWatchChip, function onWatchChip(val) {
    activeWatchChip = val;
    renderChips(watchChips, WATCH_CHIPS, activeWatchChip, onWatchChip);
    renderRelated();
  });
  renderRelated();
}

function openHome() {
  setPlaying(false);
  watchView.classList.remove("active");
  homeView.classList.add("active");
  document.title = "YouTube";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setPlaying(state) {
  isPlaying = state;
  playerScreen.classList.toggle("paused", !state);
  playerScreen.classList.toggle("playing", state);
  playIcon.innerHTML = state
    ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'
    : '<path d="M8 5v14l11-7z"/>';

  clearInterval(progressTimer);
  if (state) {
    progressTimer = setInterval(() => {
      progressPercent += 0.2;
      if (progressPercent >= 100) {
        if (autoplayOn) {
          const next = VIDEOS[(VIDEOS.indexOf(activeVideo) + 1) % VIDEOS.length];
          openWatchInSameTab(next.id);
          return;
        }
        progressPercent = 100;
        setPlaying(false);
      }
      updateProgressUI();
    }, 500);
  }
}

function updateProgressUI() {
  progressFill.style.width = `${progressPercent}%`;
  progressThumb.style.left = `${progressPercent}%`;
  const totalSec = parseDurationSec(activeVideo.duration);
  timeDisplay.textContent = `${formatTime((progressPercent / 100) * totalSec)} / ${activeVideo.duration}`;
}

// Sidebar & Top Navbar
document.getElementById("menuBtn").addEventListener("click", () => {
  sidebar.classList.toggle("open");
  sidebarBackdrop.classList.toggle("open");
});

sidebarBackdrop.addEventListener("click", () => {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.remove("open");
});

document.querySelectorAll(".sidebar-item").forEach(item => {
  item.addEventListener("click", e => {
    e.preventDefault();
    document.querySelectorAll(".sidebar-item").forEach(i => i.classList.remove("active"));
    item.classList.add("active");
    sidebar.classList.remove("open");
    sidebarBackdrop.classList.remove("open");
    const label = item.querySelector("span").textContent;
    if (label === "Home") {
      activeHomeChip = "All";
      openHome();
      renderHomeGrid(searchInput.value);
    } else if (label === "Liked videos") {
      openHome();
      const liked = VIDEOS.filter(v => likedIds.has(v.id));
      showToast(liked.length ? `Showing ${liked.length} liked video(s)` : "No liked videos yet");
    } else {
      showToast(`Opened ${label}`);
    }
  });
});

document.getElementById("logoBtn").addEventListener("click", e => {
  e.preventDefault();
  openHome();
});

document.getElementById("searchBtn").addEventListener("click", () => {
  openHome();
  renderHomeGrid(searchInput.value);
});

searchInput.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    openHome();
    renderHomeGrid(searchInput.value);
  }
});

document.querySelector(".mic-btn").addEventListener("click", () => showToast("Voice search listening..."));
document.querySelector(".create-btn").addEventListener("click", () => showToast("Upload / Go live menu"));
document.querySelector(".notif-btn").addEventListener("click", () => showToast("No new notifications"));
document.querySelector(".user-avatar").addEventListener("click", () => showToast("Signed in as Vivin"));

// Player controls
playPauseBtn.addEventListener("click", e => {
  e.stopPropagation();
  setPlaying(!isPlaying);
});

playerScreen.addEventListener("click", () => setPlaying(!isPlaying));

muteBtn.addEventListener("click", e => {
  e.stopPropagation();
  isMuted = !isMuted;
  muteBtn.classList.toggle("active", isMuted);
  muteBtn.innerHTML = isMuted
    ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z"/></svg>'
    : '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
  showToast(isMuted ? "Muted" : "Unmuted");
});

document.querySelector('[title="Autoplay"]').addEventListener("click", e => {
  e.stopPropagation();
  autoplayOn = !autoplayOn;
  e.currentTarget.querySelector(".autoplay-toggle").classList.toggle("on", autoplayOn);
  showToast(`Autoplay is ${autoplayOn ? "on" : "off"}`);
});

document.querySelector('[title="Subtitles/closed captions"]').addEventListener("click", e => {
  e.stopPropagation();
  const on = e.currentTarget.classList.toggle("active");
  showToast(on ? "Subtitles/CC turned on" : "Subtitles/CC turned off");
});

document.querySelector('[title="Settings"]').addEventListener("click", e => {
  e.stopPropagation();
  showToast("Quality: 1080p60 HD • Speed: 1x");
});

document.querySelector('[title="Theater mode"]').addEventListener("click", e => {
  e.stopPropagation();
  const on = watchLayout.classList.toggle("theater");
  e.currentTarget.classList.toggle("active", on);
  showToast(on ? "Theater mode on" : "Default view");
});

progressBarWrap.addEventListener("click", e => {
  e.stopPropagation();
  const rect = progressBarWrap.getBoundingClientRect();
  progressPercent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  updateProgressUI();
});

document.getElementById("fullscreenBtn").addEventListener("click", e => {
  e.stopPropagation();
  if (!document.fullscreenElement) {
    document.getElementById("playerWrapper").requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});

// Watch action buttons
subscribeBtn.addEventListener("click", () => {
  const ch = activeVideo.channel;
  if (subscribedChannels.has(ch)) {
    subscribedChannels.delete(ch);
    showToast(`Unsubscribed from ${ch}`);
  } else {
    subscribedChannels.add(ch);
    showToast(`Subscribed to ${ch}`);
  }
  pulse(subscribeBtn);
  syncActionButtons();
});

likeBtn.addEventListener("click", () => {
  const id = activeVideo.id;
  if (likedIds.has(id)) {
    likedIds.delete(id);
  } else {
    likedIds.add(id);
    dislikedIds.delete(id);
    showToast("Added to Liked videos");
  }
  pulse(likeBtn);
  syncActionButtons();
});

dislikeBtn.addEventListener("click", () => {
  const id = activeVideo.id;
  if (dislikedIds.has(id)) {
    dislikedIds.delete(id);
  } else {
    dislikedIds.add(id);
    likedIds.delete(id);
    showToast("Feedback shared");
  }
  pulse(dislikeBtn);
  syncActionButtons();
});

document.querySelector('[title="Share"]').addEventListener("click", e => {
  pulse(e.currentTarget);
  navigator.clipboard?.writeText(location.href).catch(() => {});
  showToast("Link copied to clipboard");
});

document.querySelector('[title="Hype"]').addEventListener("click", e => {
  const id = activeVideo.id;
  const on = e.currentTarget.classList.toggle("active");
  on ? hypedIds.add(id) : hypedIds.delete(id);
  pulse(e.currentTarget);
  showToast(on ? "Video hyped! +500 hype points" : "Hype removed");
});

document.querySelector('[title="Download"]').addEventListener("click", e => {
  pulse(e.currentTarget);
  showToast("Downloading for offline playback...");
});

document.querySelector('[title="More"]').addEventListener("click", e => {
  pulse(e.currentTarget);
  showToast("Saved to Watch later");
});

// Keyboard shortcuts (same as YouTube)
document.addEventListener("keydown", e => {
  if (document.activeElement === searchInput || !watchView.classList.contains("active")) return;
  if (e.key.toLowerCase() === "k" || e.key === " ") {
    e.preventDefault();
    setPlaying(!isPlaying);
  } else if (e.key.toLowerCase() === "m") {
    muteBtn.click();
  } else if (e.key.toLowerCase() === "f") {
    document.getElementById("fullscreenBtn").click();
  } else if (e.key.toLowerCase() === "t") {
    document.querySelector('[title="Theater mode"]').click();
  }
});

// Init
renderChips(homeChips, HOME_CHIPS, activeHomeChip, function onHomeChip(val) {
  activeHomeChip = val;
  renderChips(homeChips, HOME_CHIPS, activeHomeChip, onHomeChip);
  renderHomeGrid(searchInput.value);
});
renderHomeGrid();
// === WORKING CREATE / UPLOAD, NOTIFICATIONS & ACCOUNT MENUS ===
const createMenu = document.createElement("div");
createMenu.className = "yt-dropdown create-menu";
createMenu.innerHTML = `
  <button class="dd-item" id="openUploadBtn">⬆ Upload video</button>
  <button class="dd-item" id="goLiveBtn">● Go live</button>
  <button class="dd-item" id="createPostBtn">✎ Create post</button>
`;

const notifMenu = document.createElement("div");
notifMenu.className = "yt-dropdown notif-menu";
notifMenu.innerHTML = `
  <div class="dd-header">
    <span>Notifications</span>
    <button style="font-size:12px;color:#3ea6ff;" id="markReadBtn">Mark all read</button>
  </div>
  <div class="notif-item" data-id="ned-luke-ep2">
    <div class="notif-dot"></div>
    <div>
      <div class="notif-text"><strong>Ned Luke</strong> uploaded: Ned Luke Plays GTA 6 Episode 2</div>
      <div class="notif-time">3 weeks ago</div>
    </div>
  </div>
  <div class="notif-item" data-id="gta4-theme">
    <div class="notif-dot"></div>
    <div>
      <div class="notif-text"><strong>hedamgod</strong> uploaded: Gta 4 theme majestic version</div>
      <div class="notif-time">1 hour ago</div>
    </div>
  </div>
`;

const accountMenu = document.createElement("div");
accountMenu.className = "yt-dropdown";
accountMenu.innerHTML = `
  <div class="dd-header">
    <div>
      <div style="font-weight:600;">Vivin</div>
      <div style="font-size:12px;color:#aaa;">@vivin</div>
    </div>
  </div>
  <button class="dd-item" data-msg="Opened Your channel">Your channel</button>
  <button class="dd-item" data-msg="Opened YouTube Studio">YouTube Studio</button>
  <button class="dd-item" data-msg="Switch account menu">Switch account</button>
  <div class="dd-divider"></div>
  <button class="dd-item" data-msg="Opened Settings">Settings</button>
  <button class="dd-item" data-msg="Signed out">Sign out</button>
`;

const uploadBackdrop = document.createElement("div");
uploadBackdrop.className = "modal-backdrop";
uploadBackdrop.innerHTML = `
  <div class="upload-modal">
    <div class="upload-modal-header">
      <h2 style="font-size:18px;">Upload video</h2>
      <button class="icon-btn" id="closeUploadBtn">✕</button>
    </div>
    <div class="upload-modal-body">
      <label class="upload-dropzone" id="uploadDropzone">
        <input type="file" id="videoFileInput" accept="video/*,image/*" hidden />
        <div id="fileLabel">Click to select a video or thumbnail file</div>
      </label>
      <div class="upload-field">
        <label>Title</label>
        <input type="text" id="uploadTitle" placeholder="Add a title that describes your video" />
      </div>
      <div class="upload-field">
        <label>Description</label>
        <textarea id="uploadDesc" rows="3" placeholder="Tell viewers about your video"></textarea>
      </div>
      <div class="upload-actions">
        <button class="btn-secondary" id="cancelUploadBtn">Cancel</button>
        <button class="btn-primary" id="publishUploadBtn">Publish</button>
      </div>
    </div>
  </div>
`;

document.body.append(createMenu, notifMenu, accountMenu, uploadBackdrop);

function closeAllMenus() {
  createMenu.classList.remove("open");
  notifMenu.classList.remove("open");
  accountMenu.classList.remove("open");
}

document.querySelector(".create-btn").addEventListener("click", e => {
  e.stopPropagation();
  const isOpen = createMenu.classList.contains("open");
  closeAllMenus();
  if (!isOpen) createMenu.classList.add("open");
});

document.querySelector(".notif-btn").addEventListener("click", e => {
  e.stopPropagation();
  const isOpen = notifMenu.classList.contains("open");
  closeAllMenus();
  if (!isOpen) notifMenu.classList.add("open");
});

document.querySelector(".user-avatar").addEventListener("click", e => {
  e.stopPropagation();
  const isOpen = accountMenu.classList.contains("open");
  closeAllMenus();
  if (!isOpen) accountMenu.classList.add("open");
});

document.addEventListener("click", closeAllMenus);
[createMenu, notifMenu, accountMenu].forEach(m => m.addEventListener("click", e => e.stopPropagation()));

// Notifications actions
notifMenu.querySelector("#markReadBtn").addEventListener("click", () => {
  notifMenu.querySelectorAll(".notif-item").forEach(i => i.classList.add("read"));
  showToast("All notifications marked as read");
});

notifMenu.querySelectorAll(".notif-item").forEach(item => {
  item.addEventListener("click", () => {
    item.classList.add("read");
    closeAllMenus();
    openWatchInSameTab(item.dataset.id);
  });
});

// Account menu actions
accountMenu.querySelectorAll(".dd-item").forEach(btn => {
  btn.addEventListener("click", () => {
    closeAllMenus();
    showToast(btn.dataset.msg);
  });
});

// Create & Upload modal actions
let selectedFileUrl = "";
const videoFileInput = uploadBackdrop.querySelector("#videoFileInput");
const fileLabel = uploadBackdrop.querySelector("#fileLabel");

createMenu.querySelector("#openUploadBtn").addEventListener("click", () => {
  closeAllMenus();
  uploadBackdrop.classList.add("open");
});
createMenu.querySelector("#goLiveBtn").addEventListener("click", () => {
  closeAllMenus();
  showToast("Live studio ready");
});
createMenu.querySelector("#createPostBtn").addEventListener("click", () => {
  closeAllMenus();
  showToast("Community post composer opened");
});

const closeUpload = () => uploadBackdrop.classList.remove("open");
uploadBackdrop.querySelector("#closeUploadBtn").addEventListener("click", closeUpload);
uploadBackdrop.querySelector("#cancelUploadBtn").addEventListener("click", closeUpload);

videoFileInput.addEventListener("change", () => {
  const file = videoFileInput.files[0];
  if (!file) return;
  selectedFileUrl = URL.createObjectURL(file);
  fileLabel.textContent = `Selected: ${file.name}`;
  const titleInput = uploadBackdrop.querySelector("#uploadTitle");
  if (!titleInput.value) titleInput.value = file.name.replace(/\.[^.]+$/, "");
});

uploadBackdrop.querySelector("#publishUploadBtn").addEventListener("click", () => {
  const title = uploadBackdrop.querySelector("#uploadTitle").value.trim() || "Untitled Upload";
  const desc = uploadBackdrop.querySelector("#uploadDesc").value.trim() || "Uploaded video";

  const newVideo = {
    id: `upload-${Date.now()}`,
    title,
    channel: "Vivin",
    subs: "1 subscriber",
    views: "0 views",
    timeAgo: "Just now",
    hype: "",
    likes: 0,
    duration: "0:30",
    category: "Recently uploaded",
    badge: "New",
    thumb: selectedFileUrl || "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=900&q=80",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
    desc
  };

  VIDEOS.unshift(newVideo);
  activeHomeChip = "All";
  openHome();
  renderHomeGrid();
  closeUpload();
  uploadBackdrop.querySelector("#uploadTitle").value = "";
  uploadBackdrop.querySelector("#uploadDesc").value = "";
  fileLabel.textContent = "Click to select a video or thumbnail file";
  selectedFileUrl = "";
  showToast(`Published "${title}"`);
});