const fbBase = "https://www." + "gstatic.com" + "/firebasejs/12.18.0/";
const { initializeApp, getApps } = await import(fbBase + "firebase-app.js");
const { getFirestore, doc, onSnapshot } = await import(fbBase + "firebase-firestore.js");

const firebaseConfig = {

            apiKey: "AIzaSyABU60kwZik2S1_8Dx7sfT6HfGBIr935Bw",

            authDomain:
                "apkcity-30fa1.firebaseapp.com",

            projectId:
                "apkcity-30fa1",

            storageBucket:
                "apkcity-30fa1.firebasestorage.app",

            messagingSenderId:
                "965202080311",

            appId:
                "1:965202080311:web:6419bf702de3dcf024c5b2"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(app);

function getPageKey() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  return path.replace(/\.html$/i, "").replace(/[^a-z0-9_-]/gi, "_") || "index";
}

function applyOverrides(data) {
  if (!data || typeof data !== "object") return;

  let styleTag = document.getElementById("fe-live-overrides-css");
  if (!styleTag) {
    styleTag = document.createElement("style");
    styleTag.id = "fe-live-overrides-css";
    document.head.appendChild(styleTag);
  }
  styleTag.textContent = data.customCss || "";

  const elements = data.elements || {};
  Object.entries(elements).forEach(([selector, cfg]) => {
    try {
      document.querySelectorAll(selector).forEach(el => {
        if (cfg.hidden === true) {
          el.style.setProperty("display", "none", "important");
        } else if (cfg.hidden === false) {
          el.style.removeProperty("display");
        }
        if (typeof cfg.text === "string") {
          const span = el.querySelector("span");
          if (span && el.children.length <= 2) span.textContent = cfg.text;
          else if (!el.children.length) el.textContent = cfg.text;
        }
        if (typeof cfg.href === "string" && el.tagName === "A") {
          el.setAttribute("href", cfg.href);
        }
      });
    } catch (_) { /* Ignore invalid selector */ }
  });
}

onSnapshot(doc(db, "site_overrides", getPageKey()), snap => {
  if (snap.exists()) applyOverrides(snap.data());
}, err => console.warn("FistEngine live overrides skipped:", err));
