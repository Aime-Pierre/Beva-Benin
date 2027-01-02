(function () {
    var h = document.getElementById('h'), mur = document.getElementById('mur'), B = document.body, calme = matchMedia('(prefers-reduced-motion:reduce)').matches, fige = false;
    // trois copies de chaque colonne : la boucle ne montre jamais de bord
    var cols = [].map.call(mur.children, function (c) {
        var f = c.firstElementChild, a = [].slice.call(f.children);
        [0, 1].forEach(function (z) {
            var fr = document.createDocumentFragment();
            a.forEach(function (k) {
                fr.appendChild(k.cloneNode(true));
            });
            z ? f.appendChild(fr) : f.insertBefore(fr, f.firstChild);
        });
        return { c: c, f: f, n: a.length };
    });
    function place() {
        cols.forEach(function (o) {
            var k = o.f.children, p = k[o.n].offsetTop - k[0].offsetTop, m = k[o.n];
            o.f.style.setProperty('--y0', -(m.offsetTop + m.offsetHeight / 2) + 'px');
            o.f.style.setProperty('--p', p + 'px');
            o.f.style.setProperty('--s', (p / 26) + 's');
        });
    }
    place();
    addEventListener('resize', place);
    if (!calme)
        mur.classList.add('vit');
    // une seule vidéo contient les 12 clips ; chaque carte en affiche une case
    var TW = 240, TH = 426, cv = [].map.call(document.querySelectorAll('canvas[data-t]'), function (c) {
        return { c: c, x: c.getContext('2d'), t: +c.dataset.t, v: false };
    });
    function dessine(s, tout) {
        cv.forEach(function (o) {
            if (tout || o.v)
                o.x.drawImage(s, (o.t % 4) * TW, (o.t / 4 | 0) * TH, TW, TH, 0, 0, TW, TH);
        });
    }
    var af = new Image();
    af.onload = function () {
        mur.classList.add('pret');
        dessine(af, true);
        film();
    };
    af.src = 'img/mur/atlas.webp';
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                cv.forEach(function (o) {
                    if (o.c === e.target)
                        o.v = e.isIntersecting;
                });
            });
        });
        cv.forEach(function (o) {
            io.observe(o.c);
        });
    }
    else
        cv.forEach(function (o) {
            o.v = true;
        });
    var vid = null;
    function film() {
        if (calme || (navigator.connection && navigator.connection.saveData))
            return;
        vid = document.createElement('video');
        vid.muted = vid.loop = vid.playsInline = true;
        vid.setAttribute('playsinline', '');
        vid.src = 'img/mur/atlas.mp4';
        var d = 0;
        function im() {
            var n = performance.now();
            if (n - d > 40 && vid.readyState > 1 && !vid.paused && cv.some(function (o) {
                return o.v;
            })) {
                d = n;
                dessine(vid);
            }
            requestAnimationFrame(im);
        }
        vid.addEventListener('playing', function () {
            requestAnimationFrame(im);
        }, { once: true });
        joue(vid);
    }
    function joue(v) {
        var p = v.play();
        p && p.catch(function () {
            addEventListener('pointerdown', function () {
                if (!fige)
                    v.play().catch(function () {
                    });
            }, { once: true });
        });
    }
    // IA, anglais, japonais : le titre et la phrase changent ensemble
    var q = document.getElementById('cmd'), tour = document.getElementById('tour').children, tr = document.getElementById('trois').children, dire = [["Crée une vidéo pour un maquis", 'fr', 4200], ["Nice to meet you. I'm from Benin.", 'en', 3400], ["はじめまして。ベナンから来ました。", 'ja', 3400]], e = 0, tm = [];
    function etat(i) {
        tm.forEach(clearTimeout);
        tm = [];
        var av = e;
        e = i;
        [].forEach.call(tour, function (s, j) {
            s.className = j === i ? 'la' : (j === av && j !== i ? 'parti' : '');
        });
        [].forEach.call(tr, function (s, j) {
            s.className = j === i ? 'la' : '';
            s.style.setProperty('--t', dire[i][2] + 'ms');
        });
        var s = dire[i][0], pas = i === 2 ? 34 : 14;
        q.lang = dire[i][1];
        for (var n = 0; n <= s.length; n++)
            (function (n) {
                tm.push(setTimeout(function () {
                    q.textContent = s.slice(0, n);
                }, n * pas));
            })(n);
        tm.push(setTimeout(function () {
            etat((i + 1) % 3);
        }, dire[i][2]));
    }
    [].forEach.call(tr, function (li, i) {
        li.setAttribute('role', 'button');
        li.setAttribute('tabindex', '0');
        li.setAttribute('aria-label', 'Voir : ' + li.textContent.trim());
        function choisir() {
            if (fige)
                document.getElementById('pause').click();
            etat(i);
        }
        li.addEventListener('click', choisir);
        li.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                choisir();
            }
        });
    });
    if (!calme)
        etat(0);
    document.getElementById('pause').onclick = function () {
        fige = !fige;
        B.classList.toggle('fige', fige);
        this.setAttribute('aria-label', fige ? 'Relancer les animations' : 'Arrêter les animations');
        this.querySelector('span').textContent = fige ? 'Reprendre' : 'Pause';
        if (fige) {
            tm.forEach(clearTimeout);
            q.textContent = dire[e][0];
            if (vid)
                vid.pause();
        }
        else {
            etat(e);
            if (vid)
                joue(vid);
        }
    };
    // plus bas : on ne lance que ce qui est à l'écran
    if ('IntersectionObserver' in window) {
        var ec = document.getElementById('ecole');
        new IntersectionObserver(function (x, o) {
            if (x[0].isIntersecting) {
                ec.classList.add('vu');
                o.disconnect();
            }
        }, { threshold: .35 }).observe(ec);
        if (!calme) {
            var iv = new IntersectionObserver(function (x) {
                x.forEach(function (y) {
                    y.isIntersecting && !fige ? joue(y.target) : y.target.pause();
                });
            }, { threshold: .2 });
            document.querySelectorAll('video[data-c]').forEach(function (v) {
                iv.observe(v);
            });
        }
    }
    // comparer : on glisse, l'affiche change
    var D = document, cmp = D.getElementById('cmp'), ri = cmp.querySelector('input');
    ri.addEventListener('input', function () {
        cmp.classList.remove('va');
        cmp.style.setProperty('--x', ri.value + '%');
    });
    cmp.addEventListener('pointerdown', function () {
        cmp.classList.remove('va');
    });
    function vu(el, f, s) {
        if (!('IntersectionObserver' in window)) {
            f(true);
            return;
        }
        new IntersectionObserver(function (x, o) {
            f(x[0].isIntersecting, o);
        }, { threshold: s || .4 }).observe(el);
    }
    vu(cmp, function (v, o) {
        if (v && !calme) {
            cmp.classList.add('va');
            o && o.disconnect();
        }
    }, .55);
    // Claude Code : trois demandes, trois écrans
    var cl = D.getElementById('claude'), ct;
    vu(cl, function (v) {
        clearInterval(ct);
        if (calme) {
            cl.dataset.e = 2;
            return;
        }
        if (v)
            ct = setInterval(function () {
                if (!fige)
                    cl.dataset.e = (+cl.dataset.e + 1) % 3;
            }, 2600);
    }, .35);
    [].forEach.call(cl.querySelectorAll('.dem li'), function (l, i) {
        l.addEventListener('click', function () {
            clearInterval(ct);
            cl.dataset.e = i;
        });
    });
    var fi = D.getElementById('fin');
    vu(fi.querySelector('.nuit'), function (v, o) {
        if (v) {
            fi.classList.add('vu');
            o && o.disconnect();
        }
    }, .55);
    // comparateur : l'étiquette du côté presque fermé s'efface
    var cmpIn = D.querySelector('.cmp input');
    if (cmpIn) {
        var etG = D.querySelector('.et.g'), etD = D.querySelector('.et.d');
        cmpIn.addEventListener('input', function () {
            var v = +cmpIn.value;
            etG.style.opacity = v < 18 ? '0' : '1';
            etD.style.opacity = v > 82 ? '0' : '1';
        });
    }
    // barre du bas
    var bas = D.getElementById('bas'), dh = true, df = false, dp = false, ds = false, ly = 0;
    function bb() {
        bas.classList.toggle('la', !dh && !df && !dp && !ds);
    }
    addEventListener('scroll', function () {
        var y = scrollY;
        if (y > ly + 10 && y > 700)
            ds = true;
        else if (y < ly - 10)
            ds = false;
        ly = y;
        bb();
    }, { passive: true });
    vu(h, function (v) {
        dh = v;
        bb();
    }, .05);
    vu(fi, function (v) {
        df = v;
        bb();
    }, .05);
    vu(D.querySelector('.total'), function (v) {
        dp = v;
        bb();
    }, .3);
    // prix et message WhatsApp
    var N = '\u00a0', NOM = { video: 'montage vidéo', design: 'design graphique/marketing', web: 'services web', en: 'anglais', ja: 'japonais' }, cs = [].slice.call(D.querySelectorAll('#sel input')), $ = function (i) {
        return D.getElementById(i);
    };
    function fm(n) {
        return String(n).replace(/\B(?=(\d{3})+$)/g, N);
    }
    function tarif(a) {
        var n = a.length;
        if (!n)
            return [105000, 'Coche tes cours pour voir ton total.', '', ''];
        if (n === 2 && a.indexOf('en') >= 0 && a.indexOf('ja') >= 0)
            return [210000, 'Anglais + japonais, 3 mois', '105' + N + '000 par cours' + N + ': pas de tarif groupé pour ces deux-là.', ''];
        if (n === 2)
            return [150000, '2 cours, 3 mois', 'En une fois, ou 100' + N + '000 puis 50' + N + '000 avant la fin du mois suivant.', 'Soit 75' + N + '000 FCFA par cours.'];
        if (n === 3)
            return [200000, '3 cours, 3 mois', 'En une fois, ou 150' + N + '000 puis 50' + N + '000 avant la fin du mois suivant.', 'Soit environ 66' + N + '700 FCFA par cours.'];
        if (n > 3)
            return [0, n + ' cours, 3 mois', 'Pour ce prix, écris-nous sur WhatsApp.', ''];
        return [105000, '1 cours, 3 mois', 'Paiement en une seule fois.', ''];
    }
    function calc() {
        var a = cs.filter(function (c) {
            return c.checked;
        }).map(function (c) {
            return c.value;
        }), n = a.length, t = tarif(a), m = 'Bonjour BEVA, je vise la rentrée de février 2027. ', l = a.map(function (i) {
            return NOM[i];
        }), nn = l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0];
        m += !n ? "J'aimerais en savoir plus sur vos cours." : (n > 1 ? 'Cours choisis : ' : 'Cours choisi : ') + nn + (t[0] ? ' (' + fm(t[0]) + ' FCFA). Comment m\'inscrire ?' : '. Quel est le prix ?');
        $('tn').textContent = !n ? 'Dès ' + fm(t[0]) + N + 'FCFA' : t[0] ? fm(t[0]) + N + 'FCFA' : 'On en parle.';
        $('ts').textContent = t[1];
        $('t1').textContent = t[2];
        $('t2').textContent = t[3];
        $('t3').textContent = a.some(function (i) {
            return i !== 'en' && i !== 'ja';
        }) ? 'Ordinateur portable obligatoire.' : '';
        var ia = a.some(function (i) {
            return i !== 'en' && i !== 'ja';
        }), L = ['2 séances de 2 heures par semaine' + (n > 1 ? ', pour chaque cours' : '')];
        if (ia)
            L.push('Claude Code pendant 3 mois', "Le système d'apprentissage BEVA, étape par étape", 'Projet final accompagné : ta première proposition à un vrai commerce, ou les créations de ta propre marque', "L'école pour travailler entre les cours, pendant les heures d'ouverture");
        if (a.indexOf('en') >= 0)
            L.push("L'English Club, chaque semaine");
        if (a.indexOf('ja') >= 0)
            L.push('Le manuel de japonais pour francophones', 'La révision entre élèves, chaque semaine');
        L.push("L'enregistrement des séances, le lendemain", 'Un certificat à ton nom, une fois le programme terminé et payé');
        $('inclus').innerHTML = L.map(function (x) {
            return '<li>' + x.replace(/(\d) /g, '$1' + N) + '</li>';
        }).join('');
        $('demande').textContent = !n ? 'Écrire à BEVA sur WhatsApp' : n === 1 ? 'Demander ce cours' : 'Demander ces ' + n + ' cours';
        $('bp').innerHTML = n ? '<b>' + (t[0] ? fm(t[0]) + N + 'FCFA' : n + ' cours') + '</b>' + (t[0] ? n + ' cours, 3' + N + 'mois' : 'prix sur WhatsApp') : '<b>Dès 105' + N + '000 FCFA</b>3' + N + 'mois de cours';
        [].forEach.call(D.querySelectorAll('[data-wa]'), function (e) {
            e.href = 'https://wa.me/2290159717192?text=' + encodeURIComponent(m);
        });
    }
    cs.forEach(function (c) {
        c.addEventListener('change', calc);
    });
    [].forEach.call(D.querySelectorAll('a[data-c]'), function (e) {
        e.addEventListener('click', function () {
            cs.forEach(function (c) {
                if (c.value === e.dataset.c)
                    c.checked = true;
            });
            calc();
        });
    });
    [].forEach.call(D.querySelectorAll('[data-set]'), function (e) {
        e.addEventListener('click', function () {
            var s = e.dataset.set.split(',');
            cs.forEach(function (c) {
                c.checked = s.indexOf(c.value) >= 0;
            });
            calc();
            $('tn').scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' });
        });
    });
    calc();
})();
