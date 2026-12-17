# Contiene solo il sito. I laboratori si fanno dal repository, con l'SDK di .NET.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY UnderTheHood.csproj .
RUN dotnet restore
COPY Program.cs appsettings.json ./
COPY wwwroot wwwroot
RUN dotnet publish -c Release -o /app --no-restore && mkdir /app/dati

FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine
WORKDIR /app
COPY --from=build /app .
# L'utente senza privilegi dell'immagine deve poter scrivere solo qui.
RUN chown $APP_UID dati
USER $APP_UID
# "Browser" è il valore prudente: con "File" più persone si sovrascriverebbero i progressi.
# HTTP_PORTS è già impostato dall'immagine di base: lo svuoto per non avere due indicazioni in conflitto.
ENV ASPNETCORE_HTTP_PORTS= ASPNETCORE_URLS=http://+:8080 Progresso=Browser
EXPOSE 8080
ENTRYPOINT ["dotnet", "UnderTheHood.dll"]
