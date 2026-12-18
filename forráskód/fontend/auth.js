// közös rész minden oldalnak: belépés, fiók, foglalások
// a backend címe
const API_HOST = "https://localhost:7120";
const API_ALAP = API_HOST + "/api";
const BELEPES_CIM = API_HOST + "/login";

const Auth = (function () {
    const TOKEN = "am_token";
    const FIOK = "am_fiok";
    const SZERVER_HIBA = "A szerver jelenleg nem érhető el. Kérjük, próbálja újra később.";
    const CLAIM_TELEFON = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/mobilephone";
    const CLAIM_AZONOSITO = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
    const CLAIM_SZEREP = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

    function olvas(kulcs) {
        try {
            const s = localStorage.getItem(kulcs);
            return s ? JSON.parse(s) : null;
        } catch (e) {
            return null;
        }
    }

    function ir(kulcs, ertek) {
        try {
            localStorage.setItem(kulcs, JSON.stringify(ertek));
        } catch (e) { }
    }

    function torol(kulcs) {
        try { localStorage.removeItem(kulcs); } catch (e) { }
    }

    function hibaSzoveg(tartalom) {
        if (typeof tartalom === "string") {
            const s = tartalom.trim();
            return s && s.length < 200 && !s.startsWith("<") ? s : null;
        }
        if (tartalom && typeof tartalom === "object") {
            const egyenes = tartalom.hiba || tartalom.message || tartalom.detail;
            if (typeof egyenes === "string") return egyenes;
            if (tartalom.errors && typeof tartalom.errors === "object") {
                const elso = Object.values(tartalom.errors).flat()[0];
                if (typeof elso === "string") return elso;
            }
        }
        return null;
    }

    async function kerj(metodus, utvonal, adat, beallitas) {
        const be = beallitas || {};
        const fejlec = {};
        const token = olvas(TOKEN);
        if (token) fejlec["Authorization"] = "Bearer " + token;
        if (adat !== undefined) fejlec["Content-Type"] = "application/json";

        const vezerlo = new AbortController();
        const idozito = be.idokorlat ? setTimeout(() => vezerlo.abort(), be.idokorlat) : null;

        let valasz;
        let tartalom = null;
        try {
            valasz = await fetch((be.alap || API_ALAP) + utvonal, {
                method: metodus,
                headers: fejlec,
                body: adat === undefined ? undefined : JSON.stringify(adat),
                signal: vezerlo.signal
            });
            const szoveg = await valasz.text();
            try { tartalom = JSON.parse(szoveg); } catch (e) { tartalom = szoveg || null; }
        } catch (e) {
            return { ok: false, status: 0, hiba: SZERVER_HIBA };
        } finally {
            if (idozito) clearTimeout(idozito);
        }

        // lejárt vagy hibás token: kilépteti
        if (valasz.status === 401 && token && !be.nemLeptet) kilepes();

        if (!valasz.ok) {
            const uzenet = hibaSzoveg(tartalom);
            const alap = valasz.status === 401 ? "Lejárt a belépés, jelentkezzen be újra."
                : valasz.status === 403 ? "Ehhez nincs jogosultsága."
                : "Hiba történt (" + valasz.status + ").";
            return { ok: false, status: valasz.status, hiba: uzenet || alap, szerverUzenet: uzenet };
        }
        return { ok: true, status: valasz.status, adat: tartalom };
    }

    function tokenAdat(token) {
        try {
            const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
            const bajtok = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
            return JSON.parse(new TextDecoder().decode(bajtok));
        } catch (e) {
            return null;
        }
    }

    // a lejárat a tokenben van
    function tokenLejart(token) {
        const adat = tokenAdat(token);
        return !adat || (adat.exp !== undefined && adat.exp * 1000 < Date.now());
    }

    function fiokTokenbol(token) {
        const a = tokenAdat(token) || {};
        return {
            id: Number(a.nameid || a[CLAIM_AZONOSITO]) || 0,
            nev: a.unique_name || a.name || "",
            email: a.email || "",
            telefon: a[CLAIM_TELEFON] || a.mobilephone || ""
        };
    }

    function szerepek() {
        const token = olvas(TOKEN);
        const adat = token ? tokenAdat(token) : null;
        if (!adat) return [];
        const szerep = adat[CLAIM_SZEREP] || adat.role;
        return Array.isArray(szerep) ? szerep : (szerep ? [szerep] : []);
    }

    function admin() {
        return aktualis() !== null && szerepek().some(s => String(s).toLowerCase().startsWith("admin"));
    }

    // a jelszót nem tároljuk
    function fiokMegjelenites(a) {
        return {
            id: a.id,
            vezeteknev: a.vezetekNev || "",
            keresztnev: a.keresztNev || "",
            nev: ((a.vezetekNev || "") + " " + (a.keresztNev || "")).trim(),
            email: a.email || "",
            telefon: a.telefonszam || ""
        };
    }

    function jelszoHiba(j) {
        if (j.length < 8) return "A jelszó legalább 8 karakter legyen.";
        if (!/[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]/.test(j) || !/\d/.test(j)) return "A jelszónak tartalmaznia kell betűt és számot is.";
        return "";
    }

    function pad(n) {
        return String(n).padStart(2, "0");
    }

    function maiDatum() {
        const d = new Date();
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }

    function napokSzama(atvetel, visszaadas) {
        const a = Date.parse(atvetel + "T00:00:00Z");
        const v = Date.parse(visszaadas + "T00:00:00Z");
        return Math.round((v - a) / 86400000) + 1;
    }

    function datum(s) {
        return String(s || "").slice(0, 10);
    }

    function datumSzep(iso) {
        return iso ? iso.replace(/-/g, ".") + "." : "-";
    }

    function penz(n) {
        return Number(n).toLocaleString("hu-HU") + " Ft";
    }

    function belepesMentes(token) {
        ir(TOKEN, token);
        ir(FIOK, fiokTokenbol(token));
    }

    // a mentett adatot adja vissza
    function aktualis() {
        const token = olvas(TOKEN);
        if (!token) return null;
        if (tokenLejart(token)) {
            kilepes();
            return null;
        }
        return olvas(FIOK);
    }

    async function fiokLekeres() {
        const f = olvas(FIOK);
        return await kerj("GET", "/felhasznalok/userAccount?userId=" + (f ? f.id : 0));
    }

    // friss adatok a szerverről
    async function frissit() {
        const v = await fiokLekeres();
        if (v.ok) ir(FIOK, fiokMegjelenites(v.adat));
        return v;
    }

    async function belepes(email, jelszo) {
        const v = await kerj("POST", "", { email: email.trim(), password: jelszo }, { alap: BELEPES_CIM, nemLeptet: true });
        if (!v.ok) {
            const rossz = v.status >= 400 && v.status < 500;
            return { ok: false, hiba: rossz ? (v.szerverUzenet || "Hibás e-mail cím vagy jelszó.") : v.hiba };
        }
        const token = typeof v.adat === "string" ? v.adat : (v.adat && v.adat.token);
        if (!token) return { ok: false, hiba: "A belépés nem sikerült." };
        belepesMentes(token);
        return { ok: true };
    }

    async function regisztracio(a) {
        const v = await kerj("POST", "/felhasznalok/registerUser", {
            vezetekNev: a.vezeteknev.trim(),
            keresztNev: a.keresztnev.trim(),
            email: a.email.trim(),
            telefonszam: a.telefon.trim(),
            jelszo: a.jelszo
        });
        if (!v.ok) return { ok: false, hiba: v.hiba };
        return await belepes(a.email, a.jelszo);
    }

    function kilepes() {
        torol(TOKEN);
        torol(FIOK);
    }

    async function profilMentes(mezok) {
        const v = await fiokLekeres();
        if (!v.ok) return { ok: false, hiba: v.hiba };
        const uj = Object.assign({}, v.adat, {
            vezetekNev: mezok.vezeteknev.trim(),
            keresztNev: mezok.keresztnev.trim(),
            telefonszam: mezok.telefon.trim()
        });
        const m = await kerj("PUT", "/felhasznalok/updateUser", uj);
        if (!m.ok) return { ok: false, hiba: m.hiba };
        ir(FIOK, fiokMegjelenites(uj));
        return { ok: true };
    }

    // a jelszót belépéssel ellenőrizzük
    async function jelszoEllenorzes(jelszo) {
        const f = olvas(FIOK);
        const v = await belepes(f.email, jelszo);
        return v.ok ? { ok: true } : { ok: false, hiba: v.hiba };
    }

    async function jelszoCsere(regi, uj) {
        const e = await jelszoEllenorzes(regi);
        if (!e.ok) return { ok: false, hiba: "A jelenlegi jelszó nem jó." };
        const v = await fiokLekeres();
        if (!v.ok) return { ok: false, hiba: v.hiba };
        const m = await kerj("PUT", "/felhasznalok/updateUser", Object.assign({}, v.adat, { jelszo: uj }));
        return m.ok ? { ok: true } : { ok: false, hiba: m.hiba };
    }

    async function fiokTorles(jelszo) {
        const e = await jelszoEllenorzes(jelszo);
        if (!e.ok) return { ok: false, hiba: "A jelszó nem jó." };
        const f = olvas(FIOK);
        const v = await kerj("DELETE", "/felhasznalok/deleteUser", { userId: f.id });
        if (!v.ok) return { ok: false, hiba: v.hiba };
        kilepes();
        return { ok: true };
    }

    async function berAutok() {
        const v = await kerj("GET", "/autoBerles/cars");
        if (!v.ok) return v;
        return {
            ok: true,
            adat: (v.adat || []).map(a => ({
                id: a.id,
                marka: a.marka,
                modell: a.modell,
                kivitel: a.kivitel,
                uzemanyag: a.uzemanyag,
                valtoTipus: a.valtoTipus,
                napiAr: a.berlesNapiAra
            }))
        };
    }

    async function foglaltIdoszakok(berAutoId) {
        const v = await kerj("GET", "/autoBerles/dates?berAutoId=" + berAutoId);
        if (!v.ok) return v;
        return { ok: true, adat: (v.adat || []).map(i => ({ kezdet: datum(i.idoszakKezdete), vege: datum(i.idoszakVege) })) };
    }

    async function foglalasMentes(adat) {
        const f = olvas(FIOK);
        const v = await kerj("POST", "/autoBerles/reserve", {
            berAutoId: adat.berAutoId,
            felhasznaloId: f ? f.id : 0,
            atvetelDatuma: adat.atvetel,
            visszaadasDatuma: adat.visszaadas,
            atvetelHelyszine: adat.helyszin
        });
        return v.ok ? { ok: true, uzenet: typeof v.adat === "string" ? v.adat : "Az autó sikeresen lefoglalva!" } : { ok: false, hiba: v.hiba };
    }

    function foglalasNezet(f) {
        const atvetel = datum(f.atvetelDatuma);
        const visszaadas = datum(f.visszahozasDatuma || f.visszaadasDatuma);
        return {
            id: f.id !== undefined ? f.id : f.berFoglalasId,
            auto: f.auto,
            atvetel: atvetel,
            visszaadas: visszaadas,
            helyszin: f.atvetelHelyszine,
            napok: atvetel && visszaadas ? napokSzama(atvetel, visszaadas) : 0,
            nev: ((f.vezetekNev || "") + " " + (f.keresztNev || "")).trim(),
            email: f.email,
            telefon: f.telefonszam
        };
    }

    async function sajatFoglalasok() {
        const v = await kerj("GET", "/autoBerles/reservevationsByUser");
        return v.ok ? { ok: true, adat: (v.adat || []).map(foglalasNezet) } : v;
    }

    async function osszesFoglalas() {
        const v = await kerj("GET", "/autoBerles/allreservevations");
        return v.ok ? { ok: true, adat: (v.adat || []).map(foglalasNezet) } : v;
    }

    async function foglalasLemond(id) {
        const v = await kerj("DELETE", "/autoBerles/deleteReservation", { berFoglalasId: id });
        return v.ok ? { ok: true } : { ok: false, hiba: v.hiba };
    }

    async function foglalasModosit(id, adat) {
        const v = await kerj("PUT", "/autoBerles/updateReservation", {
            berFoglalasId: id,
            atvetelDatuma: adat.atvetel,
            visszaadasDatuma: adat.visszaadas,
            atvetelHelyszine: adat.helyszin,
            atvetHelyszine: adat.helyszin
        });
        return v.ok ? { ok: true } : { ok: false, hiba: v.hiba };
    }

    async function foglalasHozzaadas(adat) {
        const v = await kerj("POST", "/autoBerles/addreservation", {
            berAutoId: adat.berAutoId,
            teljesNev: adat.nev,
            email: adat.email,
            atvetelDatuma: adat.atvetel,
            visszaadasDatuma: adat.visszaadas,
            atvetelHelyszine: adat.helyszin
        });
        return v.ok ? { ok: true } : { ok: false, hiba: v.hiba };
    }

    async function autokKiemelt() {
        return await kerj("GET", "/autoKereskedes", undefined, { idokorlat: 5000 });
    }

    async function autokOsszes() {
        return await kerj("GET", "/autoKereskedes/filter/all", undefined, { idokorlat: 5000 });
    }

    // a kártyán nincs azonosító
    async function autoReszletek(auto) {
        const km = auto.KilometeroraAllas !== undefined ? auto.KilometeroraAllas : auto.KilometerOraAllas;
        const lekeres = new URLSearchParams({
            kerAutoTeljesId: auto.Id || 0,
            marka: auto.Marka || "",
            tipus: auto.Tipus || auto.Modell || "",
            ar: auto.Ar || 0,
            kilometeroraAllas: km || 0,
            evjarat: auto.Evjarat || auto.GyartasiEv || ""
        });
        return await kerj("GET", "/autoKereskedes/complete?" + lekeres.toString(), undefined, { idokorlat: 5000 });
    }

    async function autoLetrehoz(adat) {
        const v = await kerj("POST", "/autoKereskedes/newcar", adat);
        return v.ok ? { ok: true } : { ok: false, hiba: v.hiba };
    }

    async function autoTorol(id) {
        const v = await kerj("DELETE", "/autoKereskedes/deletecar", { kerautoTeljesId: id, kerAutoTeljesId: id });
        return v.ok ? { ok: true } : { ok: false, hiba: v.hiba };
    }

    // védett oldalon: ha nincs belépve, átdob a belépéshez
    function belepesKell() {
        if (aktualis()) return true;
        const oldal = location.pathname.split("/").pop() || "mainpage.html";
        location.replace("login.html?vissza=" + encodeURIComponent(oldal));
        return false;
    }

    // belépés után ide megy
    function visszaOldal(alap) {
        const v = new URLSearchParams(location.search).get("vissza");
        return v && /^[a-z0-9_-]+\.html$/i.test(v) ? v : alap;
    }

    function kiir(elem, szoveg, hiba) {
        elem.textContent = szoveg;
        elem.hidden = !szoveg;
        elem.className = "urlap-uzenet " + (hiba ? "hiba" : "ok");
    }

    function kezdobetuk(nev) {
        const reszek = String(nev || "").trim().split(/\s+/).filter(Boolean);
        if (reszek.length === 0) return "?";
        if (reszek.length === 1) return reszek[0][0].toUpperCase();
        return (reszek[0][0] + reszek[reszek.length - 1][0]).toUpperCase();
    }

    // a fejlécbe kerül a Belépés / Profil / Kilépés
    function fejlecFrissites() {
        const doboz = document.querySelector(".fejlec-jobb");
        if (!doboz) return;
        const uj = (szoveg, href) => {
            const a = document.createElement("a");
            a.textContent = szoveg;
            a.href = href;
            doboz.appendChild(a);
            return a;
        };
        if (aktualis()) {
            uj("Profil", "profil.html");
            uj("Kilépés", "#").addEventListener("click", e => {
                e.preventDefault();
                kilepes();
                location.href = "mainpage.html";
            });
        } else {
            uj("Belépés", "login.html");
        }
    }

    function datumMezok() {
        document.querySelectorAll('input[type="date"]').forEach(mezo => {
            if (!mezo.max) mezo.max = "9999-12-31";
        });
    }

    document.addEventListener("DOMContentLoaded", datumMezok);
    document.addEventListener("DOMContentLoaded", fejlecFrissites);

    return {
        aktualis, szerepek, admin, frissit, regisztracio, belepes, kilepes, profilMentes, jelszoCsere, fiokTorles,
        berAutok, foglaltIdoszakok, sajatFoglalasok, osszesFoglalas, foglalasMentes, foglalasLemond, foglalasModosit, foglalasHozzaadas,
        autokKiemelt, autokOsszes, autoReszletek, autoLetrehoz, autoTorol, belepesKell, visszaOldal, kiir, kezdobetuk,
        jelszoHiba, maiDatum, napokSzama, datumSzep, penz
    };
})();
