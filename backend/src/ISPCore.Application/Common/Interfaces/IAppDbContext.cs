using ISPCore.Domain.Entities;
using ISPCore.Domain.Entities.Auth;
using ISPCore.Domain.Entities.Finance;
using ISPCore.Domain.Entities.Inventory;
using ISPCore.Domain.Entities.Network;
using ISPCore.Domain.Entities.Operations;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Application.Common.Interfaces;

public interface IAppDbContext
{
    DbSet<Company> Companies { get; }
    DbSet<User> Users { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    DbSet<Client> Clients { get; }
    DbSet<Address> Addresses { get; }
    DbSet<Plan> Plans { get; }
    DbSet<Contract> Contracts { get; }
    DbSet<Ticket> Tickets { get; }
    DbSet<TicketLog> TicketLogs { get; }
    DbSet<WorkOrder> WorkOrders { get; }
    DbSet<WorkOrderPhoto> WorkOrderPhotos { get; }
    DbSet<Technician> Technicians { get; }
    DbSet<Olt> Olts { get; }
    DbSet<Onu> Onus { get; }
    DbSet<Cto> Ctos { get; }
    DbSet<CtoPort> CtoPorts { get; }
    DbSet<Splitter> Splitters { get; }
    DbSet<FiberCable> FiberCables { get; }
    DbSet<InventoryProduct> InventoryProducts { get; }
    DbSet<InventoryMovement> InventoryMovements { get; }
    DbSet<Invoice> Invoices { get; }
    DbSet<Notification> Notifications { get; }
    DbSet<AuditLog> AuditLogs { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
