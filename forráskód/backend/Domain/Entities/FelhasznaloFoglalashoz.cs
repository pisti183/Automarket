namespace Domain.Entities
{
    public class FelhasznaloFoglalashoz
    {
        private FelhasznaloFoglalashoz() { }

        public long FelhasznaloId { get; private set; }
        public Felhasznalo? Felhasznalo { get; set; }
        public string TeljesNev { get; private set; } = string.Empty;
        public string Telefonszam { get; private set; } = string.Empty;

        public FelhasznaloFoglalashoz(Felhasznalo felhasznalo)
        {
            FelhasznaloId = felhasznalo.Id;
            Felhasznalo = felhasznalo;
            TeljesNev = $"{felhasznalo.VezetekNev} {felhasznalo.KeresztNev}";
            Telefonszam = felhasznalo.Telefonszam;
        }

        public FelhasznaloFoglalashoz(FelhasznaloAzonositashoz azonositashoz)
        {
            FelhasznaloId = azonositashoz.Id;
            TeljesNev = $"{azonositashoz.VezetekNev} {azonositashoz.KeresztNev}";
            Telefonszam = azonositashoz.Telefonszam;
        }
    }
}
