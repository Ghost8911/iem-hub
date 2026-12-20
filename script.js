const freqs = ['20', '50', '100', '200', '500', '1k', '2k', '4k', '8k', '16k'];

const iemDb = [
  { name: 'Moondrop Blessing 3', color: '#ff4f00', fr: [3, 4, 2, 0, 0, 4, 7, 5, 3, -2] },
  { name: 'Truthear Hexa',       color: '#2563eb', fr: [2, 3, 2, 0, 0, 3, 6, 4, 2, -1] },
  { name: '7Hz Salnotes Zero',   color: '#16a34a', fr: [4, 4, 2, 0, -1, 3, 6, 5, 1, -3] },
];

const toggleBtn = document.getElementById('theme-toggle');
toggleBtn.addEventListener('click', () => {
  const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  document.body.dataset.theme = next;
  toggleBtn.textContent = next === 'dark' ? 'LIGHT' : 'DARK';
});
let active = [0];
const slotsEl = document.getElementById('iem-slots');
const addBtn = document.getElementById('add-iem-btn');

const chart = new Chart(document.getElementById('fr-chart'), {
  type: 'line',
  data: { labels: freqs, datasets: [] },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    tension: 0.35,
    scales: {
      y: { min: -6, max: 10, ticks: { stepSize: 2 } }
    }
  }
});

function render() {
  slotsEl.innerHTML = active.map((i) => `
    <div style="border:1px solid var(--line);padding:10px;display:flex;justify-content:space-between;align-items:center;">
      <span style="font-size:.85rem;">${iemDb[i].name}</span>
      <span style="width:10px;height:10px;border-radius:50%;background:${iemDb[i].color};"></span>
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
}

chart.data.datasets = active.map((i) => ({
    label: iemDb[i].name,
    data: iemDb[i].fr,
    borderColor: iemDb[i].color,
    borderWidth: 2,
    pointRadius: 2
  }));
  chart.update();
  addBtn.textContent = `+ ADD IEM (${active.length}/3)`;
}