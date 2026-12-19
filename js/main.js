(function () {
    function obloha() {
        var uvod = document.querySelector('.uvod');
        var platno = document.querySelector('.obloha');
        if (!uvod || !platno) {
            return;
        }
        var w = 0;
        var h = 0;
        var v = 0;
        var dpr = 1;

        function rozmer() {
            var r = uvod.getBoundingClientRect();
            w = Math.round(r.width);
            h = Math.round(r.height);
            v = Math.round(h * 1.6);
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            platno.width = Math.round(w * dpr);
            platno.height = Math.round(v * dpr);
            var o = uvod.querySelector('.uvod-obsah').getBoundingClientRect();
            kresliOblohu({ x1: o.left - r.left - 34, x2: o.right - r.left + 34, y1: o.top - r.top - 34, y2: o.bottom - r.top + 34 });
        }

        function kresliOblohu(logo) {
            var k = platno.getContext('2d');
            var zrno = 1876;
            var uhol = -0.46;
            var pas = Math.max(120, Math.min(w, h) * 0.19);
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

            function plynule(t) {
                t = Math.min(1, Math.max(0, t));
                return t * t * (3 - 2 * t);
            }

            function hustota(x, y) {
                var dx = (x - w * 0.56) / pas;
                var dy = (y - h * 0.36) / pas;
                var pozdlz = dx * Math.cos(uhol) + dy * Math.sin(uhol) + 40;
                var napriec = dy * Math.cos(uhol) - dx * Math.sin(uhol);
                napriec += (sum(pozdlz * 0.5, napriec * 0.5 + 30) - 0.5) * 1.5;
                var jadro = Math.exp(-napriec * napriec * 0.95);
                var oblaky = plynule((sum(pozdlz * 1.15, napriec * 1.9 + 60) - 0.22) * 1.85);
                var zila = 1 - Math.abs(2 * sum(pozdlz * 0.75 + 9, napriec * 1.5 + 90) - 1);
                var prach = Math.pow(zila, 7) * Math.exp(-Math.pow(napriec - 0.08, 2) * 2.4);
                return jadro * oblaky * (1 - 0.9 * prach) * 0.9 + Math.exp(-napriec * napriec * 0.22) * 0.16;
            }

            function tlmenie(x, y) {
                var d = Math.sqrt(Math.pow((x - lx) / (logo.x2 - logo.x1), 2) + Math.pow((y - ly) / (logo.y2 - logo.y1), 2)) * 2;
                return Math.min(1, Math.max(0.3, d - 0.4)) * Math.min(1, Math.max(0.25, (y - 10) / 90)) * (1 - plynule((y - h * 0.45) / (v - h * 0.45)));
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

            var mierka = 4;
            var opar = document.createElement('canvas');
            opar.width = Math.ceil(w / mierka);
            opar.height = Math.ceil(v / mierka);
            var ko = opar.getContext('2d');
            var body = ko.createImageData(opar.width, opar.height);
            for (i = 0; i < opar.width * opar.height; i++) {
                var ox = (i % opar.width + 0.5) * mierka;
                var oy = (Math.floor(i / opar.width) + 0.5) * mierka;
                var svetlo = hustota(ox, oy);
                var sila = (34 * svetlo + nahoda()) * tlmenie(ox, oy) * (1 - plynule((oy - h * 0.3) / (h * 0.95)));
                var rozptyl = 255 / Math.max(1, sila);
                body.data[i * 4] = 86 + 70 * svetlo + (nahoda() - 0.5) * rozptyl;
                body.data[i * 4 + 1] = 128 + 38 * svetlo + (nahoda() - 0.5) * rozptyl;
                body.data[i * 4 + 2] = 186 + (nahoda() - 0.5) * rozptyl;
                body.data[i * 4 + 3] = sila;
            }
            ko.putImageData(body, 0, 0);
            k.setTransform(dpr, 0, 0, dpr, 0, 0);
            k.imageSmoothingQuality = 'high';
            k.drawImage(opar, 0, 0, opar.width * mierka, opar.height * mierka);
            var pocet = Math.round(w * v / 950);
            for (i = 0; i < pocet; i++) {
                hviezda(nahoda() * w, nahoda() * v, Math.pow(nahoda(), 8));
            }
            for (i = 0; i < pocet * 9; i++) {
                var hx = nahoda() * w;
                var hy = nahoda() * v;
                if (nahoda() < hustota(hx, hy) * 0.9) {
                    hviezda(hx, hy, Math.pow(nahoda(), 10) * 0.7);
                }
            }
            k.globalAlpha = 1;
        }

        function prekresli() {
            var r = uvod.getBoundingClientRect();
            if (Math.round(r.width) === w && Math.round(r.height) === h) {
                return;
            }
            rozmer();
        }

        var cakaj;
        setTimeout(function () {
            prekresli();
            platno.classList.add('je-hotova');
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
