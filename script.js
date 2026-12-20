const IEMS = [
  {
    id: 'moondrop-chu-2',
    name: 'Moondrop Chu II',
    imp: 18,
    sens: 119, // dB/Vrms
    fr: [3.2, 4.1, 4.8, 3.6, 1.5, 0.2, 0.0, 1.8, 4.6, 3.2, 2.0, -1.5]
  },
  {
    id: 'truthear-hex',
    name: 'Truthear Hexa',
    imp: 20.5,
    sens: 120,
    fr: [1.8, 2.4, 2.8, 1.9, 0.6, 0.0, 0.0, 2.1, 5.2, 3.8, 2.5, 0.2]
  },
  {
    id: 'senn-ie200',
    name: 'Sennheiser IE 200',
    imp: 18,
    sens: 119,
    fr: [2.5, 3.2, 3.5, 2.1, 0.4, -0.2, 0.0, 1.5, 4.0, 4.5, 3.8, 1.0]
  },
  {
    id: 'letshuoer-s12',
    name: 'Letshuoer S12 Pro',
    imp: 16,
    sens: 102, // dB/mW
    sensUnit: 'mW',
    fr: [4.0, 4.8, 4.2, 2.5, 0.8, 0.1, 0.0, 2.8, 6.0, 5.2, 4.4, 2.1]
  }
];

const FREQS = [20, 40, 80, 150, 300, 600, 1000, 2000, 4000, 8000, 12000, 20000];
const SLOT_COLORS = ['#d71921', '#ff4f00', '#00a3c4'];

let state = {
  selected: ['moondrop-chu-2', 'truthear-hex'],
  targetSpl: 110,
  norm1k: true,
  theme: 'light'
};

const $ = (id) => document.getElementById(id);
function updateClock() {
  const now = new Date();
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  const dateEl = $('tp7-oled-date');
  const timeEl = $('tp7-oled-time');
  const topDate = $('topbar-date');

  if (dateEl) {
    dateEl.textContent = `${days[now.getDay()]} ${String(now.getDate()).padStart(2, '0')} ${months[now.getMonth()]}`;
  }
  if (timeEl) {
    timeEl.textContent = now.toTimeString().slice(0, 8);
  }
  if (topDate) {
    topDate.textContent = `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  }
}
function enterApp() {
  const playKey = $('tp7-play-key');
  playKey.classList.add('is-pressed');
  setTimeout(() => {
    $('intro-overlay').classList.add('is-hidden');
    $('main-app').classList.remove('is-hidden');
    playKey.classList.remove('is-pressed');
    drawDotBg();
    renderChart();
  }, 160);
}

function replayIntro() {
  $('main-app').classList.add('is-hidden');
  $('intro-overlay').classList.remove('is-hidden');
}
function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  document.body.dataset.theme = state.theme;
  $('theme-toggle').textContent = state.theme === 'light' ? 'DARK' : 'LIGHT';
  drawDotBg();
  renderChart();
}
function drawDotBg() {
  const canvas = $('dot-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const dotColor = getComputedStyle(document.body).getPropertyValue('--dot-color').trim();
  ctx.fillStyle = dotColor;
  const step = 22;

  for (let y = step / 2; y < h; y += step) {
    for (let x = step / 2; x < w; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
function calcPower(iem, targetSpl) {
  let sensV = iem.sens;
  if (iem.sensUnit === 'mW') {
    sensV = iem.sens + 10 * Math.log10(1000 / iem.imp);
  }
  const vrms = Math.pow(10, (targetSpl - sensV) / 20);
  const mw = (vrms * vrms * 1000) / iem.imp;
  return { vrms, mw };
}
function renderSlots() {
  const wrap = $('iem-slots');
  wrap.innerHTML = '';

  state.selected.forEach((id, idx) => {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;';

    const dot = document.createElement('span');
    dot.style.cssText = `width:10px;height:10px;border-radius:50%;background:${SLOT_COLORS[idx]};flex-shrink:0;`;

    const sel = document.createElement('select');
    sel.style.cssText = 'flex:1;padding:6px 8px;border:1px solid var(--border);border-radius:6px;background:var(--card-subtle);color:var(--ink);font-family:"Space Mono",monospace;font-size:11px;';
    IEMS.forEach((iem) => {
      const opt = document.createElement('option');
      opt.value = iem.id;
      opt.textContent = `${iem.name} (${iem.imp}Ω)`;
      if (iem.id === id) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', (e) => {
      state.selected[idx] = e.target.value;
      updateAll();
    });
    row.append(dot, sel);

    if (state.selected.length > 1) {
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'pill-btn';
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        state.selected.splice(idx, 1);
        updateAll();
      });
      row.appendChild(rm);
    }

    wrap.appendChild(row);
  });

  const addBtn = $('add-iem-btn');
  addBtn.textContent = `+ ADD IEM (${state.selected.length}/3)`;
  addBtn.disabled = state.selected.length >= 3;
}
function renderDacReadout() {
  const rowsWrap = $('dac-rows');
  rowsWrap.innerHTML = '';
  let needsAmp = false;

  state.selected.forEach((id, idx) => {
    const iem = IEMS.find((x) => x.id === id);
    if (!iem) return;
    const { vrms, mw } = calcPower(iem, state.targetSpl);
    if (vrms > 1.0) needsAmp = true;

    const row = document.createElement('div');
    row.className = 'readout-row';
    row.innerHTML = `
      <span style="color:${SLOT_COLORS[idx]};font-weight:700;">${iem.name}</span>
      <span>${mw < 10 ? mw.toFixed(2) : mw.toFixed(1)}</span>
      <span>${vrms.toFixed(2)}V</span>
    `;
    rowsWrap.appendChild(row);
  });
  const badge = $('dongle-status');
  badge.className = `status-badge ${needsAmp ? 'warn' : 'ok'}`;
  badge.textContent = needsAmp ? '[!] Needs >1Vrms (Desktop/Balanced)' : '[✓] Dongle OK';
}
let frChart = null;

function renderChart() {
  const canvas = $('fr-chart');
  if (!canvas || typeof Chart === 'undefined') return;

  const styles = getComputedStyle(document.body);
  const inkMuted = styles.getPropertyValue('--ink-muted').trim();
  const gridMinor = styles.getPropertyValue('--grid-minor').trim();
  const gridMajor = styles.getPropertyValue('--grid-major').trim();

  const datasets = state.selected.map((id, idx) => {
    const iem = IEMS.find((x) => x.id === id);
    if (!iem) return null;
    const offset = state.norm1k ? iem.fr[6] : 0;
    return {
      label: iem.name,
      data: iem.fr.map((db, i) => ({ x: FREQS[i], y: db - offset })),
      borderColor: SLOT_COLORS[idx],
      backgroundColor: SLOT_COLORS[idx],
      borderWidth: 2,
      pointRadius: 2.5,
      pointHoverRadius: 5,
      tension: 0.35
    };
    }).filter(Boolean);

  if (frChart) frChart.destroy();

  frChart = new Chart(canvas, {
    type: 'line',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 250 },
      plugins: {
        legend: { display: false },
        tooltip: {
          mode: 'nearest',
          intersect: false,
          callbacks: {
            title: (items) => `${items[0].parsed.x} Hz`,
            label: (item) => `${item.dataset.label}: ${item.parsed.y >= 0 ? '+' : ''}${item.parsed.y.toFixed(1)} dB`
          }
        }
      },
      scales: {
        x: {
          type: 'logarithmic',
          min: 20,
          max: 20000,
          grid: { color: (ctx) => ([100, 1000, 10000].includes(ctx.tick?.value) ? gridMajor : gridMinor) },
          ticks: {
            color: inkMuted,
            font: { family: 'Space Mono', size: 10 },
            callback: (val) => (val >= 1000 ? `${val / 1000}k` : val)
          }
          },
        y: {
          min: -6,
          max: 10,
          grid: { color: (ctx) => (ctx.tick?.value === 0 ? gridMajor : gridMinor) },
          ticks: {
            color: inkMuted,
            font: { family: 'Space Mono', size: 10 },
            callback: (val) => `${val > 0 ? '+' : ''}${val} dB`
          }
        }
      }
    }
  });
}

function renderLegend() {
  const wrap = $('legend-chips');
  wrap.innerHTML = '';
  state.selected.forEach((id, idx) => {
    const iem = IEMS.find((x) => x.id === id);
    if (!iem) return;
    const chip = document.createElement('span');
    chip.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid var(--border);border-radius:6px;font-family:"Space Mono",monospace;font-size:10px;background:var(--card-subtle);';
    chip.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:${SLOT_COLORS[idx]};"></span>${iem.name}`;
    wrap.appendChild(chip);
  });
}

function updateAll() {
  renderSlots();
  renderDacReadout();
  renderLegend();
  renderChart();
}

document.addEventListener('DOMContentLoaded', () => {
  updateClock();
  setInterval(updateClock, 1000);
  drawDotBg();
  updateAll();

  $('tp7-play-key').addEventListener('click', enterApp);
  $('play-arrow-btn').addEventListener('click', enterApp);
  $('replay-intro-btn').addEventListener('click', replayIntro);
  $('theme-toggle').addEventListener('click', toggleTheme);

  $('add-iem-btn').addEventListener('click', () => {
    if (state.selected.length >= 3) return;
    const next = IEMS.find((x) => !state.selected.includes(x.id)) || IEMS[0];
    state.selected.push(next.id);
    updateAll();
  });

  $('target-spl').addEventListener('input', (e) => {
    state.targetSpl = Number(e.target.value);
    $('target-spl-val').textContent = `${state.targetSpl} dB SPL`;
    renderDacReadout();
  });

  $('norm-toggle').addEventListener('click', (e) => {
    state.norm1k = !state.norm1k;
    e.currentTarget.classList.toggle('active', state.norm1k);
    renderChart();
  });

  window.addEventListener('resize', drawDotBg);
});