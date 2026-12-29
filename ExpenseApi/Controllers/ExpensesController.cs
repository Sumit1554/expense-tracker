using System.Security.Claims;
using ExpenseApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[Authorize]                                   // must be logged in
[Route("api/[controller]")]
[ApiController]
public class ExpensesController(ExpenseApiContext context) : ControllerBase
{
    // id of the logged-in user, taken from the token
    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    // only this user's expenses
    private IQueryable<Expense> Mine => context.Expense.Where(e => e.UserId == UserId);

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Expense>>> GetExpense()
        => await Mine.ToListAsync();

    [HttpGet("{id}")]
    public async Task<ActionResult<Expense>> GetExpense(int id)
    {
        var expense = await Mine.FirstOrDefaultAsync(e => e.Id == id);
        if (expense == null) return NotFound();
        return expense;
    }

    [HttpPost]
    public async Task<ActionResult<Expense>> PostExpense(Expense expense)
    {
        expense.Id = 0;
        expense.UserId = UserId;              // set by the server
        context.Expense.Add(expense);
        await context.SaveChangesAsync();
        return CreatedAtAction("GetExpense", new { id = expense.Id }, expense);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> PutExpense(int id, Expense input)
    {
        if (id != input.Id) return BadRequest();

        var expense = await Mine.FirstOrDefaultAsync(e => e.Id == id);
        if (expense == null) return NotFound();

        expense.Title = input.Title;          // UserId stays unchanged
        expense.Amount = input.Amount;
        expense.Category = input.Category;
        expense.Date = input.Date;
        await context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteExpense(int id)
    {
        var expense = await Mine.FirstOrDefaultAsync(e => e.Id == id);
        if (expense == null) return NotFound();

        context.Expense.Remove(expense);
        await context.SaveChangesAsync();
        return NoContent();
    }
}