(function () {
	var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
	var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

	var b = $('.burger'), n = $('#nav');
	function menu(o) { n.classList.toggle('open', o); b.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; }
	b.addEventListener('click', function () { menu(!n.classList.contains('open')); });
	addEventListener('keydown', function (e) { if (e.key === 'Escape' && n.classList.contains('open')) { menu(false); b.focus(); } });
	matchMedia('(min-width:1081px)').addEventListener('change', function () { menu(false); });

	/* الأسود والأبيض */
	var md = $('.mode'), tc = $('meta[name=theme-color]');
	var tint = function () { if (tc) tc.content = document.documentElement.dataset.theme === 'dark' ? '#000000' : '#ffffff'; };
	if (md) {
		tint();
		md.addEventListener('click', function () {
			var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
			document.documentElement.dataset.theme = t; tint();
			try { localStorage.setItem('nd-theme', t); } catch (e) { /* التخزين مقفول */ }
		});
	}

	/* رواق الهيرو */
	var fan = $$('.fan-i');
	if (fan.length) {
		var on = Math.max(0, fan.findIndex(function (x) { return x.classList.contains('act'); })), left = 10, hold0 = false;
		var act = function (i) { on = i; fan.forEach(function (x, k) { x.classList.toggle('act', k === i); }); };
		fan.forEach(function (a, i) {
			a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hold0 = true; act(i); } });
			a.addEventListener('pointerleave', function () { hold0 = false; });
			a.addEventListener('focus', function () { if (a.matches(':focus-visible')) { left = 0; act(i); } });
			// أول لمسة تكبّر العقد، والتانية تفتح المشروع
			a.addEventListener('click', function (e) { if (!a.classList.contains('act')) { e.preventDefault(); e.stopPropagation(); left = 0; act(i); } });
		});
		if (!calm) { var fi = setInterval(function () {
			if (!fan[0].isConnected || left < 1) { clearInterval(fi); return; }
			if (hold0 || document.hidden || scrollY > innerHeight) return;
			left--; act((on + 1) % fan.length);
		}, 3400); }
	}

	var tb = $$('[role=tab]');
	function tab(i, foc) {
		tb.forEach(function (t, k) {
			var on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
			document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
		});
		if (foc) tb[i].focus();
		var l = tb[i].parentNode, r = tb[i].getBoundingClientRect(), q = l.getBoundingClientRect();
		l.scrollBy({ left: r.left + r.width / 2 - q.left - q.width / 2, behavior: calm ? 'auto' : 'smooth' });
	}
	tb.forEach(function (t, i) {
		t.addEventListener('click', function () { tab(i); });
		t.addEventListener('keydown', function (e) {
			var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
			if (document.documentElement.dir === 'rtl') d = -d;
			e.preventDefault(); tab((i + d + tb.length) % tb.length, true);
		});
	});

	/* شريط المشاريع: أسهم بتلف، وسحب بالماوس، ومؤشر للمكان */
	var ra = $('.rail');
	if (ra) {
		var rs = document.documentElement.dir === 'rtl' ? -1 : 1, rc = $$('.rc', ra), rb = $('.rail-b i'), aim = -1, idle = 0;
		var pos = function () { return Math.max(0, ra.scrollLeft * rs); };
		var stops = function () { // أماكن الوقوف، من غير تكرار عند الآخر
			var max = ra.scrollWidth - ra.clientWidth, o = [], f = rc[0].offsetLeft, w = rc[0].offsetWidth;
			rc.forEach(function (c) {
				var x = Math.min(max, rs < 0 ? (f + w) - (c.offsetLeft + c.offsetWidth) : c.offsetLeft - f);
				if (!o.length || x - o[o.length - 1] > 40) o.push(x); else o[o.length - 1] = x;
			});
			return o;
		};
		var near = function (o, x) { return o.reduce(function (m, v, i) { return Math.abs(v - x) < Math.abs(o[m] - x) ? i : m; }, 0); };
		var to = function (i) {
			var o = stops(); aim = (i + o.length) % o.length;
			ra.scrollTo({ left: o[aim] * rs, behavior: calm ? 'auto' : 'smooth' });
		};
		var bar = function () {
			var max = ra.scrollWidth - ra.clientWidth, k = ra.clientWidth / ra.scrollWidth;
			rb.style.width = Math.min(100, k * 100) + '%';
			rb.style.insetInlineStart = (max > 0 ? Math.min(1, pos() / max) * (1 - k) * 100 : 0) + '%';
			$('.rail-s').classList.toggle('fit', max < 8);
		};
		$$('[data-r]').forEach(function (x) {
			x.addEventListener('click', function () { to((aim < 0 ? near(stops(), pos()) : aim) + (+x.dataset.r)); });
		});
		ra.addEventListener('scroll', function () { bar(); clearTimeout(idle); idle = setTimeout(function () { aim = -1; }, 160); }, { passive: true });
		ra.addEventListener('keydown', function (e) {
			var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
			e.preventDefault(); to((aim < 0 ? near(stops(), pos()) : aim) + d * rs);
		});
		addEventListener('resize', bar); bar();

		var dn = null, moved = 0;
		ra.addEventListener('dragstart', function (e) { e.preventDefault(); });
		ra.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) { dn = { x: e.clientX, l: ra.scrollLeft, p: pos() }; moved = 0; } });
		addEventListener('pointermove', function (e) {
			if (!dn) return;
			moved = Math.max(moved, Math.abs(e.clientX - dn.x));
			if (moved > 6) { ra.classList.add('drag'); ra.scrollLeft = dn.l - (e.clientX - dn.x); }
		});
		var end = function () {
			if (!dn) return;
			var from = dn.p; dn = null; if (moved <= 6) return;
			var o = stops(), x = pos(), i = near(o, x), st = near(o, from);
			if (i === st && Math.abs(x - from) > 60) i = Math.max(0, Math.min(o.length - 1, i + (x > from ? 1 : -1)));
			to(i); setTimeout(function () { ra.classList.remove('drag'); }, calm ? 0 : 650);
		};
		addEventListener('pointerup', end); addEventListener('pointercancel', end);
		// بعد السحب ما يفتحش المشروع بالغلط
		ra.addEventListener('click', function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
	}

	var bn = $('.ban');
	if (bn && $$('.ban-i', bn).length > 1) {
		var bt = $('.ban-t', bn), bi = $$('.ban-i', bn), bp = $('.ban-p', bn), cur = 0, hold = false, off = calm, seen = false;
		var go = function (i) {
			cur = (i + bi.length) % bi.length;
			var a = bi[cur].getBoundingClientRect(), t = bt.getBoundingClientRect();
			bt.scrollBy({ left: a.left + a.width / 2 - t.left - t.width / 2, behavior: calm ? 'auto' : 'smooth' });
		};
		var paint = function () { bn.classList.toggle('stop', off); bp.setAttribute('aria-label', off ? bp.dataset.play : bp.dataset.stop); };
		var bo = new IntersectionObserver(function (es) {
			es.forEach(function (e) { e.target.classList.toggle('on', e.isIntersecting); if (e.isIntersecting) cur = bi.indexOf(e.target); });
		}, { root: bt, threshold: .6 });
		bi.forEach(function (x) { bo.observe(x); });
		new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { threshold: .4 }).observe(bn);
		$$('[data-b]', bn).forEach(function (x) { x.addEventListener('click', function () { go(cur + (+x.dataset.b)); off = true; paint(); }); });
		bp.addEventListener('click', function () { off = !off; paint(); });
		bn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold = true; });
		bn.addEventListener('pointerleave', function () { hold = false; });
		bt.addEventListener('touchstart', function () { off = true; paint(); }, { passive: true });
		bn.addEventListener('focusin', function () { hold = true; }); bn.addEventListener('focusout', function () { hold = false; });
		setInterval(function () { if (seen && !hold && !off && !document.hidden) go(cur + 1); }, 6000);
		paint();
	}

	/* ---------- الحركة ---------- */
	if (document.documentElement.classList.contains('mo')) {
		var io = new IntersectionObserver(function (es) {
			es.forEach(function (e) {
				if (!e.isIntersecting) return;
				io.unobserve(e.target);
				e.target.classList.add('in');
				if (e.target.classList.contains('draw')) { e.target.classList.remove('wait'); e.target.classList.add('go'); }
				if (e.target.dataset.n) count(e.target);
			});
		}, { threshold: .12, rootMargin: '0px 0px -7% 0px' });

		$$('h1,h2').forEach(function (h) {
			var w = $$('.w', h); if (!w.length) return;
			w.forEach(function (x, i) { x.style.setProperty('--i', i); });
			if (h.closest('.ban')) return;
			h.classList.add('tw');
			if (h.closest('.hero')) { requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('in'); }); }); } else io.observe(h);
		});

		// عنصر الصورة نفسه متغطي بالـ clip فبنراقب أبوه
		function group(sel, cls) {
			$$(sel).forEach(function (el) {
				var sib = [].filter.call(el.parentNode.children, function (x) { return x.classList.contains(el.classList[0]); });
				el.style.setProperty('--i', Math.min(sib.indexOf(el), 5) % 4);
				el.classList.add(cls);
			});
		}
		$$('.intro .round,.about .round,.sv .pic,.card .pic').forEach(function (el) {
			el.classList.add('rv');
			new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { el.classList.add('in'); o.disconnect(); } }, { threshold: .15 }).observe(el.parentNode);
		});
		group('.steps li', 'st'); group('.duo-c', 'st'); group('.rc', 'st');
		if (ra) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { rc.forEach(function (c) { c.classList.add('in'); }); o.disconnect(); } }, { threshold: .15 }).observe(ra); group('.facts>div', 'st');
		$$('.gal a:not(:first-child),.tabs,.next,.foot-cta>div').forEach(function (x) { x.classList.add('st'); });
		$$('.st').forEach(function (x) { io.observe(x); });
		$$('.draw').forEach(function (x) { x.classList.add('wait'); io.observe(x); });

		var count = function (el) {
			var to = +el.dataset.n, from = to > 1000 ? to - 40 : 0, t0 = 0;
			requestAnimationFrame(function f(t) {
				t0 = t0 || t; var p = Math.min((t - t0) / 1300, 1);
				el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
				if (p < 1) requestAnimationFrame(f);
			});
		};
		$$('.facts dt').forEach(function (d) { d.dataset.n = d.textContent.trim(); io.observe(d); });

		var fills = $$('.fill').map(function (p) {
			var words = p.textContent.trim().split(/\s+/); p.textContent = '';
			return { p: p, w: words.map(function (t, i) { var x = document.createElement('i'); x.textContent = t; if (i) p.append(' '); p.append(x); return x; }) };
		});
		var busy = false;
		var onScroll = function () {
			busy = false; var h = innerHeight;
			fills.forEach(function (f) {
				var r = f.p.getBoundingClientRect(), q = (h * .88 - r.top) / (h * .4);
				f.w.forEach(function (x, i) { x.classList.toggle('k', q > i / f.w.length); });
			});
		};
		addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(onScroll); } }, { passive: true });
		addEventListener('resize', onScroll); onScroll();

		// صورة المشروع بتكبر من الكارت لصفحة المشروع
		addEventListener('click', function (e) {
			var a = e.target.closest && e.target.closest('.card,.rc,.fan-i,.next'); if (!a || !a.href || e.metaKey || e.ctrlKey) return;
			var im = a.querySelector('img'); if (im) im.style.viewTransitionName = 'cover';
		});
		addEventListener('pageshow', function (e) { if (e.persisted) $$('img').forEach(function (i) { i.style.viewTransitionName = ''; }); });
	}

	var lb = $('.lb'), g = $$('.gal a'), at = 0;
	if (lb && lb.showModal) {
		var show = function (i) { at = (i + g.length) % g.length; $('img', lb).src = g[at].href; $('img', lb).alt = $('img', g[at]).alt; };
		g.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); show(i); lb.showModal(); }); });
		$('[data-x]', lb).onclick = function () { lb.close(); };
		$('[data-p]', lb).onclick = function () { show(at - 1); };
		$('[data-n]', lb).onclick = function () { show(at + 1); };
		lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
		if (g.length < 2) $$('[data-p],[data-n]', lb).forEach(function (x) { x.hidden = true; });
	}

	var f = $('.form');
	if (f) {
		var m = $('.msg', f), o = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
		if (o && o.tagName === 'OPTION') { o.selected = true; }
		var ok = function () {
			var bad = $$('[required]', f).filter(function (x) {
				var no = !x.value.trim() || (x.name === 'phone' && x.value.replace(/[^\d٠-٩]/g, '').length < 7);
				x.setAttribute('aria-invalid', no); return no;
			});
			m.textContent = bad.length ? m.dataset.empty : '';
			if (bad.length) bad[0].focus();
			return !bad.length;
		};
		f.addEventListener('submit', function (e) {
			e.preventDefault(); if (!ok()) return;
			if (window.ND_PREVIEW) { m.textContent = ND_PREVIEW; return; }
			var s = $('[type=submit]', f); s.disabled = true;
			var d = new FormData(f);
			d.set('phone', d.get('phone').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }));
			fetch(ND.ajax, { method: 'POST', body: d }).then(function (r) { return r.json(); }).then(function (r) {
				m.textContent = r.data || ''; if (r.success) f.reset();
			}).catch(function () { m.textContent = m.dataset.fail; }).finally(function () { s.disabled = false; });
		});
		$('[data-wa]', f).addEventListener('click', function () {
			if (!ok()) return;
			var t = [f.elements.name.value, f.elements.phone.value, f.elements.service.value, '', f.elements.message.value].join('\n');
			open('https://wa.me/' + ND.wa + '?text=' + encodeURIComponent(t), '_blank', 'noopener');
		});
	}
})();
