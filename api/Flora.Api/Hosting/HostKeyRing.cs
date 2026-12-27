using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.DataProtection.KeyManagement;
using Microsoft.Extensions.Options;

namespace Flora.Api.Hosting;

internal sealed class HostKeyRing : IDisposable
{
    private readonly DirectoryInfo directory;
    private readonly X509Certificate2? certificate;
    private readonly ServiceProvider services;

    public HostKeyRing(IOptions<FoundationOptions> options, TimeProvider clock)
    {
        var settings = options.Value.KeyRing;
        directory = new DirectoryInfo(settings.Directory);
        if (!directory.Exists)
        {
            throw Unavailable();
        }

        certificate = LoadCertificate(settings, clock.GetUtcNow());
        try
        {
            var collection = new ServiceCollection();
            collection.AddLogging();
            var protection = collection.AddDataProtection()
                .SetApplicationName("Flora.Host")
                .PersistKeysToFileSystem(directory);
            if (certificate is not null)
            {
                protection.ProtectKeysWithCertificate(certificate);
            }

            services = collection.BuildServiceProvider();
        }
        catch
        {
            certificate?.Dispose();
            throw;
        }
    }

    public IDataProtectionProvider Provider => services.GetRequiredService<IDataProtectionProvider>();

    public bool CanProtect()
    {
        directory.Refresh();
        if (!directory.Exists)
        {
            return false;
        }

        var manager = services.GetRequiredService<IKeyManager>();
        var keys = manager.GetAllKeys();
        if (keys.Any(key => !key.IsRevoked && key.CreateEncryptor() is null))
        {
            return false;
        }

        const string probe = "readiness";
        var protector = Provider.CreateProtector("Flora.Host.Readiness.v1");
        return protector.Unprotect(protector.Protect(probe)) == probe &&
            manager.GetAllKeys().Any(key => !key.IsRevoked);
    }

    public void Dispose()
    {
        services.Dispose();
        certificate?.Dispose();
    }

    private static X509Certificate2? LoadCertificate(KeyRingOptions settings, DateTimeOffset now)
    {
        if (string.IsNullOrEmpty(settings.CertificatePath))
        {
            return null;
        }

        try
        {
            var loaded = X509CertificateLoader.LoadPkcs12FromFile(
                settings.CertificatePath, settings.CertificatePassword, X509KeyStorageFlags.EphemeralKeySet);
            using var privateKey = loaded.GetRSAPrivateKey();
            if (privateKey is not null && privateKey.KeySize >= 2048 &&
                now >= loaded.NotBefore.ToUniversalTime() && now <= loaded.NotAfter.ToUniversalTime())
            {
                return loaded;
            }

            loaded.Dispose();
        }
        catch (Exception exception) when (exception is CryptographicException or IOException or UnauthorizedAccessException)
        {
            throw Unavailable();
        }

        throw Unavailable();
    }

    private static OptionsValidationException Unavailable()
    {
        return new OptionsValidationException(Options.DefaultName, typeof(FoundationOptions),
            ["Key ring material is unavailable."]);
    }
}