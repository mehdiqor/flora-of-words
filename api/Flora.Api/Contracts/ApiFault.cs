using System.Diagnostics;
using System.Globalization;

namespace Flora.Api.Contracts;

internal sealed record ApiFault(string Key, string Message, string TraceId, IReadOnlyList<string> FieldNames)
{
    public static ApiFault Create(HttpContext context, int status)
    {
        var (key, english, persian) = status switch
        {
            400 => ("invalidRequest", "The request is invalid.", "درخواست نامعتبر است."),
            401 => ("sessionRequired", "A session is required.", "نشست لازم است."),
            403 => ("forbidden", "Access is forbidden.", "دسترسی مجاز نیست."),
            404 => ("notFound", "The requested resource was not found.", "منبع درخواستی پیدا نشد."),
            405 => ("methodNotAllowed", "The HTTP method is not allowed.", "روش درخواست مجاز نیست."),
            409 => ("staleState", "The resource has changed.", "وضعیت منبع تغییر کرده است."),
            413 => ("bodyTooLarge", "The request body is too large.", "حجم بدنهٔ درخواست بیش از حد مجاز است."),
            415 => ("unsupportedMediaType", "The content type is unsupported.", "نوع محتوا پشتیبانی نمی‌شود."),
            423 => ("locked", "The resource is locked.", "منبع قفل است."),
            429 => ("rateLimited", "Too many requests.", "تعداد درخواست‌ها بیش از حد مجاز است."),
            503 => ("dependencyUnavailable", "The service is temporarily unavailable.", "سرویس موقتاً در دسترس نیست."),
            >= 400 and < 500 => ("invalidRequest", "The request was rejected.", "درخواست رد شد."),
            _ => ("internalError", "The request could not be completed.", "انجام درخواست میسر نبود.")
        };

        var message = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "fa" ? persian : english;
        return new ApiFault(key, message, Activity.Current?.TraceId.ToString() ?? context.TraceIdentifier, []);
    }
}