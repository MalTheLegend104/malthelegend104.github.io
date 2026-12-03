// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Boot log typing effect
// const lines = [
//   "[ OK ] mounting ~/projects",
//   "[ OK ] user: MalTheLegend104",
//   "[ OK ] languages: C, C++, x86_64 asm",
//   "[ OK ] Current focus: Filesystem development",
//   "> whoami",
//   "Computer Science Student / Low Level Programmer"
// ];
const lines = [
  "Initializing...",
  "[ OK ] Projects loaded",
  "[ OK ] About loaded",
  "[ OK ] Contact loaded",
  "System ready.",
  "",
  "$ "
];

const target = document.getElementById("boot-log");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function renderStatic() {
  target.textContent = lines.join("\n");
}

const CURSOR = "█";

function render(text) {
  target.textContent = text + CURSOR;
}

function typeLines() {
  let lineIndex = 0;
  let charIndex = 0;
  let output = "";

  function step() {
  if (lineIndex >= lines.length) {
    render(output);
    return;
  }

  const currentLine = lines[lineIndex];

  if (charIndex < currentLine.length) {
    output += currentLine[charIndex++];
    render(output);
    setTimeout(step, 14);
  } else {
    lineIndex++;
    charIndex = 0;

    if (lineIndex < lines.length) {
      output += "\n";
    }

    target.textContent = output + "█";
    setTimeout(step, 220);
  }
}

  step();
}

// The boot log only exists on the home page; other pages just need the footer year.
if (target) {
  if (prefersReducedMotion) {
    renderStatic();
  } else {
    typeLines();
  }
}

// ---------------------------------------------------------
// Easter egg: Konami code (↑↑↓↓←→←→BA) or typing "rickroll"
// ---------------------------------------------------------
(function () {
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  const WORD = "rickroll";
  const VIDEO_ID = "dQw4w9WgXcQ";
  let konamiPos = 0;
  let typed = "";
  let open = false;

  function launch() {
    if (open) return;
    open = true;

    const overlay = document.createElement("div");
    overlay.className = "egg-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "Secret");
    overlay.innerHTML =
      '<div class="egg-window">' +
      '<div class="egg-bar"><span>terminal</span>' +
      '<button class="egg-close" aria-label="Close">✕</button></div>' +
      '<pre class="egg-log"></pre>' +
      '<div class="egg-video"></div>' +
      '</div>';
    document.body.appendChild(overlay);

    const log = overlay.querySelector(".egg-log");
    const video = overlay.querySelector(".egg-video");

    function close() {
      overlay.remove();
      open = false;
      document.removeEventListener("keydown", onEsc);
    }
    function onEsc(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onEsc);
    overlay.querySelector(".egg-close").addEventListener("click", close);
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });

    const script = [
      "$ cat secret.txt",
      "You found a secret.",
      "$ play secret.mp4"
    ];

    function showVideo() {
      video.innerHTML =
        '<iframe src="https://www.youtube-nocookie.com/embed/' + VIDEO_ID + '?autoplay=1&rel=0" ' +
        'title="Surprise" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>' +
        '<p class="egg-note">Press Esc to close. <a href="https://www.youtube.com/watch?v=' + VIDEO_ID +
        '" target="_blank" rel="noopener">Video not playing?</a></p>';
    }

    if (prefersReducedMotion) {
      log.textContent = script.join("\n");
      showVideo();
      return;
    }

    let i = 0;
    (function next() {
      if (!open) return;
      if (i >= script.length) { showVideo(); return; }
      log.textContent += script[i++] + "\n";
      setTimeout(next, 500);
    })();
  }

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;

    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

    konamiPos = key === KONAMI[konamiPos] ? konamiPos + 1 : (key === KONAMI[0] ? 1 : 0);
    if (konamiPos === KONAMI.length) { konamiPos = 0; launch(); return; }

    if (key.length === 1) {
      typed = (typed + key).slice(-WORD.length);
      if (typed === WORD) { typed = ""; launch(); }
    }
  });
})();
