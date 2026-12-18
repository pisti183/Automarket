using Domain.Entities;

namespace Application.Repositries
{
    public interface IFelhasznaloKezelesRepository
    {
        public Task<bool> GetUserIdExistAsync(long felhasznaloId, CancellationToken cancellationToken);
        public Task<Felhasznalo?> RegisterUserAsync(Felhasznalo felhasznalo, CancellationToken cancellationToken);
        public Task<Felhasznalo?> GetUserAccountAsync(long userId, CancellationToken cancellationToken);
        public Task<IEnumerable<Felhasznalo>> GetAllUsersAsync(CancellationToken cancellationToken);
        public Task<Felhasznalo?> GetUserAccountByNameAndEmailAsync(string name, string email, CancellationToken cancellationToken);
        public Task<Felhasznalo?> GetUserAccountByEmailAsync(string email, CancellationToken cancellationToken);
        public Task<Felhasznalo?> UpdateUserAccountAsync(Felhasznalo felhasznalo, CancellationToken cancellationToken);
        public Task<bool> DeleteUserAccountAsync(long userId, CancellationToken cancellationToken);
    }
}
