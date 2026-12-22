// Daylog landing: download button, OS hint.
// Fill these in before publishing (see landing/README.md).
const CONFIG = {
  // Public GitHub repo that hosts release DMGs, as "owner/name". Empty: buttons scroll to 사용 방법.
  releasesRepo: "Central-Control-Center/daylog-release",
  // Mobile web app URL. Empty: the button scrolls to the FAQ about phones.
  mobileURL: "",
};

const isMac = /Mac/i.test(navigator.platform || navigator.userAgent) && !/iPhone|iPad|iPod/i.test(navigator.userAgent);
const isPhone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

if (!isMac) {
  document.querySelector(".os-note")?.removeAttribute("hidden");
}

if (CONFIG.mobileURL) {
  for (const link of document.querySelectorAll(".js-mobile")) link.href = CONFIG.mobileURL;
}

function formatSize(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

async function wireDownload() {
  if (!CONFIG.releasesRepo) return;
  const releasesPage = `https://github.com/${CONFIG.releasesRepo}/releases`;
  const buttons = document.querySelectorAll(".js-download");
  for (const b of buttons) b.href = `${releasesPage}/latest`;
  for (const n of document.querySelectorAll(".js-release-notes")) n.href = `${releasesPage}/latest`;
  try {
    const res = await fetch(`https://api.github.com/repos/${CONFIG.releasesRepo}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const release = await res.json();
    // The file name carries the version, so find the DMG in the latest release.
    const asset = (release.assets || []).find((a) => /\.dmg$/i.test(a.name)) || (release.assets || []).find((a) => /\.zip$/i.test(a.name));
    if (!asset) return;
    if (!isPhone) for (const b of buttons) b.href = asset.browser_download_url;
    const version = (release.tag_name || "").replace(/^v/, "");
    const meta = document.querySelector(".js-release-meta");
    if (meta && version) meta.textContent = `macOS 27 이상 · 버전 ${version} · ${formatSize(asset.size)}`;
    for (const n of document.querySelectorAll(".js-release-notes")) {
      n.href = release.html_url;
      if (version) n.textContent = `v${version} 릴리스 노트`;
    }
  } catch {
    // Network or rate limit: the releases page link stays.
  }
}

wireDownload();
