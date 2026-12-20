/* =========================================================
   A Bottle of Stars — script.js
   ========================================================= */

(function () {
    "use strict";

    var STORAGE_KEY = "bottleOfStars:opened:v1";

    /* ---------- Data kategori ---------- */

    var CATEGORIES = {
        green: { name: "Dark green", label: "Compliments", base: "#2f7a4d", stroke: "#0f3d27" },
        yellow: { name: "Yellow", label: "Daily reminders", base: "#f5c518", stroke: "#a77a00" },
        sage: { name: "Sage green", label: "Hiking", base: "#a3be8c", stroke: "#4d6b42" },
        cream: { name: "Cream", label: "Random notes", base: "#f7e9c6", stroke: "#9b7d45" },
        peach: { name: "Dusty peach", label: "Flirting", base: "#e59f8a", stroke: "#a9553f" }
    };

    /* ---------- 20 pesan (teks persis sesuai permintaan) ---------- */

   var MESSAGES = [
    { id: 1, cat: "green", text: "serius deh, Mas tuh keren bangett. jangan malah sibuk nyari kurangnya diri sendiri teruss." },
    { id: 2, cat: "green", text: "you look better than you think. trust me." },
    { id: 3, cat: "green", text: "ngga semua orang punya daya tarik yang sama, dan Mas punya caranya sendiri." },
    { id: 4, cat: "green", text: "jangan minder teruss, padahal kalau dilihat-lihat Mas menarik juga." },

    { id: 5, cat: "yellow", text: "selamat pagi, Mas pendaki. dunia udah muter beberapa jam ini?, dan Mas masih sibuk sama alam mimpi." },
    { id: 6, cat: "yellow", text: "makan dulu, jangan sampai perut Mas kalah prioritas sama kegiatan." },
    { id: 7, cat: "yellow", text: "istirahat woy, nggak semua hal harus diselesaikan hari ini." },
    { id: 8, cat: "yellow", text: "jangan lupa sholat. sesibuk apa pun, jangan sampai kelewat ih." },
    { id: 9, cat: "yellow", text: "jangan lupa minum air yang cukup, apalagi kalau lagi sibuk di jalur." },
    { id: 10, cat: "yellow", text: "tidur yang cukup. jangan mentang-mentang malam sepi terus Mas begadang terus." },

    { id: 11, cat: "sage", text: "kalau pergi ke gunung, hati-hati ya, Mas. jangan cuma semangat sampai puncak." },
    { id: 12, cat: "sage", text: "semoga setiap perjalanan Mas selalu lancar dan pulang dengan selamat 💗." },
    { id: 13, cat: "sage", text: "jangan maksain diri kalau udah capek mass. porter kan juga manusia, bukan robot." },
    { id: 14, cat: "sage", text: "jangan lupa nikmatin pemandangannya, jangan sibuk foto-foto doang." },
    { id: 15, cat: "sage", text: "semoga nanti ada banyak gunung bagus yang bisa Mas datangi." },

    { id: 16, cat: "cream", text: "kalau lagi banyak pikiran, jangan dipendem sendirian terus." },
    { id: 17, cat: "cream", text: "semoga hari-hari Mas seterusnya menyenangkan." },
    { id: 18, cat: "cream", text: "jangan lupa kasih waktu buat diri sendiri." },
    { id: 19, cat: "cream", text: "btw, semoga Mas ketemu banyak orang baik di perjalanan." },

    { id: 20, cat: "peach", text: "mas ngga perlu khawatir soal aslinya. kalau di foto aja udah keren, masa aslinya kalah? aku malah penasaran pengen lihat versi dekatnya wkwk" }
];

var TOTAL = MESSAGES.length;

    /* ---------- Elemen DOM ---------- */

    var starsEl = document.getElementById("stars");
    var counterEl = document.getElementById("progressCounter");
    var fillEl = document.getElementById("progressFill");
    var trackEl = document.getElementById("progressTrack");
    var noteEl = document.getElementById("progressNote");

    var modalEl = document.getElementById("modal");
    var modalBackdrop = document.getElementById("modalBackdrop");
    var modalClose = document.getElementById("modalClose");
    var modalDone = document.getElementById("modalDone");
    var modalStar = document.getElementById("modalStar");
    var modalSwatch = document.getElementById("modalSwatch");
    var modalCategoryText = document.getElementById("modalCategoryText");
    var modalMessage = document.getElementById("modalMessage");

    /* ---------- State ---------- */

    var opened = loadOpened();
    var lastFocused = null;
    var starButtons = {};

    /* ---------- Utilitas ---------- */

    function mulberry32(seed) {
        var a = seed;
        return function () {
            a |= 0;
            a = (a + 0x6d2b79f5) | 0;
            var t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function hexToRgb(hex) {
        var h = hex.replace("#", "");
        return [
            parseInt(h.substring(0, 2), 16),
            parseInt(h.substring(2, 4), 16),
            parseInt(h.substring(4, 6), 16)
        ];
    }

    function mixColor(hexA, hexB, t) {
        var a = hexToRgb(hexA);
        var b = hexToRgb(hexB);
        var r = Math.round(a[0] + (b[0] - a[0]) * t);
        var g = Math.round(a[1] + (b[1] - a[1]) * t);
        var bl = Math.round(a[2] + (b[2] - a[2]) * t);
        return "rgb(" + r + "," + g + "," + bl + ")";
    }

    function polar(cx, cy, r, deg) {
        var a = (deg * Math.PI) / 180;
        return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    }

    function pts(arr) {
        return arr
            .map(function (p) {
                return p[0].toFixed(2) + "," + p[1].toFixed(2);
            })
            .join(" ");
    }

    /* Cahaya datang dari kiri atas (-135 derajat) */
    function lightFactor(deg) {
        return Math.cos(((deg + 135) * Math.PI) / 180);
    }

    function shade(base, f) {
        if (f >= 0) {
            return mixColor(base, "#ffffff", Math.min(f, 0.7));
        }
        return mixColor(base, "#000000", Math.min(-f, 0.6));
    }

    /* ---------- sessionStorage ----------
       Progres tetap ada saat halaman di-refresh,
       tetapi hilang saat tab/browser ditutup. */

    function loadOpened() {
        try {
            var raw = window.sessionStorage.getItem(STORAGE_KEY);
            var arr = JSON.parse(raw || "[]");
            if (Array.isArray(arr)) {
                var valid = arr.filter(function (n) {
                    return MESSAGES.some(function (m) {
                        return m.id === n;
                    });
                });
                return new Set(valid);
            }
        } catch (e) {
            /* abaikan, mulai dari kosong */
        }
        return new Set();
    }

    function saveOpened() {
        try {
            window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(opened)));
        } catch (e) {
            /* sessionStorage tidak tersedia */
        }
    }

    /* ---------- Origami lucky star (SVG) ---------- */

    function buildStarSVG(cat, uid) {
        var c = CATEGORIES[cat];
        var C = 50;
        var outer = [];
        var i;
        var k;

        for (i = 0; i < 10; i++) {
            outer.push(polar(C, C, i % 2 === 0 ? 46 : 25, -90 + 36 * i));
        }

        var faces = "";
        var folds = "";
        var center = "";

        /* 10 sisi lipatan segitiga dengan pencahayaan berbeda */
        for (i = 0; i < 10; i++) {
            var a = outer[i];
            var b = outer[(i + 1) % 10];
            var mid = -90 + 36 * i + 18;
            var f = lightFactor(mid) * 0.3 + (i % 2 === 0 ? 0.07 : -0.07);
            faces +=
                '<polygon points="' + C + "," + C + " " + pts([a, b]) +
                '" fill="' + shade(c.base, f) + '"/>';
            folds +=
                '<line x1="' + C + '" y1="' + C + '" x2="' + a[0].toFixed(2) +
                '" y2="' + a[1].toFixed(2) +
                '" stroke="rgba(0,0,0,0.16)" stroke-width="0.5"/>';
        }

        /* Bagian tengah (pentagon) yang sedikit menonjol */
        var inner = [];
        for (k = 0; k < 5; k++) {
            inner.push(polar(C, C, 13, -90 + 72 * k));
        }
        for (k = 0; k < 5; k++) {
            var pa = inner[k];
            var pb = inner[(k + 1) % 5];
            var pmid = -90 + 72 * k + 36;
            var pf = lightFactor(pmid) * 0.25 + 0.18;
            center +=
                '<polygon points="' + C + "," + C + " " + pts([pa, pb]) +
                '" fill="' + shade(c.base, pf) + '"/>';
        }
        center +=
            '<polygon points="' + pts(inner) +
            '" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="0.6" stroke-linejoin="round"/>';

        var gradId = "gloss-" + uid;
        var defs =
            "<defs>" +
            '<radialGradient id="' + gradId + '" cx="35%" cy="30%" r="75%">' +
            '<stop offset="0" stop-color="#ffffff" stop-opacity="0.45"/>' +
            '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>' +
            "</radialGradient>" +
            "</defs>";

        var gloss = '<polygon points="' + pts(outer) + '" fill="url(#' + gradId + ')"/>';
        var outline =
            '<polygon points="' + pts(outer) +
            '" fill="none" stroke="' + c.stroke +
            '" stroke-width="1.8" stroke-linejoin="round"/>';

        return (
            '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
            defs + faces + folds + center + gloss + outline +
            "</svg>"
        );
    }

    /* ---------- Posisi bintang di dalam botol ---------- */

    function buildSlots() {
        var rng = mulberry32(2024);
        var cols = 4;
        var rows = 5;
        var slots = [];
        var r;
        var c;

        for (r = 0; r < rows; r++) {
            for (c = 0; c < cols; c++) {
                var x = 18 + (64 / (cols - 1)) * c;
                var squeeze = r === 0 ? 0.7 : r === 1 ? 0.9 : 1;
                x = 50 + (x - 50) * squeeze + (rng() - 0.5) * 7;
                var y = 17 + (73 / (rows - 1)) * r + (rng() - 0.5) * 5;

                slots.push({
                    x: x,
                    y: y,
                    size: 15.5 + rng() * 4,
                    rot: (rng() - 0.5) * 50,
                    dx: 2 + rng() * 3.5,
                    dy: 2 + rng() * 3.5,
                    dur: 4.5 + rng() * 3.5,
                    delay: -rng() * 6,
                    z: 1 + Math.floor(rng() * 6)
                });
            }
        }

        /* Acak penempatan supaya warna tersebar */
        var order = [];
        var i;
        for (i = 0; i < slots.length; i++) {
            order.push(i);
        }
        for (i = order.length - 1; i > 0; i--) {
            var j = Math.floor(rng() * (i + 1));
            var tmp = order[i];
            order[i] = order[j];
            order[j] = tmp;
        }

        return { slots: slots, order: order };
    }

    function renderStars() {
        var layout = buildSlots();

        MESSAGES.forEach(function (msg, index) {
            var s = layout.slots[layout.order[index]];

            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "star";
            btn.dataset.id = String(msg.id);
            btn.dataset.category = msg.cat;
            btn.style.left = s.x.toFixed(2) + "%";
            btn.style.top = s.y.toFixed(2) + "%";
            btn.style.width = s.size.toFixed(2) + "%";
            btn.style.zIndex = String(s.z);
            btn.style.setProperty("--rot", s.rot.toFixed(1) + "deg");
            btn.style.setProperty("--dx", s.dx.toFixed(1) + "px");
            btn.style.setProperty("--dy", s.dy.toFixed(1) + "px");
            btn.style.setProperty("--dur", s.dur.toFixed(2) + "s");
            btn.style.setProperty("--delay", s.delay.toFixed(2) + "s");

            var inner = document.createElement("span");
            inner.className = "star-inner";
            inner.innerHTML = buildStarSVG(msg.cat, "s" + msg.id);
            btn.appendChild(inner);

            btn.addEventListener("click", function () {
                openModal(msg.id);
            });

            starButtons[msg.id] = btn;
            starsEl.appendChild(btn);
            updateStarState(msg.id);
        });
    }

    function updateStarState(id) {
        var btn = starButtons[id];
        if (!btn) {
            return;
        }
        var msg = MESSAGES.filter(function (m) {
            return m.id === id;
        })[0];
        var isOpen = opened.has(id);
        var cat = CATEGORIES[msg.cat];

        btn.classList.toggle("is-opened", isOpen);
        btn.setAttribute(
            "aria-label",
            "Bintang " + cat.name.toLowerCase() + ", kategori " + cat.label +
            (isOpen ? ", sudah dibuka" : ", belum dibuka")
        );
    }

    /* ---------- Progress ---------- */

    function updateProgress() {
        var n = opened.size;

        counterEl.textContent = n + "/" + TOTAL;
        fillEl.style.width = (n / TOTAL) * 100 + "%";
        trackEl.setAttribute("aria-valuenow", String(n));

        if (n === 0) {
            noteEl.textContent = "Pilih satu bintang untuk mulai.";
        } else if (n === TOTAL) {
            noteEl.textContent = "Semua bintang sudah terbuka.";
        } else {
            noteEl.textContent = "Masih ada " + (TOTAL - n) + " bintang yang menunggu.";
        }
    }

    /* ---------- Modal ---------- */

    function openModal(id) {
        var msg = MESSAGES.filter(function (m) {
            return m.id === id;
        })[0];
        if (!msg) {
            return;
        }
        var cat = CATEGORIES[msg.cat];

        lastFocused = document.activeElement;

        modalStar.innerHTML = buildStarSVG(msg.cat, "m" + msg.id);
        modalSwatch.className = "swatch swatch-" + msg.cat;
        modalCategoryText.textContent = cat.name + " — " + cat.label;
        modalMessage.textContent = msg.text;

        modalEl.classList.add("is-open");
        modalEl.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");

        if (!opened.has(id)) {
            opened.add(id);
            saveOpened();
            updateStarState(id);
            updateProgress();
        }

        modalClose.focus();
    }

    function closeModal() {
        if (!modalEl.classList.contains("is-open")) {
            return;
        }
        modalEl.classList.remove("is-open");
        modalEl.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");

        if (lastFocused && typeof lastFocused.focus === "function") {
            lastFocused.focus();
        }
    }

    modalClose.addEventListener("click", closeModal);
    modalDone.addEventListener("click", closeModal);
    modalBackdrop.addEventListener("click", closeModal);

    document.addEventListener("keydown", function (e) {
        if (!modalEl.classList.contains("is-open")) {
            return;
        }
        if (e.key === "Escape") {
            closeModal();
            return;
        }
        if (e.key === "Tab") {
            var first = modalClose;
            var last = modalDone;
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    /* ---------- Pepohonan (latar) ---------- */

    function buildTrees() {
        var host = document.getElementById("trees");
        if (!host) {
            return;
        }
        var rng = mulberry32(77);
        var frag = document.createDocumentFragment();
        var rowsConfig = [
            { count: 34, cls: "tree-back", min: 60, max: 110 },
            { count: 22, cls: "tree-front", min: 90, max: 160 }
        ];

        rowsConfig.forEach(function (row) {
            for (var i = 0; i < row.count; i++) {
                var t = document.createElement("span");
                var h = row.min + rng() * (row.max - row.min);
                t.className = "tree " + row.cls;
                t.style.height = h.toFixed(0) + "px";
                t.style.width = (h * 0.55).toFixed(0) + "px";
                t.style.left = (i / (row.count - 1)) * 100 + (rng() - 0.5) * 4 + "%";
                t.style.marginLeft = "-" + (h * 0.275).toFixed(0) + "px";
                frag.appendChild(t);
            }
        });

        host.appendChild(frag);
    }

    /* ---------- Inisialisasi ---------- */

    buildTrees();
    renderStars();
    updateProgress();
})();