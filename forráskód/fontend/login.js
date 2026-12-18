const urlap = document.getElementById('bejelentkezesUrlap');
const uzenet = document.getElementById('uzenet');

// ha már be van lépve, megy a profilra
if (Auth.aktualis()) location.replace('profil.html');

// belépés után ide megy (pl. a bérlés oldalra)
const vissza = Auth.visszaOldal('autorent.html');
document.getElementById('regLink').href = 'register.html?vissza=' + encodeURIComponent(vissza);

urlap.addEventListener('submit', async (e) => {
    e.preventDefault();
    Auth.kiir(uzenet, "", false);

    if (!urlap.checkValidity()) {
        urlap.reportValidity();
        return;
    }
    const eredmeny = await Auth.belepes(
        document.getElementById('email').value,
        document.getElementById('jelszo').value
    );
    if (!eredmeny.ok) {
        Auth.kiir(uzenet, eredmeny.hiba, true);
        return;
    }
    location.href = vissza;
});
