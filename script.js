"use strict";

/* =========================================
   ABITURIYENT.AZ — SCRIPT.JS
   Mövcud index.html ilə uyğunlaşdırılıb.
   ========================================= */

let scoreBuraxilis = 0;
let scoreBlok = 0;
let countdownInterval = null;

// HTML elementini təhlükəsiz əldə et
function el(id) {
  return document.getElementById(id);
}

// Rəqəmi limitlər daxilində oxu
function getVal(id, max, allowDecimal = false) {
  const input = el(id);
  if (!input) return 0;

  let value = Number(input.value);

  if (!Number.isFinite(value) || input.value.trim() === "") {
    value = 0;
  }

  value = Math.max(0, Math.min(max, value));

  if (!allowDecimal) {
    value = Math.floor(value);
  }

  input.value = value;
  return value;
}

// Nəticə rəqəmini göstər
function formatScore(value) {
  return (Math.max(0, value)).toFixed(1);
}

// =========================================
// 1. TAB SİSTEMİ
// =========================================

function activateTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach(button => {
    const active = button.dataset.tab === tabName;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll(".tab-panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === "tab-" + tabName);
  });
}

document.querySelectorAll(".tab-btn").forEach(button => {
  button.addEventListener("click", () => {
    activateTab(button.dataset.tab);
  });
});

// =========================================
// 2. 11-Cİ SİNİF BURAXILIŞ
// Mövcud layihədəki düsturlar saxlanılıb.
// =========================================

function calcBuraxilis11() {
  const azQ = getVal("b11-az-q", 20);
  const azA = getVal("b11-az-a", 10, true);
  const azScore = 2.5 * (azQ + 2 * azA);

  const riyQ = getVal("b11-riy-q", 13);
  const riyK = getVal("b11-riy-k", 5);
  const riyY = getVal("b11-riy-y", 7, true);
  const riyScore = (100 / 32) * (riyQ + riyK + 2 * riyY);

  const xdQ = getVal("b11-xd-q", 23);
  const xdY = getVal("b11-xd-y", 7, true);
  const xdScore = (100 / 37) * (xdQ + 2 * xdY);

  scoreBuraxilis = azScore + riyScore + xdScore;
  updateResultUI();
}

// =========================================
// 3. 9-CU SİNİF BURAXILIŞ
// Mövcud layihədəki düsturlar saxlanılıb.
// =========================================

function calcBuraxilis9() {
  const azQ = getVal("b9-az-q", 20);
  const azA = getVal("b9-az-a", 10, true);
  const azScore = 2.5 * (azQ + 2 * azA);

  const riyQ = getVal("b9-riy-q", 15);
  const riyK = getVal("b9-riy-k", 6);
  const riyY = getVal("b9-riy-y", 4, true);
  const riyScore = (100 / 29) * (riyQ + riyK + 2 * riyY);

  const xdQ = getVal("b9-xd-q", 26);
  const xdY = getVal("b9-xd-y", 4, true);
  const xdScore = (100 / 34) * (xdQ + 2 * xdY);

  scoreBuraxilis = azScore + riyScore + xdScore;
  scoreBlok = 0;

  updateResultUI();
}

// =========================================
// 4. BLOK İMTAHANI
// =========================================

function calcSubjectBlok(prefix, coef) {
  const qdInput = el(`${prefix}-qd`);
  const qsInput = el(`${prefix}-qs`);

  let qd = getVal(`${prefix}-qd`, 22);
  let qs = getVal(`${prefix}-qs`, 22);

  // Doğru və səhv cavabların cəmi 22-ni keçməsin
  if (qd + qs > 22) {
    qs = Math.max(0, 22 - qd);
    if (qsInput) qsInput.value = qs;
  }

  const ad = getVal(`${prefix}-ad`, 5);
  const yb = getVal(`${prefix}-yb`, 6, true);

  let qNet = qd - qs / 4;
  qNet = Math.max(0, qNet);

  const raw = qNet + ad + 2 * yb;

  return (100 / 39) * raw * coef;
}

function calcBlok() {
  const s1 = calcSubjectBlok("blk-1", 1.5);
  const s2 = calcSubjectBlok("blk-2", 1.5);
  const s3 = calcSubjectBlok("blk-3", 1.0);

  scoreBlok = s1 + s2 + s3;
  updateResultUI();
}

// =========================================
// 5. QRUPA GÖRƏ FƏNN ADLARI
// =========================================

function updateBlokLabels() {
  const groupSelect = el("group-select");
  if (!groupSelect) return;

  const group = groupSelect.value;

  const subjects = {
    "1": ["Riyaziyyat", "Fizika", "Kimya / İnformatika"],
    "2": ["Riyaziyyat", "Coğrafiya", "Tarix"],
    "3": ["Azərbaycan dili", "Tarix", "Ədəbiyyat"],
    "4": ["Biologiya", "Kimya", "Fizika"]
  };

  const selected = subjects[group] || subjects["1"];

  ["sub1-name", "sub2-name", "sub3-name"].forEach((id, index) => {
    if (el(id)) {
      el(id).textContent = selected[index];
    }
  });
}

// =========================================
// 6. NƏTİCƏ PANELİ
// =========================================

function updateResultUI() {
  const total = scoreBuraxilis + scoreBlok;

  if (el("res-buraxilis")) {
    el("res-buraxilis").textContent = formatScore(scoreBuraxilis);
  }

  if (el("res-blok")) {
    el("res-blok").textContent = formatScore(scoreBlok);
  }

  if (el("res-total")) {
    el("res-total").textContent = formatScore(total);
  }
}

// =========================================
// 7. KALKULYATORU SIFIRLAMA
// =========================================

function resetInputs(panelId) {
  const panel = el(panelId);
  if (!panel) return;

  panel.querySelectorAll("input[type='number']").forEach(input => {
    input.value = 0;
  });

  if (panelId === "tab-blok") {
    scoreBlok = 0;
  } else {
    scoreBuraxilis = 0;
  }

  updateResultUI();
}

// =========================================
// 8. NƏTİCƏNİ İXTİSAS FİLTRİNƏ KÖÇÜRMƏ
// =========================================

function applyScoreToFilter() {
  const total = Math.round(scoreBuraxilis + scoreBlok);
  const filter = el("filter-score");

  if (filter) {
    filter.value = total > 0 ? total : "";
    filterSpecialties();
  }

  const section = el("specialties");

  if (section) {
    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}

// =========================================
// 9. İMTAHANA GERİ SAYIM
// =========================================

function startCountdown() {
  const select = el("exam-select");

  if (!select) return;

  function tick() {
    const target = new Date(select.value).getTime();
    const now = Date.now();

    if (!Number.isFinite(target)) return;

    const diff = Math.max(0, target - now);

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff / 3600000) % 24);
    const minutes = Math.floor((diff / 60000) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (el("cd-days")) el("cd-days").textContent = String(days).padStart(2, "0");
    if (el("cd-hours")) el("cd-hours").textContent = String(hours).padStart(2, "0");
    if (el("cd-mins")) el("cd-mins").textContent = String(minutes).padStart(2, "0");
    if (el("cd-secs")) el("cd-secs").textContent = String(seconds).padStart(2, "0");
  }

  if (countdownInterval) {
    clearInterval(countdownInterval);
  }

  tick();
  countdownInterval = setInterval(tick, 1000);

  select.addEventListener("change", tick);
}

// =========================================
// 10. İXTİSASLAR BAZASI
// Mövcud nümunə məlumatları saxlanılıb.
// Rəsmi və tam baza kimi qəbul edilməməlidir.
// =========================================

const specialtiesData = [
  { uni: "Bakı Ali Neft Məktəbi (BANM)", name: "İnformasiya təhlükəsizliyi", group: "1", lang: "İngilis", paid: 662.4, ds: 662.4 },
  { uni: "Bakı Ali Neft Məktəbi (BANM)", name: "Kompüter mühəndisliyi", group: "1", lang: "İngilis", paid: 648.1, ds: 648.1 },
  { uni: "ADA Universiteti", name: "Kompüter elmləri", group: "1", lang: "İngilis", paid: 615.0, ds: 641.2 },
  { uni: "Azərbaycan Dövlət Neft və Sənaye Universiteti (ADNSU)", name: "İnformasiya texnologiyaları", group: "1", lang: "İngilis", paid: 545.2, ds: 578.6 },
  { uni: "Azərbaycan Dövlət Neft və Sənaye Universiteti (ADNSU)", name: "İnformasiya texnologiyaları", group: "1", lang: "Azərbaycan", paid: 492.0, ds: 534.5 },
  { uni: "Azərbaycan Texniki Universiteti (AzTU)", name: "Kompüter mühəndisliyi", group: "1", lang: "Azərbaycan", paid: 438.5, ds: 498.2 },
  { uni: "Bakı Dövlət Universiteti (BDU)", name: "Kompüter elmləri", group: "1", lang: "Azərbaycan", paid: 465.0, ds: 521.4 },
  { uni: "Azərbaycan Dövlət İqtisad Universiteti (UNEC)", name: "Maliyyə", group: "2", lang: "İngilis", paid: 572.3, ds: 594.8 },
  { uni: "Azərbaycan Dövlət İqtisad Universiteti (UNEC)", name: "İqtisadiyyat", group: "2", lang: "Azərbaycan", paid: 445.0, ds: 496.5 },
  { uni: "Bakı Dövlət Universiteti (BDU)", name: "Beynəlxalq münasibətlər", group: "2", lang: "Azərbaycan", paid: 412.6, ds: 478.0 },
  { uni: "Bakı Dövlət Universiteti (BDU)", name: "Hüquqşünaslıq", group: "3", lang: "Azərbaycan", paid: 568.4, ds: 604.2 },
  { uni: "Dövlət İdarəçilik Akademiyası (DİA)", name: "Hüquqşünaslıq", group: "3", lang: "Azərbaycan", paid: 589.0, ds: 618.5 },
  { uni: "Azərbaycan Dillər Universiteti (ADU)", name: "Tərcümə (İngilis dili)", group: "3", lang: "Azərbaycan", paid: 452.1, ds: 510.3 },
  { uni: "Azərbaycan Tibb Universiteti (ATU)", name: "Tibb", group: "4", lang: "Azərbaycan", paid: 582.5, ds: 614.0 },
  { uni: "Azərbaycan Tibb Universiteti (ATU)", name: "Stomatologiya", group: "4", lang: "Azərbaycan", paid: 548.0, ds: 589.6 },
  { uni: "Bakı Dövlət Universiteti (BDU)", name: "Psixologiya", group: "4", lang: "Azərbaycan", paid: 428.4, ds: 486.2 }
];

// =========================================
// 11. İXTİSASLARI FİLTRƏLƏMƏ
// =========================================

function filterSpecialties() {
  const tbody = el("spec-tbody");
  if (!tbody) return;

  const group = el("filter-group")?.value || "all";
  const scoreValue = el("filter-score")?.value ?? "";
  const type = el("filter-type")?.value || "all";
  const query = (el("filter-search")?.value || "")
    .toLocaleLowerCase("az")
    .trim();

  const maxScore = scoreValue.trim() === ""
    ? NaN
    : Number(scoreValue);

  const filtered = specialtiesData.filter(item => {
    if (group !== "all" && item.group !== group) {
      return false;
    }

    const searchText = `${item.uni} ${item.name} ${item.lang}`
      .toLocaleLowerCase("az");

    if (query && !searchText.includes(query)) {
      return false;
    }

    if (Number.isFinite(maxScore)) {
      if (type === "DS" && item.ds > maxScore) return false;
      if (type === "Odenisli" && item.paid > maxScore) return false;

      if (
        type === "all" &&
        item.paid > maxScore &&
        item.ds > maxScore
      ) {
        return false;
      }
    }

    return true;
  });

  tbody.replaceChildren();

  if (filtered.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 6;
    cell.textContent = "Seçilmiş filtrlərə uyğun ixtisas tapılmadı.";
    cell.style.textAlign = "center";
    cell.style.padding = "24px";

    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  filtered.forEach(item => {
    const row = document.createElement("tr");

    const values = [
      item.uni,
      item.name,
      `${item.group}-ci qrup`,
      item.lang,
      item.paid.toFixed(1),
      item.ds.toFixed(1)
    ];

    values.forEach((value, index) => {
      const cell = document.createElement("td");
      cell.textContent = value;

      if (index === 0) {
        const strong = document.createElement("strong");
        strong.textContent = value;
        cell.replaceChildren(strong);
      }

      if (index === 4 || index === 5) {
        const span = document.createElement("span");
        span.className = index === 4 ? "badge-paid" : "badge-ds";
        span.textContent = value;
        cell.replaceChildren(span);
      }

      row.appendChild(cell);
    });

    tbody.appendChild(row);
  });
}

// =========================================
// 12. INPUT YOXLAMASI
// =========================================

document.querySelectorAll("input[type='number']").forEach(input => {
  input.addEventListener("change", () => {
    const min = Number(input.min || 0);
    const max = Number(input.max || Infinity);
    let value = Number(input.value);

    if (!Number.isFinite(value)) value = min;

    value = Math.max(min, Math.min(max, value));
    input.value = value;
  });
});

// =========================================
// 13. BAŞLANĞIC İŞƏSALMA
// =========================================

document.addEventListener("DOMContentLoaded", () => {
  updateBlokLabels();
  updateResultUI();
  startCountdown();
  filterSpecialties();

  console.log("Abituriyent.az sistemi uğurla başladıldı.");
});

/* =====================================
   ABITURIYENT.AZ — ONLAYN SINAQ SİSTEMİ
   ===================================== */

const quizQuestions = {
  math: [
    {
      q: "2x + 5 = 17 tənliyində x neçədir?",
      a: ["5", "6", "7", "8"],
      correct: 1
    },
    {
      q: "Üçbucağın iki bucağı 50° və 60°-dirsə, üçüncü bucaq neçədir?",
      a: ["60°", "70°", "80°", "90°"],
      correct: 1
    },
    {
      q: "3/4 + 1/4 neçə edir?",
      a: ["1/2", "1", "3/8", "2"],
      correct: 1
    },
    {
      q: "5² - 3² ifadəsinin qiyməti neçədir?",
      a: ["12", "14", "16", "18"],
      correct: 2
    },
    {
      q: "Avtomobil 2 saata 120 km yol gedir. Sürəti neçə km/saatdır?",
      a: ["40", "50", "60", "70"],
      correct: 2
    }
  ],

  az: [
    {
      q: "Hansı söz isimdir?",
      a: ["Gözəl", "Kitab", "Qaçmaq", "Sürətlə"],
      correct: 1
    },
    {
      q: "Hansı söz sifətdir?",
      a: ["Məktəb", "Oxumaq", "Ağıllı", "Dünən"],
      correct: 2
    },
    {
      q: "Azərbaycan dilində neçə sait səs var?",
      a: ["8", "9", "10", "11"],
      correct: 1
    },
    {
      q: "Hansı söz mürəkkəb sözdür?",
      a: ["Dəftər", "Ayaqqabı", "Qələm", "Su"],
      correct: 1
    },
    {
      q: "Hansı cümlə sual cümləsidir?",
      a: [
        "Mən məktəbə gedirəm.",
        "Bu gün hava gözəldir.",
        "Sən dərsini hazırladınmı?",
        "Kitabı oxu."
      ],
      correct: 2
    }
  ],

  english: [
    {
      q: "She ___ to school every day.",
      a: ["go", "going", "goes", "gone"],
      correct: 2
    },
    {
      q: "What is the past form of 'go'?",
      a: ["Goed", "Went", "Gone", "Going"],
      correct: 1
    },
    {
      q: "What is the opposite of 'hot'?",
      a: ["Warm", "Cold", "Big", "Fast"],
      correct: 1
    },
    {
      q: "I have lived here ___ 2020.",
      a: ["for", "at", "since", "on"],
      correct: 2
    },
    {
      q: "What is the plural of 'child'?",
      a: ["Childs", "Childes", "Children", "Childrens"],
      correct: 2
    }
  ]
};

let quizList = [];
let quizIndex = 0;
let quizAnswers = [];
let quizSelected = null;

function quizStart() {
  const subject = document.getElementById("quiz-subject").value;

  quizList = quizQuestions[subject].slice();
  quizIndex = 0;
  quizAnswers = [];
  quizSelected = null;

  document.getElementById("quiz-start").hidden = true;
  document.getElementById("quiz-result").hidden = true;
  document.getElementById("quiz-area").hidden = false;

  quizRenderQuestion();
}

function quizRenderQuestion() {
  const question = quizList[quizIndex];

  document.getElementById("quiz-progress").textContent =
    `Sual ${quizIndex + 1} / ${quizList.length}`;

  document.getElementById("quiz-score-live").textContent =
    `${quizAnswers.filter((answer, index) =>
      answer === quizList[index].correct
    ).length} düzgün`;

  document.getElementById("quiz-progress-bar").style.width =
    `${((quizIndex + 1) / quizList.length) * 100}%`;

  document.getElementById("quiz-question").textContent = question.q;

  const options = document.getElementById("quiz-options");
  options.replaceChildren();

  quizSelected = null;

  question.a.forEach((answer, index) => {
    const label = document.createElement("label");
    label.className = "quiz-option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "quiz-answer";
    radio.value = index;

    const text = document.createElement("span");
    text.textContent = `${String.fromCharCode(65 + index)}. ${answer}`;

    radio.addEventListener("change", () => {
      quizSelected = index;

      options.querySelectorAll(".quiz-option").forEach(item => {
        item.classList.remove("selected");
      });

      label.classList.add("selected");
      document.getElementById("quiz-next-btn").disabled = false;
    });

    label.append(radio, text);
    options.appendChild(label);
  });

  const nextButton = document.getElementById("quiz-next-btn");
  nextButton.disabled = true;

  nextButton.textContent =
    quizIndex === quizList.length - 1
      ? "Nəticəni göstər"
      : "Növbəti sual";
}

function quizNext() {
  if (quizSelected === null) return;

  quizAnswers[quizIndex] = quizSelected;

  if (quizIndex < quizList.length - 1) {
    quizIndex++;
    quizRenderQuestion();
  } else {
    quizFinish();
  }
}

function quizFinish() {
  const correct = quizAnswers.filter(
    (answer, index) => answer === quizList[index].correct
  ).length;

  const wrong = quizList.length - correct;
  const percent = Math.round((correct / quizList.length) * 100);

  document.getElementById("quiz-area").hidden = true;
  document.getElementById("quiz-result").hidden = false;

  document.getElementById("quiz-final-score").textContent =
    `${correct} / ${quizList.length}`;

  let message = "";

  if (percent === 100) {
    message = "Möhtəşəm! Bütün sualları düzgün cavablandırdın! 🏆";
  } else if (percent >= 60) {
    message = "Yaxşı nəticə! Bir az da çalış və daha yüksək nəticə qazan.";
  } else {
    message = "Narahat olma! Mövzuları təkrar et və yenidən sına.";
  }

  document.getElementById("quiz-message").textContent =
    `${message} Düzgün: ${correct}, səhv: ${wrong}. Nəticə: ${percent}%.`;
}

function quizRetry() {
  document.getElementById("quiz-result").hidden = true;
  document.getElementById("quiz-start").hidden = false;
}

document.addEventListener("DOMContentLoaded", () => {
  const start = document.getElementById("quiz-start-btn");
  const next = document.getElementById("quiz-next-btn");
  const retry = document.getElementById("quiz-retry-btn");

  if (start) start.addEventListener("click", quizStart);
  if (next) next.addEventListener("click", quizNext);
  if (retry) retry.addEventListener("click", quizRetry);
});

/* ==================================
   ABITURIYENT.AZ - AI MUELLIM
================================== */

(() => {
  const form = document.getElementById("ai-form");
  const questionInput = document.getElementById("ai-question");
  const sendButton = document.getElementById("ai-send-btn");
  const chat = document.getElementById("ai-chat");
  const subjectSelect = document.getElementById("ai-subject");

  if (!form || !questionInput || !sendButton || !chat) return;

  let history = [];
  let busy = false;

  function addMessage(text, role) {
    const wrapper = document.createElement("div");
    wrapper.className = `ai-chat-message ${role}`;

    if (role === "assistant") {
      const avatar = document.createElement("div");
      avatar.className = "ai-avatar";
      avatar.textContent = "AI";
      wrapper.appendChild(avatar);
    }

    const bubble = document.createElement("div");
    bubble.className = "ai-message";
    bubble.textContent = text;

    wrapper.appendChild(bubble);
    chat.appendChild(wrapper);
    chat.scrollTop = chat.scrollHeight;

    return wrapper;
  }

  async function askTeacher(question) {
    if (busy) return;

    busy = true;
    sendButton.disabled = true;
    sendButton.textContent = "Gözlə...";

    addMessage(question, "user");

    const typing = document.createElement("div");
    typing.className = "ai-typing";
    typing.textContent = "AI müəllim cavab hazırlayır...";
    chat.appendChild(typing);
    chat.scrollTop = chat.scrollHeight;

    const subject = subjectSelect.value;

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          subject,
          question,
          history: history.slice(-8)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Cavab almaq mümkün olmadı.");
      }

      if (!data.answer) {
        throw new Error("AI boş cavab qaytardı.");
      }

      history.push(
        { role: "user", content: question },
        { role: "assistant", content: data.answer }
      );

      addMessage(data.answer, "assistant");
    } catch (error) {
      addMessage(
        "Xəta baş verdi: " + error.message +
        "\nBir az sonra yenidən yoxla.",
        "assistant"
      );
    } finally {
      typing.remove();
      busy = false;
      sendButton.disabled = false;
      sendButton.textContent = "Göndər ➤";
      questionInput.focus();
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const question = questionInput.value.trim();

    if (!question || busy) return;

    questionInput.value = "";
    askTeacher(question);
  });

  document.querySelectorAll(".ai-chip").forEach(button => {
    button.addEventListener("click", () => {
      questionInput.value = button.dataset.prompt || "";
      form.requestSubmit();
    });
  });
})();



