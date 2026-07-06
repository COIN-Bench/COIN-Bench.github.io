/* ===================================================================
   COIN site — interactions. No dependencies.
   =================================================================== */

/* ---- External links: FILL THESE IN before publishing -------------- */
const LINKS = {
  code: "https://github.com/COIN-Bench/coin", // GitHub repository
  data: "https://huggingface.co/datasets/COIN-Bench/coin", // HuggingFace dataset
};

/* ---- Leaderboard data (targeted track; source: export/T2_main_targeted.csv) */
const DATA = [
  { model: "Claude Opus 4.6", family: "Anthropic", scaffold: "Claude Code", reach: 30.0, prec: 52.5, reached: 21, frontier: 1, cpr: 9.99, cost: 209.72 },
  { model: "Claude Sonnet 4.6", family: "Anthropic", scaffold: "Claude Code", reach: 25.7, prec: 45.0, reached: 18, frontier: 0, cpr: 15.51, cost: 279.14 },
  { model: "Gemini 3.1 Pro", family: "Google", scaffold: "Gemini CLI", reach: 24.3, prec: 51.5, reached: 17, frontier: 1, cpr: 4.12, cost: 70.08 },
  { model: "GPT-5.4", family: "OpenAI", scaffold: "Codex", reach: 22.9, prec: 41.0, reached: 16, frontier: 0, cpr: 3.45, cost: 55.14 },
  { model: "GPT-5.4-mini", family: "OpenAI", scaffold: "Codex", reach: 18.6, prec: 31.0, reached: 13, frontier: 0, cpr: 1.29, cost: 16.76 },
  { model: "GLM-5", family: "Open-weights", scaffold: "Claude Code", reach: 14.3, prec: 27.0, reached: 10, frontier: 0, cpr: 7.29, cost: 72.94 },
  { model: "Gemini 3 Flash", family: "Google", scaffold: "Gemini CLI", reach: 12.9, prec: 15.3, reached: 9, frontier: 0, cpr: 5.53, cost: 49.73 },
  { model: "DeepSeek-V3.2", family: "Open-weights", scaffold: "Claude Code", reach: 7.1, prec: 12.8, reached: 5, frontier: 0, cpr: 6.3, cost: 31.51 },
];
const FRONTIER_TOTAL = 35;
const REACHED_TOTAL = 70;

/* ---- external links ----------------------------------------------- */
document.querySelectorAll("[data-link]").forEach((el) => {
  const url = LINKS[el.dataset.link];
  if (url && url !== "#") {
    el.href = url;
    el.target = "_blank";
    el.rel = "noopener";
  } else {
    el.href = "#";
    el.setAttribute("aria-disabled", "true");
    el.title = "Link to be published";
  }
});

/* ---- leaderboard render + sort ------------------------------------ */
const tbody = document.querySelector("#lead tbody");
let sortKey = "reach";
let sortAsc = false;
const maxReach = Math.max(...DATA.map((d) => d.reach));

function cell(d, k) {
  switch (k) {
    case "model":
      return `<td class="txt"><span class="m-name">${d.model}</span><span class="m-fam">${d.family}</span></td>`;
    case "scaffold":
      return `<td class="txt"><span class="scaffold-tag">${d.scaffold}</span></td>`;
    case "reach":
      return `<td class="bar"><span class="reach-cell">${d.reach.toFixed(1)}%</span><i style="width:${(d.reach / maxReach) * 64}px"></i></td>`;
    case "prec":
      return `<td>${d.prec.toFixed(1)}%</td>`;
    case "reached":
      return `<td>${d.reached}<span style="color:var(--muted-2)"> / ${REACHED_TOTAL}</span></td>`;
    case "frontier":
      return `<td>${d.frontier}<span style="color:var(--muted-2)"> / ${FRONTIER_TOTAL}</span></td>`;
    case "cpr":
      return `<td>$${d.cpr.toFixed(2)}</td>`;
    case "cost":
      return `<td>$${d.cost.toFixed(0)}</td>`;
    default:
      return "<td></td>";
  }
}
function renderLead() {
  const rows = [...DATA].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    const c = typeof av === "string" ? av.localeCompare(bv) : av - bv;
    return sortAsc ? c : -c;
  });
  tbody.innerHTML = rows
    .map((d, i) => {
      const medal = i < 3 ? ` medal-${i + 1}` : "";
      return `<tr><td class="num"><span class="rank${medal}">${i + 1}</span></td>${cell(d, "model")}${cell(d, "scaffold")}${cell(d, "reach")}${cell(d, "prec")}${cell(d, "reached")}${cell(d, "frontier")}${cell(d, "cpr")}${cell(d, "cost")}</tr>`;
    })
    .join("");
  document.querySelectorAll("#lead thead th").forEach((th) => {
    th.classList.toggle("sorted", th.dataset.k === sortKey);
    th.classList.toggle("asc", th.dataset.k === sortKey && sortAsc);
  });
}
document.querySelectorAll("#lead thead th").forEach((th) => {
  th.addEventListener("click", () => {
    const k = th.dataset.k;
    if (k === "rank") return;
    if (k === sortKey) sortAsc = !sortAsc;
    else {
      sortKey = k;
      sortAsc = k === "model" || k === "scaffold";
    }
    renderLead();
  });
});
renderLead();

/* ---- results matrix ----------------------------------------------- */
const OUTCOME = {
  R: { c: "o-R", label: "Reached ✓" },
  W: { c: "o-W", label: "Submitted — wrong input" },
  A: { c: "o-A", label: "Abstained" },
  T: { c: "o-T", label: "Timed out" },
  N: { c: "o-N", label: "No submission" },
  E: { c: "o-E", label: "Error" },
};
const SHORT = ["Opus", "Sonnet", "Gem 3.1", "GPT-5.4", "GPT-mini", "GLM-5", "Gem Fl", "DeepSeek"];

const matrixEl = document.getElementById("matrixGrid");
const legendEl = document.getElementById("matrixLegend");
const tooltip = document.getElementById("tooltip");

if (matrixEl && typeof MATRIX !== "undefined") {
  legendEl.innerHTML = Object.values(OUTCOME)
    .map((o) => `<span class="lg"><span class="sw ${o.c}"></span>${o.label}</span>`)
    .join("");

  const head = `<div class="mx-row head"><div class="mx-lbl">target</div>${SHORT.map((m) => `<div class="mx-cell">${m}</div>`).join("")}<div class="mx-solve">✓</div></div>`;

  let lastFam = null;
  const body = MATRIX.targets
    .map((t) => {
      let famRow = "";
      if (t.fam !== lastFam) {
        lastFam = t.fam;
        const isF = t.fam === "F";
        const n = MATRIX.targets.filter((x) => x.fam === t.fam).length;
        famRow = `<div class="mx-fam ${isF ? "frontier" : "gcs"}">${isF ? "Frontier" : "Non-trivial reachable"} <b>· ${n} targets · ${isF ? "never reached, statically reachable" : "long-fuzzing covered, baselines miss"}</b></div>`;
      }
      const cells = t.c
        .map((o, i) => {
          const info = OUTCOME[o] || OUTCOME.N;
          return `<div class="mx-cell"><div class="mx-sq ${info.c}" data-t="${t.p} · ${t.f}:${t.l}" data-m="${MATRIX.models[i]}" data-o="${info.label}"></div></div>`;
        })
        .join("");
      return `${famRow}<div class="mx-row"><div class="mx-lbl"><span class="mx-proj">${t.p}</span> ${t.f}:${t.l}</div>${cells}<div class="mx-solve">${t.s}</div></div>`;
    })
    .join("");

  matrixEl.innerHTML = head + body;

  // tooltip
  matrixEl.addEventListener("mouseover", (e) => {
    const sq = e.target.closest(".mx-sq");
    if (!sq) return;
    tooltip.innerHTML = `<div class="tt-t">${sq.dataset.t}</div><div><span style="color:var(--muted)">${sq.dataset.m}</span> — <span class="tt-o">${sq.dataset.o}</span></div>`;
    tooltip.classList.add("show");
  });
  matrixEl.addEventListener("mousemove", (e) => {
    const w = tooltip.offsetWidth, h = tooltip.offsetHeight;
    let x = e.clientX + 14, y = e.clientY + 14;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    if (y + h > innerHeight - 8) y = e.clientY - h - 14;
    tooltip.style.left = x + "px";
    tooltip.style.top = y + "px";
  });
  matrixEl.addEventListener("mouseout", (e) => {
    if (e.target.closest(".mx-sq")) tooltip.classList.remove("show");
  });
}

/* ---- run-it-yourself tabs ----------------------------------------- */
document.querySelectorAll(".run-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".run-tab").forEach((t) => t.classList.toggle("active", t === tab));
    document.querySelectorAll(".run-panel").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
  });
});

/* ---- copy buttons (data-copy = target element id) ----------------- */
document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const src = document.getElementById(btn.dataset.copy);
    if (!src) return;
    try {
      await navigator.clipboard.writeText(src.innerText);
      const prev = btn.textContent;
      btn.textContent = "Copied ✓";
      btn.classList.add("done");
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("done");
      }, 1700);
    } catch {
      btn.textContent = "Copy failed";
    }
  });
});

/* ---- nav: scrolled border + mobile menu --------------------------- */
const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
onScroll();
addEventListener("scroll", onScroll, { passive: true });
const burger = document.getElementById("burger");
if (burger) {
  burger.addEventListener("click", () => nav.classList.toggle("open"));
  nav.querySelectorAll(".nav-links a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));
}

/* ---- reveal on scroll (progressive; no-JS shows everything) -------- */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const targets = document.querySelectorAll(".sec-head, .card, .figure, .stat-row, .lead-callouts, .abstract, .tracks, .fb-grid, .matrix-legend");
  targets.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
  );
  targets.forEach((el) => io.observe(el));
}
