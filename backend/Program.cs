using Microsoft.EntityFrameworkCore;
using backend.Data;

var builder = WebApplication.CreateBuilder(args);

// ============================================================
// 1. Đăng ký Controllers
// ============================================================
builder.Services.AddControllers();

// ============================================================
// 2. Đăng ký AppDbContext với SQLite
//    Connection string lấy từ appsettings.json
// ============================================================
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

// ============================================================
// 3. Cấu hình CORS - cho phép Frontend gọi API
// ============================================================
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()   // Cho phép mọi origin
              .AllowAnyMethod()   // Cho phép mọi HTTP method
              .AllowAnyHeader();  // Cho phép mọi header
    });
});

// ============================================================
// 4. Thêm Swagger/OpenAPI để test API
// ============================================================
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "Products API", Version = "v1" });
});

var app = builder.Build();

// ============================================================
// 5. Tự động apply migration khi khởi động
// ============================================================
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
}

// ============================================================
// 6. Cấu hình Middleware Pipeline
// ============================================================
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Products API v1");
        c.RoutePrefix = "swagger"; // Truy cập tại /swagger
    });
}

app.UseCors("AllowAll");        // PHẢI đặt trước MapControllers
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
