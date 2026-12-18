using Domain.Entities;

namespace Application.Repositries
{
    public interface IAutoBerlesRepository
    {
        public Task<IEnumerable<BerAuto>> GetAllCars(CancellationToken cancellationToken);
        public Task<IEnumerable<BerFoglalas>> GetReservationByCarIdAsync(long berAutoId, CancellationToken cancellationToken);
        public Task<BerFoglalas?> ReserveCarAsync(BerFoglalas berFoglalas, CancellationToken cancellationToken);
        public Task<IEnumerable<BerFoglalas>> GetReservationsByUserIdAsync(long userId, CancellationToken cancellationToken);
        public Task<IEnumerable<BerFoglalas>> GetAllReservationsAsync(CancellationToken cancellationToken);
        public Task<BerAuto?> GetCarById(long berAutoId, CancellationToken cancellationToken);
        public Task<bool> IsReservationExist(BerFoglalas foglalas, CancellationToken cancellationToken);
        public Task<FelhasznaloFoglalasai> AddReservation(BerFoglalas foglalas, CancellationToken cancellationToken);
        public Task<BerFoglalas?> GetReservationByReservationIdAsync(long berFoglalasId, CancellationToken cancellationToken);
        public Task<BerFoglalas> UpdateReservationAsync(UpdateReservationRequest request, CancellationToken cancellationToken);
        public Task<bool> GetReservationIdExistAsync(long berFoglalasId, CancellationToken cancellationToken);
        public Task<bool> DeleteReservationAsync(long berFoglalasId, CancellationToken cancellationToken);
    }
}
