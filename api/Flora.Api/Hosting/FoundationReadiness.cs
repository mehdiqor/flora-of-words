using System.Security.Cryptography;
using Flora.Infrastructure.Persistence;
using Microsoft.Extensions.Options;

namespace Flora.Api.Hosting;

public sealed class FoundationReadiness
{
    private readonly IOptions<FoundationOptions> options;
    private readonly HostKeyRing keyRing;

    internal FoundationReadiness(IOptions<FoundationOptions> options, HostKeyRing keyRing)
    {
        this.options = options;
        this.keyRing = keyRing;
    }

    public async Task<bool> IsReadyAsync(CancellationToken cancellationToken)
    {
        try
        {
            return await Store.IsReadyAsync(options.Value.DataDirectory, cancellationToken) && keyRing.CanProtect();
        }
        catch (Exception exception) when (exception is CryptographicException or IOException or
            UnauthorizedAccessException or InvalidOperationException or System.Xml.XmlException)
        {
            return false;
        }
    }
}