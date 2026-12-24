/* Dread Hunger Modded, the page. Everything here is an extra: without scripts the page shows all texts, pictures and the download. */
(function () {
	'use strict';
	var d = document, calm = matchMedia('(prefers-reduced-motion: reduce)');
	var all = function (q, r) { return Array.prototype.slice.call((r || d).querySelectorAll(q)); };

	/* the line at the top gets a ground and the button as soon as the first screen is gone */
	var bar = d.querySelector('.bar'), hero = d.querySelector('.hero .go');
	if ('IntersectionObserver' in window) {
		new IntersectionObserver(function (e) { bar.classList.toggle('on', !e[0].isIntersecting && e[0].boundingClientRect.top < 200); }, { rootMargin: '-70px 0px 0px' }).observe(hero);
		/* lamps go on, signs swing, rings settle when one gets there */
		var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .22 });
		all('.scene, .lamp, .steps > li').forEach(function (e) { io.observe(e); });
	} else { bar.classList.add('on'); all('.scene, .lamp, .steps > li').forEach(function (e) { e.classList.add('on'); }); }

	/* SIZES: how much the mods are right now, the same number the program shows */
	fetch('manifest.txt').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
		var n = 0; t.split(/\r?\n/).forEach(function (l) { var p = l.trim().split(/\s+/); if (p[0] === 'file') n += +p[3] || 0; });
		if (n > 1e6) all('[data-size]').forEach(function (e) { e.textContent = Math.round(n / 1e6) + ' MB'; });
	}).catch(function () {});

	/* after the button the steps are what one needs next, so go there. The browser gets the file meanwhile.
	   Edge asks before anything else, so its users see those two pictures first */
	if (d.documentElement.classList.contains('pc')) all('a.get').forEach(function (a) {
		a.addEventListener('click', function (e) {
			if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
			d.querySelector('#get .sub').textContent = 'Your browser is getting the file. Go on with step 2.';
			var to = d.getElementById('edge'); if (!to || !to.open || !d.documentElement.classList.contains('edge') || !to.offsetParent) to = d.getElementById('get');
			setTimeout(function () { to.scrollIntoView(); }, 400);
		});
	});

	/* not a Windows PC: the link goes to the clipboard */
	all('[data-copy]').forEach(function (b) {
		var old = b.textContent;
		b.addEventListener('click', function () {
			var done = function (ok) { b.textContent = ok ? 'Copied. Open it on your PC' : b.dataset.copy.replace(/^https:\/\/|\/$/g, ''); if (ok) setTimeout(function () { b.textContent = old; }, 4000); };
			if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(b.dataset.copy).then(function () { done(true); }, function () { done(false); }); else done(false);
		});
	});

	/* Edge asks before it keeps the file: for its users the two pictures are open from the start */
	var edge = d.getElementById('edge');
	if (edge && d.documentElement.classList.contains('edge')) edge.open = true;
	all('a[href="#edge"]').forEach(function (a) { a.addEventListener('click', function () { edge.open = true; }); });

	/* ---- a picture, large. Arrows and Escape work too */
	var box = d.querySelector('dialog.large');
	if (box && box.showModal) {
		var pan = box.querySelector('.pan'), stage = box.querySelector('.stage'), words = box.querySelector('p'), set = [], at = 0;
		var show = function (i) {
			at = (i + set.length) % set.length; var a = set[at], li = a.parentNode, h = li.querySelector('h3'), im = a.querySelector('img').cloneNode();
			im.loading = 'eager'; stage.textContent = ''; stage.appendChild(im); all('.ring', a).forEach(function (r) { stage.appendChild(r.cloneNode(true)); });
			words.textContent = ''; if (h) { var t = d.createElement('b'); t.textContent = h.textContent; words.appendChild(t); words.appendChild(d.createTextNode(' ')); }
			var p = li.querySelector('p').cloneNode(true); all('a', p).forEach(function (x) { x.remove(); }); words.appendChild(d.createTextNode(p.textContent.replace(/\s+/g, ' ').trim()));
		};
		all('.steps').forEach(function (s) {
			all('.shot', s).forEach(function (a) {
				a.addEventListener('click', function (e) {
					if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
					e.preventDefault(); set = all('.shot', s).filter(function (x) { return x.offsetParent; }); show(set.indexOf(a)); box.showModal(); aim(); box.querySelector('.next').focus({ preventScroll: true });
				});
			});
		});
		box.querySelector('.prev').addEventListener('click', function () { show(at - 1); aim(); });
		box.querySelector('.next').addEventListener('click', function () { show(at + 1); aim(); });
		box.querySelector('.close').addEventListener('click', function () { box.close(); });
		box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
		box.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(at + 1); else if (e.key === 'ArrowLeft') show(at - 1); });
		box.addEventListener('close', function () { if (set[at]) set[at].focus({ preventScroll: true }); });
		/* on an upright phone the picture is wider than the screen: begin where the ring is */
		var aim = function () { var r = stage.querySelectorAll('.ring'), z = r.length ? r[r.length - 1].style : null; pan.scrollLeft = (z ? (parseFloat(z.left) + parseFloat(z.width) / 2) / 100 : .5) * stage.clientWidth - pan.clientWidth / 2; };
		var x0 = null;
		stage.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 && pan.scrollWidth <= pan.clientWidth + 2 ? e.touches[0].clientX : null; }, { passive: true });
		stage.addEventListener('touchend', function (e) { if (x0 === null) return; var m = e.changedTouches[0].clientX - x0; if (Math.abs(m) > 44) show(at + (m < 0 ? 1 : -1)); x0 = null; });
	}

	/* ---- snow on the ice. Only while one looks at it */
	var snow = d.querySelector('.snow');
	if (snow && 'IntersectionObserver' in window && !calm.matches) {
		var g = snow.getContext('2d'), f = [], run = false, W, H, last = 0;
		var flake = d.createElement('canvas'), q = flake.getContext('2d'), soft; flake.width = flake.height = 32;
		soft = q.createRadialGradient(16, 16, 0, 16, 16, 16); soft.addColorStop(0, 'rgba(240,246,250,1)'); soft.addColorStop(.35, 'rgba(236,243,248,.7)'); soft.addColorStop(1, 'rgba(230,240,248,0)'); q.fillStyle = soft; q.fillRect(0, 0, 32, 32);
		/* every flake: place, how near it is (0 to 1), its own beat */
		var size = function () { var k = Math.min(devicePixelRatio || 1, 1.5); W = snow.width = snow.clientWidth * k; H = snow.height = snow.clientHeight * k; f = []; for (var i = Math.min(420, W * H / 3600); i > 0; i--) { var z = Math.random(); f.push([Math.random() * W, Math.random() * H, z * z * z, Math.random() * 6.3]); } };
		var draw = function (t) {
			if (!run) return; var s = Math.min(50, t - last) / 16.7, k = H / 800; last = t; g.clearRect(0, 0, W, H); var wind = 1.5 + Math.sin(t / 3100) * .8 + Math.sin(t / 890) * .3;
			f.forEach(function (p) {
				var v = (.55 + p[2] * 3.4) * k, r = (1.5 + p[2] * 9) * k;
				p[0] -= wind * v * s; p[1] += v * (.8 + .35 * Math.sin(t / 800 + p[3])) * s; if (p[0] < -20) { p[0] = W + 20; p[1] = Math.random() * H; } if (p[1] > H + 20) { p[1] = -20; p[0] = Math.random() * W * 1.3; }
				g.globalAlpha = p[2] > .45 ? .34 : .4 + p[2] * .9; g.drawImage(flake, p[0] - r, p[1] - r, r * 2, r * 2);
			});
			requestAnimationFrame(draw);
		};
		new IntersectionObserver(function (e) { var on = e[0].isIntersecting; if (on && !run) { run = true; if (!f.length) size(); last = performance.now(); requestAnimationFrame(draw); } else if (!on) run = false; }).observe(snow);
		addEventListener('resize', function () { if (f.length) size(); });
	}
})();
