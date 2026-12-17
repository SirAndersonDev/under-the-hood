using System.Diagnostics;
using System.Globalization;
using System.Numerics;
using System.Runtime.InteropServices;
using Lab01;

Console.OutputEncoding = System.Text.Encoding.UTF8;
CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo("it-IT");

if (args.Contains("misura")) { Misura(); return 0; }

(string Nome, Action Verifica)[] passi =
[
    ("Passo 1: la previsione", Verifiche.Passo1),
    ("Passo 2: la loss", Verifiche.Passo2),
    ("Passo 3: il gradiente", Verifiche.Passo3),
    ("Passo 4: l'addestramento", Verifiche.Passo4),
    ("Passo 5: la normalizzazione", Verifiche.Passo5),
    ("Passo 6: più feature", Verifiche.Passo6),
];

foreach (var (nome, verifica) in passi)
{
    try
    {
        verifica();
        Scrivi(ConsoleColor.Green, $"✓ {nome}");
        Verifiche.Note.ForEach(Console.WriteLine);
        Verifiche.Note.Clear();
    }
    catch (NotImplementedException)
    {
        Scrivi(ConsoleColor.Yellow, $"… {nome}: da scrivere in Modello.cs");
        return 0;
    }
    catch (VerificaFallita e)
    {
        Scrivi(ConsoleColor.Red, $"✗ {nome}");
        Console.WriteLine($"  {e.Message}");
        return 1;
    }
    catch (Exception e)
    {
        // Un'eccezione nel codice dell'esercizio: serve la riga, non solo il messaggio.
        Scrivi(ConsoleColor.Red, $"✗ {nome}: {e.GetType().Name}");
        Console.WriteLine(e);
        return 1;
    }
}
Console.WriteLine("\nTutti i passi sono completi. Prova anche: dotnet run -c Release -- misura");
return 0;

static void Scrivi(ConsoleColor colore, string testo)
{
    Console.ForegroundColor = colore;
    Console.WriteLine(testo);
    Console.ResetColor();
}

// Stesso prodotto scalare, scritto in due modi: un elemento alla volta e con le istruzioni SIMD.
static void Misura()
{
    const int lunghezza = 4096, giri = 200_000;
    var caso = new Random(1);
    float[] a = new float[lunghezza], b = new float[lunghezza];
    for (int i = 0; i < lunghezza; i++) { a[i] = caso.NextSingle(); b[i] = caso.NextSingle(); }

    // Un giro a vuoto, perché il JIT compili la versione ottimizzata prima di misurare.
    Cronometra(() => Semplice(a, b), giri / 10);
    Cronometra(() => Simd(a, b), giri / 10);
    double semplice = Cronometra(() => Semplice(a, b), giri), simd = Cronometra(() => Simd(a, b), giri);

    Console.WriteLine($"Prodotto scalare di {lunghezza:N0} float, {giri:N0} volte, {Vector<float>.Count} float per istruzione:");
    Console.WriteLine($"  ciclo semplice  {semplice,8:N0} ms");
    Console.WriteLine($"  SIMD            {simd,8:N0} ms   ({semplice / simd:N1} volte più veloce)");

    static double Cronometra(Func<float> f, int giri)
    {
        float somma = 0;
        var orologio = Stopwatch.StartNew();
        for (int i = 0; i < giri; i++) somma += f();
        orologio.Stop();
        GC.KeepAlive(somma);
        return orologio.Elapsed.TotalMilliseconds;
    }
    static float Semplice(float[] a, float[] b)
    {
        float s = 0;
        for (int i = 0; i < a.Length; i++) s += a[i] * b[i];
        return s;
    }
    static float Simd(float[] a, float[] b)
    {
        // Gli stessi dati, visti come una sequenza di vettori invece che di float.
        var va = MemoryMarshal.Cast<float, Vector<float>>(a);
        var vb = MemoryMarshal.Cast<float, Vector<float>>(b);
        var s = Vector<float>.Zero;
        for (int i = 0; i < va.Length; i++) s += va[i] * vb[i];
        return Vector.Sum(s);
    }
}
