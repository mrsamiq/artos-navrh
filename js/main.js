(function () {
    function rolovanie() {
        var slova = [].slice.call(document.querySelectorAll('.veta .slovo'));
        var veta = document.querySelector('.veta');
        var sekcia = document.querySelector('#kto-sme');

        function obnov() {
            var vh = window.innerHeight;
            if (veta && slova.length) {
                var r = veta.getBoundingClientRect();
                var koniec = r.top - sekcia.getBoundingClientRect().top + vh * 0.1;
                var postup = (vh * 0.82 - r.top) / Math.max(1, vh * 0.82 - koniec);
                if (window.scrollY + vh >= document.documentElement.scrollHeight - 2) {
                    postup = 1;
                }
                postup = Math.max(0, Math.min(1, postup));
                var svieti = postup * slova.length;
                slova.forEach(function (s, i) {
                    var a = Math.max(0, Math.min(1, svieti - i));
                    s.style.opacity = (0.16 + 0.84 * a).toFixed(3);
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
