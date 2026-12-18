using Domain.Entities;

namespace Application.Services
{
    public interface IFelhasznaloKezelesService
    {
        public Task<bool> RegisterUserAsync(Felhasznalo felhasznalo, CancellationToken cancellationToken);
        public Task<Felhasznalo> GetUserAccountByIdAsync(long userId, CancellationToken cancellationToken);
        public Task<IEnumerable<Felhasznalo>> GetAllUsersAsync(CancellationToken cancellationToken);
        public Task<Felhasznalo> UpdateUserAccountAsync(Felhasznalo felhasznalo, CancellationToken cancellationToken);
        public Task<FelhasznaloFoglalashoz> GetUserDataForReservationAsync(long userId, CancellationToken cancellationToken);
        public Task<bool> DeleteUserAccountAsync(long userId, CancellationToken cancellationToken);
    }
}
