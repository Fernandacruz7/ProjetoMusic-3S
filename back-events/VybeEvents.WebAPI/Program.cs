using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using VybeEvents.WebAPI.Context;
using VybeEvents.WebAPI.Interfaces;
using VybeEvents.WebAPI.Repositories;
using VybeEvents.WebAPI.Utils;

var builder = WebApplication.CreateBuilder(args);

// ─── Banco de Dados ───────────────────────────────────────────────────────────
builder.Services.AddDbContext<VybeEventsDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("Configure a ConnectionString.")));

// ─── Repositórios ─────────────────────────────────────────────────────────────
builder.Services.AddScoped<IUsuarioRepository, UsuarioRepository>();
builder.Services.AddScoped<ILetraMusicaRepository, LetraMusicaRepository>();
builder.Services.AddScoped<IShowRepository, ShowRepository>();

// ─── Controllers e JSON ───────────────────────────────────────────────────────
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });

// ─── JWT ──────────────────────────────────────────────────────────────────────
var jwt = builder.Configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>()
    ?? throw new InvalidOperationException("Configure a seção Jwt.");

if (string.IsNullOrWhiteSpace(jwt.Issuer)
    || string.IsNullOrWhiteSpace(jwt.Audience)
    || Encoding.UTF8.GetByteCount(jwt.Key) < 32
    || jwt.ExpirationMinutes is < 1 or > 1440)
{
    throw new InvalidOperationException("Configure Jwt:Issuer, Jwt:Audience, Jwt:ExpirationMinutes e Jwt:Key (mínimo 32 bytes).");
}

builder.Services.AddSingleton(jwt);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = jwt.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
            RequireSignedTokens = true,
            RequireExpirationTime = true,
            ClockSkew = TimeSpan.FromMinutes(1),
            NameClaimType = JwtRegisteredClaimNames.Sub,
            RoleClaimType = ClaimTypes.Role
        };

        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = async context =>
            {
                var idTexto = context.Principal?.FindFirstValue(JwtRegisteredClaimNames.Sub)
                           ?? context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);

                if (!int.TryParse(idTexto, out var id))
                {
                    context.Fail("Token sem ID de usuário.");
                    return;
                }

                // Garante que a role vinda da API 1 (seja "role" ou ClaimTypes.Role) seja reconhecida pelo [Authorize(Roles = "Admin")]
                if (context.Principal?.Identity is ClaimsIdentity identity)
                {
                    var roleCurta = identity.FindFirst("role")?.Value;
                    if (!string.IsNullOrWhiteSpace(roleCurta) && !identity.HasClaim(ClaimTypes.Role, roleCurta))
                    {
                        identity.AddClaim(new Claim(ClaimTypes.Role, roleCurta));
                    }
                }

                // Busca no banco local apenas se existir; se vier via SSO da API 1, não falha
                var repositorio = context.HttpContext.RequestServices
                    .GetRequiredService<IUsuarioRepository>();
                _ = await repositorio.BuscarPorId(id);
            }
        };
    });

builder.Services.AddAuthorization();

// ─── Swagger ──────────────────────────────────────────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "VybeEvents.WebAPI",
        Version = "v1",
        Description = "API de usuários, letras de músicas e agenda de shows do VybeEvents."
    });

    options.InferSecuritySchemes();
    options.OperationFilter<SwaggerAuthorizeOperationFilter>();
});

// ─── CORS ─────────────────────────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", policy =>
    {
        policy.AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

var app = builder.Build();

// ─── Pipeline ─────────────────────────────────────────────────────────────────
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "VybeEvents.WebAPI v1");
        options.RoutePrefix = string.Empty;
    });
    app.MapGet("/swagger", () => Results.Redirect("/"));
}

app.UseCors("CorsPolicy");
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();