using Domain.Entities;

namespace Application.Repositries
{
    public interface IAutoKereskedesRepository
    {
        public Task<IEnumerable<KerAutoTeljes>> GetAllKerAutoTeljesAsync(CancellationToken cancellationToken);
        public Task<IEnumerable<KerAutoTeljes>> GetKerAutoKartyaByFiltersAsync(Filter filter, CancellationToken cancellationToken);
        public Task<KerAutoTeljes?> GetKerAutoTeljesByIdAsync(long kerAutoTeljesId, CancellationToken cancellationToken);
        public Task<KerAutoTeljes> AddCarAsync(KerAutoTeljes teljes, CancellationToken cancellationToken);
        public Task<KerAutoFelszereltseg> AddEquipmentAsync(KerAutoFelszereltseg felszereltseg, CancellationToken cancellationToken);
        public Task<bool> DeleteCarAsync(long kerAutoTeljesId, CancellationToken cancellationToken);
    }
}
