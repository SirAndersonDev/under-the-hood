using System.ComponentModel;
using System.Diagnostics;
using System.Text.Json;

const string indirizzoPredefinito = "http://localhost:5070";
const int dimensioneMassima = 1_000_000;

var builder = WebApplication.CreateBuilder(args);
// ASPNETCORE_URLS (o --urls) ha la precedenza: in un container bisogna ascoltare su tutte le interfacce.
var suQuestoPc = string.IsNullOrEmpty(builder.Configuration["urls"]);
if (suQuestoPc) builder.WebHost.UseUrls(indirizzoPredefinito);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles(new StaticFileOptions
{
    // Le pagine cambiano durante il corso: il browser deve sempre chiedere se c'è una versione nuova.
    OnPrepareResponse = c => c.Context.Response.Headers.CacheControl = "no-cache"
});

// "File": un solo file sul server, quindi una sola persona. "Browser": l'API non esiste e ogni browser tiene il suo.
var progresso = app.Configuration["Progresso"];
if (string.Equals(progresso, "File", StringComparison.OrdinalIgnoreCase)) MappaProgressoSuFile();
else if (!string.Equals(progresso, "Browser", StringComparison.OrdinalIgnoreCase))
    throw new InvalidOperationException($"Progresso deve valere File o Browser, non \"{progresso}\".");

app.Lifetime.ApplicationStarted.Register(() =>
{
    Console.WriteLine($"Under the Hood è pronto: {string.Join(", ", app.Urls)}  (Ctrl+C per fermarlo)");
    if (!suQuestoPc || args.Contains("--no-browser")) return;
    try { Process.Start(new ProcessStartInfo(indirizzoPredefinito) { UseShellExecute = true }); }
    catch (Win32Exception) { Console.WriteLine("Non riesco ad aprire il browser: apri tu l'indirizzo qui sopra."); }
});

app.Run();

void MappaProgressoSuFile()
{
    var fileProgresso = Path.Combine(app.Environment.ContentRootPath, "dati", "progresso.json");
    Directory.CreateDirectory(Path.GetDirectoryName(fileProgresso)!);
    var scrittura = new SemaphoreSlim(1, 1);

    app.MapGet("/api/progresso", async (CancellationToken ct) =>
        File.Exists(fileProgresso)
            ? Results.Text(await File.ReadAllTextAsync(fileProgresso, ct), "application/json")
            : Results.Text("{}", "application/json"));

    app.MapPut("/api/progresso", async (HttpRequest richiesta, CancellationToken ct) =>
    {
        if (!richiesta.HasJsonContentType()) return Results.StatusCode(StatusCodes.Status415UnsupportedMediaType);
        if (richiesta.ContentLength is null or > dimensioneMassima) return Results.BadRequest("Dimensione non valida.");

        JsonElement stato;
        try { stato = await JsonSerializer.DeserializeAsync<JsonElement>(richiesta.Body, cancellationToken: ct); }
        catch (JsonException) { return Results.BadRequest("JSON non valido."); }
        if (stato.ValueKind != JsonValueKind.Object) return Results.BadRequest("Serve un oggetto JSON.");

        await scrittura.WaitAsync(ct);
        try
        {
            // Scrivo a parte e poi sostituisco: se il processo muore a metà, il vecchio file resta integro.
            var temporaneo = fileProgresso + ".tmp";
            await File.WriteAllTextAsync(temporaneo, JsonSerializer.Serialize(stato, Formato.Leggibile), ct);
            File.Move(temporaneo, fileProgresso, overwrite: true);
        }
        finally { scrittura.Release(); }
        return Results.NoContent();
    });
}

static class Formato
{
    public static readonly JsonSerializerOptions Leggibile = new() { WriteIndented = true };
}
