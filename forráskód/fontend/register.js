const urlap = document.getElementById('regisztracioUrlap');
const uzenet = document.getElementById('uzenet');

// ha már be van lépve, nincs mit regisztrálni
if (Auth.aktualis()) location.replace('profil.html');

// a belépés oldal is tudja, hova menjen utána
const vissza = Auth.visszaOldal('autorent.html');
document.getElementById('loginLink').href = 'login.html?vissza=' + encodeURIComponent(vissza);

urlap.addEventListener('submit', async (e) => {
    e.preventDefault();
    Auth.kiir(uzenet, "", false);

    if (!urlap.checkValidity()) {
        urlap.reportValidity();
        return;
    }
    const jelszo = document.getElementById('jelszo').value;
    const hiba = Auth.jelszoHiba(jelszo);
    if (hiba) {
        Auth.kiir(uzenet, hiba, true);
        return;
    }

    const eredmeny = await Auth.regisztracio({
        vezeteknev: document.getElementById('vezeteknev').value,
        keresztnev: document.getElementById('keresztnev').value,
        telefon: document.getElementById('telefon').value,
        email: document.getElementById('email').value,
        jelszo: jelszo
    });
    if (!eredmeny.ok) {
        Auth.kiir(uzenet, eredmeny.hiba, true);
        return;
    }
    // regisztráció után egyből be is léptet
    location.href = vissza;
});
