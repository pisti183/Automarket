const fiok = Auth.aktualis();

// belépés nélkül nem látszik a kínálat
if (!fiok) {
    document.getElementById('belepesKell').hidden = false;
} else {
    document.getElementById('berlesTartalom').hidden = false;
    indul();
}

function indul() {
    const urlap = document.getElementById('foglalasUrlap');
    const uzenet = document.getElementById('uzenet');
    const osszeg = document.getElementById('osszeg');
    const atvetel = document.getElementById('atvetel');
    const visszaadas = document.getElementById('visszaadas');
    const racs = document.getElementById('autoRacs');
    let kivalasztott = null;

    // név és telefon a belépésből
    document.getElementById('nev').value = fiok.nev;
    document.getElementById('telefon').value = fiok.telefon;

    // a már lefoglalt időszakokat a kiválasztott autónál mutatjuk
    const foglaltInfo = document.createElement('p');
    foglaltInfo.className = 'urlap-sugo';
    foglaltInfo.hidden = true;
    document.getElementById('kivalasztott').parentElement.appendChild(foglaltInfo);
    let foglaltak = [];

    function atfedes() {
        if (!atvetel.value || !visszaadas.value) return null;
        return foglaltak.find(i => i.kezdet <= visszaadas.value && atvetel.value <= i.vege) || null;
    }

    async function foglaltakBetoltese(autoId) {
        foglaltak = [];
        foglaltInfo.hidden = true;
        const v = await Auth.foglaltIdoszakok(autoId);
        if (!v.ok || !kivalasztott || kivalasztott.id !== autoId) return;
        foglaltak = v.adat;
        foglaltInfo.textContent = foglaltak.length
            ? 'Már foglalt időszakok: ' + foglaltak.map(i => `${Auth.datumSzep(i.kezdet)} – ${Auth.datumSzep(i.vege)}`).join(', ')
            : 'Ez az autó a megadott időszakokban szabad.';
        foglaltInfo.hidden = false;
    }

    // múltbeli dátum nem jó
    const ma = Auth.maiDatum();
    atvetel.min = ma;
    visszaadas.min = ma;

    function osszegFrissites() {
        if (!kivalasztott || !atvetel.value || !visszaadas.value || visszaadas.value < atvetel.value) {
            osszeg.hidden = true;
            return;
        }
        const napok = Auth.napokSzama(atvetel.value, visszaadas.value);
        osszeg.textContent = `${napok} nap · ${Auth.penz(napok * kivalasztott.ar)}`;
        osszeg.hidden = false;
    }

    function kartyakAlaphelyzet() {
        racs.querySelectorAll('.berles-kartya').forEach(k => {
            k.classList.remove('aktiv');
            const gomb = k.querySelector('.berles-gomb');
            gomb.classList.remove('aktiv-gomb');
            gomb.textContent = 'Kiválaszt';
        });
    }

    // az autókat a backend adja
    function kartyaKeszites(auto) {
        const kartya = document.createElement('div');
        kartya.className = 'berles-kartya';

        const cim = document.createElement('h3');
        cim.textContent = `${auto.marka} ${auto.modell}`;

        const leiras = document.createElement('p');
        leiras.className = 'auto-leiras';
        leiras.textContent = `${auto.kivitel} • ${auto.valtoTipus} • ${auto.uzemanyag}`;

        const sor = document.createElement('div');
        sor.className = 'auto-ar-sor';
        const ar = document.createElement('span');
        ar.className = 'auto-ar';
        ar.textContent = `${Auth.penz(auto.napiAr)} / nap`;
        const gomb = document.createElement('span');
        gomb.className = 'berles-gomb';
        gomb.textContent = 'Kiválaszt';
        sor.append(ar, gomb);

        kartya.append(cim, leiras, sor);

        kartya.addEventListener('click', () => {
            kivalasztott = { id: auto.id, nev: `${auto.marka} ${auto.modell}`, ar: auto.napiAr };
            document.getElementById('kivalasztott').value =
                `${kivalasztott.nev} (${Auth.penz(kivalasztott.ar)} / nap)`;
            Auth.kiir(uzenet, "", false);

            kartyakAlaphelyzet();
            kartya.classList.add('aktiv');
            gomb.classList.add('aktiv-gomb');
            gomb.textContent = 'Kiválasztva ✓';
            osszegFrissites();
            foglaltakBetoltese(auto.id);
        });
        return kartya;
    }

    async function autokBetoltese() {
        const v = await Auth.berAutok();
        racs.innerHTML = "";
        if (!v.ok) {
            Auth.kiir(uzenet, v.hiba, true);
            racs.innerHTML = '<p style="grid-column: 1 / -1; color: #e74c3c;">Az autók betöltése nem sikerült.</p>';
            return;
        }
        if (v.adat.length === 0) {
            racs.innerHTML = '<p style="grid-column: 1 / -1; color: #94a3b8;">Jelenleg nincs bérelhető autó.</p>';
            return;
        }
        v.adat.forEach(auto => racs.appendChild(kartyaKeszites(auto)));
    }
    if (Auth.admin()) foglalasokKezelese();
    autokBetoltese();

    atvetel.addEventListener('change', () => {
        visszaadas.min = atvetel.value || ma;
        if (visszaadas.value && visszaadas.value < visszaadas.min) visszaadas.value = "";
        osszegFrissites();
    });
    visszaadas.addEventListener('change', osszegFrissites);

    urlap.addEventListener('submit', async (e) => {
        e.preventDefault();
        Auth.kiir(uzenet, "", false);

        if (!kivalasztott) {
            Auth.kiir(uzenet, 'Kérjük, válasszon egy autót a fenti kínálatból.', true);
            return;
        }
        if (!urlap.checkValidity()) {
            urlap.reportValidity();
            return;
        }
        if (atvetel.value < ma) {
            Auth.kiir(uzenet, 'Az átvétel dátuma nem lehet a múltban.', true);
            return;
        }
        if (visszaadas.value < atvetel.value) {
            Auth.kiir(uzenet, 'A visszaadás dátuma nem lehet korábbi az átvételnél.', true);
            return;
        }
        if (atfedes()) {
            Auth.kiir(uzenet, 'Ez az autó ebben az időszakban már foglalt.', true);
            return;
        }

        const eredmeny = await Auth.foglalasMentes({
            berAutoId: kivalasztott.id,
            atvetel: atvetel.value,
            visszaadas: visszaadas.value,
            helyszin: document.getElementById('helyszin').value
        });
        if (!eredmeny.ok) {
            Auth.kiir(uzenet, eredmeny.hiba, true);
            return;
        }

        const napok = Auth.napokSzama(atvetel.value, visszaadas.value);
        Auth.kiir(uzenet, `${eredmeny.uzenet} ${kivalasztott.nev}, ${Auth.datumSzep(atvetel.value)} – ${Auth.datumSzep(visszaadas.value)}, ${napok} nap, ${Auth.penz(napok * kivalasztott.ar)}. A foglalásait a Profil oldalon éri el.`, false);
        kivalasztott = null;
        foglaltak = [];
        foglaltInfo.hidden = true;
        atvetel.value = "";
        visszaadas.value = "";
        visszaadas.min = ma;
        osszeg.hidden = true;
        document.getElementById('kivalasztott').value = "";
        kartyakAlaphelyzet();
    });
}

function foglalasokKezelese() {
    const szekcio = document.createElement('div');
    szekcio.className = 'berles-szekcio';
    const cim = document.createElement('h2');
    cim.textContent = 'Összes foglalás';
    cim.classList.add('admin-cimsor');
    const lista = document.createElement('div');
    lista.className = 'admin-lista';
    szekcio.append(cim, lista);
    const elso = document.querySelector('#berlesTartalom .berles-szekcio');
    elso.parentNode.insertBefore(szekcio, elso);

    const helyszinek = ['Budapest (Központi Telephely - Autó u. 12.)', 'Budapest Liszt Ferenc Repülőtér (Terminál)'];

    cim.appendChild(Admin.plusGomb('Új foglalás', async () => {
        const autok = await Auth.berAutok();
        if (!autok.ok) {
            alert(autok.hiba);
            return;
        }
        Admin.urlap('Új foglalás felvétele', [
            { nev: 'berAutoId', cimke: 'Autó', opciok: autok.adat.map(a => ({ ertek: a.id, szoveg: `${a.marka} ${a.modell}` })) },
            { nev: 'nev', cimke: 'Teljes név' },
            { nev: 'email', cimke: 'E-mail cím' },
            { nev: 'atvetel', cimke: 'Átvétel', datum: true, min: Auth.maiDatum() },
            { nev: 'visszaadas', cimke: 'Visszaadás', datum: true, min: Auth.maiDatum() },
            { nev: 'helyszin', cimke: 'Átvételi helyszín', opciok: helyszinek, egesz: true }
        ], async adat => {
            if (adat.visszaadas < adat.atvetel) return { ok: false, hiba: 'A visszaadás nem lehet korábbi az átvételnél.' };
            adat.berAutoId = Number(adat.berAutoId);
            const m = await Auth.foglalasHozzaadas(adat);
            if (m.ok) betoltes();
            return m;
        });
    }));

    async function betoltes() {
        const v = await Auth.osszesFoglalas();
        lista.innerHTML = '';
        if (!v.ok) {
            lista.textContent = v.hiba;
            return;
        }
        if (v.adat.length === 0) {
            lista.textContent = 'Még nincs foglalás.';
            return;
        }
        v.adat.forEach(f => lista.appendChild(sor(f)));
    }

    function sor(f) {
        const elem = document.createElement('div');
        elem.className = 'admin-sor';

        const adatok = document.createElement('div');
        adatok.className = 'admin-sor-adat';
        const fo = document.createElement('strong');
        fo.textContent = f.auto;
        const reszlet = document.createElement('span');
        reszlet.textContent = `${f.nev || '-'} · ${f.email || '-'} · ${f.telefon || '-'}`;
        const idoszak = document.createElement('span');
        idoszak.textContent = `${Auth.datumSzep(f.atvetel)} – ${Auth.datumSzep(f.visszaadas)} · ${f.helyszin || '-'}`;
        adatok.append(fo, reszlet, idoszak);
        elem.appendChild(adatok);

        // módosítani és törölni a foglalás azonosítójával lehet
        if (f.id !== undefined) {
            const gombok = document.createElement('div');
            gombok.className = 'admin-sor-gombok';
            gombok.append(
                Admin.szerkesztGomb(() => Admin.urlap('Foglalás módosítása', [
                    { nev: 'atvetel', cimke: 'Átvétel', datum: true, ertek: f.atvetel },
                    { nev: 'visszaadas', cimke: 'Visszaadás', datum: true, ertek: f.visszaadas },
                    { nev: 'helyszin', cimke: 'Átvételi helyszín', opciok: helyszinek, ertek: f.helyszin, egesz: true }
                ], async adat => {
                    if (adat.visszaadas < adat.atvetel) return { ok: false, hiba: 'A visszaadás nem lehet korábbi az átvételnél.' };
                    const m = await Auth.foglalasModosit(f.id, adat);
                    if (m.ok) betoltes();
                    return m;
                })),
                Admin.kukaGomb(async () => {
                    if (!await Admin.megerosites(`Biztosan törli ezt a foglalást: ${f.auto}, ${f.nev || '-'}?`)) return;
                    const t = await Auth.foglalasLemond(f.id);
                    if (t.ok) betoltes();
                    else alert(t.hiba);
                })
            );
            elem.appendChild(gombok);
        }
        return elem;
    }

    betoltes();
}
