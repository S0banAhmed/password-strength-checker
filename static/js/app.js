const input = document.getElementById("password");
const form = document.getElementById("strength-form");
const toggle = document.getElementById("toggle");
const meterBar = document.getElementById("meter-bar");
const dot = document.getElementById("dot");
const verdictText = document.getElementById("verdict-text");
const confidence = document.getElementById("confidence");
const rules = document.querySelectorAll("#rules span");

const CLASSES = ["weak", "medium", "strong"];
const NAMES = ["Weak", "Medium", "Strong"];

let timer = null;

function updateLocalRules(pw) {
  const checks = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    digit: /[0-9]/.test(pw),
    special: /[^A-Za-z0-9]/.test(pw),
  };
  rules.forEach((el) => {
    el.classList.toggle("ok", checks[el.dataset.rule]);
  });
}

function renderResult(data) {
  const cls = CLASSES[data.strength];
  meterBar.className = "meter-bar " + cls;
  dot.className = "dot " + cls;
  verdictText.textContent = "Password is " + NAMES[data.strength];
  confidence.textContent =
    "Model confidence: " + data.confidence + "%  |  " +
    Object.entries(data.probabilities)
      .map(([k, v]) => `${k} ${v}%`)
      .join(" · ");
}

async function checkStrength(pw) {
  if (!pw) {
    meterBar.className = "meter-bar";
    dot.className = "dot";
    verdictText.textContent = "Start typing to check strength";
    confidence.textContent = "";
    return;
  }
  try {
    const res = await fetch("/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    const data = await res.json();
    if (res.ok) renderResult(data);
  } catch (err) {
    confidence.textContent = "Error contacting the model server.";
  }
}

input.addEventListener("input", () => {
  updateLocalRules(input.value);
  clearTimeout(timer);
  timer = setTimeout(() => checkStrength(input.value), 300);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  checkStrength(input.value);
});

toggle.addEventListener("click", () => {
  const hidden = input.type === "password";
  input.type = hidden ? "text" : "password";
  toggle.textContent = hidden ? "Hide" : "Show";
});
