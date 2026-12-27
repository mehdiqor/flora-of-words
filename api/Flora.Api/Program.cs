using System.Text.Json.Serialization;
using Flora.Api.Contracts;
using Flora.Api.Framework;
using Flora.Api.Hosting;
using Flora.Infrastructure.Persistence;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(server =>
{
    server.AddServerHeader = false;
    server.Limits.MaxRequestBodySize = SafeErrorsMiddleware.RequestBodyLimit;
});
builder.Logging.AddFilter("Microsoft.AspNetCore.Hosting.Diagnostics", LogLevel.Warning);
builder.Logging.AddFilter("Microsoft.EntityFrameworkCore.Database.Command", LogLevel.Warning);
builder.Services.AddRequestLocalization(localization => localization.SetDefaultCulture("en")
    .AddSupportedCultures("en", "fa").AddSupportedUICultures("en", "fa"));
builder.Services.AddOptions<FoundationOptions>().Bind(builder.Configuration).ValidateOnStart();
builder.Services.AddSingleton<IValidateOptions<FoundationOptions>, FoundationOptionsValidator>();
builder.Services.AddControllers().AddJsonOptions(json =>
{
    json.JsonSerializerOptions.UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow;
    json.JsonSerializerOptions.AllowDuplicateProperties = false;
    json.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
});
builder.Services.Configure<ApiBehaviorOptions>(behavior =>
{
    behavior.SuppressMapClientErrors = true;
    behavior.InvalidModelStateResponseFactory = action => new BadRequestObjectResult(
        ApiFault.Create(action.HttpContext, StatusCodes.Status400BadRequest));
});
builder.Services.AddOpenApi();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<HostKeyRing>();
builder.Services.AddSingleton<IDataProtectionProvider>(services => services.GetRequiredService<HostKeyRing>().Provider);
builder.Services.AddSingleton(services => new FoundationReadiness(
    services.GetRequiredService<IOptions<FoundationOptions>>(), services.GetRequiredService<HostKeyRing>()));
builder.Services.AddDbContext<Store>((services, options) =>
{
    var config = services.GetRequiredService<IOptions<FoundationOptions>>().Value;
    options.UseSqlite(StoreConnection.Create(config.DataDirectory));
});

var app = builder.Build();
var settings = app.Services.GetRequiredService<IOptions<FoundationOptions>>().Value;
_ = app.Services.GetRequiredService<HostKeyRing>();
app.UseRequestLocalization();
app.UseMiddleware<SafeErrorsMiddleware>();
app.MapControllers();
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().ExcludeFromDescription();
}

if (settings.Flags.Hosted)
{
    var site = new HostedSite(settings.WebRootPath);
    app.MapMethods("/", [HttpMethods.Get, HttpMethods.Head], site.Index).ExcludeFromDescription();
    app.MapMethods("/assets/{fileName}", [HttpMethods.Get, HttpMethods.Head], site.Asset).ExcludeFromDescription();
}

await app.RunAsync();