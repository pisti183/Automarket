using Application.Repositries;
using Application.Services;
using Domain.Entities;

namespace Infrastructure.Servicies
{
    public class FelhasznaloKezelesService(IFelhasznaloKezelesRepository felhasznaloKezelesRepository) : IFelhasznaloKezelesService
    {
        public async Task<bool> RegisterUserAsync(Felhasznalo felhasznalo, CancellationToken cancellationToken)
        {
            if (felhasznalo != null && !await felhasznaloKezelesRepository.GetUserIdExistAsync(felhasznalo.Id, cancellationToken))
            {
                Felhasznalo? regisztraltFelhasznalo = await felhasznaloKezelesRepository.RegisterUserAsync(felhasznalo, cancellationToken);
                if (regisztraltFelhasznalo != null) { throw new ArgumentException("Felhasználó regisztrálása sikertelen!"); }
            }

            throw new InvalidDataException("A felhasználó már létezik!");
        }

        public async Task<Felhasznalo> GetUserAccountByIdAsync(long userId, CancellationToken cancellationToken)
        {
            if (long.TryParse(userId.ToString(), out long id))
            {
                Felhasznalo? felhasznalo =  await felhasznaloKezelesRepository.GetUserAccountAsync(id, cancellationToken);
                if (felhasznalo != null) { return felhasznalo; }

                throw new ArgumentException("Felhasználói fiók lekérdezése sikertelen!");
            }

            throw new InvalidDataException("Érvénytelen azonosító!");
        }

        public async Task<IEnumerable<Felhasznalo>> GetAllUsersAsync(CancellationToken cancellationToken)
        {
            return await felhasznaloKezelesRepository.GetAllUsersAsync(cancellationToken);
        }

        public async Task<Felhasznalo> UpdateUserAccountAsync(Felhasznalo felhasznalo, CancellationToken cancellationToken)
        {
            if (felhasznalo != null && await felhasznaloKezelesRepository.GetUserIdExistAsync(felhasznalo.Id, cancellationToken))
            {
                Felhasznalo? modositottFelhasznalo = await felhasznaloKezelesRepository.UpdateUserAccountAsync(felhasznalo, cancellationToken);
                if (modositottFelhasznalo != null) { return modositottFelhasznalo; }

                throw new ArgumentException("Sikertelen módosítás!");
            }

            throw new InvalidDataException("A felhasználó nem létezik!");
        }

        public async Task<FelhasznaloFoglalashoz> GetUserDataForReservationAsync(long userId, CancellationToken cancellationToken)
        {
            if (long.TryParse(userId.ToString(), out long id))
            {
                Felhasznalo? felhasznalo = await felhasznaloKezelesRepository.GetUserAccountAsync(id, cancellationToken);
                if (felhasznalo != null)
                {
                    FelhasznaloFoglalashoz felhFoglalashoz = new FelhasznaloFoglalashoz(felhasznalo) { Felhasznalo = felhasznalo};
                    return felhFoglalashoz;
                }

                throw new ArgumentException("Felhasználói fiók lekérdezése sikertelen!");
            }

            throw new InvalidDataException("Érvénytelen azonosító!");
        }

        public async Task<bool> DeleteUserAccountAsync(long userId, CancellationToken cancellationToken)
        {
            if (long.TryParse(userId.ToString(), out long id))
            {
                return await felhasznaloKezelesRepository.DeleteUserAccountAsync(id, cancellationToken);
            }

            throw new InvalidDataException("Érvénytelen azonosító!");
        }
    }
}
