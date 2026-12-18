using System.Security.Claims;

namespace Domain.Entities
{
    public class FelhasznaloAzonositashoz
    {
        public FelhasznaloAzonositashoz(ClaimsPrincipal user)
        {
            Id = long.Parse(user.FindFirst(ClaimTypes.NameIdentifier)!.ToString());
            VezetekNev = user.FindFirst(ClaimTypes.Name)!.ToString().Split(" ").ToArray()[0];
            KeresztNev = user.FindFirst(ClaimTypes.Name)!.ToString().Split(" ").ToArray()[1];
            Email = user.FindFirst(ClaimTypes.Email)!.ToString();
            Telefonszam = user.FindFirst(ClaimTypes.MobilePhone)!.ToString();
            JogosultsagiCsoport = user.FindFirst(ClaimTypes.Role)!.ToString();
        }

        public long Id { get; set; }
        public string VezetekNev { get; set; }
        public string KeresztNev { get; set; }
        public string Email { get; set; }
        public string Telefonszam { get; set; }
        public string JogosultsagiCsoport { get; set; }
    }
}
