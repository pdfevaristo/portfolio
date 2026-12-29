const $ = id => document.getElementById(id);
const root = document.documentElement, menu = $('menuBtn'), links = $('navlinks');
$('year').textContent = new Date().getFullYear();

function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => setMenu(!links.classList.contains('open'));
links.onclick = () => setMenu(false);

const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
$('themeBtn').onclick = () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('tema', root.dataset.theme); } catch (e) {}
  draw();
};

// Marca no menu a secção visível
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting)
    links.querySelectorAll('a').forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
}), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('section').forEach(s => spy.observe(s));

// Demonstração de BFS
const canvas = $('grid'), ctx = canvas.getContext('2d');
const W = 18, H = 10, GOAL = W * H - 1;
const walls = new Set([22, 40, 58, 76, 94, 101, 119, 137, 155, 173, 64, 65, 66]);
let seen = new Set(), path = new Set(), timer, painting = null;

function draw() {
  const size = canvas.clientWidth / W, ratio = devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * ratio;
  canvas.height = size * H * ratio;
  ctx.scale(ratio, ratio);
  const css = v => getComputedStyle(root).getPropertyValue(v).trim();
  for (let i = 0; i < W * H; i++) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = css('--line');
    if (walls.has(i)) ctx.fillStyle = css('--text');
    else if (path.has(i) || i === 0 || i === GOAL) ctx.fillStyle = css('--gold');
    else if (seen.has(i)) ctx.fillStyle = css('--accent');
    else ctx.globalAlpha = .55;
    ctx.fillRect(i % W * size + 1, Math.floor(i / W) * size + 1, size - 2, size - 2);
  }
}

function reset() {
  clearInterval(timer);
  seen = new Set(); path = new Set();
  $('status').textContent = '';
}

function paint(e) {
  const r = canvas.getBoundingClientRect(), size = r.width / W;
  const x = Math.floor((e.clientX - r.left) / size), y = Math.floor((e.clientY - r.top) / size);
  const i = y * W + x;
  if (x < 0 || x >= W || y < 0 || y >= H || i === 0 || i === GOAL) return;
  painting ? walls.add(i) : walls.delete(i);
  draw();
}
canvas.onpointerdown = e => {
  reset();
  const r = canvas.getBoundingClientRect(), size = r.width / W;
  painting = !walls.has(Math.floor((e.clientY - r.top) / size) * W + Math.floor((e.clientX - r.left) / size));
  canvas.setPointerCapture(e.pointerId);
  paint(e);
};
canvas.onpointermove = e => { if (painting !== null) paint(e); };
canvas.onpointerup = canvas.onpointercancel = () => painting = null;

$('run').onclick = () => {
  reset();
  const queue = [0], parent = new Map([[0, null]]);
  for (let head = 0; head < queue.length && queue[head] !== GOAL; head++) {
    const u = queue[head], x = u % W;
    for (const v of [x < W - 1 ? u + 1 : -1, x > 0 ? u - 1 : -1, u + W, u - W]) {
      if (v >= 0 && v <= GOAL && !walls.has(v) && !parent.has(v)) { parent.set(v, u); queue.push(v); }
    }
  }
  const finish = () => {
    clearInterval(timer);
    queue.forEach(v => seen.add(v));
    if (parent.has(GOAL)) for (let v = GOAL; v !== null; v = parent.get(v)) path.add(v);
    $('status').textContent = path.size ? `Caminho mais curto: ${path.size - 1} passos.` : 'Não há caminho. Apague algumas paredes.';
    draw();
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
  let k = 0;
  timer = setInterval(() => {
    queue.slice(k, k += 3).forEach(v => seen.add(v));
    draw();
    if (k >= queue.length) finish();
  }, 30);
};
$('clear').onclick = () => { reset(); walls.clear(); draw(); };
addEventListener('resize', draw);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
draw();
