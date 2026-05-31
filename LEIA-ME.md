# ISP CORE — Sistema de Gestão para Provedores FTTH

## Como rodar o projeto

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) (para desenvolvimento)
- [Node.js 20+](https://nodejs.org/) (para desenvolvimento)

---

## Opção 1: Docker Compose (Recomendado — tudo de uma vez)

```bash
# 1. Copie o arquivo de ambiente
cp .env.example .env

# 2. Suba todos os serviços
docker compose up -d

# 3. Acesse:
# Frontend: http://localhost
# API:      http://localhost/api
# Swagger:  http://localhost/swagger
```

Login padrão:
- E-mail: `admin@ispcore.com`
- Senha: `Admin@123`

---

## Opção 2: Desenvolvimento local

### Backend (requer .NET 8 SDK)
```bash
cd backend
dotnet restore
# Configure a string de conexão em src/ISPCore.Presentation/appsettings.Development.json
dotnet run --project src/ISPCore.Presentation
# API disponível em http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Disponível em http://localhost:5173
```

### Banco de dados (PostgreSQL via Docker)
```bash
docker run -d --name ispcore-db \
  -e POSTGRES_DB=ispcore_dev \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-alpine
```

---

## Estrutura do Projeto

```
├── backend/                    ← ASP.NET Core 8
│   ├── src/
│   │   ├── ISPCore.Domain/     ← Entidades e enums
│   │   ├── ISPCore.Application/← CQRS, DTOs, Handlers
│   │   ├── ISPCore.Infrastructure/ ← JWT, Email, etc.
│   │   ├── ISPCore.Persistence/← EF Core, DbContext
│   │   └── ISPCore.Presentation/ ← Controllers, Hubs
│   └── Dockerfile
├── frontend/                   ← React + TypeScript + Vite
│   ├── src/
│   │   ├── features/           ← Módulos por funcionalidade
│   │   ├── components/         ← Componentes compartilhados
│   │   └── services/           ← Axios + endpoints
│   └── Dockerfile
├── docker/
│   ├── nginx/nginx.conf        ← Proxy reverso
│   └── db/init.sql             ← Seed inicial
├── .github/workflows/ci-cd.yml ← GitHub Actions
└── docker-compose.yml          ← Orquestração completa
```

## Módulos implementados

| Módulo | Backend | Frontend |
|--------|---------|----------|
| Auth (JWT + Refresh) | ✅ | ✅ |
| Dashboard Operacional | ✅ | ✅ |
| Clientes | ✅ | ✅ |
| Planos | ✅ | ✅ |
| Contratos | ✅ | ✅ |
| Chamados (Kanban) | ✅ | ✅ |
| Ordens de Serviço | ✅ | ✅ |
| OLT / ONU | ✅ | ✅ |
| CTOs (controle de portas) | ✅ | ✅ |
| Splitter / Cabo | ✅ | ✅ |
| Estoque | ✅ | ✅ |
| Financeiro | ✅ | ✅ |
| Mapa FTTH (Leaflet) | — | ✅ |
| SignalR Tempo Real | ✅ | — |
| CI/CD GitHub Actions | ✅ | — |
