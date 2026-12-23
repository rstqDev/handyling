'use strict';
const $ = (id) => document.getElementById(id);

// The opening price goes by itself after its last day.
{
  const last = document.querySelector('[data-sale]')?.dataset.sale;
  if (last && Date.now() > Date.parse(last + 'T23:59:59Z')) document.body.classList.add('sale-over');
}

// Menu bar: light up the app being looked at.
{
  const links = [...document.querySelectorAll('.bar nav a')];
  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const link = links.find((one) => one.hash === '#' + entry.target.id);
      if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('.app').forEach((section) => watcher.observe(section));
}

// Typling: the same keys, read on another layout. Tables from the app's layout.rs.
{
  const us = "` 1 2 3 4 5 6 7 8 9 0 - = q w e r t y u i o p [ ] \\ a s d f g h j k l ; ' z x c v b n m , . /".split(' ');
  const US = '~ ! @ # $ % ^ & * ( ) _ + Q W E R T Y U I O P { } | A S D F G H J K L : " Z X C V B N M < > ?'.split(' ');
  const layouts = {
    ru: ['ё 1 2 3 4 5 6 7 8 9 0 - = й ц у к е н г ш щ з х ъ \\ ф ы в а п р о л д ж э я ч с м и т ь б ю .',
      'Ё ! " № ; % : ? * ( ) _ + Й Ц У К Е Н Г Ш Щ З Х Ъ / Ф Ы В А П Р О Л Д Ж Э Я Ч С М И Т Ь Б Ю ,'],
    uk: ["' 1 2 3 4 5 6 7 8 9 0 - = й ц у к е н г ш щ з х ї ґ ф і в а п р о л д ж є я ч с м и т ь б ю .",
      '₴ ! " № ; % : ? * ( ) _ + Й Ц У К Е Н Г Ш Щ З Х Ї Ґ Ф І В А П Р О Л Д Ж Є Я Ч С М И Т Ь Б Ю ,'],
    he: ["; 1 2 3 4 5 6 7 8 9 0 - = / ' ק ר א ט ו ן ם פ ] [ \\ ש ד ג כ ע י ח ל ך ף , ז ס ב ה נ מ צ ת ץ ."],
    ar: ['ذ 1 2 3 4 5 6 7 8 9 0 - = ض ص ث ق ف غ ع ه خ ح ج د \\ ش س ي ب ل ا ت ن م ك ط ئ ء ؤ ر لا ى ة و ز ظ'],
    el: ["` 1 2 3 4 5 6 7 8 9 0 - = ; ς ε ρ τ υ θ ι ο π [ ] \\ α σ δ φ γ η ξ κ λ ΄ ' ζ χ ψ ω β ν μ , . /",
      '~ ! @ # $ % ^ & * ( ) _ + : Σ Ε Ρ Τ Υ Θ Ι Ο Π { } | Α Σ Δ Φ Γ Η Ξ Κ Λ ¨ " Ζ Χ Ψ Ω Β Ν Μ < > ?'],
  };
  const typed = $('typed'), meant = $('meant');
  const buttons = [...document.querySelectorAll('.keys .chips button')];
  let lang = 'ru';

  const show = () => {
    const [lower, upper = lower] = layouts[lang].map((row) => row.split(' '));
    // A word already in the other alphabet was meant to be English.
    const isForeign = [...typed.value].some((c) => /\p{L}/u.test(c) && !us.includes(c) && !US.includes(c));
    const pairs = isForeign ? [[lower, us], [upper, US]] : [[us, lower], [US, upper]];
    meant.textContent = [...typed.value].map((c) => {
      for (const [from, to] of pairs) { const key = from.indexOf(c); if (key >= 0) return to[key]; }
      return c;
    }).join('');
    meant.lang = isForeign ? 'en' : lang;
    $('lang').textContent = isForeign ? 'English' : buttons.find((b) => b.dataset.lang === lang).textContent;
  };
  typed.addEventListener('input', show);
  for (const button of buttons) button.addEventListener('click', () => {
    lang = button.dataset.lang;
    typed.value = button.dataset.word;
    buttons.forEach((b) => b.setAttribute('aria-pressed', b === button));
    show();
  });
}

// Grabling: drag an area or pick a window; the picture lands in the corner.
{
  const scene = $('scene'), selection = $('selection'), picture = document.querySelector('#shot svg');
  let start = null;

  const at = (event) => {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(scene.getScreenCTM().inverse());
    return { x: Math.min(1200, Math.max(0, point.x)), y: Math.min(600, Math.max(0, point.y)) };
  };
  const box = (a, b) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) });
  const capture = (x, y, width, height) => {
    picture.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
    picture.style.setProperty('--ratio', width / height);
    $('shot-text').textContent = `Copied, ${Math.round(width)} by ${Math.round(height)}`;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('shot').animate([{ transform: 'translate(-60px,-60px) scale(1.25)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }
  };
  const captureWindow = (target) => capture(...target.dataset.of.split(' ').map(Number));
  const stop = () => { start = null; selection.toggleAttribute('hidden', true); scene.classList.remove('dragging'); };

  scene.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    start = { ...at(event), target: event.target.closest('.target') };
    if (event.pointerType !== 'touch') scene.setPointerCapture(event.pointerId);
  });
  scene.addEventListener('pointermove', (event) => {
    if (!start || event.pointerType === 'touch') return;
    const area = box(start, at(event));
    if (area.width < 12 && area.height < 12) return;
    scene.classList.add('dragging');
    selection.toggleAttribute('hidden', false);
    for (const key in area) selection.setAttribute(key, area[key]);
  });
  scene.addEventListener('pointerup', (event) => {
    if (!start) return;
    const area = box(start, at(event)), { target } = start;
    stop();
    if (area.width >= 12 && area.height >= 12 && event.pointerType !== 'touch') capture(area.x, area.y, area.width, area.height);
    else if (target) captureWindow(target);
  });
  scene.addEventListener('pointercancel', stop);
  scene.addEventListener('keydown', (event) => {
    if (!event.target.matches('.target') || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    captureWindow(event.target);
  });
}

// Tidyling: tick what should go.
{
  const boxes = [...document.querySelectorAll('#blocks input')];
  const show = () => {
    $('free').textContent = boxes.reduce((sum, one) => sum + (one.checked ? Number(one.value) : 0), 0).toFixed(1) + ' GB';
  };
  $('blocks').addEventListener('change', show);
  show();
}

// Loudling: a volume for each app, and the app's own presets, in decibels.
{
  const apps = [['Music', 40, '#ff4b33', 1.7], ['Call', 130, '#0d8f62', 3.1], ['Browser', 0, '#8a5a00', 2.3]];
  const wave = (level, seed) => {
    const top = [], bottom = [];
    for (let i = 0; i <= 120; i++) {
      const shape = Math.abs(Math.sin(i * 0.42 * seed) * Math.sin(i * 0.07 * seed + seed)) * 0.85 + 0.12;
      const height = Math.max(0.8, shape * level / 200 * 28);
      top.push(`${i * 5},${(28 - height).toFixed(1)}`);
      bottom.unshift(`${i * 5},${(28 + height).toFixed(1)}`);
    }
    return [...top, ...bottom].join(' ');
  };
  $('mixer').innerHTML = apps.map(([name, level, color], i) => `
    <div class="row" style="--c:${color}">
      <label for="volume-${i}">${name}</label><output for="volume-${i}"></output>
      <svg viewBox="0 0 600 56" preserveAspectRatio="none" aria-hidden="true"><polygon/></svg>
      <input type="range" id="volume-${i}" min="0" max="200" value="${level}">
    </div>`).join('');
  document.querySelectorAll('.row').forEach((row, i) => {
    const slider = row.querySelector('input');
    const show = () => {
      const level = Number(slider.value);
      row.querySelector('output').textContent = level ? level + '%' : 'Muted';
      slider.setAttribute('aria-valuetext', level ? level + '%' : 'Muted');
      row.querySelector('polygon').setAttribute('points', wave(level, apps[i][3]));
    };
    slider.addEventListener('input', show);
    show();
  });

  const presets = {
    'Bass Boost': [6, 6, 5, 2.5, 0, 0, 0, 0, 0, 0],
    'Voice': [-6, -4, -1.5, 0, 2, 3.5, 4, 3, 0, -2],
    'Late Night': [-5, -4, -2, 0, 1, 2, 2.5, 1, -1, -3],
    'Small Speakers': [-8, -2, 4, 4, 1, 0, 1, 2, 3, 2],
  };
  $('eq').innerHTML = '<i></i>'.repeat(10);
  $('presets').innerHTML = Object.keys(presets).map((name) => `<button type="button">${name}</button>`).join('');
  const buttons = [...$('presets').children];
  const choose = (chosen) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', b === chosen));
    [...$('eq').children].forEach((bar, i) => { bar.style.height = 8 + (presets[chosen.textContent][i] + 8) / 16 * 92 + '%'; });
  };
  buttons.forEach((b) => b.addEventListener('click', () => choose(b)));
  choose(buttons[1]);
}

// Copyling: the app's own rules for links, from Cleaner.swift.
{
  const tracking = new Set(['fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'yclid', 'ysclid', 'twclid', 'ttclid',
    'li_fat_id', 'igshid', 'igsh', 'mc_eid', 'mc_cid', '_hsenc', '_hsmi', 'mkt_tok', 'vero_id', 'oly_anon_id', 'oly_enc_id', 'srsltid', '_openstat']);
  const shares = ['youtube.com', 'youtu.be', 'spotify.com'];
  const clean = (text) => {
    const mark = text.indexOf('?');
    if (mark < 0) return { link: text, gone: 0 };
    const hash = text.indexOf('#', mark);
    const parts = text.slice(mark + 1, hash < 0 ? undefined : hash).split('&');
    const host = text.replace(/^.*?:\/\//, '').split(/[/?#:]/)[0].toLowerCase();
    const kept = parts.filter((part) => {
      const key = part.split('=')[0].toLowerCase();
      if (key.startsWith('utm_') || tracking.has(key)) return false;
      return !(key === 'si' && shares.some((site) => host === site || host.endsWith('.' + site)));
    });
    return { link: text.slice(0, mark) + (kept.length ? '?' + kept.join('&') : '') + (hash < 0 ? '' : text.slice(hash)), gone: parts.length - kept.length };
  };
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  $('link').addEventListener('input', () => {
    const { link, gone } = clean($('link').value.trim());
    $('clean').textContent = link;
    $('clean-note').textContent = gone ? `${words[gone] ?? gone} tracking ${gone === 1 ? 'code' : 'codes'} gone.` : 'Nothing to clean in this one.';
  });
}
