const Admin = (function () {
    function elem(tag, osztaly, szoveg) {
        const e = document.createElement(tag);
        if (osztaly) e.className = osztaly;
        if (szoveg !== undefined) e.textContent = szoveg;
        return e;
    }

    function ablak(cim) {
        const hatter = elem('div', 'admin-hatter');
        const doboz = elem('div', 'admin-doboz');
        doboz.appendChild(elem('h3', '', cim));
        hatter.appendChild(doboz);
        hatter.addEventListener('mousedown', e => { if (e.target === hatter) hatter.remove(); });
        document.body.appendChild(hatter);
        return { hatter, doboz };
    }

    function megerosites(szoveg) {
        return new Promise(kesz => {
            const { hatter, doboz } = ablak('Törlés');
            doboz.appendChild(elem('p', 'admin-szoveg', szoveg));
            const sor = elem('div', 'admin-gombok');
            const nem = elem('button', 'gomb-kicsi', 'Mégse');
            const igen = elem('button', 'gomb-kicsi veszely', 'Törlés');
            nem.type = igen.type = 'button';
            nem.onclick = () => { hatter.remove(); kesz(false); };
            igen.onclick = () => { hatter.remove(); kesz(true); };
            sor.append(nem, igen);
            doboz.appendChild(sor);
        });
    }

    function urlap(cim, mezok, mentes, extra) {
        const kiegeszites = extra || {};
        const { hatter, doboz } = ablak(cim);
        if (kiegeszites.szeles) doboz.classList.add('szeles');
        const urlap = elem('form', 'admin-urlap');
        const racs = elem('div', 'admin-racs');
        const beviteli = {};

        mezok.forEach(m => {
            const cimke = elem('label', '', m.cimke);
            let mezo;
            if (m.opciok) {
                mezo = elem('select');
                m.opciok.forEach(o => {
                    const ertek = typeof o === 'object' ? o.ertek : o;
                    const szoveg = typeof o === 'object' ? o.szoveg : o;
                    mezo.appendChild(new Option(szoveg, ertek));
                });
            } else if (m.hosszu) {
                mezo = elem('textarea');
                mezo.rows = 3;
            } else {
                mezo = elem('input');
                mezo.type = m.szam ? 'number' : (m.datum ? 'date' : 'text');
                if (m.szam) mezo.min = m.min !== undefined ? m.min : 0;
                if (m.szam && m.max !== undefined) mezo.max = m.max;
                if (m.szam && m.lepes) mezo.step = m.lepes;
                if (m.datum) mezo.max = '9999-12-31';
                if (m.datum && m.min !== undefined) mezo.min = m.min;
            }
            if (m.ertek !== undefined) mezo.value = m.ertek;
            mezo.required = m.kotelezo !== false;
            beviteli[m.nev] = mezo;
            cimke.appendChild(mezo);
            if (m.egesz) cimke.classList.add('egesz');
            racs.appendChild(cimke);
        });
        urlap.appendChild(racs);

        const jelolok = {};
        if (kiegeszites.jelolok) {
            urlap.appendChild(elem('p', 'admin-alcim', kiegeszites.jelolokCim || 'Felszereltség'));
            const jelRacs = elem('div', 'admin-jelolok');
            kiegeszites.jelolok.forEach(j => {
                const cimke = elem('label', 'admin-jelolo');
                const doboz = elem('input');
                doboz.type = 'checkbox';
                jelolok[j.nev] = doboz;
                cimke.append(doboz, document.createTextNode(' ' + j.cimke));
                jelRacs.appendChild(cimke);
            });
            urlap.appendChild(jelRacs);
        }

        const uzenet = elem('p', 'urlap-uzenet hiba');
        uzenet.hidden = true;
        const sor = elem('div', 'admin-gombok');
        const megse = elem('button', 'gomb-kicsi', 'Mégse');
        const ment = elem('button', 'gomb-kicsi igen', 'Mentés');
        megse.type = 'button';
        ment.type = 'submit';
        megse.onclick = () => hatter.remove();
        sor.append(megse, ment);
        urlap.append(uzenet, sor);
        doboz.appendChild(urlap);

        urlap.addEventListener('submit', async e => {
            e.preventDefault();
            const adat = {};
            mezok.forEach(m => {
                const ertek = beviteli[m.nev].value.trim();
                adat[m.nev] = m.szam ? Number(ertek) : ertek;
            });
            if (kiegeszites.jelolok) {
                adat.jelolok = {};
                Object.keys(jelolok).forEach(k => { adat.jelolok[k] = jelolok[k].checked; });
            }
            ment.disabled = true;
            const v = await mentes(adat);
            ment.disabled = false;
            if (v.ok) {
                hatter.remove();
            } else {
                uzenet.textContent = v.hiba;
                uzenet.hidden = false;
            }
        });
    }

    function szerkesztGomb(kattintas) {
        const gomb = elem('button', 'admin-szerkeszt');
        gomb.type = 'button';
        gomb.title = 'Módosítás';
        gomb.setAttribute('aria-label', 'Módosítás');
        gomb.innerHTML = '<i class="fa-solid fa-pen"></i>';
        gomb.onclick = e => { e.stopPropagation(); kattintas(); };
        return gomb;
    }

    function plusGomb(szoveg, kattintas) {
        const gomb = elem('button', 'admin-plusz');
        gomb.type = 'button';
        gomb.title = szoveg;
        gomb.setAttribute('aria-label', szoveg);
        gomb.innerHTML = '<i class="fa-solid fa-plus"></i><span>' + szoveg + '</span>';
        gomb.onclick = kattintas;
        return gomb;
    }

    function kukaGomb(kattintas) {
        const gomb = elem('button', 'admin-kuka');
        gomb.type = 'button';
        gomb.title = 'Törlés';
        gomb.setAttribute('aria-label', 'Törlés');
        gomb.innerHTML = '<i class="fa-solid fa-trash"></i>';
        gomb.onclick = e => { e.stopPropagation(); kattintas(); };
        return gomb;
    }

    return { urlap, megerosites, plusGomb, kukaGomb, szerkesztGomb };
})();
