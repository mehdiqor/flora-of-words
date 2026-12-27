using System.Text.RegularExpressions;
using Microsoft.AspNetCore.StaticFiles;

namespace Flora.Api.Hosting;

internal sealed partial class HostedSite
{
    private const string Marker = "<meta name=\"flora-shop\" content=\"enabled\">";
    private readonly FileExtensionContentTypeProvider contentTypes = new();
    private readonly string assetDirectory;
    private readonly string index;

    public HostedSite(string webRoot)
    {
        assetDirectory = Path.Combine(webRoot, "assets");
        var indexPath = Path.Combine(webRoot, "index.html");
        if (!IsRegularPath(webRoot, Directory.Exists) ||
            !IsRegularPath(assetDirectory, Directory.Exists) ||
            !IsRegularPath(indexPath, File.Exists))
        {
            throw new InvalidOperationException("The hosted Vite build is unavailable.");
        }

        var html = File.ReadAllText(indexPath);
        var entry = EntryPattern().Match(html);
        if (!entry.Success || !IsRegularPath(Path.Combine(assetDirectory, entry.Groups[1].Value), File.Exists) ||
            !html.Contains("</head>", StringComparison.OrdinalIgnoreCase) ||
            html.Contains("flora-shop", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("The hosted index must be an unmodified Vite build.");
        }

        index = html.Replace("</head>", Marker + "</head>", StringComparison.OrdinalIgnoreCase);
    }

    public IResult Index(HttpContext context)
    {
        context.Response.Headers.CacheControl = "no-store";
        return Results.Content(index, "text/html; charset=utf-8");
    }

    public IResult Asset(string fileName)
    {
        if (!AssetPattern().IsMatch(fileName) || !contentTypes.TryGetContentType(fileName, out var contentType))
        {
            return Results.NotFound();
        }

        var path = Path.Combine(assetDirectory, fileName);
        return IsRegularPath(assetDirectory, Directory.Exists) && IsRegularPath(path, File.Exists)
            ? Results.File(path, contentType)
            : Results.NotFound();
    }

    private static bool IsRegularPath(string path, Func<string, bool> exists)
    {
        return exists(path) && (File.GetAttributes(path) & FileAttributes.ReparsePoint) == 0;
    }

    [GeneratedRegex("\\A[A-Za-z0-9._-]+-[A-Za-z0-9_-]{8}\\.(?:js|css|woff2?)\\z", RegexOptions.CultureInvariant)]
    private static partial Regex AssetPattern();

    [GeneratedRegex("<script\\b[^>]*\\btype=\"module\"[^>]*\\bsrc=\"\\./assets/(index-[A-Za-z0-9_-]{8}\\.js)\"", RegexOptions.CultureInvariant)]
    private static partial Regex EntryPattern();
}