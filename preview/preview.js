const CARDS = [
  { id: 'header', title: '01 // HEADER (1280x420)' },
  { id: 'about', title: '02 // ABOUT (1280x340)' },
  { id: 'stack', title: '03 // TECH STACK (1280x340)' },
  { id: 'stats', title: '04 // GITHUB STATS (628x340)' },
  { id: 'languages', title: '05 // LANGUAGES (628x340)' },
  { id: 'streak', title: '06 // CONTRIBUTION STREAK (1280x340)' },
  { id: 'projects', title: '07 // FEATURED PROJECTS (1280x580)' },
  { id: 'links', title: '08 // SOCIAL LINKS (1280x150)' },
  { id: 'footer', title: '09 // FOOTER (1280x120)' }
];

let currentTheme = 'dark';

function cardSrc(id, theme) {
  return `/profile/cards/${id}-${theme}.svg?t=${Date.now()}`;
}

function updateImages() {
  document.documentElement.setAttribute('data-theme', currentTheme);
  document.querySelectorAll('img[data-card]').forEach((img) => {
    const id = img.getAttribute('data-card');
    img.src = cardSrc(id, currentTheme);
  });

  const inspectGrid = document.getElementById('inspectGrid');
  inspectGrid.innerHTML = CARDS.map(
    (c) => `
    <div class="inspect-item">
      <div class="inspect-meta">
        <span>${c.title}</span>
        <span>profile/cards/${c.id}-${currentTheme}.svg</span>
      </div>
      <img src="${cardSrc(c.id, currentTheme)}" alt="${c.title}" />
    </div>
  `
  ).join('');

  const themeBtn = document.getElementById('btnThemeToggle');
  themeBtn.textContent = currentTheme === 'dark' ? 'Switch to Light' : 'Switch to Dark';
}

document.getElementById('btnThemeToggle').addEventListener('click', () => {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  updateImages();
});

const readmeView = document.getElementById('readmeView');
const inspectView = document.getElementById('inspectView');
const btnViewReadme = document.getElementById('btnViewReadme');
const btnViewInspect = document.getElementById('btnViewInspect');

btnViewReadme.addEventListener('click', () => {
  readmeView.classList.remove('hidden');
  inspectView.classList.add('hidden');
  btnViewReadme.classList.add('active');
  btnViewInspect.classList.remove('active');
});

btnViewInspect.addEventListener('click', () => {
  inspectView.classList.remove('hidden');
  readmeView.classList.add('hidden');
  btnViewInspect.classList.add('active');
  btnViewReadme.classList.remove('active');
});

updateImages();
