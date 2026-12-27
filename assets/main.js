// Galaxy Learning
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const en = root.lang === 'en';
  const bewegt = root.classList.contains('js') && window.gsap && window.ScrollTrigger;
  if (!bewegt) root.classList.remove('js');

  // Kopf: beim Runterscrollen weg, beim Hochscrollen wieder da
  const kopf = $('[data-kopf]');
  let alt = 0, offen = false;
  // Logo oben links: Landung beim Laden (Klasse steht im HTML), nach jedem Ausflug nach unten und beim Zeigen mit der Maus
  const marke = $('.marke', kopf);
  let landen = true;
  const lande = () => {
    if (marke.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) return;
    marke.classList.remove('landet'); void marke.offsetWidth; marke.classList.add('landet');
  };
  marke.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lande(); });
  addEventListener('scroll', () => {
    const y = scrollY;
    kopf.classList.toggle('ist-fest', y > innerHeight * 0.8);
    if (!offen && Math.abs(y - alt) > 6) { kopf.classList.toggle('ist-weg', y > alt && y > 200); alt = y; }
    if (y < 200 && !landen) landen = true;
    else if (landen === true && y > innerHeight) landen = 'bereit';
    if (landen === 'bereit' && !kopf.classList.contains('ist-weg')) { landen = false; lande(); }
  }, { passive: true });

  // Menü auf dem Handy
  const knopf = $('.menueknopf'), menue = $('#menue');
  const schalte = (an) => {
    offen = an;
    kopf.classList.toggle('ist-offen', an);
    root.classList.toggle('gesperrt', an);
    knopf.setAttribute('aria-expanded', an);
    knopf.setAttribute('aria-label', an ? (en ? 'Close menu' : 'Menü schließen') : (en ? 'Menu' : 'Menü'));
    $$('main, footer, .leiste').forEach((e) => { e.inert = an; });
  };
  knopf.addEventListener('click', () => schalte(!offen));
  menue.addEventListener('click', (e) => { if (offen && e.target.closest('a')) schalte(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && offen) { schalte(false); knopf.focus(); } });
  matchMedia('(min-width: 821px)').addEventListener('change', (e) => { if (e.matches && offen) schalte(false); });

  // Anfrage-Leiste am Handy: da, sobald weder Himmel, Hero noch Kontakt zu sehen sind
  const leiste = $('[data-leiste]'), sieht = new Set();
  const wache = new IntersectionObserver((l) => {
    l.forEach((x) => (x.isIntersecting ? sieht.add(x.target) : sieht.delete(x.target)));
    leiste.classList.toggle('ist-da', !sieht.size);
  }, { rootMargin: '0px 0px -12% 0px' });
  [$('[data-himmel]'), $('.hero__text'), $('#kontakt'), $('.fuss')].forEach((e) => wache.observe(e));

  // Kachel antippen: Fach steht schon im Formular
  $$('[data-fach]').forEach((a) => a.addEventListener('click', () => { $('select[name=fach]').value = a.dataset.fach; }));

  // Regler
  const regler = $('[data-regler]');
  const range = $('input', regler);
  const setze = (v) => { regler.style.setProperty('--x', v + '%'); };
  let auto = null;
  range.addEventListener('input', () => { if (auto) auto.kill(); setze(range.value); });
  setze(50);

  if (!bewegt) return; // ruhige Fassung: Standbilder und fertige Aufgabe

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const spiele = (v) => { const p = v.play(); if (p) p.catch(() => {}); };
  const sichtbar = (el, an, aus, opt) => new IntersectionObserver((e) => e.forEach((x) => (x.isIntersecting ? an() : aus())), opt).observe(el);

  // Am Handy laufen Hochformat-Clips: gleiche Schärfe, weniger als halb so viele Daten
  if (matchMedia('(max-width: 619px)').matches) $$('[data-clip], [data-clip-auto]').forEach((v) => {
    $$('source', v).forEach((s) => { s.src = s.getAttribute('src').replace(/(-av1)?\.mp4$/, '-mobil$1.mp4'); });
    v.load();
  });

  // Himmel
  const hv = $('[data-himmel-video]');
  const hoch = matchMedia('(max-aspect-ratio: 3/4)').matches;
  // AV1 ist schärfer und kleiner; ältere Geräte bekommen H.264
  const av1 = hv.canPlayType(`video/mp4; codecs="av01.0.${hoch ? '08' : '12'}M.10"`) === 'probably';
  hv.src = (hoch ? hv.dataset.hoch : hv.dataset.breit) + (av1 ? '-av1.mp4' : '.mp4');
  // Das Standbild ist genau das erste Videobild. Harter Wechsel, sobald das Video wirklich ein Bild zeigt:
  // Überblenden würde jeden Stern doppelt und versetzt zeigen.
  const zeigeHimmel = () => hv.classList.add('laeuft');
  if (hv.requestVideoFrameCallback) hv.requestVideoFrameCallback(zeigeHimmel);
  hv.addEventListener('timeupdate', () => { if (hv.currentTime > 0) zeigeHimmel(); });
  sichtbar($('[data-himmel]'), () => spiele(hv), () => hv.pause());

  // Beim Scrollen steigt der Satz weg, der Himmel bleibt zurück
  gsap.timeline({ scrollTrigger: { trigger: '[data-himmel]', start: 'top top', end: 'bottom top', scrub: true }, defaults: { ease: 'none' } })
    .to('[data-himmel-bild]', { yPercent: 22, duration: 1 }, 0)
    .to('[data-himmel-satz]', { y: () => -innerHeight * 0.12, opacity: 0, duration: 0.55 }, 0.08);

  // Heller Teil kommt als schmaleres Blatt und wächst auf volle Breite
  gsap.from('[data-hell]', { scaleX: 0.93, ease: 'none', scrollTrigger: { trigger: '[data-hell]', start: 'top bottom', end: 'top 25%', scrub: true } });

  // Fach-Clips laufen nur, solange man sie sieht
  $$('[data-clip-auto]').forEach((v) => sichtbar(v, () => spiele(v), () => v.pause(), { threshold: 0.35 }));

  // Regler fährt einmal selbst: erst der ganze Versuch, dann die Lösung
  const st = { v: 100 };
  setze(100);
  ScrollTrigger.create({
    trigger: regler, start: 'top 55%', once: true,
    onEnter: () => { auto = gsap.to(st, { v: 14, duration: 2.6, delay: 1.1, ease: 'power2.inOut', onUpdate: () => { setze(st.v); range.value = st.v; } }); }
  });

  // Hero: Wort, Clip und Aufgabe wechseln zusammen
  const szenen = $$('.szene');
  const woerter = en
    ? { strasse: 'maths.', zahnrad: 'mechanics.', stahl: 'materials.', drehen: 'engineering.' }
    : { strasse: 'Mathe.', zahnrad: 'Mechanik.', stahl: 'Werkstoffkunde.', drehen: 'Technik.' };
  const wort = $('[data-wort] em');
  let timeline = null, nr = -1, imBild = false;

  // Schreib-Effekt: ein Fenster öffnet sich von links nach rechts
  const NS = 'http://www.w3.org/2000/svg';
  function vorbereiten() {
    let id = 0;
    $$('.szene .d').forEach((el) => {
      const b = el.getBBox();
      const clip = document.createElementNS(NS, 'clipPath');
      const rect = document.createElementNS(NS, 'rect');
      clip.id = 'w' + id++;
      const w = b.width + 16;
      gsap.set(rect, { attr: { x: b.x - 8, y: b.y - 8, width: 0, height: b.height + 16 } });
      clip.append(rect);
      el.before(clip);
      el.setAttribute('clip-path', `url(#${clip.id})`);
      el._r = rect; el._w = w;
    });
  }
  function zeige() {
    nr = (nr + 1) % szenen.length;
    const g = szenen[nr], key = g.dataset.szene, teile = $$('.d', g);
    szenen.forEach((s) => s.classList.toggle('an', s === g));
    $$('.hero__clips video').forEach((v) => {
      const an = v.dataset.clip === key;
      v.classList.toggle('an', an);
      if (an) spiele(v); else setTimeout(() => { if (!v.classList.contains('an')) v.pause(); }, 1200);
    });
    const tl = gsap.timeline({ onComplete: zeige });
    tl.set(teile.map((t) => t._r), { attr: { width: 0 } }, 0)
      .fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0);
    if (nr || wort.dataset.lief) {
      tl.to(wort, { yPercent: -40, opacity: 0, duration: 0.22, ease: 'power2.in' }, 0)
        .add(() => { wort.textContent = woerter[key]; }, 0.23)
        .fromTo(wort, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' }, 0.25);
    }
    wort.dataset.lief = 1;
    teile.forEach((t, i) => tl.to(t._r, { attr: { width: t._w }, duration: Math.min(0.9, 0.25 + t._w / 420), ease: 'power1.inOut' }, i ? '>0.06' : 0.6));
    tl.to(g, { opacity: 0, duration: 0.3 }, '+=2.6');
    timeline = tl;
    if (!imBild) tl.pause();
  }
  document.fonts.load('700 21px Caveat').then(() => {
    vorbereiten();
    sichtbar($('[data-hero]'), () => {
      imBild = true;
      if (!timeline) zeige(); else { timeline.play(); const v = $('.hero__clips video.an'); if (v) spiele(v); }
    }, () => { imBild = false; if (timeline) timeline.pause(); $$('.hero__clips video').forEach((v) => v.pause()); }, { threshold: 0.12 });
    ScrollTrigger.refresh();
  });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    // Blatt folgt leicht der Maus
    const blatt = $('[data-blatt]');
    if (innerWidth >= 900) {
      gsap.set(blatt, { rotationY: -13, rotationX: 5, rotation: 1 });
      const ry = gsap.quickTo(blatt, 'rotationY', { duration: 0.8, ease: 'power3' }), rx = gsap.quickTo(blatt, 'rotationX', { duration: 0.8, ease: 'power3' });
      $('[data-hero]').addEventListener('pointermove', (e) => { ry(-13 + (e.clientX / innerWidth - 0.5) * 12); rx(5 - (e.clientY / innerHeight - 0.5) * 9); });
    }
    if (window.Lenis) {
      const lenis = new Lenis({ anchors: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }
})();

// Formular
(function () {
  const form = document.querySelector('form');
  const meldung = form.querySelector('.meldung');
  const texte = document.documentElement.lang === 'en' ? {
    name: 'Please enter your name.',
    email: 'Please enter a valid email address.',
    nachricht: 'Please tell us briefly what it’s about.',
    einwilligung: 'Please tick the privacy box.',
    sonst: 'Please check your entries.',
    offen: 'The form isn’t connected yet. Your enquiry was not sent.',
    laeuft: 'Sending …',
    fertig: 'Your enquiry has arrived.',
    panne: 'Sending didn’t work. Check your connection and try again.'
  } : {
    name: 'Bitte gib deinen Namen ein.',
    email: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    nachricht: 'Bitte schreib kurz, worum es geht.',
    einwilligung: 'Bitte setz das Häkchen beim Datenschutz.',
    sonst: 'Bitte prüf deine Eingaben.',
    offen: 'Das Formular ist noch nicht verbunden. Deine Anfrage wurde nicht gesendet.',
    laeuft: 'Wird gesendet …',
    fertig: 'Deine Anfrage ist angekommen.',
    panne: 'Das Senden hat nicht geklappt. Prüf deine Verbindung und versuch es noch einmal.'
  };
  form.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fehler = [...form.elements].find((f) => f.willValidate && !f.checkValidity());
    if (fehler) {
      meldung.textContent = texte[fehler.name] || texte.sonst;
      fehler.setAttribute('aria-invalid', 'true');
      fehler.focus();
      return;
    }
    const ziel = form.getAttribute('action');
    if (!ziel) {
      meldung.textContent = texte.offen;
      return;
    }
    const knopf = form.querySelector('button');
    knopf.disabled = true;
    meldung.textContent = texte.laeuft;
    try {
      const antwort = await fetch(ziel, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!antwort.ok) throw new Error(antwort.status);
      form.reset();
      meldung.textContent = texte.fertig;
    } catch {
      meldung.textContent = texte.panne;
    }
    knopf.disabled = false;
  });
})();
