(function () {
    function vyrovnaj() {
        var casti = [].slice.call(document.querySelectorAll('.artos, .projekty, .partneri'));

        function nastav() {
            var najvyssia = 0;
            casti.forEach(function (c) {
                c.style.minHeight = '';
            });
            casti.forEach(function (c) {
                najvyssia = Math.max(najvyssia, c.offsetHeight);
            });
            casti.forEach(function (c) {
                c.style.minHeight = najvyssia + 'px';
            });
        }

        nastav();
        window.addEventListener('resize', nastav);
        window.addEventListener('load', nastav);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(nastav);
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        vyrovnaj();
    });
})();
