using System.Security.Claims;

namespace Domain.Entities
{
    public class Felhasznalo
    {
        public long Id { get; set; }
        public required string VezetekNev { get; set; }
        public required string KeresztNev { get; set; }
        public required string Email { get; set; }
        public required string Telefonszam { get; set; }
        public required string Jelszo { get; set; }
        public string JogosultsagiCsoport { get; set; } = "Felhasználó";
        public DateTime? Torles { get; set; } = null!;
        public ICollection<BerFoglalas> BerFoglalasok { get; set; } = [];
    }
}
