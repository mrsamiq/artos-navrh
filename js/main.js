(function () {
    function obloha() {
        var uvod = document.querySelector('.uvod');
        var platno = document.querySelector('.obloha');
        if (!uvod || !platno) {
            return;
        }
        var pokoj = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var kontext = platno.getContext('2d');
        var podklad = document.createElement('canvas');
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
            kresliOblohu();
        }

        function kresliOblohu() {
            var k = podklad.getContext('2d');
            var zrno = 1876;
            var uhol = -0.46;
            var pas = Math.max(120, Math.min(w, h) * 0.19);
            var logo = prekazky[0];
            var lx = (logo.x1 + logo.x2) / 2;
            var ly = (logo.y1 + logo.y2) / 2;
            var tabulka = [];
            var i;

            function nahoda() {
                zrno = zrno * 16807 % 2147483647;
                return zrno / 2147483647;
            }

            for (i = 0; i < 4096; i++) {
                tabulka.push(nahoda());
            }

            function bod(x, y) {
                return tabulka[(x * 57 + y * 131 + x * y * 7 & 4095)];
            }

            function sum(x, y) {
                var vysledok = 0;
                var sila = 0.5;
                for (var o = 0; o < 5; o++) {
                    var xi = Math.floor(x);
                    var yi = Math.floor(y);
                    var u = x - xi;
                    var v = y - yi;
                    u = u * u * (3 - 2 * u);
                    v = v * v * (3 - 2 * v);
                    vysledok += sila * ((bod(xi, yi) * (1 - u) + bod(xi + 1, yi) * u) * (1 - v) + (bod(xi, yi + 1) * (1 - u) + bod(xi + 1, yi + 1) * u) * v);
                    x = x * 2.03 + 11.7;
                    y = y * 2.03 + 5.3;
                    sila *= 0.5;
                }
                return vysledok / 0.97;
            }

            function hustota(x, y) {
                var dx = (x - w * 0.56) / pas;
                var dy = (y - h * 0.36) / pas;
                var pozdlz = dx * Math.cos(uhol) + dy * Math.sin(uhol) + 40;
                var napriec = dy * Math.cos(uhol) - dx * Math.sin(uhol);
                napriec += (sum(pozdlz * 0.5, napriec * 0.5 + 30) - 0.5) * 1.5;
                var jadro = Math.exp(-napriec * napriec * 0.95);
                var oblaky = Math.min(1, Math.max(0, (sum(pozdlz * 1.15, napriec * 1.9 + 60) - 0.3) * 2.3));
                var zila = 1 - Math.abs(2 * sum(pozdlz * 0.75 + 9, napriec * 1.5 + 90) - 1);
                var prach = Math.pow(zila, 7) * Math.exp(-Math.pow(napriec - 0.08, 2) * 2.4);
                return jadro * oblaky * (1 - 0.9 * prach);
            }

            function tlmenie(x, y) {
                var d = Math.sqrt(Math.pow((x - lx) / (logo.x2 - logo.x1), 2) + Math.pow((y - ly) / (logo.y2 - logo.y1), 2)) * 2;
                return Math.min(1, Math.max(0.3, d - 0.4)) * Math.min(1, Math.max(0.25, (y - 10) / 90)) * Math.min(1, Math.max(0, (h - y) / (h * 0.3)));
            }

            function hviezda(x, y, jas) {
                var a = (0.23 + 0.47 * jas) * tlmenie(x, y);
                var r = 0.4 + 0.55 * jas;
                var teplo = nahoda();
                k.fillStyle = teplo < 0.18 ? '#EEDBC6' : teplo < 0.52 ? '#B4CDEE' : '#D8E3F0';
                k.globalAlpha = a;
                k.beginPath();
                k.arc(x, y, r, 0, Math.PI * 2);
                k.fill();
            }

            podklad.width = platno.width;
            podklad.height = platno.height;
            var mierka = 4;
            var opar = document.createElement('canvas');
            opar.width = Math.ceil(w / mierka);
            opar.height = Math.ceil(h / mierka);
            var ko = opar.getContext('2d');
            var body = ko.createImageData(opar.width, opar.height);
            for (i = 0; i < opar.width * opar.height; i++) {
                var ox = (i % opar.width + 0.5) * mierka;
                var oy = (Math.floor(i / opar.width) + 0.5) * mierka;
                var svetlo = hustota(ox, oy);
                body.data[i * 4] = 112 + 44 * svetlo;
                body.data[i * 4 + 1] = 142 + 24 * svetlo;
                body.data[i * 4 + 2] = 186;
                body.data[i * 4 + 3] = 34 * svetlo * tlmenie(ox, oy) + nahoda();
            }
            ko.putImageData(body, 0, 0);
            k.setTransform(dpr, 0, 0, dpr, 0, 0);
            k.imageSmoothingQuality = 'high';
            k.drawImage(opar, 0, 0, opar.width * mierka, opar.height * mierka);
            var pocet = Math.round(w * h / 950);
            for (i = 0; i < pocet; i++) {
                hviezda(nahoda() * w, nahoda() * h, Math.pow(nahoda(), 8));
            }
            for (i = 0; i < pocet * 9; i++) {
                var hx = nahoda() * w;
                var hy = nahoda() * h;
                if (nahoda() < hustota(hx, hy) * 0.9) {
                    hviezda(hx, hy, Math.pow(nahoda(), 10) * 0.7);
                }
            }
            k.globalAlpha = 1;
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
            kontext.setTransform(1, 0, 0, 1, 0, 0);
            kontext.clearRect(0, 0, platno.width, platno.height);
            kontext.drawImage(podklad, 0, 0);
            kontext.setTransform(dpr, 0, 0, dpr, 0, 0);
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
            stopa.addColorStop(0.6, 'rgba(176, 214, 248, 0.15)');
            stopa.addColorStop(1, 'rgba(236, 244, 252, 0.72)');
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
            ziara.addColorStop(0, 'rgba(206, 230, 255, 0.2)');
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

        function prekresli() {
            var r = uvod.getBoundingClientRect();
            if (Math.round(r.width) === w && Math.round(r.height) === h) {
                return;
            }
            rozmer();
            kresliHviezdy();
        }

        var cakaj;
        setTimeout(function () {
            prekresli();
            platno.classList.add('je-hotova');
            if (!pokoj) {
                setTimeout(vypusti, 1200);
            }
            window.addEventListener('resize', function () {
                clearTimeout(cakaj);
                cakaj = setTimeout(prekresli, 150);
            });
        }, 60);
    }

    function rolovanie() {
        var hlavicka = document.querySelector('.hlavicka');
        var slova = [].slice.call(document.querySelectorAll('.veta .slovo'));
        var veta = document.querySelector('.veta');
        var sekcia = document.querySelector('#kto-sme');
        var riadky = [].slice.call(document.querySelectorAll('.projekty-zoznam li'));

        function obnov() {
            var vh = window.innerHeight;
            hlavicka.classList.toggle('je-posunuta', window.scrollY > vh * 0.6);
            if (veta && slova.length) {
                var r = veta.getBoundingClientRect();
                var koniec = r.top - sekcia.getBoundingClientRect().top + vh * 0.1;
                var postup = (vh * 0.82 - r.top) / Math.max(1, vh * 0.82 - koniec);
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
