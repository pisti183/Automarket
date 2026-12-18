using Application.Repositries;
using Application.Services;
using Domain.Entities;
using Infrastructure;
using Infrastructure.Repositories;
using Infrastructure.Servicies;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddTransient<IAutoKereskedesService, AutoKereskedesService>();
builder.Services.AddTransient<IAuthService, AuthService>();
builder.Services.AddTransient<IAutoBerlesService, AutoBerlesService>();
builder.Services.AddTransient<IFelhasznaloKezelesService, FelhasznaloKezelesService>();
builder.Services.AddTransient<IJwtTokenService, JwtTokenService>();
builder.Services.AddTransient<IAutoKereskedesRepository, AutoKereskedesRepository>();
builder.Services.AddTransient<IAutoBerlesRepository, AutoBerlesRepository>();
builder.Services.AddTransient<IFelhasznaloKezelesRepository, FelhasznaloKezelesRepository>();

builder.Services.AddDbContext<ApplicationDbContext>(config =>
    config.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));


builder.Services.AddScoped<IPasswordHasher<Felhasznalo>, PasswordHasher<Felhasznalo>>();

var jwtSettings = new JwtSettings(builder.Configuration);

builder.Services.AddSingleton<IJwtSettings>(jwtSettings);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false; // Set to true in production
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Convert.FromBase64String(jwtSettings.Secret)),
        ValidateIssuer = false,
        ValidateAudience = false,
        ValidIssuer = jwtSettings.Issuer, // TODO
        ValidAudience = jwtSettings.Audience, // TODO
        ClockSkew = TimeSpan.Zero,
        RoleClaimType = ClaimTypes.Role
    };

    // Configure cookie handling
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            // Try to extract the token from the cookie
            if (context.Request.Cookies.TryGetValue("X-Access-Token", out string? token))
            {
                context.Token = token;
            }

            return Task.CompletedTask;
        }
    };
});

builder.Services.AddSwaggerGen();

var app = builder.Build();

app.UseSwagger();
app.UseSwaggerUI();

app.UseHttpsRedirection();

app.UseCors("FrontendPolicy");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
