// csak belépve lehet ide jönni
if (Auth.belepesKell()) indul();

async function indul() {
    const foglalasUzenet = document.getElementById('foglalasUzenet');

    // friss adatok a szerverről, ha lejárt a belépés, a login oldalra dob
    const friss = await Auth.frissit();
    if (!Auth.aktualis()) {
        location.replace('login.html?vissza=profil.html');
        return;
    }
    document.getElementById('profilTartalom').hidden = false;
    if (!friss.ok) Auth.kiir(foglalasUzenet, friss.hiba, true);

    // felül a név, e-mail, kör
    function fejFrissites() {
        const f = Auth.aktualis();
        document.getElementById('profilNev').textContent = f.nev;
        document.getElementById('profilEmail').textContent = f.email;
        document.getElementById('avatar').textContent = Auth.kezdobetuk(f.nev);
    }

    function urlapKitoltes() {
        const f = Auth.aktualis();
        document.getElementById('vezeteknev').value = f.vezeteknev || (f.nev || "").split(" ")[0] || "";
        document.getElementById('keresztnev').value = f.keresztnev || (f.nev || "").split(" ").slice(1).join(" ");
        document.getElementById('telefon').value = f.telefon;
        fejFrissites();
    }
    urlapKitoltes();

    const adatUrlap = document.getElementById('adatUrlap');
    const adatUzenet = document.getElementById('adatUzenet');
    adatUrlap.addEventListener('submit', async (e) => {
        e.preventDefault();
        Auth.kiir(adatUzenet, "", false);
        if (!adatUrlap.checkValidity()) {
            adatUrlap.reportValidity();
            return;
        }
        const eredmeny = await Auth.profilMentes({
            vezeteknev: document.getElementById('vezeteknev').value,
            keresztnev: document.getElementById('keresztnev').value,
            telefon: document.getElementById('telefon').value
        });
        if (!eredmeny.ok) {
            Auth.kiir(adatUzenet, eredmeny.hiba, true);
            return;
        }
        fejFrissites();
        Auth.kiir(adatUzenet, 'Az adatok elmentve.', false);
    });

    const lista = document.getElementById('foglalasLista');

    function allapot(f) {
        const ma = Auth.maiDatum();
        if (f.visszaadas && f.visszaadas < ma) return { kod: 'lezarult', szoveg: 'Lezárult' };
        if (f.atvetel > ma) return { kod: 'aktiv', szoveg: 'Közelgő' };
        return { kod: 'aktiv', szoveg: 'Folyamatban' };
    }

    async function foglalasokRajzolasa() {
        const v = await Auth.sajatFoglalasok();
        lista.innerHTML = "";
        if (!v.ok) {
            Auth.kiir(foglalasUzenet, v.hiba, true);
            return;
        }
        const mind = v.adat;
        if (mind.length === 0) {
            const p = document.createElement('p');
            p.className = 'ures-lista';
            p.textContent = 'Még nincs foglalása.';
            lista.appendChild(p);
            const link = document.createElement('a');
            link.href = 'autorent.html';
            link.className = 'gomb-link';
            link.style.marginTop = '16px';
            link.textContent = 'Autót bérelek';
            lista.appendChild(link);
            return;
        }
        mind.forEach(f => {
            const st = allapot(f);
            const kartya = document.createElement('div');
            kartya.className = 'foglalas-kartya';

            const adat = document.createElement('div');
            adat.className = 'foglalas-adat';
            const cim = document.createElement('strong');
            cim.textContent = f.auto;
            const ido = document.createElement('span');
            ido.textContent = `${Auth.datumSzep(f.atvetel)} – ${Auth.datumSzep(f.visszaadas)} · ${f.napok} nap`;
            const hely = document.createElement('span');
            hely.textContent = 'Átvétel: ' + f.helyszin;
            adat.append(cim, ido, hely);

            const jobb = document.createElement('div');
            jobb.className = 'foglalas-jobb';
            const jelzes = document.createElement('span');
            jelzes.className = 'allapot ' + st.kod;
            jelzes.textContent = st.szoveg;
            jobb.appendChild(jelzes);

            // lemondani csak az átvétel napja előtt lehet
            if (f.id !== undefined && st.kod === 'aktiv' && f.atvetel > Auth.maiDatum()) {
                const gomb = document.createElement('button');
                gomb.type = 'button';
                gomb.className = 'gomb-kicsi veszely';
                gomb.textContent = 'Lemondás';
                let biztos = false;
                gomb.addEventListener('click', async () => {
                                if (!biztos) {
                        biztos = true;
                        gomb.textContent = 'Biztosan lemondja?';
                        setTimeout(() => { biztos = false; gomb.textContent = 'Lemondás'; }, 4000);
                        return;
                    }
                    const eredmeny = await Auth.foglalasLemond(f.id);
                    Auth.kiir(foglalasUzenet, eredmeny.ok ? 'A foglalást lemondta.' : eredmeny.hiba, !eredmeny.ok);
                    foglalasokRajzolasa();
                });
                jobb.appendChild(gomb);
            }

            kartya.append(adat, jobb);
            lista.appendChild(kartya);
        });
    }
    foglalasokRajzolasa();

    const jelszoUrlap = document.getElementById('jelszoUrlap');
    const jelszoUzenet = document.getElementById('jelszoUzenet');
    jelszoUrlap.addEventListener('submit', async (e) => {
        e.preventDefault();
        Auth.kiir(jelszoUzenet, "", false);
        if (!jelszoUrlap.checkValidity()) {
            jelszoUrlap.reportValidity();
            return;
        }
        const uj = document.getElementById('ujJelszo').value;
        const hiba = Auth.jelszoHiba(uj)
            || (uj !== document.getElementById('ujJelszo2').value ? 'A két új jelszó nem egyezik.' : '');
        if (hiba) {
            Auth.kiir(jelszoUzenet, hiba, true);
            return;
        }
        const eredmeny = await Auth.jelszoCsere(document.getElementById('regiJelszo').value, uj);
        if (!eredmeny.ok) {
            Auth.kiir(jelszoUzenet, eredmeny.hiba, true);
            return;
        }
        jelszoUrlap.reset();
        Auth.kiir(jelszoUzenet, 'A jelszó módosítva.', false);
    });

    const torlesUrlap = document.getElementById('torlesUrlap');
    const torlesUzenet = document.getElementById('torlesUzenet');
    document.getElementById('torlesNyit').addEventListener('click', () => {
        torlesUrlap.hidden = !torlesUrlap.hidden;
    });
    torlesUrlap.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!torlesUrlap.checkValidity()) {
            torlesUrlap.reportValidity();
            return;
        }
        const eredmeny = await Auth.fiokTorles(document.getElementById('torlesJelszo').value);
        if (!eredmeny.ok) {
            Auth.kiir(torlesUzenet, eredmeny.hiba, true);
            return;
        }
        location.href = 'mainpage.html';
    });

    document.getElementById('kilepGomb').addEventListener('click', () => {
        Auth.kilepes();
        location.href = 'mainpage.html';
    });
}
