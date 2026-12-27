using Microsoft.Extensions.Options;

namespace Flora.Api.Hosting;

internal sealed class FoundationOptionsValidator(IHostEnvironment environment) : IValidateOptions<FoundationOptions>
{
    public ValidateOptionsResult Validate(string? name, FoundationOptions options)
    {
        var failures = new List<string>();
        if (!IsValidOrigin(options))
        {
            failures.Add("PublicOrigin must be a canonical origin allowed for this environment.");
        }

        try
        {
            ValidatePaths(options, failures);
        }
        catch (ArgumentException)
        {
            failures.Add("Host paths must be valid absolute paths.");
        }

        ProviderMode[] modes = [options.Providers.Payment, options.Providers.Email, options.Providers.Sms];
        var hasFake = modes.Contains(ProviderMode.Fake);
        if (modes.Any(mode => !Enum.IsDefined(mode)) ||
            (hasFake && (!environment.IsDevelopment() || modes.Contains(ProviderMode.Live))))
        {
            failures.Add("Provider modes must be valid and fake providers require loopback Development without live providers.");
        }

        return failures.Count == 0 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail(failures);
    }

    private bool IsValidOrigin(FoundationOptions options)
    {
        if (!Uri.TryCreate(options.PublicOrigin, UriKind.Absolute, out var origin) ||
            origin.Scheme is not ("http" or "https") || origin.UserInfo.Length != 0 ||
            !string.Equals(options.PublicOrigin, origin.GetLeftPart(UriPartial.Authority), StringComparison.Ordinal))
        {
            return false;
        }

        return environment.IsDevelopment()
            ? origin.IsLoopback
            : origin.Scheme == "https" && !origin.IsLoopback &&
              options.ApprovedHosts.Contains(origin.IdnHost, StringComparer.OrdinalIgnoreCase);
    }

    private void ValidatePaths(FoundationOptions options, List<string> failures)
    {
        if (!Path.IsPathFullyQualified(options.WebRootPath) ||
            !Path.IsPathFullyQualified(options.DataDirectory) ||
            !Path.IsPathFullyQualified(options.KeyRing.Directory))
        {
            failures.Add("WebRootPath, DataDirectory and KeyRing:Directory must be absolute.");
            return;
        }

        if (Overlaps(options.WebRootPath, options.DataDirectory) ||
            Overlaps(options.WebRootPath, options.KeyRing.Directory) ||
            Overlaps(options.DataDirectory, options.KeyRing.Directory))
        {
            failures.Add("Web, database and key ring directories must be disjoint.");
        }

        if (options.KeyRing.CertificatePath is { Length: > 0 } certificate)
        {
            if (!Path.IsPathFullyQualified(certificate) || IsWithin(options.WebRootPath, certificate))
            {
                failures.Add("The certificate path must be absolute and outside the web directory.");
            }
        }
        else if (!environment.IsDevelopment())
        {
            failures.Add("A key ring certificate is required outside Development.");
        }
    }

    private static bool Overlaps(string first, string second)
    {
        return IsWithin(first, second) || IsWithin(second, first);
    }

    private static bool IsWithin(string root, string path)
    {
        var relative = Path.GetRelativePath(root, path);
        return !Path.IsPathRooted(relative) && relative != ".." &&
            !relative.StartsWith($"..{Path.DirectorySeparatorChar}", StringComparison.Ordinal);
    }
}