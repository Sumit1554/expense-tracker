using ExpenseApi.Models;
using ExpenseApi.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("ExpenseApiContext")
    ?? throw new InvalidOperationException("Connection string 'ExpenseApiContext' not found.");
//builder.Services.AddDbContext<ExpenseApiContext>(o => o.UseSqlServer(connectionString));
builder.Services.AddDbContext<ExpenseApiContext>(o =>
    o.UseSqlServer(connectionString, sql => sql.EnableRetryOnFailure()));

builder.Services.AddControllers();
builder.Services.AddOpenApi(o =>
    o.OpenApiVersion = Microsoft.OpenApi.OpenApiSpecVersion.OpenApi3_0);

//builder.Services.AddCors(o => o.AddPolicy("Angular", p =>
//    p.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

builder.Services.AddCors(o => o.AddPolicy("Angular", p =>
    p.WithOrigins(builder.Configuration["ClientUrl"] ?? "http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

// NEW: users, roles and login
builder.Services.AddAuthorization();
builder.Services.AddIdentityApiEndpoints<ApplicationUser>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<ExpenseApiContext>()
    .AddSignInManager<AppSignInManager>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(o => o.SwaggerEndpoint("/openapi/v1.json", "v1"));
}

app.UseHttpsRedirection();
app.UseCors("Angular");
app.UseAuthorization();

app.Use(async (context, next) =>
{
    if (context.User.Identity?.IsAuthenticated == true)
    {
        var users = context.RequestServices.GetRequiredService<UserManager<ApplicationUser>>();
        var user = await users.GetUserAsync(context.User);
        if (user == null || user.DeleteYN)
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return;
        }
    }
    await next();
});

app.MapControllers();
app.MapIdentityApi<ApplicationUser>();   // NEW: /register and /login

// NEW: create the two roles, and make you admin
using (var scope = app.Services.CreateScope())
{
    var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    foreach (var name in new[] { "Admin", "User" })
        if (!await roles.RoleExistsAsync(name))
            await roles.CreateAsync(new IdentityRole(name));

    var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
    var me = await users.FindByEmailAsync(app.Configuration["AdminEmail"] ?? "");
    if (me != null && !await users.IsInRoleAsync(me, "Admin"))
        await users.AddToRoleAsync(me, "Admin");
}

app.Run();