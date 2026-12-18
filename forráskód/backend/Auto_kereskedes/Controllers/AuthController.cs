using Application.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Auto_kereskedes.Controllers
{
    [ApiController]
    public class AuthController(IAuthService authService, IJwtTokenService jwService, IConfiguration configuration) : ControllerBase
    {
        [AllowAnonymous]
        [HttpPost("/login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
        {
            try
            {
                Felhasznalo loginResult = await authService.LoginAsync(request, cancellationToken);
                if (loginResult == null)
                {
                    return Unauthorized("Felhasználó nem azonosítható!");
                }

                var token = jwService.GenerateJwtToken(loginResult, cancellationToken);
                if (string.IsNullOrEmpty(token.Result))
                {
                    return StatusCode(StatusCodes.Status500InternalServerError);
                }

                SetTokenCookie(token.Result);

                return Ok(token);
            }
            catch (ArgumentException argEx)
            {
                return BadRequest(argEx.Message);
            }
            catch (Exception ex)
            {
                return BadRequest($"Ismeretlen hiba azonosítás során: {ex.Message}");
            }
        }

        private void SetTokenCookie(string token)
        {
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = HttpContext.Request.IsHttps, // Set to true in production
                SameSite = SameSiteMode.Lax,
                Expires = DateTime.UtcNow.AddMinutes(Convert.ToInt32(configuration["JwtSettings:ExpirationInMinutes"])) // Match token expiry
            };

            Response.Cookies.Append("X-Access-Token", token, cookieOptions);
        }
    }
}
