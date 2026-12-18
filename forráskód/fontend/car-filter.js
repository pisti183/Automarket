const markaSelect = document.getElementById("marka");
const modellSelect = document.getElementById("modell");
const modellekLista = {

  "alfa-romeo": [
    { value: "giulia", text: "Giulia" },
    { value: "stelvio", text: "Stelvio" },
    { value: "tonale", text: "Tonale" }
  ],
  "audi": [
    { value: "a3", text: "A3" },
    { value: "a4", text: "A4" },
    { value: "a6", text: "A6" },
    { value: "q3", text: "Q3" },
    { value: "q5", text: "Q5" }
  ],
  "bmw": [
    { value: "1es", text: "1-es sorozat" },
    { value: "3as", text: "3-as sorozat" },
    { value: "5os", text: "5-ös sorozat" },
    { value: "x3", text: "X3" },
    { value: "x5", text: "X5" }
  ],
  "citroen": [
    { value: "c3", text: "C3" },
    { value: "c4", text: "C4" },
    { value: "berlingo", text: "Berlingo" },
    { value: "c5-aircross", text: "C5 Aircross" }
  ],
  "cupra": [
    { value: "formentor", text: "Formentor" },
    { value: "leon", text: "Leon" },
    { value: "born", text: "Born" }
  ],
  "dacia": [
    { value: "sandero", text: "Sandero" },
    { value: "duster", text: "Duster" },
    { value: "jogger", text: "Jogger" }
  ],
  "fiat": [
    { value: "500", text: "500" },
    { value: "panda", text: "Panda" },
    { value: "tipo", text: "Tipo" }
  ],
  "ford": [
    { value: "fiesta", text: "Fiesta" },
    { value: "focus", text: "Focus" },
    { value: "mondeo", text: "Mondeo" },
    { value: "kuga", text: "Kuga" }
  ],
  "honda": [
    { value: "civic", text: "Civic" },
    { value: "cr-v", text: "CR-V" },
    { value: "jazz", text: "Jazz" }
  ],
  "hyundai": [
    { value: "i30", text: "i30" },
    { value: "tucson", text: "Tucson" },
    { value: "kona", text: "Kona" },
    { value: "bayon", text: "Bayon" }
  ],
  "kia": [
    { value: "ceed", text: "Ceed" },
    { value: "sportage", text: "Sportage" },
    { value: "niro", text: "Niro" },
    { value: "rio", text: "Rio" }
  ],
  "mazda": [
    { value: "mazda3", text: "Mazda3" },
    { value: "mazda6", text: "Mazda6" },
    { value: "cx-5", text: "CX-5" },
    { value: "cx-30", text: "CX-30" }
  ],
  "mercedes-benz": [
    { value: "a-osztaly", text: "A-osztály" },
    { value: "c-osztaly", text: "C-osztály" },
    { value: "e-osztaly", text: "E-osztály" },
    { value: "glc", text: "GLC" },
    { value: "gla", text: "GLA" }
  ],
  "mini": [
    { value: "cooper", text: "Cooper" },
    { value: "countryman", text: "Countryman" }
  ],
  "nissan": [
    { value: "qashqai", text: "Qashqai" },
    { value: "juke", text: "Juke" },
    { value: "x-trail", text: "X-Trail" }
  ],
  "opel": [
    { value: "corsa", text: "Corsa" },
    { value: "astra", text: "Astra" },
    { value: "insignia", text: "Insignia" },
    { value: "mokka", text: "Mokka" }
  ],
  "peugeot": [
    { value: "208", text: "208" },
    { value: "308", text: "308" },
    { value: "3008", text: "3008" },
    { value: "5008", text: "5008" }
  ],
  "porsche": [
    { value: "911", text: "911" },
    { value: "cayenne", text: "Cayenne" },
    { value: "macan", text: "Macan" },
    { value: "taycan", text: "Taycan" }
  ],
  "renault": [
    { value: "clio", text: "Clio" },
    { value: "megane", text: "Megane" },
    { value: "captur", text: "Captur" },
    { value: "austral", text: "Austral" }
  ],
  "seat": [
    { value: "ibiza", text: "Ibiza" },
    { value: "leon", text: "Leon" },
    { value: "ateca", text: "Ateca" }
  ],
  "skoda": [
    { value: "fabia", text: "Fabia" },
    { value: "octavia", text: "Octavia" },
    { value: "superb", text: "Superb" },
    { value: "kodiaq", text: "Kodiaq" }
  ],
  "suzuki": [
    { value: "swift", text: "Swift" },
    { value: "vitara", text: "Vitara" },
    { value: "s-cross", text: "S-Cross" }
  ],
  "tesla": [
    { value: "model-3", text: "Model 3" },
    { value: "model-y", text: "Model Y" },
    { value: "model-s", text: "Model S" },
    { value: "model-x", text: "Model X" }
  ],
  "toyota": [
    { value: "yaris", text: "Yaris" },
    { value: "corolla", text: "Corolla" },
    { value: "auris", text: "Auris" },
    { value: "rav4", text: "RAV4" },
    { value: "c-hr", text: "C-HR" }
  ],
  "volkswagen": [
    { value: "polo", text: "Polo" },
    { value: "golf", text: "Golf" },
    { value: "passat", text: "Passat" },
    { value: "tiguan", text: "Tiguan" }
  ],
  "volvo": [
    { value: "xc40", text: "XC40" },
    { value: "xc60", text: "XC60" },
    { value: "v60", text: "V60" },
    { value: "s60", text: "S60" }
  ]
};

markaSelect.addEventListener("change", function() {
  const kivasztottMarka = this.value;
  
  modellSelect.innerHTML = '<option value="" disabled selected hidden>Válassz modellt</option>';
  
  if (modellekLista[kivasztottMarka]) {
    modellSelect.removeAttribute("disabled"); // Engedélyezés
    
    modellekLista[kivasztottMarka].forEach(modell => {
      const option = document.createElement("option");
      option.value = modell.value;
      option.textContent = modell.text;
      modellSelect.appendChild(option);
    });
  } else {

    modellSelect.setAttribute("disabled", "true");
  }
});