using ISPCore.Application.Common.Interfaces;
using ISPCore.Application.DTOs;
using ISPCore.Domain.Entities.Network;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ISPCore.Presentation.Controllers;

[ApiController]
[Authorize]
public class NetworkController(ICurrentUserService currentUser, IAppDbContext db) : ControllerBase
{
    // OLT
    [HttpGet("api/olt")]
    public async Task<IActionResult> GetOlts()
    {
        var items = await db.Olts
            .Include(o => o.Onus)
            .Where(o => o.CompanyId == currentUser.CompanyId)
            .Select(o => new OltDto(o.Id, o.Name, o.Manufacturer, o.Model, o.IpAddress, o.Rack, o.Slot, o.IsActive,
                o.Onus.Count, o.Onus.Count(n => n.Status == Domain.Enums.OnuStatus.Online)))
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("api/olt")]
    public async Task<IActionResult> CreateOlt([FromBody] CreateOltDto dto)
    {
        var olt = new Olt { CompanyId = currentUser.CompanyId, Name = dto.Name, Manufacturer = dto.Manufacturer, Model = dto.Model, IpAddress = dto.IpAddress, Rack = dto.Rack, Slot = dto.Slot };
        db.Olts.Add(olt);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetOlts), new { id = olt.Id }, olt.Id);
    }

    // ONU
    [HttpGet("api/onu")]
    public async Task<IActionResult> GetOnus([FromQuery] Guid? oltId, [FromQuery] string? status)
    {
        var query = db.Onus.Include(o => o.Olt).Where(o => o.Olt.CompanyId == currentUser.CompanyId);
        if (oltId.HasValue) query = query.Where(o => o.OltId == oltId);
        if (!string.IsNullOrEmpty(status)) query = query.Where(o => o.Status.ToString() == status);
        var items = await query.Select(o => new OnuDto(o.Id, o.OltId, o.Olt.Name, o.Serial, o.MacAddress, o.Status.ToString(), null)).ToListAsync();
        return Ok(items);
    }

    [HttpPost("api/onu")]
    public async Task<IActionResult> CreateOnu([FromBody] CreateOnuDto dto)
    {
        var onu = new Onu { OltId = dto.OltId, Serial = dto.Serial, MacAddress = dto.MacAddress };
        db.Onus.Add(onu);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetOnus), new { id = onu.Id }, onu.Id);
    }

    // CTO
    [HttpGet("api/cto")]
    public async Task<IActionResult> GetCtos()
    {
        var items = await db.Ctos
            .Include(c => c.Ports)
            .Where(c => c.CompanyId == currentUser.CompanyId)
            .Select(c => new CtoDto(c.Id, c.Code, c.Name, c.Latitude, c.Longitude, c.Address, c.Capacity,
                c.Ports.Count(p => p.Status == Domain.Enums.CtoPortStatus.Occupied),
                c.Ports.Count(p => p.Status == Domain.Enums.CtoPortStatus.Free)))
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("api/cto")]
    public async Task<IActionResult> CreateCto([FromBody] CreateCtoDto dto)
    {
        var cto = new Cto { CompanyId = currentUser.CompanyId, Code = dto.Code, Name = dto.Name, Latitude = dto.Latitude, Longitude = dto.Longitude, Address = dto.Address, Capacity = dto.Capacity };
        for (int i = 1; i <= dto.Capacity; i++)
            cto.Ports.Add(new CtoPort { PortNumber = i, Status = Domain.Enums.CtoPortStatus.Free });
        db.Ctos.Add(cto);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetCtos), new { id = cto.Id }, cto.Id);
    }

    [HttpGet("api/cto/{id}/ports")]
    public async Task<IActionResult> GetCtoPorts(Guid id)
    {
        var ports = await db.CtoPorts
            .Include(p => p.Contract).ThenInclude(c => c!.Client)
            .Where(p => p.CtoId == id)
            .OrderBy(p => p.PortNumber)
            .Select(p => new CtoPortDto(p.PortNumber, p.Status.ToString(), p.ContractId, p.Contract != null ? p.Contract.Client.Name : null))
            .ToListAsync();
        return Ok(ports);
    }

    // Splitter
    [HttpGet("api/splitter")]
    public async Task<IActionResult> GetSplitters()
    {
        var items = await db.Splitters.Where(s => s.CompanyId == currentUser.CompanyId)
            .Select(s => new SplitterDto(s.Id, s.Type.ToString(), s.Capacity, s.Location, s.Latitude, s.Longitude))
            .ToListAsync();
        return Ok(items);
    }

    // Fiber
    [HttpGet("api/fiber")]
    public async Task<IActionResult> GetFibers()
    {
        var items = await db.FiberCables.Where(f => f.CompanyId == currentUser.CompanyId)
            .Select(f => new FiberCableDto(f.Id, f.Code, f.Type, f.FiberCount, f.Origin, f.Destination))
            .ToListAsync();
        return Ok(items);
    }
}
