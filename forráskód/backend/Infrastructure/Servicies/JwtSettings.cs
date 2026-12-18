using Application.Services;
using Microsoft.Extensions.Configuration;

namespace Infrastructure.Servicies
{
    public class JwtSettings(IConfiguration configuration) : IJwtSettings
    {
        public string Secret => configuration["JwtSettings:Secret"] ?? throw new InvalidOperationException("Please set up the JWT secret in the secret.json");
        public string Issuer => configuration["JwtSettings:Issuer"] ?? throw new InvalidOperationException("Please set up the issuer in the secret.json");
        public string Audience => configuration["JwtSettings:Audience"] ?? throw new InvalidOperationException("Please set up the audience in the secret.json");
    }
}
