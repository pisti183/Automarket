using Domain.Entities;

namespace Application.Services
{
    public interface IJwtTokenService
    {
        public Task<string> GenerateJwtToken(Felhasznalo felhasznalo, CancellationToken cancellation);
    }
}
