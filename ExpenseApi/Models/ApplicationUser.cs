using Microsoft.AspNetCore.Identity;

namespace ExpenseApi.Models;

public class ApplicationUser : IdentityUser
{
    public bool DeleteYN { get; set; }   // 0 = active, 1 = deleted
}