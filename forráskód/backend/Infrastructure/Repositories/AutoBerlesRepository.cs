using Application.Repositries;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories
{
    public class AutoBerlesRepository(ApplicationDbContext dbContext) : IAutoBerlesRepository
    {
        public async Task<IEnumerable<BerAuto>> GetAllCars(CancellationToken cancellationToken)
        {
            return await dbContext.BerAutok.ToListAsync(cancellationToken);
        }

        public async Task<IEnumerable<BerFoglalas>> GetReservationByCarIdAsync(long berAutoId, CancellationToken cancellationToken)
        {
            return await dbContext.BerFoglalasok.Where(b => b.BerAutoId == berAutoId).ToListAsync(cancellationToken);
        }

        public async Task<BerFoglalas?> ReserveCarAsync(BerFoglalas berFoglalas, CancellationToken cancellationToken)
        {
            await dbContext.BerFoglalasok.AddAsync(berFoglalas, cancellationToken);
            await dbContext.SaveChangesAsync();

            return berFoglalas;
        }

        public async Task<IEnumerable<BerFoglalas>> GetReservationsByUserIdAsync(long userId, CancellationToken cancellationToken)
        {
            return await dbContext.BerFoglalasok.Where(b => b.FelhasznaloId == userId).ToListAsync(cancellationToken);
        }

        public async Task<IEnumerable<BerFoglalas>> GetAllReservationsAsync(CancellationToken cancellationToken)
        {
            return await dbContext.BerFoglalasok
                .Include(b => b.BerAuto)
                .Include(b => b.Felhasznalo)
                .ToListAsync(cancellationToken);
        }

        public async Task<BerAuto?> GetCarById(long berAutoId, CancellationToken cancellationToken)
        {
            return await dbContext.BerAutok.Where(b => b.Id == berAutoId).SingleOrDefaultAsync(cancellationToken);
        }

        public async Task<bool> IsReservationExist(BerFoglalas foglalas, CancellationToken cancellationToken)
        {
            BerFoglalas? ber = await dbContext.BerFoglalasok.SingleOrDefaultAsync(b => b == foglalas, cancellationToken);

            if (ber != null) return true;

            return false;
        }

        public async Task<FelhasznaloFoglalasai> AddReservation(BerFoglalas foglalas, CancellationToken cancellationToken)
        {
            await dbContext.BerFoglalasok.AddAsync(foglalas, cancellationToken);
            await dbContext.SaveChangesAsync(cancellationToken);

            FelhasznaloFoglalasai felFoglalas = new FelhasznaloFoglalasai(foglalas);
            return felFoglalas;
        }

        public async Task<BerFoglalas?> GetReservationByReservationIdAsync(long berFoglalasId, CancellationToken cancellationToken)
        {
            return await dbContext.BerFoglalasok.Include(b => b.BerAuto).Where(b => b.Id == berFoglalasId).SingleOrDefaultAsync(cancellationToken);
        }

        public async Task<BerFoglalas> UpdateReservationAsync(UpdateReservationRequest request, CancellationToken cancellationToken)
        {
            BerFoglalas? foglalas = await dbContext.BerFoglalasok.Where(b => b.Id == request.BerFoglalasId).SingleOrDefaultAsync<BerFoglalas>(cancellationToken);

            foglalas!.AtvetelDatuma = request.AtvetelDatuma;
            foglalas!.VisszaadasDatuma = request.VisszaadasDatuma;
            foglalas!.AtvetelHelyszine = request.AtvetHelyszine;

            dbContext.BerFoglalasok.Update(foglalas);
            await dbContext.SaveChangesAsync(cancellationToken);
            BerFoglalas? modositottFoglalas = await dbContext.BerFoglalasok.Where(b => b.Id == request.BerFoglalasId).SingleOrDefaultAsync(cancellationToken);

            if (foglalas.Equals(modositottFoglalas)) { return modositottFoglalas; }

            throw new ArgumentException("Sikertelen módosítás!");

        }

        public async Task<bool> GetReservationIdExistAsync(long berFoglalasId, CancellationToken cancellationToken)
        {
            return await dbContext.BerFoglalasok.AnyAsync(b => b.Id == berFoglalasId);
        }

        public async Task<bool> DeleteReservationAsync(long berFoglalasId, CancellationToken cancellationToken)
        {
            BerFoglalas? foglalas = await dbContext.BerFoglalasok.FirstOrDefaultAsync(b => b.Id == berFoglalasId, cancellationToken);
            if (foglalas != null)
            {
                dbContext.BerFoglalasok.Remove(foglalas);
                await dbContext.SaveChangesAsync(cancellationToken);

                if (!await dbContext.BerFoglalasok.AnyAsync(b => b.Id == berFoglalasId)) { return true; }

                return false;
            }

            throw new InvalidDataException("A foglalás nem létezik!");
        }
    }
}
