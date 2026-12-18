// beállítások
// a backend címe az auth.js tetején van (API_ALAP)

const HIANYZO_KEP =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260">' +
        '<rect width="100%" height="100%" fill="#2b2b2b"/>' +
        '<text x="50%" y="50%" fill="#888" font-size="20" font-family="sans-serif" ' +
        'text-anchor="middle" dominant-baseline="middle">Nincs kép</text></svg>'
    );

const osszesFelszereltseg = [
    { kulcs: "FuthetoUles", nev: "Fűthető ülés" },
    { kulcs: "FuthetoKormany", nev: "Fűthető kormány" },
    { kulcs: "ElektromosUlesAllitas", nev: "Elektromos ülésállítás" },
    { kulcs: "AllithatoKormany", nev: "Állítható kormány" },
    { kulcs: "KikapcsolhatoLegzsak", nev: "Kikapcsolható légzsák" },
    { kulcs: "VezetoOldaliLegzsak", nev: "Vezetőoldali légzsák" },
    { kulcs: "UtasoldaliLegzsak", nev: "Utasoldali légzsák" },
    { kulcs: "OldalLegzsak", nev: "Oldallégzsák" },
    { kulcs: "KozepsoKartamasz", nev: "Középső kartámasz" },
    { kulcs: "DerekTamasz", nev: "Deréktámasz" },
    { kulcs: "IsofixRendszer", nev: "ISOFIX rendszer" },
    { kulcs: "TolatoKamera", nev: "Tolatókamera" },
    { kulcs: "TolatoRadar", nev: "Tolatóradar" },
    { kulcs: "ElsoHatsoParkoloradar", nev: "Első-hátsó parkolóradar" },
    { kulcs: "Asr", nev: "ASR" },
    { kulcs: "Esp", nev: "ESP" },
    { kulcs: "Abs", nev: "ABS" },
    { kulcs: "VisszagurulasGatlo", nev: "Visszagurulásgátló" },
    { kulcs: "Szervokormany", nev: "Szervokormány" },
    { kulcs: "HoltterFigyelo", nev: "Holttérfigyelő" },
    { kulcs: "Tempomat", nev: "Tempomat" },
    { kulcs: "InditasGatlo", nev: "Indításgátló" },
    { kulcs: "Riaszto", nev: "Riasztó" },
    { kulcs: "ElektromosAblak", nev: "Elektromos ablak" },
    { kulcs: "FuthetoTukor", nev: "Fűthető tükör" },
    { kulcs: "ToloTeto", nev: "Tolótető" },
    { kulcs: "Esoszenzor", nev: "Esőszenzor" },
    { kulcs: "KonnyufemFelni", nev: "Könnyűfém felni" },
    { kulcs: "Gps", nev: "GPS" },
    { kulcs: "ErintoKijelzo", nev: "Érintőkijelző" },
    { kulcs: "BluetotthosKihangosito", nev: "Bluetooth kihangosító" },
    { kulcs: "UsbCsatlakozo", nev: "USB csatlakozó" },
    { kulcs: "VezetekNelkuliTelefonToltes", nev: "Vezeték nélküli telefon töltés" },
    { kulcs: "AfaVisszaigenyelheto", nev: "ÁFA visszaigényelhető" },
    { kulcs: "Garancialis", nev: "Garanciális" }
];

// segédfüggvények
function slug(s) {
    return String(s || "").toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "");
}

function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// kulcsok első betűje nagy lesz
function normalizalAuto(auto) {
    const eredmeny = {};
    Object.keys(auto).forEach(k => {
        eredmeny[k.charAt(0).toUpperCase() + k.slice(1)] = auto[k];
    });
    // a felszereltség külön objektumban jön
    const felszereltseg = eredmeny.KerAutoFelszereltseg;
    if (felszereltseg && typeof felszereltseg === "object") {
        Object.keys(felszereltseg).forEach(k => {
            const kulcs = k.charAt(0).toUpperCase() + k.slice(1);
            if (!(kulcs in eredmeny)) eredmeny[kulcs] = felszereltseg[k];
        });
    }
    if (eredmeny.Tipus && !eredmeny.Modell) eredmeny.Modell = eredmeny.Tipus;
    if (eredmeny.KilometerOraAllas === undefined) eredmeny.KilometerOraAllas = eredmeny.KilometeroraAllas;
    return eredmeny;
}

function szamFormazas(ertek) {
    if (ertek === undefined || ertek === null || ertek === "") return null;
    const szam = Number(ertek);
    return isNaN(szam) ? String(ertek) : szam.toLocaleString('hu-HU');
}

function arFormazas(ertek) {
    const f = szamFormazas(ertek);
    if (!f) return "- Ft";
    return /ft/i.test(f) ? f : `${f} Ft`;
}

function evjarat(auto) {
    return auto.GyartasiEv || auto.Evjarat || "-";
}

// mezőkeresés kis/nagybetű nélkül, a "*" előtagot jelent
function mezo(auto, ...nevek) {
    const kulcsok = Object.keys(auto);
    for (const nev of nevek) {
        const kisbetus = nev.toLowerCase();
        const kulcs = kulcsok.find(k => kisbetus.endsWith('*')
            ? k.toLowerCase().startsWith(kisbetus.slice(0, -1))
            : k.toLowerCase() === kisbetus);
        if (kulcs !== undefined && auto[kulcs] !== null && auto[kulcs] !== "") return auto[kulcs];
    }
    return undefined;
}

function kepNev(auto) {
    return slug(`${auto.Marka || ""}${auto.Modell || ""}`);
}

function kepHibaKezeles(kep) {
    if (!kep) return;
    kep.onerror = () => {
        kep.onerror = null;
        kep.src = HIANYZO_KEP;
    };
}

window.valtasFokepre = function (ujSrc) {
    const fokep = document.getElementById('autoKep');
    if (fokep && ujSrc) fokep.src = ujSrc;
};

window.dobozBezaras = function () {
    const doboz = document.getElementById('reszletekDoboz');
    if (doboz) doboz.style.display = 'none';
};

// részletek ablak (egyszer jön létre, minden oldalon ugyanaz)
function modalLetrehozas() {
    if (document.getElementById('reszletekDoboz')) return;

    const doboz = document.createElement('div');
    doboz.id = 'reszletekDoboz';
    doboz.innerHTML = `
    <div class="doboz-tartalom" style="width: 1250px; max-width: 98%;">
        <button type="button" class="bezaro-gomb" onclick="window.dobozBezaras()">&times;</button>
        <div class="doboz-grid" style="display: flex; gap: 20px; flex-wrap: wrap;">
            <div class="doboz-bal" style="flex: 1; min-width: 280px;">
                <img id="autoKep" class="doboz-kep" src="" alt="Autó képe">
                <div class="kiskepek-kontener" style="display: flex; gap: 8px; margin-top: 10px;">
                    <img id="autoKep-thumb-1" class="kiskep" src="" alt="" onclick="valtasFokepre(this.src)" style="width: 32%; height: 100px; object-fit: cover; border-radius: 6px; cursor: pointer;">
                    <img id="autoKep-thumb-2" class="kiskep" src="" alt="" onclick="valtasFokepre(this.src)" style="width: 32%; height: 100px; object-fit: cover; border-radius: 6px; cursor: pointer;">
                    <img id="autoKep-thumb-3" class="kiskep" src="" alt="" onclick="valtasFokepre(this.src)" style="width: 32%; height: 100px; object-fit: cover; border-radius: 6px; cursor: pointer;">
                </div>
            </div>
            <div class="doboz-jobb" style="flex: 1.5; min-width: 350px;">
                <h2 id="autoNeve" style="margin: 0 0 15px 0; font-size: 24px;">Autó neve</h2>
                <div id="adatRacs" class="adat-racs">
                    <div class="adat-sor"><strong>Évjárat</strong> <span id="autoEvjarat">-</span></div>
                    <div class="adat-sor"><strong>Futásteljesítmény</strong> <span id="autoKm">-</span></div>
                    <div class="adat-sor"><strong>Üzemanyag</strong> <span id="autoUzemanyag">-</span></div>
                    <div class="adat-sor"><strong>Váltó</strong> <span id="autoValto">-</span></div>
                    <div class="adat-sor"><strong>Teljesítmény</strong> <span id="autoTeljesitmeny">-</span></div>
                    <div class="adat-sor"><strong>Motortípus</strong> <span id="autoMotortipus">-</span></div>
                    <div class="adat-sor"><strong>Hengerűrtartalom</strong> <span id="autoHenger">-</span></div>
                    <div class="adat-sor"><strong>Szín</strong> <span id="autoSzin">-</span></div>
                    <div class="adat-sor"><strong>Ajtók száma</strong> <span id="autoAjto">-</span></div>
                    <div class="adat-sor"><strong>Szállítható személyek</strong> <span id="autoSzemelyek">-</span></div>
                    <div class="adat-sor"><strong>Műszaki vizsga érvényes</strong> <span id="autoMuszaki">-</span></div>
                    <div class="adat-sor"><strong>Okmányok jellege</strong> <span id="autoOkmanyok">-</span></div>
                </div>
                <div id="felszereltsegBlokk" style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 15px;">
                    <p style="margin: 0 0 8px 0;"><strong>Felszereltség:</strong></p>
                    <ul id="autoFelszereltsegLista" style="list-style: none; padding: 0 5px 0 0; margin: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 13px; max-height: 140px; overflow-y: auto;"></ul>
                </div>
            </div>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 25px; border-top: 1px solid #334155; padding-top: 15px;">
            <div style="flex: 1; padding-right: 20px;">
                <p style="margin: 0 0 5px 0;"><strong>Leírás:</strong></p>
                <p id="autoLeirasa" style="margin: 0; color: #cbd5e1; line-height: 1.6; max-height: 100px; overflow-y: auto;">-</p>
            </div>
            <h2 id="autoAra" class="doboz-ar" style="margin: 0; font-size: 28px; white-space: nowrap;">- Ft</h2>
        </div>
    </div>`;
    document.body.appendChild(doboz);

    // háttérre kattintás vagy Esc zár
    doboz.addEventListener('click', e => { if (e.target === doboz) window.dobozBezaras(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') window.dobozBezaras(); });

    kepnagyitoBekotese();
}

function kepnagyitoBekotese() {
    const autoKep = document.getElementById('autoKep');
    if (!autoKep) return;

    autoKep.style.cursor = 'zoom-in';
    autoKep.addEventListener('click', () => {
        let overlay = document.getElementById('teljesKepernyoOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'teljesKepernyoOverlay';
            overlay.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                background-color: rgba(0, 0, 0, 0.9); display: flex;
                justify-content: center; align-items: center; z-index: 99999; cursor: zoom-out;
            `;
            const nagyKep = document.createElement('img');
            nagyKep.id = 'teljesKepernyoKep';
            nagyKep.style.cssText = 'max-width: 90vw; max-height: 90vh; object-fit: contain; border-radius: 4px;';
            overlay.appendChild(nagyKep);
            overlay.addEventListener('click', () => { overlay.style.display = 'none'; });
            document.body.appendChild(overlay);
        }
        document.getElementById('teljesKepernyoKep').src = autoKep.src;
        overlay.style.display = 'flex';
    });
}

window.dobozMegnyitas = function (auto) {
    if (!auto) return;
    const be = (id, ertek) => {
        const elem = document.getElementById(id);
        if (elem) elem.innerText = (ertek === undefined || ertek === null || ertek === "") ? '-' : ertek;
    };

    const nev = `${auto.Marka || ""} ${auto.Modell || ""}`.trim();
    be('autoNeve', nev || auto.Cim);
    be('autoEvjarat', evjarat(auto));
    const km = szamFormazas(auto.KilometerOraAllas || auto.Km);
    be('autoKm', km ? km + ' km' : '');
    be('autoUzemanyag', auto.Uzemanyag);
    be('autoValto', auto.ValtoTipus || auto.Valto);
    be('autoTeljesitmeny',
        (auto.TeljesitmenyKw || auto.TeljesitmenyLe)
            ? `${auto.TeljesitmenyKw || '-'} kW / ${auto.TeljesitmenyLe || '-'} LE` : '-');
    // elektromosnál nincs hengerűrtartalom
    be('autoHenger', Number(mezo(auto, 'Hengerurtartalom')) > 0 ? mezo(auto, 'Hengerurtartalom') + ' cm³' : '');
    be('autoSzin', auto.Szin);
    be('autoAjto', mezo(auto, 'AjtokSzama', 'AjtoSzama', 'Ajtoszam'));
    be('autoLeirasa', auto.Leiras);
    be('autoMotortipus', mezo(auto, 'MotorTipus'));
    const szemelyek = mezo(auto, 'SzallithatoSzemelyekSzama', 'SzallithatoSzemely*', 'SzemelyekSzama');
    be('autoSzemelyek', szemelyek ? szemelyek + ' fő' : '');
    be('autoOkmanyok', auto.OkmanyokJellege);

    // dátum: ÉÉÉÉ.HH.NN.
    const muszaki = mezo(auto, 'MuszakiVizsga');
    const datum = typeof muszaki === 'string' ? muszaki.match(/^(\d{4})-(\d{2})-(\d{2})/) : null;
    be('autoMuszaki', datum ? `${datum[1]}.${datum[2]}.${datum[3]}.` : muszaki);
    be('autoAra', arFormazas(auto.Ar));

    // képek
    const nevKep = kepNev(auto);
    [['autoKep', 1], ['autoKep-thumb-1', 1], ['autoKep-thumb-2', 2], ['autoKep-thumb-3', 3]].forEach(([id, szam]) => {
        const elem = document.getElementById(id);
        if (elem) {
            kepHibaKezeles(elem);
            elem.src = `img/${nevKep}_${szam}.jpg`;
        }
    });

    // ahol nincs adat, a sort nem mutatjuk
    document.querySelectorAll('#adatRacs .adat-sor').forEach(sor => {
        sor.style.display = sor.querySelector('span').innerText === '-' ? 'none' : '';
    });

    // felszereltség
    const lista = document.getElementById('autoFelszereltsegLista');
    lista.innerHTML = "";
    document.getElementById('felszereltsegBlokk').style.display = '';

    const vannakReszletek = auto.Uzemanyag !== undefined || mezo(auto, 'MotorTipus') !== undefined;
    if (!vannakReszletek) {
        document.getElementById('felszereltsegBlokk').style.display = 'none';
        document.getElementById('reszletekDoboz').style.display = 'flex';
        return;
    }

    osszesFelszereltseg.forEach(item => {
        const vanE = auto[item.kulcs] === true;
        const ikon = vanE
            ? '<i class="fa-solid fa-check" style="color: #2ecc71; margin-right: 8px;"></i>'
            : '<i class="fa-solid fa-xmark" style="color: #e74c3c; margin-right: 8px;"></i>';
        const li = document.createElement('li');
        li.style.cssText = `display: flex; align-items: center; ${vanE ? 'color: #fff;' : 'color: #777; text-decoration: line-through;'}`;
        li.innerHTML = `${ikon} ${item.nev}`;
        lista.appendChild(li);
    });

    document.getElementById('reszletekDoboz').style.display = 'flex';
};

// a teljes adatlap a /complete végpontról jön
async function teljesAdatlap(auto) {
    const v = await Auth.autoReszletek(auto);
    if (!v.ok) return null;
    const adat = Array.isArray(v.adat) ? v.adat[0] : v.adat;
    return adat && typeof adat === "object" ? normalizalAuto(adat) : null;
}

async function reszletekBetoltese(auto) {
    const teljes = await teljesAdatlap(auto);
    if (!teljes) return;
    // csak akkor frissít, ha a doboz még nyitva van
    const doboz = document.getElementById('reszletekDoboz');
    if (doboz && doboz.style.display === 'flex') window.dobozMegnyitas(Object.assign({}, auto, teljes));
}

async function autoTorlese(auto) {
    const nev = ((auto.Marka || "") + " " + (auto.Modell || "")).trim();
    const teljes = await teljesAdatlap(auto);
    if (!teljes || teljes.Id === undefined) {
        alert("Az autó azonosítóját nem sikerült lekérni, ezért nem törölhető.");
        return;
    }
    if (!await Admin.megerosites(`Biztosan törli ezt az autót: ${nev}?`)) return;
    const v = await Auth.autoTorol(teljes.Id);
    if (v.ok) location.reload();
    else alert(v.hiba);
}

function ujAutoUrlap() {
    const ev = new Date().getFullYear();
    const kulcs = nev => nev.charAt(0).toLowerCase() + nev.slice(1);
    Admin.urlap('Új autó felvétele', [
        { nev: 'rendszam', cimke: 'Rendszám' },
        { nev: 'marka', cimke: 'Márka' },
        { nev: 'modell', cimke: 'Modell' },
        { nev: 'gyartasiEv', cimke: 'Gyártási év', szam: true, min: 1950, max: ev },
        { nev: 'ar', cimke: 'Ár (Ft)', szam: true },
        { nev: 'kilometerOraAllas', cimke: 'Kilométeróra állás (km)', szam: true },
        { nev: 'uzemanyag', cimke: 'Üzemanyag', opciok: ['Benzin', 'Dízel', 'Hibrid', 'Elektromos', 'LPG'] },
        { nev: 'valtoTipus', cimke: 'Váltó', opciok: ['Manuális', 'Automata'] },
        { nev: 'motorTipus', cimke: 'Motortípus' },
        { nev: 'hengerurtartalom', cimke: 'Hengerűrtartalom (cm³)', szam: true },
        { nev: 'teljesitmenyKw', cimke: 'Teljesítmény (kW)', szam: true },
        { nev: 'teljesitmenyLe', cimke: 'Teljesítmény (LE)', szam: true },
        { nev: 'szin', cimke: 'Szín' },
        { nev: 'ajtokSzama', cimke: 'Ajtók száma', szam: true },
        { nev: 'szallithatoSzemelyekSzama', cimke: 'Szállítható személyek száma', szam: true },
        { nev: 'muszakiVizsga', cimke: 'Műszaki vizsga érvényes', datum: true },
        { nev: 'okmanyokJellege', cimke: 'Okmányok jellege', opciok: ['Magyar okmányok', 'Külföldi okmányok'] },
        { nev: 'leiras', cimke: 'Leírás', hosszu: true, egesz: true, kotelezo: false }
    ], async adat => {
        const jelolok = adat.jelolok;
        delete adat.jelolok;
        const felszereltseg = { id: 0, kerAutoTeljesId: 0 };
        osszesFelszereltseg.forEach(f => { felszereltseg[kulcs(f.kulcs)] = !!jelolok[f.kulcs]; });
        adat.gyartasiEv = String(adat.gyartasiEv);
        const v = await Auth.autoLetrehoz(Object.assign({ id: 0, kerAutoFelszereltsegId: 0 }, adat, { kerAutoFelszereltseg: felszereltseg }));
        if (v.ok) location.reload();
        return v;
    }, { szeles: true, jelolok: osszesFelszereltseg.map(f => ({ nev: f.kulcs, cimke: f.nev })) });
}

function adminGombBeszuras() {
    if (!Auth.admin()) return;
    const fejlec = document.querySelector('.szekcio-fejlec');
    const link = fejlec && fejlec.querySelector('.osszes-auto-link');
    if (!link) return;
    let hely = link.parentElement;
    if (hely === fejlec) {
        hely = document.createElement('div');
        hely.style.cssText = 'display: flex; gap: 12px; align-items: center;';
        fejlec.insertBefore(hely, link);
        hely.appendChild(link);
    }
    hely.insertBefore(Admin.plusGomb('Új autó', ujAutoUrlap), hely.firstChild);
}

// kártyák kirajzolása
function kartyaKeszites(auto) {
    const marka = auto.Marka || "";
    const modell = auto.Modell || "";
    const sor = document.createElement('div');
    sor.innerHTML = `
    <div class="auto-kartya">
        <div>
            <div class="auto-kep" style="width: 100%; height: 200px; overflow: hidden;">
                <img src="img/${esc(kepNev(auto))}_1.jpg" alt="${esc(marka + ' ' + modell)}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div class="auto-adatok">
                <h3>${esc(marka + ' ' + modell)}</h3>
                <div class="auto-jellemzok">
                    <div><small>Évjárat</small><b><i class="fa-regular fa-calendar"></i> ${esc(evjarat(auto))}</b></div>
                    <div><small>Futott</small><b><i class="fa-solid fa-gauge"></i> ${esc(szamFormazas(auto.KilometerOraAllas || auto.Km) || '-')} km</b></div>
                </div>
                <p class="auto-ar">${esc(arFormazas(auto.Ar))}</p>
            </div>
        </div>
        <div class="auto-laba">
            <button type="button" class="reszletek-gomb">Részletek</button>
        </div>
    </div>`;
    const kartya = sor.firstElementChild;
    kepHibaKezeles(kartya.querySelector('img'));
    if (Auth.admin()) {
        kartya.style.position = 'relative';
        kartya.appendChild(Admin.kukaGomb(() => autoTorlese(auto)));
    }
    kartya.querySelector('button').onclick = () => {
            window.dobozMegnyitas(auto);
        reszletekBetoltese(auto);
    };
    return kartya;
}

function kartyakMegjelenit(kontener, lista, uresSzoveg) {
    kontener.innerHTML = "";
    if (lista.length === 0) {
        kontener.innerHTML = `<p style="grid-column: 1 / -1; color: #94a3b8;">${esc(uresSzoveg)}</p>`;
        return;
    }
    lista.forEach(auto => kontener.appendChild(kartyaKeszites(auto)));
}

// keresés (automarket.html)
function ertek(id) {
    const elem = document.getElementById(id);
    return elem ? elem.value : "";
}

function evjaratokFeltoltese() {
    const select = document.getElementById('evjarat');
    if (!select || select.options.length > 1) return;
    for (let ev = new Date().getFullYear(); ev >= 1990; ev--) {
        const opt = document.createElement('option');
        opt.value = ev;
        opt.textContent = ev;
        select.appendChild(opt);
    }
}

function modellEgyezik(auto, modellSelect) {
    const am = slug(auto.Modell);
    if (!am) return false;
    const val = modellSelect.value;

    const sorozat = val.match(/^(\d)(es|as|os)$/);
    if (sorozat) return am.startsWith(sorozat[1]);
    const osztaly = val.match(/^([a-z])-osztaly$/);
    if (osztaly) return am.startsWith(osztaly[1]);

    const opt = modellSelect.selectedOptions[0];
    return [slug(val), slug(opt ? opt.text : "")]
        .some(k => k && (am.includes(k) || k.includes(am)));
}

function szures(autok) {
    const marka = ertek('marka');
    const uzemanyag = ertek('uzemanyag');
    const minAr = ertek('minAr');
    const maxAr = ertek('maxAr');
    const ev = ertek('evjarat');
    const modellSelect = document.getElementById('modell');

    return autok.filter(auto => {
        if (marka && slug(auto.Marka) !== slug(marka)) return false;
        if (modellSelect && modellSelect.value && !modellEgyezik(auto, modellSelect)) return false;
        if (uzemanyag) {
            const au = slug(auto.Uzemanyag);
            if (!au || !(au.includes(slug(uzemanyag)) || slug(uzemanyag).includes(au))) return false;
        }
        const ar = Number(auto.Ar);
        if (minAr !== "" && !(ar >= Number(minAr))) return false;
        if (maxAr !== "" && !(ar <= Number(maxAr))) return false;
        if (ev && Number(auto.GyartasiEv || auto.Evjarat) !== Number(ev)) return false;
        return true;
    });
}

function keresesBekotese(kiemeltek, osszesBetoltese, kontener) {
    const gomb = document.getElementById('keresesGomb');
    if (!gomb) return;

    const cim = document.getElementById('autokCim');
    const torles = document.getElementById('szuroTorles');
    const mezok = ['marka', 'modell', 'uzemanyag', 'minAr', 'maxAr', 'evjarat'];

    function alapNezet() {
        if (cim) cim.textContent = "Kiemelt autóink";
        if (torles) torles.style.display = 'none';
        kartyakMegjelenit(kontener, kiemeltek, "Nincs megjeleníthető autó.");
    }

    let osszes = null;

    gomb.addEventListener('click', async () => {
        if (mezok.every(id => ertek(id) === "")) {
            alapNezet();
            return;
        }
        if (!osszes) {
            const v = await osszesBetoltese();
            if (!v.ok) {
                kontener.innerHTML = `<p style="grid-column: 1 / -1; color: #94a3b8;">${esc(v.hiba)}</p>`;
                return;
            }
            osszes = v.adat.map(normalizalAuto);
        }
        const talalatok = szures(osszes);
        if (cim) cim.textContent = `Találatok (${talalatok.length})`;
        if (torles) torles.style.display = '';
        kartyakMegjelenit(kontener, talalatok, "Nincs a keresésnek megfelelő autó.");
    });

    if (torles) {
        torles.addEventListener('click', () => {
            ['uzemanyag', 'evjarat', 'marka'].forEach(id => {
                const elem = document.getElementById(id);
                if (elem) elem.selectedIndex = 0;
            });
            document.getElementById('minAr').value = "";
            document.getElementById('maxAr').value = "";
            const marka = document.getElementById('marka');
            if (marka) marka.dispatchEvent(new Event('change'));
            alapNezet();
        });
    }
}

// indulás
document.addEventListener("DOMContentLoaded", () => {
    modalLetrehozas();
    evjaratokFeltoltese();
    adminGombBeszuras();

    const kiemelt = document.getElementById("autokKontener");
    const osszes = document.getElementById("osszesautokKontener");
    const kontener = kiemelt || osszes;
    if (!kontener) return;

    async function autokBetoltese() {
        kontener.innerHTML = '<p style="grid-column: 1 / -1; color: #94a3b8;">Autók betöltése...</p>';

        const v = await (kiemelt ? Auth.autokKiemelt() : Auth.autokOsszes());
        if (!v.ok || !Array.isArray(v.adat)) {
            kontener.innerHTML =
                '<div class="hiba-doboz">' +
                '<strong>Az autók most nem érhetők el</strong>' +
                '<span>Kérjük, próbálja újra később.</span>' +
                '<button type="button" class="gomb-kicsi">Újrapróbálom</button>' +
                '</div>';
            kontener.querySelector('button').addEventListener('click', autokBetoltese);
            return;
        }

        const autok = v.adat.map(normalizalAuto);
        kartyakMegjelenit(kontener, autok, "Nincs megjeleníthető autó.");
        if (kiemelt) keresesBekotese(autok, Auth.autokOsszes, kiemelt);
    }
    autokBetoltese();
});
