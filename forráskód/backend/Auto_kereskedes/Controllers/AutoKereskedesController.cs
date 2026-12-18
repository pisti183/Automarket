using Application.Services;
using Azure;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Auto_kereskedes.Controllers
{
    [ApiController]
    [Route("api/autoKereskedes")]
    public class AutoKereskedesController(IAutoKereskedesService autoKereskedesService) : ControllerBase
    {
        [AllowAnonymous]
        [HttpGet]
        public async Task<ActionResult<IEnumerable<KartyaRequest>>> TopFour(CancellationToken cancellationToken)
        {
            try
            {
                IEnumerable<KartyaRequest> result = await autoKereskedesService.GetTopFourCarsAsync(cancellationToken);

                return result switch
                {
                    _ when !result.Any() => NotFound("Nem található autó a kereskedésben!"),
                    _ => Ok(result)
                };
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba a 4 legfiatalabb jármű lekérdezésében: {ex.Message}");
            }
        }

        [AllowAnonymous]
        [HttpGet("filter")]
        public async Task<ActionResult<IEnumerable<KartyaRequest>>> FilteredCars([FromQuery] Filter filter, CancellationToken cancellationToken)
        {
            try
            {
                IEnumerable<KartyaRequest> result = await autoKereskedesService.GetAutoCardsByFiltersAsync(filter, cancellationToken);

                return result switch
                {
                    _ when !result.Any() => NotFound("Nem található ilyen autó a kereskedésben!"),
                    _ => Ok(result)
                };
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba a 4 legfiatalabb jármű lekérdezésében: {ex.Message}");
            }
        }

        [AllowAnonymous]
        [HttpGet("filters/all")]
        public async Task<ActionResult<IEnumerable<KartyaRequest>>> FilterForAll(CancellationToken cancellationToken)
        {
            IEnumerable<KartyaRequest> resultAll = await autoKereskedesService.GetAllAutoCardAsync(cancellationToken);

            return resultAll switch
            {
                _ when !resultAll.Any() => NotFound("Nem található ilyen autó a kereskedésben!"),
                _ => Ok(resultAll)
            };
        }

        [AllowAnonymous]
        [HttpGet("complete")]
        public async Task<ActionResult<KerAutoTeljes>> GetCompleteAutoInfo([FromQuery] KartyaRequest kartya, CancellationToken cancellationToken)
        {
            try
            {
                KerAutoTeljes result = await autoKereskedesService.GetCompleteAutoInfoAsync(kartya, cancellationToken);

                return Ok(result);

            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba a jármű adatainak lekérdezése közben: {ex.Message}");
            }
        }

        [Authorize(Roles = "Adminisztrátor")]
        [HttpPost("newcar")]
        public async Task<ActionResult> AddNewCar([FromBody] KerAutoTeljes teljes, CancellationToken cancellation)
        {
            try
            {
                KerAutoTeljes? ujTeljes = await autoKereskedesService.AddCarAsync(teljes, cancellation);

                if (ujTeljes != null)
                {
                    teljes.KerAutoFelszereltseg.KerAutoTeljesId = ujTeljes.Id;

                    KerAutoFelszereltseg? ujFelszereltseg = await autoKereskedesService.AddEquipmentAsync(teljes.KerAutoFelszereltseg, cancellation);

                    if (ujFelszereltseg != null) { return Ok(); }
                }

                return BadRequest("Jármű létrehozása sikertelen");
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba új jármű létrehozása közben: {ex.Message}");
            }
        }

        [Authorize(Roles = "Adminisztrátor")]
        [HttpPost("deletecar")]
        public async Task<ActionResult> DeleteCar([FromBody] long kerAutoTeljesId, CancellationToken cancellationToken)
        {
            try
            {
                bool result = await autoKereskedesService.DeleteCarAsync(kerAutoTeljesId, cancellationToken);

                return result switch
                {
                    _ when !result => Conflict("Törlési hiba!"),
                    _ => Ok()
                };
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba új jármű törlése során: {ex.Message}");
            }
        }
    }
}
