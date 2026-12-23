// Bulle de verre du menu, et démo du Studio sur l'accueil. Rien n'est envoyé : tout reste dans la page.
const bar = document.querySelector('.nav__bar'), links = [...document.querySelectorAll('.nav__links .nav__link')];
if (bar && links.length) {
  const lens = document.createElement('span'); lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true'); bar.append(lens);
  let current = links.find(a => a.getAttribute('aria-current') === 'page') || null;
  const put = a => {
    if (!a || !a.offsetWidth) { lens.style.opacity = 0; return; }
    const r = a.getBoundingClientRect(), b = bar.getBoundingClientRect();
    if (lens.style.opacity !== '1') lens.style.transition = 'opacity .2s'; else lens.style.transition = '';
    lens.style.left = r.left - b.left + 'px'; lens.style.width = r.width + 'px'; lens.style.opacity = 1;
  };
  for (const a of links) { a.addEventListener('pointerenter', () => put(a)); a.addEventListener('focus', () => put(a)); }
  const back = () => put(current);
  bar.querySelector('.nav__links').addEventListener('pointerleave', back);
  bar.addEventListener('focusout', back); addEventListener('resize', back); document.fonts?.ready.then(back);
  const parts = links.map(a => a.getAttribute('href')).filter(h => h.startsWith('#')).map(h => document.querySelector(h)).filter(Boolean);
  if (parts.length) {
    const seen = () => {
      const at = parts.filter(p => p.getBoundingClientRect().top < innerHeight * .4).pop();
      const gone = parts.at(-1).getBoundingClientRect().bottom < innerHeight * .3;
      const next = at && !gone ? links.find(a => a.getAttribute('href') === '#' + at.id) : null;
      if (next !== current) { current?.classList.remove('on'); current = next; current?.classList.add('on'); back(); }
    };
    addEventListener('scroll', seen, { passive: true }); seen();
  }
}

const demo = document.querySelector('.demo');
if (demo) {
  const $ = s => demo.querySelector(s), tabs = [...demo.querySelectorAll('[role=tab]')], lens = $('.demo__lens');
  const clips = JSON.parse($('script').textContent), start = 6;
  let left = clips.map((_, i) => i), open = 0, planned = [];
  const glide = () => {
    const t = tabs.find(x => x.getAttribute('aria-selected') === 'true');
    lens.style.left = t.offsetLeft + 'px'; lens.style.width = t.offsetWidth + 'px'; lens.style.transform = `translateY(${t.offsetTop - 10}px)`;
  };
  const show = (t, focus) => {
    for (const x of tabs) { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }
    if (focus) t.focus(); glide();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); } });
  });
  const say = (t, bad) => { const p = $('.dit'); p.textContent = t; p.classList.toggle('non', !!bad); };
  const see = $('#d-voir'), checks = [...demo.querySelectorAll('.regl input')];
  const draw = () => {
    $('.verif__list').replaceChildren(...left.map(i => {
      const li = document.createElement('li'), b = document.createElement('button'), v = document.createElement('span'), t = document.createElement('span'), n = document.createElement('b'), s = document.createElement('small');
      b.type = 'button'; v.className = 'vig'; v.style.setProperty('--c', clips[i].c); n.textContent = clips[i].t; s.textContent = clips[i].d; t.append(n, s); b.append(v, t);
      if (i === open) b.setAttribute('aria-current', 'true');
      b.onclick = () => { pick(i); say(''); $('.verif__list [aria-current]')?.focus(); };
      li.append(b); return li;
    }));
    $('#n-verif').textContent = left.length; $('#n-plan').textContent = start + planned.length;
    $('.verif').hidden = !left.length; $('.fini').hidden = !!left.length;
  };
  const pick = i => {
    open = i; const c = clips[i];
    demo.querySelector('.verif .clip').style.setProperty('--c', c.c);
    $('.verif .clip__hook span').textContent = c.h; $('.verif .clip__sub').textContent = c.s;
    $('#d-titre').textContent = c.t; $('#d-camp').textContent = c.d; $('.leg').textContent = c.l;
    see.value = ''; for (const x of checks) x.checked = false; draw();
  };
  $('.regl').addEventListener('submit', e => {
    e.preventDefault();
    if (!see.value) { say("Choisis d'abord qui peut voir la vidéo.", true); see.focus(); return; }
    const done = open, at = left.indexOf(open); planned.push(done); left = left.filter(i => i !== done);
    const li = document.createElement('li'); li.className = 'neuf';
    li.innerHTML = '<span class="jour">ven.</span><span class="vig"></span><span><b></b><small>Ajouté à l\'instant</small></span><span>@ton_compte</span>';
    li.querySelector('.vig').style.setProperty('--c', clips[done].c); li.querySelector('b').textContent = clips[done].t; $('#v-plan .rang').append(li);
    if (left.length) { pick(left[Math.min(at, left.length - 1)]); say('Clip ajouté au planning. Voici le suivant.'); } else { draw(); $('#d-encore').focus(); }
  });
  $('#d-encore').onclick = () => { left = clips.map((_, i) => i); planned = []; demo.querySelectorAll('.neuf').forEach(x => x.remove()); say(''); pick(0); };
  pick(0); show(tabs[0]); addEventListener('resize', glide); document.fonts?.ready.then(glide);
}
