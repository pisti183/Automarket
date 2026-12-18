using Application.Repositries;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace Infrastructure.Repositories
{
    public class FelhasznaloKezelesRepository(ApplicationDbContext dbContext) : IFelhasznaloKezelesRepository
    {
        public async Task<bool> GetUserIdExistAsync(long felhasznaloId, CancellationToken cancellationToken)
        {
            return await dbContext.Felhasznalok.AnyAsync(f => f.Id == felhasznaloId, cancellationToken);
        }

        public async Task<Felhasznalo?> RegisterUserAsync(Felhasznalo felhasznalo, CancellationToken cancellationToken)
        {
            await dbContext.Felhasznalok.AddAsync(felhasznalo, cancellationToken);
            await dbContext.SaveChangesAsync();

            return felhasznalo;
        }

        public async Task<Felhasznalo?> GetUserAccountAsync(long userId, CancellationToken cancellationToken)
        {
            return await dbContext.Felhasznalok.Where(f => f.Id == userId).SingleOrDefaultAsync(cancellationToken);
        }

        public async Task<IEnumerable<Felhasznalo>> GetAllUsersAsync(CancellationToken cancellationToken)
        {
            return await dbContext.Felhasznalok.ToListAsync(cancellationToken);
        }

        public async Task<Felhasznalo?> GetUserAccountByNameAndEmailAsync(string name, string email, CancellationToken cancellationToken)
        {
            return await dbContext.Felhasznalok
                .Where(f => f.VezetekNev == name.Split(" ").ToArray()[0] && f.KeresztNev == name.Split(" ").ToArray()[1] && f.Email == email)
                .SingleOrDefaultAsync(cancellationToken);
        }

        public async Task<Felhasznalo?> GetUserAccountByEmailAsync(string email, CancellationToken cancellationToken)
        {
            return await dbContext.Felhasznalok.Where(f => f.Email == email).SingleOrDefaultAsync(cancellationToken);
        }

        public async Task<Felhasznalo?> UpdateUserAccountAsync(Felhasznalo felhasznalo, CancellationToken cancellationToken)
        {
            dbContext.Felhasznalok.Update(felhasznalo);
            await dbContext.SaveChangesAsync(cancellationToken);
            Felhasznalo? modositottFelhasznalo = await dbContext.Felhasznalok.Where(f => f.Id == felhasznalo.Id).SingleOrDefaultAsync(cancellationToken);

            if (felhasznalo.Equals(modositottFelhasznalo)) { return modositottFelhasznalo; }

            throw new ArgumentException("Sikertelen módosítás a felhasználó adataiban!");
        }

        public async Task<bool> DeleteUserAccountAsync(long userId, CancellationToken cancellationToken)
        {
            Felhasznalo? felhasznalo = await dbContext.Felhasznalok.FirstOrDefaultAsync(f => f.Id == userId, cancellationToken);
            if (felhasznalo != null)
            {
                felhasznalo.Torles = DateTime.Now;
                dbContext.Felhasznalok.Update(felhasznalo);
                await dbContext.SaveChangesAsync(cancellationToken);

                if (dbContext.Felhasznalok.Where(b => b.Id == userId).Select(b => b.Torles) != null) { return true; }

                return false;
            }

            throw new InvalidDataException("A felhasználó nem létezik!");
        }
    }
}
