using Application.Repositries;
using Application.Services;
using Domain.Entities;

namespace Infrastructure.Servicies
{
    public class AutoKereskedesService(IAutoKereskedesRepository autoKereskedesRepository) : IAutoKereskedesService
    {
        public async Task<IEnumerable<KartyaRequest>> GetTopFourCarsAsync(CancellationToken cancellationToken)
        {
            IEnumerable<KerAutoTeljes> autos = await autoKereskedesRepository.GetAllKerAutoTeljesAsync(cancellationToken);

            IEnumerable<KartyaRequest> kartyaRequst = autos.Select(auto => new KartyaRequest
            {
                Marka = auto.Marka,
                Tipus = auto.Modell,
                Ar = auto.Ar,
                KilometeroraAllas = auto.KilometerOraAllas,
                Evjarat = auto.GyartasiEv
            }).ToList()
            .OrderByDescending(k => k.Evjarat)
            .Take(4);

            return kartyaRequst;
        }

        public async Task<IEnumerable<KartyaRequest>> GetAutoCardsByFiltersAsync(Filter filter, CancellationToken cancellationToken)
        {
            if (filter == null) { throw new InvalidDataException("Érvénytelen szűrési feltétel"); }

            IEnumerable<KerAutoTeljes> autos = await autoKereskedesRepository.GetKerAutoKartyaByFiltersAsync(filter, cancellationToken);

            IEnumerable<KartyaRequest> kartyaRequst = autos.Select(auto => new KartyaRequest
            {
                Marka = auto.Marka,
                Tipus = auto.Modell,
                Ar = auto.Ar,
                KilometeroraAllas = auto.KilometerOraAllas,
                Evjarat = auto.GyartasiEv
            }).ToList();

            return kartyaRequst;
        }

        public async Task<IEnumerable<KartyaRequest>> GetAllAutoCardAsync(CancellationToken cancellationToken)
        {
            IEnumerable<KerAutoTeljes> autos = await autoKereskedesRepository.GetAllKerAutoTeljesAsync(cancellationToken);

            IEnumerable<KartyaRequest> kartyaRequst = autos.Select(auto => new KartyaRequest
            {
                Marka = auto.Marka,
                Tipus = auto.Modell,
                Ar = auto.Ar,
                KilometeroraAllas = auto.KilometerOraAllas,
                Evjarat = auto.GyartasiEv
            }).ToList();

            return kartyaRequst;
        }

        public async Task<KerAutoTeljes> GetCompleteAutoInfoAsync(KartyaRequest kartya, CancellationToken cancellationToken)
        {
            if (kartya == null) { throw new InvalidDataException("Érvénytelen kártya adatok"); }
            
            KerAutoTeljes? autos = await autoKereskedesRepository.GetKerAutoTeljesByIdAsync(kartya.KerAutoTeljesId, cancellationToken);

            if (autos != null) { return autos; }

            throw new InvalidDataException("A keresett autó adatlapja nem elérhető!");
        }

        public async Task<KerAutoTeljes?> AddCarAsync(KerAutoTeljes teljes, CancellationToken cancellationToken)
        {
            if (teljes == null) { throw new InvalidDataException("Érvénytelen jármű adatok jármű létrehozáshoz!"); }

            return await autoKereskedesRepository.AddCarAsync(teljes, cancellationToken);
        }

        public async Task<KerAutoFelszereltseg?> AddEquipmentAsync(KerAutoFelszereltseg felszereltseg, CancellationToken cancellationToken)
        {
            if (felszereltseg == null) { throw new InvalidDataException("Érvénytelen jármű adatok a felszereltséghez!"); }

            return await autoKereskedesRepository.AddEquipmentAsync(felszereltseg, cancellationToken);
        }

        public async Task<bool> DeleteCarAsync(long kerAutoTeljesId, CancellationToken cancellationToken)
        {
            if (!long.TryParse(kerAutoTeljesId.ToString(), out long id)) { throw new InvalidDataException("Érvénytelen jármű adatok a törléshez!"); }

            return await autoKereskedesRepository.DeleteCarAsync(id, cancellationToken);
        }
    }
}
