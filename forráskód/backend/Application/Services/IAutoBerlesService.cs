using Domain.Entities;

namespace Application.Services
{
    public interface IAutoBerlesService
    {
        public Task<IEnumerable<BerAuto>> GetAllCars(CancellationToken cancellationToken);
        public Task<IEnumerable<FoglalasiIdoszak>> GetCarsReservationsByCarIdForCalendarFilterAsync(long berAutoId, CancellationToken cancellationToken);
        public Task<bool> ReserveCarAsync(BerFoglalas berFoglalas, CancellationToken cancellationToken);
        public Task<IEnumerable<FelhasznaloFoglalasai>> GetCarsReservationsByUserIdAsync(long userId, CancellationToken cancellationToken);
        public Task<IEnumerable<BerFoglalas>> GetCarsReservationsdAsync(CancellationToken cancellationToken);
        public Task<FelhasznaloFoglalasai> AddReservation(NewReservationRequest request, CancellationToken cancellationToken);
        public Task<BerFoglalas> GetCarsReservationByReservationIdForUpdateAsync(long berFoglalasId, CancellationToken cancellationToken);
        public Task<BerFoglalas> UpdateCarsReservationAsync(UpdateReservationRequest request, CancellationToken cancellationToken);
        public Task<bool> DeleteCarsReservationAsync(long berFoglalasId, CancellationToken cancellationToken);
    }
}
