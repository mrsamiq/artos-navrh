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
        var logo = {};
        var prelet = null;
        var w = 0;
        var h = 0;
        var dpr = 1;

        function rozmer() {
            var r = uvod.getBoundingClientRect();
            var o = uvod.querySelector('.uvod-obsah').getBoundingClientRect();
            w = Math.round(r.width);
            h = Math.round(r.height);
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            platno.width = Math.round(w * dpr);
            platno.height = Math.round(h * dpr);
            logo = { x1: o.left - r.left - 40, x2: o.right - r.left + 40, y1: o.top - r.top - 40, y2: o.bottom - r.top + 40 };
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
                if (y < 64 || vLogu(x, y) || Math.abs(x - w / 2) < 40 && y > h - 90) {
                    continue;
                }
                hviezdy.push({ x: x, y: y, r: 0.45 + jas * 0.6, a: (0.14 + jas * 0.5) * Math.min(1, (h - y) / (h * 0.25)) });
            }
        }

        function vLogu(x, y) {
            return x > logo.x1 && x < logo.x2 && y > logo.y1 && y < logo.y2;
        }

        function draha() {
            var dlzka = Math.min(620, Math.max(260, w * 0.42));
            var uhol = 0.36;
            for (var pokus = 0; pokus < 60; pokus++) {
                var x = w * (-0.08 + Math.random() * 0.85);
                var y = h * (0.1 + Math.random() * 0.62);
                var volna = true;
                for (var i = 0; i <= 24; i++) {
                    var bx = x + Math.cos(uhol) * dlzka * i / 24;
                    var by = y + Math.sin(uhol) * dlzka * i / 24;
                    if (vLogu(bx, by) || by > h * 0.88) {
                        volna = false;
                        break;
                    }
                }
                if (volna) {
                    return { x: x, y: y, dx: Math.cos(uhol), dy: Math.sin(uhol), dlzka: dlzka, zaciatok: performance.now(), trvanie: 1150 + Math.random() * 350 };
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
            var t = Math.max(0, (cas - prelet.zaciatok) / prelet.trvanie);
            kresliHviezdy();
            if (t >= 1) {
                prelet = null;
                dalsia();
                return;
            }
            var cesta = 1 - Math.pow(1 - t, 1.6);
            var chvost = prelet.dlzka * 0.5 * Math.min(1, t / 0.35);
            var jas = Math.min(1, t / 0.18) * Math.min(1, (1 - t) / 0.45);
            var hx = prelet.x + prelet.dx * prelet.dlzka * cesta;
            var hy = prelet.y + prelet.dy * prelet.dlzka * cesta;
            var kx = hx - prelet.dx * chvost;
            var ky = hy - prelet.dy * chvost;
            var stopa = kontext.createLinearGradient(kx, ky, hx, hy);
            stopa.addColorStop(0, 'rgba(150, 200, 245, 0)');
            stopa.addColorStop(0.6, 'rgba(176, 214, 248, ' + (0.22 * jas).toFixed(3) + ')');
            stopa.addColorStop(1, 'rgba(244, 250, 255, ' + (0.95 * jas).toFixed(3) + ')');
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
            ziara.addColorStop(0, 'rgba(206, 230, 255, ' + (0.34 * jas).toFixed(3) + ')');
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
            setTimeout(vypusti, 3800 + Math.random() * 3200);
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
