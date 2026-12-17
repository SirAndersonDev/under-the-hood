namespace Lab01;

/// <summary>
/// Dati inventati: il tempo di una query in base a tre caratteristiche.
/// Conosciamo la regola che li ha generati, così alla fine si può controllare se il modello l'ha ritrovata.
/// </summary>
public static class Dati
{
    public static readonly string[] Nomi = ["righe (migliaia)", "join", "payload (KB)"];
    public static readonly double[] PesiVeri = [1.8, 9.0, 0.05];
    public const double BiasVero = 12.0;
    public const double Rumore = 6.0;

    /// <summary>Tre punti che stanno esattamente sulla retta y = 2x + 1.</summary>
    public static readonly double[] XPiccolo = [1, 2, 3];
    public static readonly double[] YPiccolo = [3, 5, 7];

    public static (double[,] X, double[] y) Genera(int n, int seme)
    {
        var caso = new Random(seme);
        var X = new double[n, 3];
        var y = new double[n];
        for (int i = 0; i < n; i++)
        {
            X[i, 0] = 1 + 49 * caso.NextDouble();
            X[i, 1] = caso.Next(0, 7);
            X[i, 2] = 10 + 1990 * caso.NextDouble();
            y[i] = BiasVero + Rumore * Normale(caso);
            for (int j = 0; j < 3; j++) y[i] += PesiVeri[j] * X[i, j];
        }
        return (X, y);
    }

    public static double[] Colonna(double[,] X, int j)
    {
        var c = new double[X.GetLength(0)];
        for (int i = 0; i < c.Length; i++) c[i] = X[i, j];
        return c;
    }

    // Box-Muller: da due numeri uniformi a uno distribuito come una gaussiana.
    private static double Normale(Random caso) =>
        Math.Sqrt(-2 * Math.Log(1 - caso.NextDouble())) * Math.Cos(2 * Math.PI * caso.NextDouble());
}
