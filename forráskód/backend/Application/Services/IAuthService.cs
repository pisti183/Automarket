using Domain.Entities;

namespace Application.Services
{
    public interface IAuthService
    {
        public Task<Felhasznalo> LoginAsync(LoginRequest request, CancellationToken cancellationToken);
    }
}
