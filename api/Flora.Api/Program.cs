using Flora.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddDbContext<Store>((services, options) =>
{
    var configuration = services.GetRequiredService<IConfiguration>();
    var dataDirectory = configuration["DataDirectory"]
        ?? throw new InvalidOperationException("DataDirectory must be configured for the store.");
    options.UseSqlite(StoreConnection.Create(dataDirectory));
});

var app = builder.Build();
app.MapControllers();
await app.RunAsync();