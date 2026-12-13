// qlobal ballar
let scoreBuraxilis = 0;
let scoreBlok = 0;

// 1. TAB KEÇİDLƏRİ
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// Dəyər oxuma köməkçisi (limit daxilində)
function getVal(id, max) {
  const el = document.getElementById(id);
  let val = parseFloat(el.value) || 0;
  if (val < 0) val = 0;
  if (val > max) {
    val = max;
    el.value = max;
  }
  return val;
}

// 2. 11-Cİ SİNİF BURAXILIŞ İMTAHANI (RƏSMİ DİM DÜSTURLARI)
// Azərbaycan dili: 20 qapalı (hər biri 2.5 bal = 50), 10 açıq tapşırıq (hər biri 5 bal = 50) -> Cəmi 100
// Riyaziyyat: 13 qapalı (2.5 bal = 32.5), 5 kodlaşdırılan (2.5 bal = 12.5), 7 yazılı (hər biri maks 7.857... -> DİM rəsmi düstur: 100/32 * (q + k + 2*y))
// DİM Rəsmi düsturlar (11-ci sinif):
// Az.dili: 2.5 * (qapalı + 2 * açıq_bal) -> 2.5 * (20 + 2*10) = 100
// Riyaziyyat: (100 / 32) * (qapalı + kod + 2 * yazılı) -> (100/32) * (13 + 5 + 14) = 100
// Xarici dil: (100 / 37) * (qapalı + 2 * yazılı) -> (100/37) * (23 + 14) = 100
function calcBuraxilis11() {
  const azQ = getVal('b11-az-q', 20);
  const azA = getVal('b11-az-a', 10);
  const azScore = 2.5 * (azQ + 2 * azA);

  const riyQ = getVal('b11-riy-q', 13);
  const riyK = getVal('b11-riy-k', 5);
  const riyY = getVal('b11-riy-y', 7);
  const riyScore = (100 / 32) * (riyQ + riyK + 2 * riyY);

  const xdQ = getVal('b11-xd-q', 23);
  const xdY = getVal('b11-xd-y', 7);
  const xdScore = (100 / 37) * (xdQ + 2 * xdY);

  scoreBuraxilis = azScore + riyScore + xdScore;
  updateResultUI();
}

// 3. 9-CU SİNİF BURAXILIŞ İMTAHANI (RƏSMİ DİM DÜSTURLARI)
// Az.dili: 2.5 * (20 + 2*10) = 100
// Riyaziyyat: (100/29) * (15 + 6 + 2*4) = 100
// Xarici dil: (100/34) * (26 + 2*4) = 100
function calcBuraxilis9() {
  const azQ = getVal('b9-az-q', 20);
  const azA = getVal('b9-az-a', 10);
  const azScore = 2.5 * (azQ + 2 * azA);

  const riyQ = getVal('b9-riy-q', 15);
  const riyK = getVal('b9-riy-k', 6);
  const riyY = getVal('b9-riy-y', 4);
  const riyScore = (100 / 29) * (riyQ + riyK + 2 * riyY);

  const xdQ = getVal('b9-xd-q', 26);
  const xdY = getVal('b9-xd-y', 4);
  const xdScore = (100 / 34) * (xdQ + 2 * xdY);

  scoreBuraxilis = azScore + riyScore + xdScore;
  scoreBlok = 0; // 9-cu sinifdə blok yoxdur
  updateResultUI();
}

// 4. BLOK İMTAHANI (RƏSMİ DİM DÜSTURU)
// Hər fənn: 22 qapalı (4 səhv 1 düzü aparır), 5 kodlaşdırılan açıq, 3 ətraflı yazılı (cəmi maks 6 bal, 2-yə vurulur = 12)
// Nisbi bal = (qapalı_düz - qapalı_səhv/4) + açıq_düz + 2 * yazılı_bal (maks 39)
// Fənn balı = (100 / 39) * Nisbi_bal * Əmsal (1.5, 1.5, 1.0)
function calcSubjectBlok(prefix, coef) {
  let qd = getVal(`${prefix}-qd`, 22);
  let qs = getVal(`${prefix}-qs`, 22);
  if (qd + qs > 22) {
    qs = 22 - qd;
    document.getElementById(`${prefix}-qs`).value = qs;
  }
  const ad = getVal(`${prefix}-ad`, 5);
  const yb = getVal(`${prefix}-yb`, 6);

  let qNet = qd - qs / 4;
  if (qNet < 0) qNet = 0;

  const raw = qNet + ad + 2 * yb;
  return (100 / 39) * raw * coef;
}

function calcBlok() {
  const s1 = calcSubjectBlok('blk-1', 1.5);
  const s2 = calcSubjectBlok('blk-2', 1.5);
  const s3 = calcSubjectBlok('blk-3', 1.0);

  scoreBlok = s1 + s2 + s3;
  updateResultUI();
}

function updateBlokLabels() {
  const grp = document.getElementById('group-select').value;
  const map = {
    '1': ['Riyaziyyat', 'Fizika', 'Kimya / İnformatika'],
    '2': ['Riyaziyyat', 'Coğrafiya', 'Tarix'],
    '3': ['Azərbaycan dili', 'Tarix', 'Ədəbiyyat'],
    '4': ['Biologiya', 'Kimya', 'Fizika']
  };
  document.getElementById('sub1-name').textContent = map[grp][0];
  document.getElementById('sub2-name').textContent = map[grp][1];
  document.getElementById('sub3-name').textContent = map[grp][2];
}

function updateResultUI() {
  const total = scoreBuraxilis + scoreBlok;
  document.getElementById('res-buraxilis').textContent = scoreBuraxilis.toFixed(1);
  document.getElementById('res-blok').textContent = scoreBlok.toFixed(1);
  document.getElementById('res-total').textContent = total.toFixed(1);
}

function resetInputs(panelId) {
  document.querySelectorAll(`#${panelId} input`).forEach(inp => inp.value = 0);
  if (panelId === 'tab-blok') scoreBlok = 0;
  else scoreBuraxilis = 0;
  updateResultUI();
}

function applyScoreToFilter() {
  const total = Math.round(scoreBuraxilis + scoreBlok);
  document.getElementById('filter-score').value = total > 0 ? total : '';
  filterSpecialties();
  document.getElementById('specialties').scrollIntoView({ behavior: 'smooth' });
}

// 5. İMTAHANA QALAN VAXT (GERİ SAYIM)
function startCountdown() {
  const select = document.getElementById('exam-select');
  function tick() {
    const target = new Date(select.value).getTime();
    const now = Date.now();
    let diff = target - now;
    if (diff < 0) diff = 0;

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);

    document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
  }
  tick();
  setInterval(tick, 1000);
}

// 6. RƏSMİ DİM KEÇİD BALLARI BAZASI (Nümunə rəsmi göstəricilər)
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

function filterSpecialties() {
  const grp = document.getElementById('filter-group').value;
  const maxScore = parseFloat(document.getElementById('filter-score').value);
  const type = document.getElementById('filter-type').value;
  const query = document.getElementById('filter-search').value.toLowerCase().trim();

  const filtered = specialtiesData.filter(item => {
    if (grp !== 'all' && item.group !== grp) return false;
    if (query && !item.uni.toLowerCase().includes(query) && !item.name.toLowerCase().includes(query)) return false;

    if (!isNaN(maxScore)) {
      if (type === 'DS' && item.ds > maxScore) return false;
      if (type === 'Odenisli' && item.paid > maxScore) return false;
      if (type === 'all' && item.paid > maxScore && item.ds > maxScore) return false;
    }
    return true;
  });

  const tbody = document.getElementById('spec-tbody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:#64748b;">Seçilmiş filtrlərə uyğun ixtisas tapılmadı.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(item => `
    <tr>
      <td><strong>${item.uni}</strong></td>
      <td>${item.name}</td>
      <td>${item.group}-ci qrup</td>
      <td>${item.lang}</td>
      <td><span class="badge-paid">${item.paid.toFixed(1)}</span></td>
      <td><span class="badge-ds">${item.ds.toFixed(1)}</span></td>
    </tr>
  `).join('');
}

// Başlanğıc işəsalma
startCountdown();
filterSpecialties();
