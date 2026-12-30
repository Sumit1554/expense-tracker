using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace ExpenseApi.Models;

public class Expense
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string Title { get; set; } = string.Empty;

    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; }

    [Required, MaxLength(50)]
    public string Category { get; set; } = string.Empty;

    public DateTime Date { get; set; }

    [JsonIgnore]                          // the browser can't set or see it
    public string? UserId { get; set; }   // NEW: who owns this expense
}