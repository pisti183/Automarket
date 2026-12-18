using Application.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Auto_kereskedes.Controllers
{
    [ApiController]
    [Route("api/felhasznalok")]
    public class FelhasznaloKezelesController(IFelhasznaloKezelesService felhasznaloKezelesService) : ControllerBase
    {
        [AllowAnonymous]
        [HttpPost("registerUser")]
        public async Task<ActionResult> RegisterUser([FromBody] Felhasznalo felhasznalo, CancellationToken cancellationToken)
        {
            try
            {
                bool isRegistred = await felhasznaloKezelesService.RegisterUserAsync(felhasznalo, cancellationToken);

                return isRegistred switch
                {
                    true => Ok("Felhasználó regisztrálása sikeres!"),
                    false => BadRequest("Sikertelen regisztrálás, kérem vegye fel a kapcsolatot a kereskedéssel!"),
                };
            }
            catch (ArgumentException argEx)
            {
                return BadRequest(argEx.Message);
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba a regisztrálás során: {ex.Message}");
            }
        }

        [Authorize]
        [HttpGet("userAccount")]
        public async Task<ActionResult<Felhasznalo>> GetUserAccount([FromQuery] long userId, CancellationToken cancellationToken)
        {
            try
            {
                FelhasznaloAzonositashoz felhasznalo = new(User);

                if (felhasznalo.JogosultsagiCsoport != "Adminisztrátor") { userId = felhasznalo.Id; }

                Felhasznalo result = await felhasznaloKezelesService.GetUserAccountByIdAsync(userId, cancellationToken);

                return Ok(result);
            }
            catch (ArgumentException argEx)
            {
                return BadRequest(argEx.Message);
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba a felhasználói fiók lekérdezése során: {ex.Message}");
            }
        }

        [Authorize(Roles = "Adminisztrátor")]
        [HttpGet("allUserAccount")]
        public async Task<ActionResult<Felhasznalo>> GetAllUserAccount(CancellationToken cancellationToken)
        {
            try
            {
                IEnumerable<Felhasznalo> result = await felhasznaloKezelesService.GetAllUsersAsync(cancellationToken);

                return result switch
                {
                    _ when !result.Any() => NotFound(),
                    _ => Ok(result)
                };
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba az összes felhasználói fiók lekérdezése közben: {ex.Message}");
            }
        }

        [Authorize]
        [HttpPost("updateUser")]
        public async Task<ActionResult<Felhasznalo>> UpdateUserAccount([FromBody] Felhasznalo felhasznalo, CancellationToken cancellationToken)
        {
            try
            {
                Felhasznalo updatedFelhasznalo = await felhasznaloKezelesService.UpdateUserAccountAsync(felhasznalo, cancellationToken);

                return Ok(updatedFelhasznalo);
            }
            catch (ArgumentException argEx)
            {
                return BadRequest(argEx.Message);
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba a felhasználói fiók frissítése során: {ex.Message}");
            }
        }

        [Authorize]
        [HttpGet("userAccount/reservation")]
        public async Task<ActionResult<Felhasznalo>> GetUserDataForReservation([FromQuery] long userId, CancellationToken cancellationToken)
        {
            try
            {
                FelhasznaloAzonositashoz felhasznalo = new(User);

                if (felhasznalo.JogosultsagiCsoport != "Adminisztrátor") { userId = felhasznalo.Id; }

                FelhasznaloFoglalashoz result = await felhasznaloKezelesService.GetUserDataForReservationAsync(userId, cancellationToken);

                return Ok(result);
            }
            catch (ArgumentException argEx)
            {
                return BadRequest($"{argEx.Message}");
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest($"{invEx.Message}");
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba a felhasználó foglaláshoz szükséges adatainak továbbítása során: {ex.Message}");
            }
        }

        [Authorize]
        [HttpPost("deleteUser")]
        public async Task<ActionResult> DeleteUserAccount([FromBody] long userId, CancellationToken cancellationToken)
        {
            try
            {
                FelhasznaloAzonositashoz felhasznalo = new(User);

                if (felhasznalo.JogosultsagiCsoport != "Adminisztrátor") { userId = felhasznalo.Id; }

                bool isDeleted = await felhasznaloKezelesService.DeleteUserAccountAsync(userId, cancellationToken);

                return isDeleted switch
                {
                    true => Ok("Felhasználó fiókjának törlése sikeres!"),
                    false => BadRequest("Felhasználói fiók törlése sikertelen, kérem vegye fel a kapcsolatot a kereskedéssel!"),
                };
            }
            catch (InvalidDataException invEx)
            {
                return BadRequest(invEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba a törlés során: {ex.Message}");
            }
        }
    }
}