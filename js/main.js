(function () {
    function bodky() {
        var uvod = document.querySelector('.uvod');
        var platno = document.querySelector('.bodky');
        if (!uvod || !platno) {
            return;
        }
        var pokoj = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var kontext = platno.getContext('2d');
        var zaciatok = performance.now();
        var naposledy = 0;
        var bezi = false;
        var mriezka = [];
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
            var krok = w < 700 ? 22 : 26;
            var sx = o.left - r.left + o.width / 2;
            var sy = o.top - r.top + o.height / 2;
            var rx = Math.max(150, o.width * 0.72) * 1.25;
            var ry = Math.max(130, o.height * 0.78) * 1.25;
            var dosah = Math.max(w, h) * 0.75;
            mriezka = [];
            for (var y = krok / 2; y < h; y += krok) {
                for (var x = krok / 2; x < w; x += krok) {
                    var okraj = Math.sqrt(Math.pow(x - w / 2, 2) + Math.pow(y - h / 2, 2)) / dosah;
                    var logo = Math.sqrt(Math.pow((x - sx) / rx, 2) + Math.pow((y - sy) / ry, 2));
                    var sila = Math.max(0, 1 - okraj * okraj) * Math.min(1, Math.max(0.12, (logo - 0.35) / 0.65)) * Math.min(1, Math.max(0, (y - 45) / 70));
                    if (sila > 0.02) {
                        mriezka.push({ x: x, y: y, u: x / w * 0.75 + y / h * 0.45, sila: sila });
                    }
                }
            }
        }

        function kresli(cas) {
            var poloha = -0.35 + (cas - zaciatok) / 9000 % 1 * 1.9;
            kontext.setTransform(dpr, 0, 0, dpr, 0, 0);
            kontext.clearRect(0, 0, w, h);
            kontext.fillStyle = '#9CC8F0';
            mriezka.forEach(function (b) {
                var vlna = pokoj ? 0 : Math.exp(-Math.pow((b.u - poloha) / 0.1, 2));
                var r = 0.85 + vlna * 0.45;
                kontext.globalAlpha = (0.2 + vlna * 0.3) * b.sila;
                kontext.fillRect(b.x - r, b.y - r, r * 2, r * 2);
            });
        }

        function krok(cas) {
            if (!bezi) {
                return;
            }
            if (cas - naposledy > 30) {
                naposledy = cas;
                kresli(cas);
            }
            requestAnimationFrame(krok);
        }

        function obnov() {
            var vidno = window.scrollY < h;
            if (pokoj || vidno === bezi) {
                return;
            }
            bezi = vidno;
            if (bezi) {
                requestAnimationFrame(krok);
            }
        }

        rozmer();
        kresli(zaciatok);
        obnov();
        window.addEventListener('scroll', obnov, { passive: true });
        window.addEventListener('resize', function () {
            rozmer();
            kresli(performance.now());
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
        bodky();
        rolovanie();
    });
})();
