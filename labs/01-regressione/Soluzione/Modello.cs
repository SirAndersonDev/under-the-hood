namespace Lab01;

public static class Regressione
{
    public static double Prevedi(double x, double w, double b) => w * x + b;

    public static double Mse(double[] x, double[] y, double w, double b)
    {
        double somma = 0;
        for (int i = 0; i < x.Length; i++)
        {
            double errore = Prevedi(x[i], w, b) - y[i];
            somma += errore * errore;
        }
        return somma / x.Length;
    }

    public static (double dw, double db) Gradiente(double[] x, double[] y, double w, double b)
    {
        double dw = 0, db = 0;
        for (int i = 0; i < x.Length; i++)
        {
            double errore = Prevedi(x[i], w, b) - y[i];
            dw += errore * x[i];
            db += errore;
        }
        return (2 * dw / x.Length, 2 * db / x.Length);
    }

    public static (double w, double b, List<double> storia) Addestra(double[] x, double[] y, double lr, int passi)
    {
        double w = 0, b = 0;
        var storia = new List<double>(passi);
        for (int passo = 0; passo < passi; passo++)
        {
            // Prima entrambe le derivate, poi entrambi gli aggiornamenti.
            var (dw, db) = Gradiente(x, y, w, b);
            w -= lr * dw;
            b -= lr * db;
            storia.Add(Mse(x, y, w, b));
        }
        return (w, b, storia);
    }

    public static (double[] z, double media, double devStd) Normalizza(double[] valori)
    {
        double media = valori.Average();
        double devStd = Math.Sqrt(valori.Average(v => (v - media) * (v - media)));
        return (valori.Select(v => (v - media) / devStd).ToArray(), media, devStd);
    }

    public static double[] PrevediTutti(double[,] X, double[] w, double b)
    {
        var previsioni = new double[X.GetLength(0)];
        for (int i = 0; i < previsioni.Length; i++)
        {
            double somma = b;
            for (int j = 0; j < w.Length; j++) somma += X[i, j] * w[j];
            previsioni[i] = somma;
        }
        return previsioni;
    }

    public static (double[] dw, double db) GradienteMulti(double[,] X, double[] y, double[] w, double b)
    {
        int n = y.Length;
        var previsioni = PrevediTutti(X, w, b);
        var dw = new double[w.Length];
        double db = 0;
        for (int i = 0; i < n; i++)
        {
            double errore = previsioni[i] - y[i];
            for (int j = 0; j < w.Length; j++) dw[j] += 2 * errore * X[i, j] / n;
            db += 2 * errore / n;
        }
        return (dw, db);
    }
}
