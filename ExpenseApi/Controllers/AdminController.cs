using System.Security.Claims;
using ExpenseApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[Authorize]                                   // must be logged in
[Route("api/[controller]")]
[ApiController]
public class AdminController(UserManager<ApplicationUser> users) : ControllerBase
{
    // any logged-in user can ask "am I an admin?"
    [HttpGet("me")]
    public IActionResult Me() => Ok(new { isAdmin = User.IsInRole("Admin") });

    // list of users (never send the password hash)
    [Authorize(Roles = "Admin")]
    [HttpGet("users")]
    public async Task<IActionResult> GetUsers()
    {
        var adminIds = (await users.GetUsersInRoleAsync("Admin")).Select(u => u.Id).ToHashSet();
        var all = await users.Users.OrderBy(u => u.Email).ToListAsync();

        return Ok(all.Select(u => new
        {
            u.Id,
            u.Email,
            Role = adminIds.Contains(u.Id) ? "Admin" : "User",
            IsActive = !u.DeleteYN
        }));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("users/{id}/deactivate")]
    public Task<IActionResult> Deactivate(string id) => SetDeleted(id, true);

    [Authorize(Roles = "Admin")]
    [HttpPut("users/{id}/activate")]
    public Task<IActionResult> Activate(string id) => SetDeleted(id, false);

    private async Task<IActionResult> SetDeleted(string id, bool deleted)
    {
        if (id == User.FindFirstValue(ClaimTypes.NameIdentifier))
            return BadRequest("You cannot change your own account.");

        var user = await users.FindByIdAsync(id);
        if (user == null) return NotFound();

        user.DeleteYN = deleted;
        var result = await users.UpdateAsync(user);
        if (!result.Succeeded) return BadRequest(result.Errors);

        await users.UpdateSecurityStampAsync(user);   // old refresh tokens stop working
        return NoContent();
    }
}