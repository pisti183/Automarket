namespace Domain.Entities
{
    public class FelhasznaloFoglalasai
    {
        private FelhasznaloFoglalasai() {}

        public string Auto { get; private set; } = string.Empty;
        public DateOnly AtvetelDatuma { get; private set; }
        public DateOnly VisszahozasDatuma { get; private set; }
        public string AtvetelHelyszine { get; private set; } = string.Empty;
         
        public FelhasznaloFoglalasai(BerFoglalas berFoglalas)
        {
            Auto = $"{berFoglalas.BerAuto.Marka} {berFoglalas.BerAuto.Modell}";
            AtvetelDatuma = berFoglalas.AtvetelDatuma;
            VisszahozasDatuma = berFoglalas.VisszaadasDatuma;
            AtvetelHelyszine = berFoglalas.AtvetelHelyszine;
        }
    }
}
