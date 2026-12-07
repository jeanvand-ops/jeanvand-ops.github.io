/* Jean Vandame — v3 : apparitions, inertie du scroll, étoiles au clic, progression, flèches */
(() => {
  document.documentElement.classList.add('js');
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tactile = matchMedia('(pointer: coarse)').matches;

  /* apparitions au scroll */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .12, rootMargin: '0px 0px -6% 0px'});
  document.querySelectorAll('.tuile,.rv').forEach((el, i) => { el.style.transitionDelay = (el.classList.contains('tuile') ? (i % 3) * 90 : 0) + 'ms'; io.observe(el); });

  /* scroll avec inertie (souris) */
  if (!reduit && !tactile) {
    let cible = scrollY, pos = scrollY, actif = false, auto = false;
    const max = () => document.documentElement.scrollHeight - innerHeight;
    const boucle = () => {
      pos += (cible - pos) * .11;
      if (Math.abs(cible - pos) < .4) { pos = cible; actif = false; }
      auto = true; scrollTo({top: pos, behavior: 'instant'}); auto = false;
      if (actif) requestAnimationFrame(boucle);
    };
    addEventListener('scroll', () => { if (!auto && !actif) cible = pos = scrollY; }, {passive: true});
    addEventListener('wheel', e => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
      for (let n = e.target; n && n !== document.body; n = n.parentElement) {
        const st = getComputedStyle(n);
        if (/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight) return;
      }
      e.preventDefault();
      const k = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      cible = Math.max(0, Math.min(max(), cible + e.deltaY * k));
      if (!actif) { pos = scrollY; actif = true; requestAnimationFrame(boucle); }
    }, {passive: false});
  }

  /* étoiles au clic */
  if (!reduit) addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    for (let i = 0; i < 7; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', 'burst');
      s.innerHTML = '<use href="#etoile"/>';
      const t = 11 + Math.random() * 14;
      s.style.cssText = `left:${e.clientX - t / 2}px;top:${e.clientY - t / 2}px;width:${t}px;height:${t}px`;
      document.body.appendChild(s);
      const a = i / 7 * Math.PI * 2 + Math.random() * .6, d = 36 + Math.random() * 50;
      s.animate([{transform: 'translate(0,0) rotate(0) scale(.2)', opacity: 1},
        {transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${Math.random() * 240 - 120}deg) scale(1)`, opacity: 0}],
        {duration: 650 + Math.random() * 250, easing: 'cubic-bezier(.2,.7,.2,1)'}).onfinish = () => s.remove();
    }
  }, {passive: true});

  /* accueil : les « bras » suivent légèrement la souris */
  const bras = document.querySelector('.bras');
  if (bras && !reduit && !tactile) addEventListener('pointermove', e => {
    const x = (e.clientX / innerWidth - .5) * 18, y = (e.clientY / innerHeight - .5) * 12;
    bras.style.transform = `rotate(-8deg) translate(${x}px,${y}px)`;
  }, {passive: true});

  /* pages projet : progression + flèches ←/→ */
  const prog = document.querySelector('.progres i');
  if (prog) {
    let att = false;
    const maj = () => { att = false; const m = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`; };
    addEventListener('scroll', () => { if (!att) { att = true; requestAnimationFrame(maj); } }, {passive: true}); maj();
  }
  const prev = document.querySelector('.voisin.prev'), next = document.querySelector('.voisin.next');
  if (prev && next) addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(input|textarea|select)$/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') location.href = prev.href; else if (e.key === 'ArrowRight') location.href = next.href;
  });
})();
