namespace Flora.Api.Hosting;

internal sealed class FoundationOptions
{
    public string PublicOrigin { get; set; } = "";
    public string[] ApprovedHosts { get; set; } = [];
    public string DataDirectory { get; set; } = "";
    public string WebRootPath { get; set; } = "";
    public KeyRingOptions KeyRing { get; set; } = new();
    public FeatureFlags Flags { get; set; } = new();
    public ProviderOptions Providers { get; set; } = new();
}

internal sealed class KeyRingOptions
{
    public string Directory { get; set; } = "";
    public string? CertificatePath { get; set; }
    public string? CertificatePassword { get; set; }
}

internal sealed class FeatureFlags
{
    public bool Hosted { get; set; }
    public bool Paid { get; set; }
    public bool Special { get; set; }
    public bool RelayEmail { get; set; }
    public bool RelaySms { get; set; }
    public bool Packs { get; set; }
    public bool Memberships { get; set; }
    public bool Social { get; set; }
    public bool Voice { get; set; }
    public bool Partners { get; set; }
}

internal sealed class ProviderOptions
{
    public ProviderMode Payment { get; set; }
    public ProviderMode Email { get; set; }
    public ProviderMode Sms { get; set; }
}

internal enum ProviderMode
{
    Disabled,
    Fake,
    Live
}