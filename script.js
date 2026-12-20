const freqs = ['20', '50', '100', '200', '500', '1k', '2k', '4k', '8k', '16k'];

const iemDb = [
  { name: 'Moondrop Blessing 3', color: '#ff4f00', fr: [3, 4, 2, 0, 0, 4, 7, 5, 3, -2] },
  { name: 'Truthear Hexa',       color: '#2563eb', fr: [2, 3, 2, 0, 0, 3, 6, 4, 2, -1] },
  { name: '7Hz Salnotes Zero',   color: '#16a34a', fr: [4, 4, 2, 0, -1, 3, 6, 5, 1, -3] },
  { name: 'Simgot EM6L',         color: '#a855f7', fr: [5, 5, 2, -1, 0, 3, 6, 6, 4, 0] },
  { name: 'Truthear Zero:RED',   color: '#e11d48', fr: [5, 5, 3, 0, 0, 3, 5, 4, 2, -2] },
];

const toggleBtn = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('iem-theme') || 'light';
document.body.dataset.theme = savedTheme;
toggleBtn.textContent = savedTheme === 'dark' ? 'LIGHT' : 'DARK';

toggleBtn.addEventListener('click', () => {
  const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  document.body.dataset.theme = next;
  toggleBtn.textContent = next === 'dark' ? 'LIGHT' : 'DARK';
  localStorage.setItem('iem-theme', next);
});

let active = JSON.parse(localStorage.getItem('iem-active')) || [0];
const slotsEl = document.getElementById('iem-slots');
const addBtn = document.getElementById('add-iem-btn');

const chart = new Chart(document.getElementById('fr-chart'), {
  type: 'line',
  data: { labels: freqs, datasets: [] },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    tension: 0.35,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      tooltip: {
        callbacks: {
          title: (items) => `${items[0].label} Hz`,
          label: (item) => `${item.dataset.label}: ${item.raw > 0 ? '+' : ''}${item.raw} dB`
        }
      }
    },
    scales: {
      x: {
        ticks: { callback: (_, i) => `${freqs[i]} Hz` }
      },
      y: {
        min: -6,
        max: 10,
        ticks: { stepSize: 2, callback: (v) => `${v > 0 ? '+' : ''}${v} dB` }
      }
    }
  }
});

function removeIem(idx) {
  active.splice(idx, 1);
  render();
}

function swapIem(slotIdx, newDbIdx) {
  active[slotIdx] = Number(newDbIdx);
  render();
}

function render() {
  slotsEl.innerHTML = active.map((i, idx) => `
    <div style="border:1px solid var(--line);padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
      <select onchange="swapIem(${idx}, this.value)" style="flex:1;background:transparent;color:var(--text);border:none;font-size:.85rem;outline:none;cursor:pointer;">
        ${iemDb.map((item, dbIdx) => {
          const taken = active.includes(dbIdx) && dbIdx !== i;
          return `<option value="${dbIdx}" ${dbIdx === i ? 'selected' : ''} ${taken ? 'disabled' : ''} style="background:var(--surface);color:var(--text);">${item.name}${taken ? ' (active)' : ''}</option>`;
        }).join('')}
      </select>
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="width:10px;height:10px;border-radius:50%;background:${iemDb[i].color};"></span>
        ${active.length > 1 ? `<button onclick="removeIem(${idx})" style="background:none;border:none;color:var(--muted);cursor:pointer;">×</button>` : ''}
      </div>
    </div>
  `).join('');

  chart.data.datasets = active.map((i) => ({
    label: iemDb[i].name,
    data: iemDb[i].fr,
    borderColor: iemDb[i].color,
    borderWidth: 2,
    pointRadius: 2
  }));
  chart.update();
  addBtn.textContent = `+ ADD IEM (${active.length}/3)`;
  addBtn.disabled = active.length >= 3;
  addBtn.style.opacity = active.length >= 3 ? '0.45' : '1';
  addBtn.style.cursor = active.length >= 3 ? 'not-allowed' : 'pointer';
  localStorage.setItem('iem-active', JSON.stringify(active));
}

addBtn.addEventListener('click', () => {
  const next = iemDb.findIndex((_, i) => !active.includes(i));
  if (active.length < 3 && next !== -1) {
    active.push(next);
    render();
  }
});

render();

const bgCanvas = document.getElementById('dot-bg');
const ctx = bgCanvas.getContext('2d');

function drawDots() {
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
  ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

  const isDark = document.body.dataset.theme === 'dark';
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';

  const gap = 24;
  for (let x = 0; x < bgCanvas.width; x += gap) {
    for (let y = 0; y < bgCanvas.height; y += gap) {
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

window.addEventListener('resize', drawDots);
toggleBtn.addEventListener('click', drawDots);
drawDots();

function syncChartTheme() {
  const isDark = document.body.dataset.theme === 'dark';
  const grid = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const tick = isDark ? '#a0a0a0' : '#555555';

  chart.options.scales.x.grid.color = grid;
  chart.options.scales.y.grid.color = grid;
  chart.options.scales.x.ticks.color = tick;
  chart.options.scales.y.ticks.color = tick;
  chart.options.plugins.legend.labels.color = tick;
  chart.update();
}

toggleBtn.addEventListener('click', syncChartTheme);
syncChartTheme();
const actions = document.createElement('div');
actions.style.cssText = 'display:flex;gap:8px;margin-top:12px;';

const resetBtn = document.createElement('button');
resetBtn.textContent = 'RESET';
resetBtn.style.cssText = 'flex:1;padding:8px;background:none;border:1px solid var(--line);color:var(--muted);cursor:pointer;font-size:.75rem;letter-spacing:.05em;';
resetBtn.onclick = () => {
  active = [0];
  render();
};

const exportBtn = document.createElement('button');
exportBtn.textContent = 'EXPORT PNG';
exportBtn.style.cssText = 'flex:1;padding:8px;background:none;border:1px solid var(--line);color:var(--text);cursor:pointer;font-size:.75rem;letter-spacing:.05em;';
exportBtn.onclick = () => {
  const link = document.createElement('a');
  link.download = 'iem-fr-comparison.png';
  link.href = chart.toBase64Image();
  link.click();
};

actions.append(resetBtn, exportBtn);
slotsEl.after(actions);
// TP-7 Intro Screen Logic
const tp7Overlay = document.getElementById('tp7-overlay');
const tp7Date = document.getElementById('tp7-date');
const tp7Time = document.getElementById('tp7-time');
const tp7Wheel = document.getElementById('tp7-wheel');
const tp7Play = document.getElementById('tp7-play');

function updateTp7Clock() {
  const now = new Date();
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  tp7Date.textContent = `${days[now.getDay()]} ${String(now.getDate()).padStart(2, '0')} ${months[now.getMonth()]}`;
  tp7Time.textContent = now.toTimeString().slice(0, 8);
}

updateTp7Clock();
const clockTimer = setInterval(updateTp7Clock, 1000);

tp7Play.addEventListener('click', () => {
  tp7Wheel.classList.add('fast');
  setTimeout(() => {
    tp7Overlay.classList.add('hidden');
    clearInterval(clockTimer);
  }, 550);
});