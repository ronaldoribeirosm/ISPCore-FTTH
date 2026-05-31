namespace ISPCore.Application.DTOs;

// Plans
public record PlanDto(Guid Id, string Name, int DownloadMbps, int UploadMbps, decimal Price, int LoyaltyMonths, string? Description, bool IsActive, DateTime CreatedAt);
public record CreatePlanDto(string Name, int DownloadMbps, int UploadMbps, decimal Price, int LoyaltyMonths, string? Description);
public record UpdatePlanDto(string Name, int DownloadMbps, int UploadMbps, decimal Price, int LoyaltyMonths, string? Description);

// Contracts
public record ContractDto(Guid Id, Guid ClientId, string ClientName, Guid PlanId, string PlanName, DateOnly ActivationDate, DateOnly? ExpiryDate, string Status, DateTime CreatedAt);
public record CreateContractDto(Guid ClientId, Guid PlanId, DateOnly ActivationDate, DateOnly? ExpiryDate, Guid? OltId, Guid? OnuId, Guid? CtoId, int? CtoPort);

// Tickets
public record TicketDto(Guid Id, Guid ClientId, string ClientName, string Title, string Category, string Priority, string Status, DateTime CreatedAt, DateTime UpdatedAt);
public record TicketDetailDto(Guid Id, Guid ClientId, string ClientName, string Title, string? Description, string Category, string Priority, string Status, List<TicketLogDto> Logs, DateTime CreatedAt);
public record TicketLogDto(Guid Id, string? FromStatus, string ToStatus, string? Comment, DateTime CreatedAt);
public record CreateTicketDto(Guid ClientId, Guid? ContractId, string Title, string? Description, string Category, string Priority);
public record TransitionTicketDto(string ToStatus, string? Comment);

// Work Orders
public record WorkOrderDto(Guid Id, Guid ClientId, string ClientName, string? TechnicianName, string Type, string Status, DateOnly? ScheduledDate, TimeOnly? ScheduledTime, DateTime CreatedAt);
public record CreateWorkOrderDto(Guid ClientId, Guid? TicketId, Guid? TechnicianId, string Type, DateOnly? ScheduledDate, TimeOnly? ScheduledTime, string? Observations);
public record CheckinDto(decimal Latitude, decimal Longitude);

// Technicians
public record TechnicianDto(Guid Id, Guid UserId, string Name, string Team, string? Phone, string? Vehicle, bool IsActive);
public record CreateTechnicianDto(Guid UserId, string Team, string? Phone, string? Vehicle);

// Network - OLT
public record OltDto(Guid Id, string Name, string? Manufacturer, string? Model, string IpAddress, string? Rack, string? Slot, bool IsActive, int TotalOnus, int OnlineOnus);
public record CreateOltDto(string Name, string? Manufacturer, string? Model, string IpAddress, string? Rack, string? Slot);

// Network - ONU
public record OnuDto(Guid Id, Guid OltId, string OltName, string Serial, string? MacAddress, string Status, Guid? ContractId);
public record CreateOnuDto(Guid OltId, string Serial, string? MacAddress);

// Network - CTO
public record CtoDto(Guid Id, string Code, string Name, decimal Latitude, decimal Longitude, string? Address, int Capacity, int OccupiedPorts, int FreePorts);
public record CtoPortDto(int PortNumber, string Status, Guid? ContractId, string? ClientName);
public record CreateCtoDto(string Code, string Name, decimal Latitude, decimal Longitude, string? Address, int Capacity);

// Network - Splitter
public record SplitterDto(Guid Id, string Type, int Capacity, string? Location, decimal? Latitude, decimal? Longitude);
public record CreateSplitterDto(string Type, int Capacity, string? Location, decimal? Latitude, decimal? Longitude);

// Network - Fiber
public record FiberCableDto(Guid Id, string Code, string? Type, int FiberCount, string? Origin, string? Destination);
public record CreateFiberCableDto(string Code, string? Type, int FiberCount, string? Origin, string? Destination, decimal? OriginLat, decimal? OriginLng, decimal? DestLat, decimal? DestLng);

// Inventory
public record InventoryProductDto(Guid Id, string Name, string Type, string Unit, int MinStock, int CurrentStock, bool IsLowStock);
public record InventoryMovementDto(Guid Id, Guid ProductId, string ProductName, string Type, int Quantity, string? Notes, DateTime CreatedAt);
public record CreateInventoryProductDto(string Name, string Type, string Unit, int MinStock, int InitialStock);
public record CreateInventoryMovementDto(Guid ProductId, string Type, int Quantity, string? Notes, Guid? ReferenceId);

// Finance
public record InvoiceDto(Guid Id, Guid ClientId, string ClientName, decimal Amount, DateOnly DueDate, DateTime? PaidAt, string Status, string? Reference);
public record FinanceIndicatorsDto(decimal MonthlyRevenue, decimal AnnualRevenue, decimal DefaultRate, decimal AverageTicket, int TotalClients, int DefaultingClients);

// Dashboard
public record DashboardOperationalDto(
    int ActiveClients, int SuspendedClients, int OpenTickets, int PendingOrders,
    decimal MonthlyRevenue, decimal AnnualRevenue, int TechniciansInField, int AvailableCtoPorts,
    List<TicketDto> RecentTickets, List<WorkOrderDto> RecentOrders
);

public record DashboardExecutiveDto(
    decimal MonthlyRevenue, decimal AnnualRevenue, decimal DefaultRate, decimal AverageTicket,
    int TotalClients, int NewClientsThisMonth, int CancelledThisMonth,
    List<MonthlyDataPoint> ClientGrowth, List<MonthlyDataPoint> RevenueByMonth,
    List<CategoryDataPoint> TicketsByCategory
);

public record MonthlyDataPoint(string Month, decimal Value);
public record CategoryDataPoint(string Category, int Count);
public record DashboardChartsDto(List<MonthlyDataPoint> RevenueByMonth, List<MonthlyDataPoint> NewClientsByMonth, List<CategoryDataPoint> TicketsByCategory);

// Notifications
public record NotificationDto(Guid Id, string Type, string Channel, string Title, string Message, bool IsRead, DateTime CreatedAt);
