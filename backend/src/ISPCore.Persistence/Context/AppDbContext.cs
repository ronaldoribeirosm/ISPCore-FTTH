using ISPCore.Application.Common.Interfaces;
using ISPCore.Domain.Entities;
using ISPCore.Domain.Entities.Auth;
using ISPCore.Domain.Entities.Finance;
using ISPCore.Domain.Entities.Inventory;
using ISPCore.Domain.Entities.Network;
using ISPCore.Domain.Entities.Operations;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Persistence.Context;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options), IAppDbContext
{
    public DbSet<Company> Companies => Set<Company>();
    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Address> Addresses => Set<Address>();
    public DbSet<Plan> Plans => Set<Plan>();
    public DbSet<Contract> Contracts => Set<Contract>();
    public DbSet<Ticket> Tickets => Set<Ticket>();
    public DbSet<TicketLog> TicketLogs => Set<TicketLog>();
    public DbSet<WorkOrder> WorkOrders => Set<WorkOrder>();
    public DbSet<WorkOrderPhoto> WorkOrderPhotos => Set<WorkOrderPhoto>();
    public DbSet<Technician> Technicians => Set<Technician>();
    public DbSet<Olt> Olts => Set<Olt>();
    public DbSet<Onu> Onus => Set<Onu>();
    public DbSet<Cto> Ctos => Set<Cto>();
    public DbSet<CtoPort> CtoPorts => Set<CtoPort>();
    public DbSet<Splitter> Splitters => Set<Splitter>();
    public DbSet<FiberCable> FiberCables => Set<FiberCable>();
    public DbSet<InventoryProduct> InventoryProducts => Set<InventoryProduct>();
    public DbSet<InventoryMovement> InventoryMovements => Set<InventoryMovement>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Decimal precision
        modelBuilder.Entity<Plan>().Property(p => p.Price).HasPrecision(10, 2);
        modelBuilder.Entity<Invoice>().Property(i => i.Amount).HasPrecision(10, 2);
        modelBuilder.Entity<Client>().Property(c => c.Status).HasConversion<string>();
        modelBuilder.Entity<Client>().Property(c => c.DocumentType).HasConversion<string>();
        modelBuilder.Entity<Contract>().Property(c => c.Status).HasConversion<string>();
        modelBuilder.Entity<Ticket>().Property(t => t.Category).HasConversion<string>();
        modelBuilder.Entity<Ticket>().Property(t => t.Priority).HasConversion<string>();
        modelBuilder.Entity<Ticket>().Property(t => t.Status).HasConversion<string>();
        modelBuilder.Entity<TicketLog>().Property(t => t.FromStatus).HasConversion<string>();
        modelBuilder.Entity<TicketLog>().Property(t => t.ToStatus).HasConversion<string>();
        modelBuilder.Entity<WorkOrder>().Property(w => w.Type).HasConversion<string>();
        modelBuilder.Entity<WorkOrder>().Property(w => w.Status).HasConversion<string>();
        modelBuilder.Entity<Onu>().Property(o => o.Status).HasConversion<string>();
        modelBuilder.Entity<CtoPort>().Property(c => c.Status).HasConversion<string>();
        modelBuilder.Entity<Splitter>().Property(s => s.Type).HasConversion<string>();
        modelBuilder.Entity<Invoice>().Property(i => i.Status).HasConversion<string>();
        modelBuilder.Entity<Notification>().Property(n => n.Channel).HasConversion<string>();
        modelBuilder.Entity<User>().Property(u => u.Role).HasConversion<string>();

        // Unique constraints
        modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();
        modelBuilder.Entity<RefreshToken>().HasIndex(r => r.Token).IsUnique();
        modelBuilder.Entity<CtoPort>().HasIndex(p => new { p.CtoId, p.PortNumber }).IsUnique();
        modelBuilder.Entity<Onu>().HasIndex(o => o.Serial).IsUnique();

        // Soft delete global filter
        modelBuilder.Entity<Client>().HasQueryFilter(c => !c.DeletedAt.HasValue);
        modelBuilder.Entity<User>().HasQueryFilter(u => !u.DeletedAt.HasValue);

        // Address relationship
        modelBuilder.Entity<Address>()
            .HasOne(a => a.Client)
            .WithOne(c => c.Address)
            .HasForeignKey<Address>(a => a.ClientId);

        // Invoice → Client (one-to-many, separate from Contract)
        modelBuilder.Entity<Invoice>()
            .HasOne(i => i.Client)
            .WithMany(c => c.Invoices)
            .HasForeignKey(i => i.ClientId)
            .OnDelete(DeleteBehavior.Restrict);

        // Invoice → Contract (avoid cascade delete conflict)
        modelBuilder.Entity<Invoice>()
            .HasOne<Contract>()
            .WithMany(c => c.Invoices)
            .HasForeignKey(i => i.ContractId)
            .OnDelete(DeleteBehavior.Restrict);

        // Technician → User (one-to-one)
        modelBuilder.Entity<Technician>()
            .HasOne(t => t.User)
            .WithMany()
            .HasForeignKey(t => t.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Decimal columns for coordinates
        modelBuilder.Entity<Address>().Property(a => a.Latitude).HasPrecision(10, 8);
        modelBuilder.Entity<Address>().Property(a => a.Longitude).HasPrecision(11, 8);
        modelBuilder.Entity<Cto>().Property(c => c.Latitude).HasPrecision(10, 8);
        modelBuilder.Entity<Cto>().Property(c => c.Longitude).HasPrecision(11, 8);
        modelBuilder.Entity<Splitter>().Property(s => s.Latitude).HasPrecision(10, 8);
        modelBuilder.Entity<Splitter>().Property(s => s.Longitude).HasPrecision(11, 8);
        modelBuilder.Entity<WorkOrder>().Property(w => w.CheckinLatitude).HasPrecision(10, 8);
        modelBuilder.Entity<WorkOrder>().Property(w => w.CheckinLongitude).HasPrecision(11, 8);

        base.OnModelCreating(modelBuilder);
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        foreach (var entry in ChangeTracker.Entries<SoftDeleteEntity>())
        {
            if (entry.State == EntityState.Deleted)
            {
                entry.State = EntityState.Modified;
                entry.Entity.DeletedAt = DateTime.UtcNow;
            }
        }
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Modified)
                entry.Entity.UpdatedAt = DateTime.UtcNow;
        }
        return await base.SaveChangesAsync(cancellationToken);
    }
}
