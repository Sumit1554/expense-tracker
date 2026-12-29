using Microsoft.EntityFrameworkCore;

public class ExpenseApiContext(DbContextOptions<ExpenseApiContext> options) : DbContext(options)
{
    public DbSet<ExpenseApi.Models.Expense> Expense { get; set; } = default!;
}
