using Application.Services;
using Domain.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace Infrastructure.Servicies
{
    public class JwtTokenService(IConfiguration configuration) : IJwtTokenService
    {
        public Task<string> GenerateJwtToken(Felhasznalo felhasznalo, CancellationToken cancellation)
        {
            var securityKey = new SymmetricSecurityKey(Convert.FromBase64String(configuration["JwtSettings:Secret"]!));
            var signingCredentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256Signature);
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(
                [
                    new Claim(ClaimTypes.NameIdentifier, felhasznalo.Id.ToString()),
                new Claim(ClaimTypes.Name, $"{felhasznalo.VezetekNev} {felhasznalo.KeresztNev}"),
                new Claim(ClaimTypes.Role, felhasznalo.JogosultsagiCsoport),
                new Claim(ClaimTypes.Email, felhasznalo.Email),
                new Claim(ClaimTypes.MobilePhone, felhasznalo.Telefonszam)
            ]),
                //Issuer = jwtSettings.Issuer,
                //Audience = jwtSettings.Audience,
                SigningCredentials = signingCredentials,
                Expires = DateTime.UtcNow.AddMinutes(Convert.ToInt32(configuration["JwtSettings:ExpirationInMinutes"])),
            };

            JwtSecurityTokenHandler tokenHandler = new();
            string token = tokenHandler.WriteToken(tokenHandler.CreateToken(tokenDescriptor));
            if (!string.IsNullOrEmpty(token)) { return Task.FromResult(token); }

            return Task.FromResult(string.Empty);
        }
    }
}
