(function () {
    function rolovanie() {
        var slova = [].slice.call(document.querySelectorAll('.veta .slovo'));
        var veta = document.querySelector('.veta');
        var sekcia = document.querySelector('#kto-sme');
        var riadky = [].slice.call(document.querySelectorAll('.projekty-zoznam li'));

        function obnov() {
            var vh = window.innerHeight;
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
        rolovanie();
    });
})();
