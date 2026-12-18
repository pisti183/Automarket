using Application.Repositries;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories
{
    public class AutoKereskedesRepository(ApplicationDbContext context) : IAutoKereskedesRepository
    {
        public async Task<IEnumerable<KerAutoTeljes>> GetAllKerAutoTeljesAsync(CancellationToken cancellationToken)
        {
            return await context.KerAutoTeljesek.ToListAsync(cancellationToken);
        }

        public async Task<IEnumerable<KerAutoTeljes>> GetKerAutoKartyaByFiltersAsync(Filter filter, CancellationToken cancellationToken)
        {
            return await context.KerAutoTeljesek
                .Where(k => (string.IsNullOrEmpty(filter.Marka) || k.Marka == filter.Marka) &&
                            (string.IsNullOrEmpty(filter.Tipus) || k.Modell == filter.Tipus) &&
                            (string.IsNullOrEmpty(filter.Uzemanyag) || k.Uzemanyag == filter.Uzemanyag) &&
                            (filter.MinAr == 0 || k.Ar >= filter.MinAr) &&
                            (filter.MaxAr == 0 || k.Ar <= filter.MaxAr) &&
                            (string.IsNullOrEmpty(filter.GyartasiEv) || k.GyartasiEv == filter.GyartasiEv))
                .ToListAsync(cancellationToken);
        }

        public async Task<KerAutoTeljes?> GetKerAutoTeljesByIdAsync(long kerAutoTeljesId, CancellationToken cancellationToken)
        {
            return await context.KerAutoTeljesek.Include(k => k.KerAutoFelszereltseg).Where(k => k.Id == kerAutoTeljesId).SingleOrDefaultAsync(cancellationToken);
        }

        public async Task<KerAutoTeljes> AddCarAsync(KerAutoTeljes teljes, CancellationToken cancellationToken)
        {
            await context.KerAutoTeljesek.AddAsync(teljes, cancellationToken);
            await context.SaveChangesAsync(cancellationToken);

            return teljes;
        }

        public async Task<KerAutoFelszereltseg> AddEquipmentAsync(KerAutoFelszereltseg felszereltseg, CancellationToken cancellationToken)
        {
            await context.KerAutoFelszereltsegek.AddAsync(felszereltseg, cancellationToken);
            await context.SaveChangesAsync(cancellationToken);

            return felszereltseg;
        }

        public async Task<bool> DeleteCarAsync(long kerAutoTeljesId, CancellationToken cancellationToken)
        {
            KerAutoTeljes? kerAutoTeljes = await context.KerAutoTeljesek.Where(t => t.Id == kerAutoTeljesId).SingleOrDefaultAsync(cancellationToken);
            if (kerAutoTeljes != null)
            {
                KerAutoFelszereltseg? felszereltseg = await context.KerAutoFelszereltsegek.Where(f => f.KerAutoTeljesId == kerAutoTeljes.Id).SingleOrDefaultAsync(cancellationToken);

                if (felszereltseg != null)
                {
                    context.KerAutoFelszereltsegek.Remove(felszereltseg);
                    await context.SaveChangesAsync(cancellationToken);

                    context.KerAutoTeljesek.Remove(kerAutoTeljes);
                    await context.SaveChangesAsync(cancellationToken);

                    return true;
                }
            }

            throw new InvalidDataException("Érvénytelen jármű adatok!");
        }
    }
}
