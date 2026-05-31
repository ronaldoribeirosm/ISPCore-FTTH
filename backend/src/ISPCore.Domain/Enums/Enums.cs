namespace ISPCore.Domain.Enums;

public enum ClientStatus { Active, Suspended, Cancelled }
public enum DocumentType { CPF, CNPJ }
public enum ContractStatus { Active, Suspended, Cancelled }

public enum TicketCategory
{
    NoInternet, Slowness, OnuOffline, CableBreak,
    AddressChange, Configuration, Other
}
public enum TicketPriority { Low, Medium, High, Critical }
public enum TicketStatus { Open, Triage, InProgress, Resolved, Closed }

public enum WorkOrderType { Installation, Maintenance, Removal, Relocation, Upgrade }
public enum WorkOrderStatus { Pending, Scheduled, InProgress, Completed, Cancelled }

public enum OnuStatus { Online, Offline, Error }
public enum CtoPortStatus { Free, Occupied, Defective }
public enum SplitterType { OneBy8, OneBy16, OneBy32 }

public enum InventoryMovementType { In, Out, Transfer }
public enum InvoiceStatus { Pending, Paid, Overdue, Cancelled }
public enum NotificationChannel { System, Email, WhatsApp }

public enum UserRole { Administrator, Supervisor, Technician, Finance, Support }
