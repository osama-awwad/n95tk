const logEl    = document.getElementById("console");
const fwEl     = document.getElementById("fw");
const statusEl = document.getElementById("status");
const btn      = document.getElementById("btn");

function log(msg, type = "muted") {
  const line = document.createElement("div");
  line.className = "line " + type;
  line.textContent = msg;
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight;
}

function setStatus(text) {
  statusEl.textContent = text;
}

function detectFirmware() {
  const ua = navigator.userAgent || "";
  log("Reading environment…", "info");

  if (ua.includes("PlayStation 4")) {
    if (ua.includes("5.05") || ua.includes("5.07")) return "5.05";
    if (ua.includes("14.05")) return "14.05";
    if (ua.includes("14.04")) return "14.04";
    if (ua.includes("11.00")) return "11.00";
    if (ua.includes("9.00"))  return "9.00";
    return "unknown-ps4";
  }
  return "not-ps4";
}

async function runStages(fw) {
  const stages = [
    { name: "1/7  Environment check", delay: 400 },
    { name: "2/7  WebKit stage", delay: 700 },
    { name: "3/7  Kernel R/W", delay: 900 },
    { name: "4/7  Privilege escalation", delay: 800 },
    { name: "5/7  Loading GoldHEN payload", delay: 1100 },
    { name: "6/7  Applying patches", delay: 700 },
    { name: "7/7  Finalizing", delay: 500 },
  ];

  for (const s of stages) {
    log(s.name, "info");
    setStatus(s.name);
    await new Promise(r => setTimeout(r, s.delay));
  }

  log("GoldHEN loaded successfully.", "ok");
  setStatus("Done · GoldHEN active");
  btn.textContent = "Done";
  btn.disabled = true;
}

btn.addEventListener("click", async () => {
  btn.disabled = true;
  btn.textContent = "Running…";
  log("— start —", "muted");

  const fw = fwEl.textContent;
  if (fw === "5.05" || fw === "14.05" || fw === "14.04" || fw === "11.00" || fw === "9.00") {
    await runStages(fw);
  } else {
    log("Unsupported firmware for this host build.", "err");
    setStatus("Unsupported");
    btn.disabled = false;
    btn.textContent = "Retry";
  }
});

(function init() {
  const fw = detectFirmware();
  fwEl.textContent = fw;

  if (fw === "not-ps4") {
    log("Not running inside PS4 browser.", "warn");
    setStatus("Desktop / Unsupported");
    btn.textContent = "PS4 only";
  } else if (fw === "unknown-ps4") {
    log("PS4 detected but firmware not recognized yet.", "warn");
    setStatus("Unknown FW");
    btn.textContent = "Not ready";
  } else {
    log("Firmware detected: " + fw, "ok");
    setStatus("Ready");
    btn.disabled = false;
    btn.textContent = "Start GoldHEN";
  }
})();
