(function () {
    function obloha() {
        var uvod = document.querySelector('.uvod');
        var platno = document.querySelector('.obloha');
        if (!uvod || !platno) {
            return;
        }
        var pokoj = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var kontext = platno.getContext('2d');
        var hviezdy = [];
        var prekazky = [];
        var prelet = null;
        var w = 0;
        var h = 0;
        var dpr = 1;

        function rozmer() {
            var r = uvod.getBoundingClientRect();
            w = Math.round(r.width);
            h = Math.round(r.height);
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            platno.width = Math.round(w * dpr);
            platno.height = Math.round(h * dpr);
            prekazky = [['.uvod-obsah', 34], ['.dole', 16]].map(function (p) {
                var o = uvod.querySelector(p[0]).getBoundingClientRect();
                return { x1: o.left - r.left - p[1], x2: o.right - r.left + p[1], y1: o.top - r.top - p[1], y2: o.bottom - r.top + p[1] };
            });
            var menu = document.querySelector('.menu').getBoundingClientRect();
            prekazky.push({ x1: menu.left - 16, x2: menu.right + 16, y1: 0, y2: menu.height + 2 * menu.top + 6 });
            var zrno = 1876;
            function nahoda() {
                zrno = zrno * 16807 % 2147483647;
                return zrno / 2147483647;
            }
            hviezdy = [];
            var pocet = Math.round(w * h / 13000);
            for (var i = 0; i < pocet; i++) {
                var x = nahoda() * w;
                var y = nahoda() * h;
                var jas = Math.pow(nahoda(), 3);
                if (y < 64 || vPrekazke(x, y)) {
                    continue;
                }
                hviezdy.push({ x: x, y: y, r: 0.45 + jas * 0.6, a: (0.14 + jas * 0.5) * Math.min(1, (h - y) / (h * 0.25)) });
            }
        }

        function vPrekazke(x, y) {
            return prekazky.some(function (p) {
                return x > p.x1 && x < p.x2 && y > p.y1 && y < p.y2;
            });
        }

        function draha() {
            for (var pokus = 0; pokus < 200; pokus++) {
                var sklon = 0.14 + Math.random() * 0.28;
                var vyska = h * (Math.random() * 1.1 - 0.25);
                var x = vyska < 0 ? -vyska / sklon : 0;
                var y = Math.max(0, vyska);
                var koniec = vyska + w * sklon;
                if (x > w * 0.4 || koniec > h * 0.94) {
                    continue;
                }
                var volna = true;
                for (var i = 0; i <= 80 && volna; i++) {
                    var bx = x + (w - x) * i / 80;
                    volna = !vPrekazke(bx, vyska + bx * sklon);
                }
                if (volna) {
                    var dlzka = Math.sqrt(Math.pow(w - x, 2) + Math.pow(koniec - y, 2));
                    return { x: x, y: y, dx: (w - x) / dlzka, dy: (koniec - y) / dlzka, dlzka: dlzka, cesta: -20, cas: 0 };
                }
            }
            return null;
        }

        function kresliHviezdy() {
            kontext.setTransform(dpr, 0, 0, dpr, 0, 0);
            kontext.clearRect(0, 0, w, h);
            kontext.fillStyle = '#DCEBFA';
            hviezdy.forEach(function (s) {
                kontext.globalAlpha = s.a;
                kontext.beginPath();
                kontext.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                kontext.fill();
            });
            kontext.globalAlpha = 1;
        }

        function kresliStopu(cas) {
            var chvost = Math.max(150, w * 0.22);
            prelet.cesta += (prelet.cas ? Math.min(50, cas - prelet.cas) : 0) / 1000 * (90 + w * 0.13);
            prelet.cas = cas;
            kresliHviezdy();
            if (prelet.cesta > prelet.dlzka + chvost + 20) {
                prelet = null;
                dalsia();
                return;
            }
            var hx = prelet.x + prelet.dx * prelet.cesta;
            var hy = prelet.y + prelet.dy * prelet.cesta;
            var kx = hx - prelet.dx * chvost;
            var ky = hy - prelet.dy * chvost;
            var stopa = kontext.createLinearGradient(kx, ky, hx, hy);
            stopa.addColorStop(0, 'rgba(150, 200, 245, 0)');
            stopa.addColorStop(0.6, 'rgba(176, 214, 248, 0.2)');
            stopa.addColorStop(1, 'rgba(244, 250, 255, 0.9)');
            kontext.fillStyle = stopa;
            kontext.beginPath();
            kontext.moveTo(kx, ky);
            kontext.lineTo(hx - prelet.dy * 0.9, hy + prelet.dx * 0.9);
            kontext.lineTo(hx + prelet.dx * 1.6, hy + prelet.dy * 1.6);
            kontext.lineTo(hx + prelet.dy * 0.9, hy - prelet.dx * 0.9);
            kontext.closePath();
            kontext.fill();
            kontext.save();
            kontext.translate(hx, hy);
            kontext.rotate(Math.atan2(prelet.dy, prelet.dx));
            kontext.scale(5, 1);
            var ziara = kontext.createRadialGradient(0, 0, 0, 0, 0, 4);
            ziara.addColorStop(0, 'rgba(206, 230, 255, 0.3)');
            ziara.addColorStop(1, 'rgba(160, 205, 245, 0)');
            kontext.fillStyle = ziara;
            kontext.fillRect(-4, -4, 5, 8);
            kontext.restore();
            requestAnimationFrame(kresliStopu);
        }

        function vypusti() {
            if (document.hidden || window.scrollY > h * 0.7) {
                dalsia();
                return;
            }
            prelet = draha();
            if (prelet) {
                requestAnimationFrame(kresliStopu);
            } else {
                dalsia();
            }
        }

        function dalsia() {
            setTimeout(vypusti, 5000 + Math.random() * 4000);
        }

        rozmer();
        kresliHviezdy();
        if (!pokoj) {
            setTimeout(vypusti, 900);
        }
        window.addEventListener('resize', function () {
            rozmer();
            kresliHviezdy();
        });
    }

    function rolovanie() {
        var hlavicka = document.querySelector('.hlavicka');
        var slova = [].slice.call(document.querySelectorAll('.veta .slovo'));
        var veta = document.querySelector('.veta');
        var riadky = [].slice.call(document.querySelectorAll('.projekty-zoznam li'));

        function obnov() {
            var vh = window.innerHeight;
            hlavicka.classList.toggle('je-posunuta', window.scrollY > vh * 0.6);
            if (veta && slova.length) {
                var r = veta.getBoundingClientRect();
                var postup = (vh * 0.82 - r.top) / (vh * 0.5 + r.height * 0.6);
                postup = Math.max(0, Math.min(1, postup));
                var svieti = postup * slova.length;
                slova.forEach(function (s, i) {
                    var a = Math.max(0, Math.min(1, svieti - i));
                    s.style.opacity = (0.16 + 0.84 * a).toFixed(3);
                });
            }
            if (riadky.length) {
                var najblizsi = null;
                var vzdialenost = Infinity;
                riadky.forEach(function (li) {
                    var b = li.getBoundingClientRect();
                    var d = Math.abs(b.top + b.height / 2 - vh * 0.5);
                    if (d < vzdialenost) {
                        vzdialenost = d;
                        najblizsi = li;
                    }
                });
                riadky.forEach(function (li) {
                    li.classList.toggle('je-aktivny', li === najblizsi);
                });
            }
        }

        window.addEventListener('scroll', obnov, { passive: true });
        window.addEventListener('resize', obnov);
        obnov();
    }

    document.addEventListener('DOMContentLoaded', function () {
        obloha();
        rolovanie();
    });
})();
