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