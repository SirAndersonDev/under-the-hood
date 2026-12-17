namespace Lab01;

/// <summary>
/// Qui scrivi tu. Sostituisci un NotImplementedException alla volta e rilancia "dotnet run".
/// Istruzioni e suggerimenti: http://localhost:5070/settimane/01/laboratorio.html
/// </summary>
public static class Regressione
{
    /// <summary>Passo 1. La previsione del modello per un solo esempio.</summary>
    public static double Prevedi(double x, double w, double b)
        => throw new NotImplementedException();

    /// <summary>Passo 2. La media dei quadrati degli errori su tutti gli esempi.</summary>
    public static double Mse(double[] x, double[] y, double w, double b)
        => throw new NotImplementedException();

    /// <summary>Passo 3. Le derivate dell'MSE rispetto a w e a b.</summary>
    public static (double dw, double db) Gradiente(double[] x, double[] y, double w, double b)
        => throw new NotImplementedException();

    /// <summary>
    /// Passo 4. Parti da w = 0 e b = 0 e ripeti l'aggiornamento per il numero di passi richiesto.
    /// In "storia" metti la loss misurata dopo ogni aggiornamento.
    /// </summary>
    public static (double w, double b, List<double> storia) Addestra(double[] x, double[] y, double lr, int passi)
        => throw new NotImplementedException();

    /// <summary>Passo 5. Porta i valori a media 0 e deviazione standard 1.</summary>
    public static (double[] z, double media, double devStd) Normalizza(double[] valori)
        => throw new NotImplementedException();

    /// <summary>Passo 6a. Una previsione per ogni riga di X: prodotto scalare fra riga e pesi, più il bias.</summary>
    public static double[] PrevediTutti(double[,] X, double[] w, double b)
        => throw new NotImplementedException();

    /// <summary>Passo 6b. Come il passo 3, ma con una derivata per ogni peso.</summary>
    public static (double[] dw, double db) GradienteMulti(double[,] X, double[] y, double[] w, double b)
        => throw new NotImplementedException();
}
