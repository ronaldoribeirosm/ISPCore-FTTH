using ISPCore.Domain.Entities;
using ISPCore.Domain.Entities.Auth;
using ISPCore.Domain.Entities.Finance;
using ISPCore.Domain.Entities.Inventory;
using ISPCore.Domain.Entities.Network;
using ISPCore.Domain.Entities.Operations;
using ISPCore.Domain.Enums;
using ISPCore.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation;

public static class DatabaseSeeder
{
    private static readonly Guid CompanyId = Guid.Parse("00000000-0000-0000-0000-000000000001");
    private static readonly Guid AdminUserId = Guid.Parse("00000000-0000-0000-0000-000000000002");

    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Companies.AnyAsync()) return;

        // Company
        var company = new Company
        {
            Id = CompanyId,
            Name = "Provedor Demo FTTH",
            Cnpj = "00.000.000/0001-00",
            Phone = "(11) 3000-0000",
            Email = "contato@provedordemo.com.br",
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        db.Companies.Add(company);

        // Admin user
        var admin = new User
        {
            Id = AdminUserId,
            CompanyId = CompanyId,
            Name = "Administrador",
            Email = "admin@ispcore.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Role = UserRole.Administrator,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        db.Users.Add(admin);

        // Supervisor user
        var supervisor = new User
        {
            CompanyId = CompanyId,
            Name = "Carlos Supervisor",
            Email = "supervisor@ispcore.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Role = UserRole.Supervisor,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        db.Users.Add(supervisor);

        // Technician user
        var techUser = new User
        {
            CompanyId = CompanyId,
            Name = "João Técnico",
            Email = "tecnico@ispcore.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Role = UserRole.Technician,
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        db.Users.Add(techUser);

        await db.SaveChangesAsync();

        // Technician
        var technician = new Technician
        {
            CompanyId = CompanyId,
            UserId = techUser.Id,
            Team = "Equipe Alpha",
            Phone = "(11) 99999-1111",
            Vehicle = "Sprinter Branca - ABC-1234",
            IsActive = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        db.Technicians.Add(technician);

        // Plans
        var plans = new[]
        {
            new Plan { CompanyId = CompanyId, Name = "Fibra 100 Mega", DownloadMbps = 100, UploadMbps = 50, Price = 79.90m, LoyaltyMonths = 12, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Plan { CompanyId = CompanyId, Name = "Fibra 200 Mega", DownloadMbps = 200, UploadMbps = 100, Price = 99.90m, LoyaltyMonths = 12, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Plan { CompanyId = CompanyId, Name = "Fibra 300 Mega", DownloadMbps = 300, UploadMbps = 150, Price = 129.90m, LoyaltyMonths = 12, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Plan { CompanyId = CompanyId, Name = "Fibra 500 Mega", DownloadMbps = 500, UploadMbps = 250, Price = 159.90m, LoyaltyMonths = 12, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Plan { CompanyId = CompanyId, Name = "Fibra 1 Giga", DownloadMbps = 1000, UploadMbps = 500, Price = 199.90m, LoyaltyMonths = 12, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
        };
        db.Plans.AddRange(plans);

        // OLTs
        var olt1 = new Olt
        {
            CompanyId = CompanyId, Name = "OLT-01 Central", Manufacturer = "Huawei",
            Model = "MA5800-X7", IpAddress = "192.168.1.1", Rack = "Rack-A", Slot = "01",
            IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow
        };
        var olt2 = new Olt
        {
            CompanyId = CompanyId, Name = "OLT-02 Bairro Norte", Manufacturer = "ZTE",
            Model = "C320", IpAddress = "192.168.1.2", Rack = "Rack-B", Slot = "01",
            IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow
        };
        db.Olts.AddRange(olt1, olt2);

        // CTOs
        var ctos = new[]
        {
            new Cto { CompanyId = CompanyId, Code = "CTO-001", Name = "CTO Rua das Flores", Latitude = -23.5505m, Longitude = -46.6333m, Address = "Rua das Flores, 100", Capacity = 16, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Cto { CompanyId = CompanyId, Code = "CTO-002", Name = "CTO Av. Brasil", Latitude = -23.5520m, Longitude = -46.6350m, Address = "Av. Brasil, 250", Capacity = 16, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Cto { CompanyId = CompanyId, Code = "CTO-003", Name = "CTO Centro", Latitude = -23.5480m, Longitude = -46.6310m, Address = "Praça Central, s/n", Capacity = 16, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Cto { CompanyId = CompanyId, Code = "CTO-004", Name = "CTO Jardins", Latitude = -23.5560m, Longitude = -46.6400m, Address = "Rua dos Jardins, 50", Capacity = 16, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Cto { CompanyId = CompanyId, Code = "CTO-005", Name = "CTO Bairro Sul", Latitude = -23.5600m, Longitude = -46.6280m, Address = "Rua Sul, 300", Capacity = 8, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
        };
        db.Ctos.AddRange(ctos);

        // Splitters
        var splitters = new[]
        {
            new Splitter { CompanyId = CompanyId, Type = SplitterType.OneBy16, Capacity = 16, Location = "Central - Rack A", Latitude = -23.5505m, Longitude = -46.6333m, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Splitter { CompanyId = CompanyId, Type = SplitterType.OneBy32, Capacity = 32, Location = "Central - Rack B", Latitude = -23.5505m, Longitude = -46.6333m, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Splitter { CompanyId = CompanyId, Type = SplitterType.OneBy8, Capacity = 8, Location = "Bairro Norte", Latitude = -23.5520m, Longitude = -46.6350m, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
        };
        db.Splitters.AddRange(splitters);

        // Fiber Cables
        var fibers = new[]
        {
            new FiberCable { CompanyId = CompanyId, Code = "CAB-001", Type = "ADSS", FiberCount = 12, Origin = "Central", Destination = "CTO-001", CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new FiberCable { CompanyId = CompanyId, Code = "CAB-002", Type = "ADSS", FiberCount = 24, Origin = "Central", Destination = "CTO-002", CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new FiberCable { CompanyId = CompanyId, Code = "CAB-003", Type = "Drop", FiberCount = 4, Origin = "CTO-001", Destination = "Residencial Bloco A", CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
        };
        db.FiberCables.AddRange(fibers);

        // Inventory
        var products = new[]
        {
            new InventoryProduct { CompanyId = CompanyId, Name = "ONU Huawei HG8145V5", Type = "ONU", Unit = "un", MinStock = 10, CurrentStock = 45, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new InventoryProduct { CompanyId = CompanyId, Name = "Roteador TP-Link Archer AX73", Type = "Router", Unit = "un", MinStock = 5, CurrentStock = 20, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new InventoryProduct { CompanyId = CompanyId, Name = "Cabo Drop FTTH 2x3mm", Type = "Cable", Unit = "m", MinStock = 500, CurrentStock = 2500, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new InventoryProduct { CompanyId = CompanyId, Name = "Conector SC/APC", Type = "Connector", Unit = "un", MinStock = 50, CurrentStock = 8, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new InventoryProduct { CompanyId = CompanyId, Name = "Splitter 1x16 SC/APC", Type = "Splitter", Unit = "un", MinStock = 5, CurrentStock = 12, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
        };
        db.InventoryProducts.AddRange(products);

        await db.SaveChangesAsync();

        // Clients with addresses
        var clientsData = new[]
        {
            ("Ana Paula Silva", "123.456.789-00", DocumentType.CPF, "Ativo", "(11) 98765-4321", "ana.paula@email.com", "01310-100", "Rua Augusta", "1200", "Consolação", "São Paulo", "SP", -23.5505m, -46.6333m, ClientStatus.Active),
            ("Roberto Carlos Santos", "234.567.890-11", DocumentType.CPF, "Ativo", "(11) 97654-3210", "roberto@email.com", "01415-001", "Alameda Santos", "800", "Jardins", "São Paulo", "SP", -23.5520m, -46.6360m, ClientStatus.Active),
            ("Maria Eduarda Ferreira", "345.678.901-22", DocumentType.CPF, "Ativo", "(11) 96543-2109", "maria.e@email.com", "04038-001", "Av. Jabaquara", "500", "Saúde", "São Paulo", "SP", -23.5540m, -46.6380m, ClientStatus.Active),
            ("José Antonio Lima", "456.789.012-33", DocumentType.CPF, "Suspenso", "(11) 95432-1098", "jose.lima@email.com", "03031-000", "Rua da Mooca", "1500", "Mooca", "São Paulo", "SP", -23.5480m, -46.5990m, ClientStatus.Suspended),
            ("Fernanda Costa Oliveira", "567.890.123-44", DocumentType.CPF, "Ativo", "(11) 94321-0987", "fernanda@email.com", "09750-000", "Av. dos Estados", "200", "Centro", "São Bernardo", "SP", -23.6941m, -46.5650m, ClientStatus.Active),
            ("Pedro Henrique Almeida", "678.901.234-55", DocumentType.CPF, "Ativo", "(11) 93210-9876", "pedro.h@email.com", "06401-000", "Rua Boa Vista", "350", "Centro", "Barueri", "SP", -23.5115m, -46.8769m, ClientStatus.Active),
            ("Camila Rodrigues Barbosa", "789.012.345-66", DocumentType.CPF, "Ativo", "(11) 92109-8765", "camila@email.com", "13015-001", "Av. Francisco Glicério", "100", "Centro", "Campinas", "SP", -22.9064m, -47.0616m, ClientStatus.Active),
            ("Luciano Martins Souza", "890.123.456-77", DocumentType.CPF, "Cancelado", "(11) 91098-7654", "luciano@email.com", "12200-000", "Rua Direita", "50", "Centro", "São José", "SP", -23.1794m, -45.8869m, ClientStatus.Cancelled),
            ("Beatriz Nascimento Dias", "901.234.567-88", DocumentType.CPF, "Ativo", "(11) 90987-6543", "beatriz@email.com", "09015-001", "Av. Industrial", "700", "Jardim", "Santo André", "SP", -23.6636m, -46.5282m, ClientStatus.Active),
            ("Diego Moreira Cavalcanti", "012.345.678-99", DocumentType.CPF, "Ativo", "(11) 89876-5432", "diego@email.com", "09521-000", "Rua Liberdade", "120", "Centro", "São Caetano", "SP", -23.6216m, -46.5559m, ClientStatus.Active),
        };

        var clients = new List<Client>();
        foreach (var (name, doc, docType, _, phone, email, zip, street, number, district, city, state, lat, lng, status) in clientsData)
        {
            var client = new Client
            {
                CompanyId = CompanyId,
                Name = name,
                Document = doc,
                DocumentType = docType,
                Phone = phone,
                WhatsApp = phone,
                Email = email,
                Status = status,
                CreatedAt = DateTime.UtcNow.AddDays(-Random.Shared.Next(1, 365)),
                UpdatedAt = DateTime.UtcNow
            };
            client.Address = new Address
            {
                ZipCode = zip, Street = street, Number = number,
                District = district, City = city, State = state,
                Latitude = lat, Longitude = lng,
                CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow
            };
            clients.Add(client);
            db.Clients.Add(client);
        }

        await db.SaveChangesAsync();

        // ONUs
        var onus = new[]
        {
            new Onu { OltId = olt1.Id, Serial = "HWTC12345678", MacAddress = "AA:BB:CC:11:22:33", Status = OnuStatus.Online, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Onu { OltId = olt1.Id, Serial = "HWTC23456789", MacAddress = "AA:BB:CC:11:22:44", Status = OnuStatus.Online, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Onu { OltId = olt1.Id, Serial = "HWTC34567890", MacAddress = "AA:BB:CC:11:22:55", Status = OnuStatus.Offline, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Onu { OltId = olt2.Id, Serial = "ZTEC11223344", MacAddress = "DD:EE:FF:11:22:33", Status = OnuStatus.Online, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
            new Onu { OltId = olt2.Id, Serial = "ZTEC22334455", MacAddress = "DD:EE:FF:11:22:44", Status = OnuStatus.Error, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow },
        };
        db.Onus.AddRange(onus);
        await db.SaveChangesAsync();

        // CTO ports initialization
        foreach (var cto in ctos)
        {
            for (int i = 1; i <= cto.Capacity; i++)
            {
                db.CtoPorts.Add(new CtoPort
                {
                    CtoId = cto.Id,
                    PortNumber = i,
                    Status = CtoPortStatus.Free,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                });
            }
        }
        await db.SaveChangesAsync();

        // Contracts (for active clients)
        var activeClients = clients.Where(c => c.Status == ClientStatus.Active).ToList();
        var contracts = new List<Contract>();
        var planList = plans.ToList();

        for (int i = 0; i < activeClients.Count; i++)
        {
            var client = activeClients[i];
            var plan = planList[i % planList.Count];
            var activationDate = DateOnly.FromDateTime(client.CreatedAt);

            var contract = new Contract
            {
                ClientId = client.Id,
                PlanId = plan.Id,
                OltId = i < 3 ? olt1.Id : olt2.Id,
                OnuId = i < onus.Length ? onus[i].Id : null,
                CtoId = ctos[i % ctos.Length].Id,
                CtoPort = (i % 16) + 1,
                ActivationDate = activationDate,
                ExpiryDate = DateOnly.FromDateTime(client.CreatedAt.AddMonths(plan.LoyaltyMonths)),
                Status = ContractStatus.Active,
                CreatedAt = client.CreatedAt,
                UpdatedAt = DateTime.UtcNow
            };
            contracts.Add(contract);
            db.Contracts.Add(contract);
        }

        // Suspended client contract
        var suspendedClient = clients.First(c => c.Status == ClientStatus.Suspended);
        var suspendedContract = new Contract
        {
            ClientId = suspendedClient.Id,
            PlanId = planList[0].Id,
            ActivationDate = DateOnly.FromDateTime(DateTime.UtcNow.AddMonths(-6)),
            Status = ContractStatus.Suspended,
            CreatedAt = DateTime.UtcNow.AddMonths(-6),
            UpdatedAt = DateTime.UtcNow
        };
        contracts.Add(suspendedContract);
        db.Contracts.Add(suspendedContract);

        await db.SaveChangesAsync();

        // Mark some CTO ports as occupied
        var firstCto = ctos[0];
        var firstCtoPorts = await db.CtoPorts.Where(p => p.CtoId == firstCto.Id).OrderBy(p => p.PortNumber).Take(5).ToListAsync();
        foreach (var port in firstCtoPorts)
        {
            port.Status = CtoPortStatus.Occupied;
            port.UpdatedAt = DateTime.UtcNow;
        }

        // Invoices
        var now = DateTime.UtcNow;
        foreach (var contract in contracts.Where(c => c.Status == ContractStatus.Active))
        {
            var plan = planList.First(p => p.Id == contract.PlanId);
            // Last 3 months invoices
            for (int m = 0; m < 3; m++)
            {
                var dueDate = DateOnly.FromDateTime(now.AddMonths(-m));
                var invoice = new Invoice
                {
                    CompanyId = CompanyId,
                    ContractId = contract.Id,
                    ClientId = contract.ClientId,
                    Amount = plan.Price,
                    DueDate = dueDate,
                    Status = m > 0 ? InvoiceStatus.Paid : InvoiceStatus.Pending,
                    Reference = $"{dueDate:MM/yyyy}",
                    CreatedAt = now.AddMonths(-m),
                    UpdatedAt = DateTime.UtcNow
                };
                if (m > 0) invoice.MarkAsPaid();
                db.Invoices.Add(invoice);
            }
        }

        // Overdue invoices for suspended client
        db.Invoices.Add(new Invoice
        {
            CompanyId = CompanyId,
            ContractId = suspendedContract.Id,
            ClientId = suspendedClient.Id,
            Amount = planList[0].Price,
            DueDate = DateOnly.FromDateTime(now.AddMonths(-2)),
            Status = InvoiceStatus.Overdue,
            Reference = $"{now.AddMonths(-2):MM/yyyy}",
            CreatedAt = now.AddMonths(-2),
            UpdatedAt = DateTime.UtcNow
        });

        // Tickets
        var ticketCategories = new[] { TicketCategory.NoInternet, TicketCategory.Slowness, TicketCategory.OnuOffline, TicketCategory.Configuration };
        var ticketStatuses = new[] { TicketStatus.Open, TicketStatus.Triage, TicketStatus.InProgress, TicketStatus.Resolved };

        for (int i = 0; i < 8; i++)
        {
            var client = activeClients[i % activeClients.Count];
            var category = ticketCategories[i % ticketCategories.Length];
            var status = ticketStatuses[i % ticketStatuses.Length];

            db.Tickets.Add(new Ticket
            {
                CompanyId = CompanyId,
                ClientId = client.Id,
                CreatedById = AdminUserId,
                AssignedToId = i % 2 == 0 ? AdminUserId : null,
                Title = GetTicketTitle(category),
                Description = $"Cliente relata problema: {GetTicketTitle(category).ToLower()}.",
                Category = category,
                Priority = i < 2 ? TicketPriority.High : i < 4 ? TicketPriority.Medium : TicketPriority.Low,
                Status = status,
                ResolvedAt = status == TicketStatus.Resolved ? DateTime.UtcNow.AddDays(-1) : null,
                CreatedAt = DateTime.UtcNow.AddDays(-Random.Shared.Next(1, 30)),
                UpdatedAt = DateTime.UtcNow
            });
        }

        // Work Orders
        var woTypes = new[] { WorkOrderType.Installation, WorkOrderType.Maintenance, WorkOrderType.Maintenance, WorkOrderType.Upgrade };
        var woStatuses = new[] { WorkOrderStatus.Pending, WorkOrderStatus.Scheduled, WorkOrderStatus.InProgress, WorkOrderStatus.Completed };

        for (int i = 0; i < 6; i++)
        {
            var client = activeClients[i % activeClients.Count];
            db.WorkOrders.Add(new WorkOrder
            {
                CompanyId = CompanyId,
                ClientId = client.Id,
                TechnicianId = i % 3 == 0 ? technician.Id : null,
                Type = woTypes[i % woTypes.Length],
                Status = woStatuses[i % woStatuses.Length],
                ScheduledDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(i - 2)),
                ScheduledTime = new TimeOnly(8 + i, 0),
                Observations = $"OS de {woTypes[i % woTypes.Length]} - Cliente {client.Name}",
                CreatedAt = DateTime.UtcNow.AddDays(-i),
                UpdatedAt = DateTime.UtcNow
            });
        }

        // Inventory movements
        var productList = products.ToList();
        db.InventoryMovements.Add(new InventoryMovement
        {
            ProductId = productList[0].Id,
            Type = "In",
            Quantity = 50,
            Notes = "Compra inicial de estoque",
            UserId = AdminUserId,
            CreatedAt = DateTime.UtcNow.AddMonths(-1),
            UpdatedAt = DateTime.UtcNow
        });
        db.InventoryMovements.Add(new InventoryMovement
        {
            ProductId = productList[0].Id,
            Type = "Out",
            Quantity = 5,
            Notes = "Instalações do mês",
            UserId = AdminUserId,
            CreatedAt = DateTime.UtcNow.AddDays(-5),
            UpdatedAt = DateTime.UtcNow
        });

        // Notifications
        db.Notifications.Add(new Notification
        {
            CompanyId = CompanyId,
            UserId = AdminUserId,
            Type = "ticket_opened",
            Channel = NotificationChannel.System,
            Title = "Novo chamado aberto",
            Message = "Um novo chamado de suporte foi aberto por Ana Paula Silva.",
            IsRead = false,
            CreatedAt = DateTime.UtcNow.AddHours(-2),
            UpdatedAt = DateTime.UtcNow
        });
        db.Notifications.Add(new Notification
        {
            CompanyId = CompanyId,
            Type = "invoice_overdue",
            Channel = NotificationChannel.System,
            Title = "Fatura vencida",
            Message = "Cliente José Antonio Lima possui fatura vencida há 30 dias.",
            IsRead = false,
            CreatedAt = DateTime.UtcNow.AddHours(-5),
            UpdatedAt = DateTime.UtcNow
        });
        db.Notifications.Add(new Notification
        {
            CompanyId = CompanyId,
            Type = "stock_low",
            Channel = NotificationChannel.System,
            Title = "Estoque baixo",
            Message = "Conector SC/APC está abaixo do estoque mínimo (8 unidades).",
            IsRead = true,
            SentAt = DateTime.UtcNow.AddDays(-1),
            CreatedAt = DateTime.UtcNow.AddDays(-1),
            UpdatedAt = DateTime.UtcNow
        });

        await db.SaveChangesAsync();
    }

    private static string GetTicketTitle(TicketCategory category) => category switch
    {
        TicketCategory.NoInternet => "Sem conexão à internet",
        TicketCategory.Slowness => "Lentidão na conexão",
        TicketCategory.OnuOffline => "ONU offline",
        TicketCategory.CableBreak => "Rompimento de cabo",
        TicketCategory.AddressChange => "Mudança de endereço",
        TicketCategory.Configuration => "Configuração de equipamento",
        _ => "Outros"
    };
}
