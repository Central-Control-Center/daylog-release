// Daylog landing: download button, OS hint, app demo, motion.
const CONFIG = {
  // Public GitHub repo that hosts release DMGs, as "owner/name". Empty: links in the HTML stay as they are.
  releasesRepo: "Central-Control-Center/daylog-release",
};

const isMac = /Mac/i.test(navigator.platform || navigator.userAgent) && !/iPhone|iPad|iPod/i.test(navigator.userAgent);
const isPhone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

if (!isMac) {
  document.querySelector(".os-note")?.removeAttribute("hidden");
}

function formatSize(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

async function wireDownload() {
  if (!CONFIG.releasesRepo) return;
  const releasesPage = `https://github.com/${CONFIG.releasesRepo}/releases`;
  const buttons = document.querySelectorAll(".js-download");
  try {
    const res = await fetch(`https://api.github.com/repos/${CONFIG.releasesRepo}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const release = await res.json();
    // The file name carries the version, so find the DMG in the latest release.
    const asset = (release.assets || []).find((a) => /\.dmg$/i.test(a.name)) || (release.assets || []).find((a) => /\.zip$/i.test(a.name));
    if (!asset) return;
    // The page ships with "출시 준비 중" buttons. The first release with a file turns them into download links.
    for (const b of buttons) {
      b.href = isPhone ? releasesPage : asset.browser_download_url;
      b.textContent = "Mac용 다운로드";
      b.classList.remove("soon");
      b.removeAttribute("role");
      b.removeAttribute("aria-disabled");
    }
    const version = (release.tag_name || "").replace(/^v/, "");
    if (version) {
      for (const meta of document.querySelectorAll(".js-release-meta")) {
        meta.textContent = `macOS 27 이상 · 버전 ${version} · ${formatSize(asset.size)} · 무료`;
      }
    }
    for (const n of document.querySelectorAll(".js-release-notes")) {
      n.href = release.html_url;
      n.hidden = false;
      if (version) n.textContent = `v${version} 릴리스 노트`;
    }
  } catch {
    // Network or rate limit: the buttons stay as the HTML has them.
  }
}

wireDownload();

// App demo. Sample data only, nothing is saved.
const LISTS = {
  all: ["전체", "날짜와 상관없이 열려 있는 일을 모두 보여요", [["WEB-4", "로그인 오류 수정", "2일 지남"], ["WEB-2", "결제 모듈 QA", "오늘"], ["WEB-3", "디자인 리뷰 피드백 반영", "금요일"], ["ADM-7", "권한 화면 정리", "날짜 없음"]]],
  undated: ["날짜 없음", "언제 할지 아직 정하지 않은 일이에요", [["ADM-7", "권한 화면 정리", "internal-admin"], ["TK-8", "읽을 글 정리", "개인"]]],
  held: ["보류함", "잠시 멈춰 둔 일이에요", [["WEB-9", "다국어 지원 검토", "답변 대기"]]],
  routine: ["루틴", "정해진 날마다 다시 생기는 일이에요", [["TK-5", "주간 회고 작성", "매주"], ["TK-2", "주간 계획 세우기", "매주"]]],
};
const EXTRA = [["WEB-5", "배너 문구 수정"], ["WEB-6", "PR 리뷰 반영"], ["TK-6", "내일 계획 미리 적기"]];

const $ = (id) => document.getElementById(id);
const today = $("pane-today");
const nav = document.querySelectorAll(".side button");

function el(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function showPane(name, list) {
  if (list) {
    const [title, sub, rows] = LISTS[list];
    $("listTitle").textContent = title;
    $("listSub").textContent = sub;
    $("listRows").replaceChildren(...rows.map(([key, label, note]) => {
      const row = el("div", "task");
      row.append(el("span", "key", key), el("span", "name", label), el("span", "meta", note));
      return row;
    }));
  }
  for (const pane of document.querySelectorAll(".pane")) pane.classList.toggle("on", pane.id === `pane-${name}`);
  for (const b of nav) {
    if (b.dataset.pane === name && b.dataset.list === list) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  }
}

function recount() {
  const total = today.querySelectorAll(".task").length;
  const done = today.querySelectorAll(".task.done").length;
  $("doneNum").textContent = done;
  $("totalNum").textContent = total;
  $("sideCount").textContent = total;
  $("journalDone").textContent = `${done}/${total}`;
  $("barFill").style.width = `${total ? (done / total) * 100 : 0}%`;
  for (const group of today.querySelectorAll(".group")) group.hidden = !group.querySelector(".task");
}

function addDropButton(task) {
  const drop = el("button", "drop", "오늘에서 빼기");
  drop.type = "button";
  drop.setAttribute("aria-label", `${task.querySelector(".name").textContent} 오늘에서 빼기`);
  task.append(drop);
}

for (const b of nav) b.addEventListener("click", () => showPane(b.dataset.pane, b.dataset.list));
$("inboxBanner").addEventListener("click", () => showPane("inbox"));
today.querySelectorAll(".task").forEach(addDropButton);

today.addEventListener("click", (event) => {
  const task = event.target.closest(".task");
  if (!task) return;
  if (event.target.closest(".check")) {
    const done = task.classList.toggle("done");
    task.classList.toggle("pop", done);
    task.querySelector(".check").setAttribute("aria-pressed", done);
  } else if (event.target.closest(".drop")) {
    task.remove();
    $("editBtn").focus();
  } else return;
  recount();
});

$("editBtn").addEventListener("click", () => {
  const editing = today.classList.toggle("editing");
  $("editBtn").setAttribute("aria-pressed", editing);
  $("editBtn").textContent = editing ? "수정 마치기" : "계획 수정";
});

$("addBtn").addEventListener("click", () => {
  const [key, label] = EXTRA.shift();
  const task = el("div", "task new");
  const check = el("button", "check");
  check.type = "button";
  check.setAttribute("aria-label", `${label} 완료`);
  check.setAttribute("aria-pressed", "false");
  task.append(check, el("span", "key", key), el("span", "name", label));
  addDropButton(task);
  $("addedGroup").append(task);
  if (!EXTRA.length) {
    $("addBtn").disabled = true;
    $("addBtn").textContent = "예시를 다 담았어요";
  }
  recount();
});

$("pane-inbox").addEventListener("click", (event) => {
  const choice = event.target.closest("[data-verdict]");
  if (!choice) return;
  const verdict = el("p", "verdict", choice.dataset.verdict);
  verdict.tabIndex = -1;
  choice.closest(".acts").replaceWith(verdict);
  verdict.focus();
  const left = $("pane-inbox").querySelectorAll(".acts").length;
  $("inboxCount").textContent = left || "";
  $("bannerCount").textContent = left;
  $("inboxBanner").hidden = left === 0;
});

// Motion. Decoration only: the page is complete without it.
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Background glows. Each one follows its own closed curve: a few sine waves with random phases, new on every visit.
// Whole waves per lap mean the end meets the start at the same speed, so there is no stop, jump or visible loop.
// Sampled into transform keyframes, the path runs off the main thread; vw/vh units keep it right after a resize.
function floatGlows() {
  const TAU = Math.PI * 2;
  const STEPS = 180;
  const wave = (parts, t) => parts.reduce((sum, [size, turns, phase]) => sum + size * Math.sin(TAU * turns * t + phase), 0);
  const start = Math.random() * TAU;
  document.querySelectorAll(".aurora i").forEach((glow, i, all) => {
    // Main phases are spread out, so the glows do not bunch up. The first wave outweighs the rest, so the drift stays even.
    const lead = start + (TAU * i) / all.length;
    const path = (phase) => [[34, 1, phase], [8, 2, Math.random() * TAU], [3, 3, Math.random() * TAU]];
    const x = path(lead);
    const y = path(lead + Math.PI / 2 + (Math.random() - 0.5));
    const size = [[0.1, 2, Math.random() * TAU]];
    const frames = Array.from({ length: STEPS + 1 }, (_, n) => {
      const t = n / STEPS;
      return { transform: `translate(${(50 + wave(x, t)).toFixed(3)}vw, ${(50 + wave(y, t)).toFixed(3)}vh) scale(${(1 + wave(size, t)).toFixed(4)})` };
    });
    glow.animate(frames, { duration: 76000 + Math.random() * 28000, iterations: Infinity, direction: Math.random() < 0.5 ? "normal" : "reverse" });
  });
}

if (!reduced) {
  floatGlows();

  // Second copy of the strip, so the loop has no gap.
  const strip = $("marquee");
  strip.append(...[...strip.children].map((item) => item.cloneNode(true)));

  // A viewport as tall as the page (full-page capture) leaves nothing to scroll to, so everything settles at once.
  const settleIfAllVisible = () => {
    if (innerHeight < document.documentElement.scrollHeight - 2) return;
    for (const node of document.querySelectorAll(".reveal")) node.classList.remove("reveal", "in");
  };
  addEventListener("resize", settleIfAllVisible);

  const reveal = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      target.classList.add("in");
      setTimeout(() => target.classList.remove("reveal", "in"), 2000);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  for (const node of document.querySelectorAll("section:not(.hero) h2, .sub, .compare, .lead-card, .feats article, .flow, .logo-box, .install li, .faq, .final")) {
    if (node.parentElement.closest(".logo-box, .final") || node.getBoundingClientRect().top < innerHeight) continue;
    if (node.matches(".lead-card, .feats article, .install li")) node.style.setProperty("--i", [...node.parentElement.children].indexOf(node) % 3);
    node.classList.add("reveal");
    reveal.observe(node);
  }

  const loops = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) target.classList.toggle("paused", !isIntersecting);
  });
  for (const node of document.querySelectorAll("[data-loop]")) loops.observe(node);
}

if (!reduced && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  for (const card of document.querySelectorAll(".spot")) {
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    });
  }
  // Small tilt, so the demo stays easy to click.
  const app = $("app");
  const shell = app.parentElement;
  shell.addEventListener("pointermove", (event) => {
    const box = shell.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    app.style.transform = `rotateY(${x * 2}deg) rotateX(${-y * 2}deg)`;
  });
  shell.addEventListener("pointerleave", () => { app.style.transform = ""; });
}
