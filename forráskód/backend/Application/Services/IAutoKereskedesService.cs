using Domain.Entities;

namespace Application.Services
{
    public interface IAutoKereskedesService
    {
        public Task<IEnumerable<KartyaRequest>> GetTopFourCarsAsync(CancellationToken cancellationToken);
        public Task<IEnumerable<KartyaRequest>> GetAutoCardsByFiltersAsync(Filter filter, CancellationToken cancellationToken);
        public Task<IEnumerable<KartyaRequest>> GetAllAutoCardAsync(CancellationToken cancellationToken);
        public Task<KerAutoTeljes> GetCompleteAutoInfoAsync(KartyaRequest kartya, CancellationToken cancellationToken);
        public Task<KerAutoTeljes?> AddCarAsync(KerAutoTeljes teljes, CancellationToken cancellationToken);
        public Task<KerAutoFelszereltseg?> AddEquipmentAsync(KerAutoFelszereltseg felszereltseg, CancellationToken cancellationToken);
        public Task<bool> DeleteCarAsync(long kerAutoTeljesId, CancellationToken cancellationToken);
    }
}
