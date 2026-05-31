FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["src/ISPCore.Shared/ISPCore.Shared.csproj", "ISPCore.Shared/"]
COPY ["src/ISPCore.Domain/ISPCore.Domain.csproj", "ISPCore.Domain/"]
COPY ["src/ISPCore.Application/ISPCore.Application.csproj", "ISPCore.Application/"]
COPY ["src/ISPCore.Infrastructure/ISPCore.Infrastructure.csproj", "ISPCore.Infrastructure/"]
COPY ["src/ISPCore.Persistence/ISPCore.Persistence.csproj", "ISPCore.Persistence/"]
COPY ["src/ISPCore.Presentation/ISPCore.Presentation.csproj", "ISPCore.Presentation/"]

RUN dotnet restore "ISPCore.Presentation/ISPCore.Presentation.csproj"

COPY src/ .
WORKDIR "/src/ISPCore.Presentation"
RUN dotnet build "ISPCore.Presentation.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "ISPCore.Presentation.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "ISPCore.Presentation.dll"]
