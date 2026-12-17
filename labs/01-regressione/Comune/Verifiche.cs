namespace Lab01;

public sealed class VerificaFallita(string messaggio) : Exception(messaggio);

/// <summary>Una verifica per passo. Puoi leggerle: dicono con precisione cosa ci si aspetta.</summary>
public static class Verifiche
{
    /// <summary>Righe da mostrare sotto il passo appena verificato.</summary>
    public static readonly List<string> Note = [];

    private static readonly double[] x = Dati.XPiccolo, y = Dati.YPiccolo;

    public static void Passo1()
    {
        Uguali(7, Regressione.Prevedi(x: 3, w: 2, b: 1), "Prevedi(3, w: 2, b: 1)");
        Uguali(-4, Regressione.Prevedi(x: 0, w: 5, b: -4), "Prevedi(0, w: 5, b: -4)");
    }

    public static void Passo2()
    {
        Uguali(0, Regressione.Mse(x, y, w: 2, b: 1), "MSE con i parametri perfetti");
        Uguali(83.0 / 3, Regressione.Mse(x, y, w: 0, b: 0), "MSE con w = 0 e b = 0");
    }

    public static void Passo3()
    {
        var (dw, db) = Regressione.Gradiente(x, y, w: 0, b: 0);
        // Controllo numerico: sposto un parametro di pochissimo e guardo come cambia la loss.
        const double h = 1e-5;
        double dwNumerica = (Regressione.Mse(x, y, h, 0) - Regressione.Mse(x, y, -h, 0)) / (2 * h);
        double dbNumerica = (Regressione.Mse(x, y, 0, h) - Regressione.Mse(x, y, 0, -h)) / (2 * h);
        Uguali(dwNumerica, dw, "derivata rispetto a w", 1e-4);
        Uguali(dbNumerica, db, "derivata rispetto a b", 1e-4);
    }

    public static void Passo4()
    {
        var (w, b, storia) = Regressione.Addestra(x, y, lr: 0.1, passi: 1);
        Uguali(34.0 / 15, w, "w dopo un passo da (0, 0)");
        Uguali(1, b, "b dopo un passo da (0, 0)");
        if (storia.Count != 1) throw new VerificaFallita($"La storia deve avere un valore per passo: attesi 1, trovati {storia.Count}.");

        (w, b, storia) = Regressione.Addestra(x, y, lr: 0.1, passi: 500);
        Uguali(2, w, "w dopo 500 passi", 1e-3);
        Uguali(1, b, "b dopo 500 passi", 1e-3);
        Note.Add($"  Loss ai passi 1, 2, 10, 100: {storia[0]:F3}  {storia[1]:F3}  {storia[9]:F4}  {storia[99]:F6}");
    }

    public static void Passo5()
    {
        var (z, media, devStd) = Regressione.Normalizza([2, 4, 4, 4, 5, 5, 7, 9]);
        Uguali(5, media, "media");
        Uguali(2, devStd, "deviazione standard (dividi per n, non per n - 1)");
        Uguali(-1.5, z[0], "primo valore normalizzato");
        Uguali(2, z[^1], "ultimo valore normalizzato");

        // Ora il confronto che conta: stessi dati, con e senza normalizzazione.
        var (X, tempi) = Dati.Genera(200, seme: 1);
        var righe = Dati.Colonna(X, 0);
        var (righeNorm, _, _) = Regressione.Normalizza(righe);
        double Finale(double[] valori, double lr) => Regressione.Addestra(valori, tempi, lr, 100).storia[^1];
        Note.Add("  Loss dopo 100 passi, usando solo le righe lette:");
        Note.Add($"    x grezza,       lr 0,1     {Finale(righe, 0.1):G3}");
        Note.Add($"    x grezza,       lr 0,0005  {Finale(righe, 0.0005):F1}");
        Note.Add($"    x normalizzata, lr 0,1     {Finale(righeNorm, 0.1):F1}");
    }

    public static void Passo6()
    {
        double[,] piccola = { { 1, 2 }, { 3, 4 } };
        var p = Regressione.PrevediTutti(piccola, w: [10, 1], b: 0.5);
        Uguali(12.5, p[0], "prima previsione");
        Uguali(34.5, p[1], "seconda previsione");

        var (dw, db) = Regressione.GradienteMulti(piccola, y: [12.5, 30.5], w: [10, 1], b: 0.5);
        Uguali(12, dw[0], "derivata rispetto al primo peso");
        Uguali(16, dw[1], "derivata rispetto al secondo peso");
        Uguali(4, db, "derivata rispetto a b");

        AddestraSuTutto();
    }

    private static void AddestraSuTutto()
    {
        const int feature = 3;
        var (X, y) = Dati.Genera(800, seme: 1);
        var (Xnuovi, yNuovi) = Dati.Genera(200, seme: 2);

        // Media e deviazione standard vengono SOLO dai dati di addestramento, anche per normalizzare quelli nuovi.
        double[] media = new double[feature], dev = new double[feature];
        for (int j = 0; j < feature; j++) (_, media[j], dev[j]) = Regressione.Normalizza(Dati.Colonna(X, j));
        double[,] Z = Applica(X, media, dev), Znuovi = Applica(Xnuovi, media, dev);

        var w = new double[feature];
        double b = 0;
        for (int passo = 0; passo < 200; passo++)
        {
            var (dw, db) = Regressione.GradienteMulti(Z, y, w, b);
            for (int j = 0; j < feature; j++) w[j] -= 0.1 * dw[j];
            b -= 0.1 * db;
        }

        Note.Add("  Pesi riportati alle unità originali:");
        double biasOriginale = b;
        for (int j = 0; j < feature; j++)
        {
            biasOriginale -= w[j] * media[j] / dev[j];
            Note.Add($"    {Dati.Nomi[j],-18} vero {Dati.PesiVeri[j],6:F3}   imparato {w[j] / dev[j],6:F3}");
        }
        Note.Add($"    {"bias",-18} vero {Dati.BiasVero,6:F3}   imparato {biasOriginale,6:F3}");
        Note.Add($"  MSE sui dati di addestramento {Errore(Z, y):F1}, su dati mai visti {Errore(Znuovi, yNuovi):F1}. Rumore che nessuno può prevedere: {Dati.Rumore * Dati.Rumore:F1}");

        double Errore(double[,] dati, double[] veri) =>
            Regressione.PrevediTutti(dati, w, b).Zip(veri, (p, v) => (p - v) * (p - v)).Average();
    }

    private static double[,] Applica(double[,] X, double[] media, double[] dev)
    {
        var Z = new double[X.GetLength(0), X.GetLength(1)];
        for (int i = 0; i < Z.GetLength(0); i++)
            for (int j = 0; j < Z.GetLength(1); j++)
                Z[i, j] = (X[i, j] - media[j]) / dev[j];
        return Z;
    }

    private static void Uguali(double atteso, double trovato, string cosa, double tolleranza = 1e-9)
    {
        if (!(Math.Abs(atteso - trovato) <= tolleranza))
            throw new VerificaFallita($"{cosa}: atteso {atteso:G6}, trovato {trovato:G6}.");
    }
}
