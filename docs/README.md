# 📚 Tài liệu: ASP.NET Core API + EF Core + Axios

> **Dự án**: Products Manager – Demo CRUD Full-Stack  
> **.NET Version**: 10.0 | **Database**: SQLite | **Frontend**: HTML/JS + Axios

---

## 📁 Cấu trúc dự án

```
TH_bua_3/
├── backend/                        ← ASP.NET Core Web API
│   ├── Controllers/
│   │   └── ProductsController.cs   ← CRUD endpoints
│   ├── Data/
│   │   └── AppDbContext.cs         ← EF Core DbContext
│   ├── Models/
│   │   └── Product.cs              ← Entity Model
│   ├── Migrations/                 ← Auto-generated bởi EF Core
│   ├── Properties/
│   │   └── launchSettings.json     ← Cấu hình port (5555)
│   ├── Program.cs                  ← Entry point + DI config
│   ├── appsettings.json            ← Connection string
│   ├── app.db                      ← SQLite database file (auto-created)
│   └── backend.csproj              ← Project file + NuGet packages
│
├── frontend/                       ← Static Frontend
│   ├── index.html                  ← UI chính
│   ├── style.css                   ← Dark mode CSS
│   └── app.js                      ← Axios API calls
│
└── docs/
    └── README.md                   ← Tài liệu này
```

---

## 1. Tạo Project ASP.NET Core Web API

### Lệnh tạo project

```bash
dotnet new webapi -n backend -o backend --framework net10.0
```

**Giải thích tham số:**
| Tham số | Ý nghĩa |
|---|---|
| `webapi` | Template dự án Web API |
| `-n backend` | Tên project là `backend` |
| `-o backend` | Tạo trong thư mục `backend/` |
| `--framework net10.0` | Target .NET 10 |

---

## 2. Cài đặt và Cấu hình EF Core

### 2.1 Cài đặt các NuGet Package

```bash
dotnet add package Microsoft.EntityFrameworkCore.Sqlite
dotnet add package Microsoft.EntityFrameworkCore.Tools
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet add package Swashbuckle.AspNetCore
```

### 2.2 Cài đặt công cụ dotnet-ef (CLI tool)

```bash
dotnet tool install --global dotnet-ef
```

---

## 3. Tạo Model (Entity)

**File:** `backend/Models/Product.cs`

```csharp
namespace backend.Models;

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

---

## 4. Tạo DbContext

**File:** `backend/Data/AppDbContext.cs`

```csharp
using Microsoft.EntityFrameworkCore;
using backend.Models;

namespace backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Product> Products { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Product>()
            .Property(p => p.Price)
            .HasColumnType("decimal(18,2)");

        // Seed data - PHẢI dùng giá trị tĩnh (không dùng DateTime.UtcNow)
        modelBuilder.Entity<Product>().HasData(
            new Product {
                Id = 1, Name = "Laptop Dell XPS 15",
                Price = 35000000, Stock = 10,
                CreatedAt = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );
    }
}
```

> **Lưu ý quan trọng:** Không được dùng `DateTime.UtcNow` hay `Guid.NewGuid()` trong `HasData()`.
> EF Core so sánh model mỗi lần build, nếu dùng dynamic value sẽ báo lỗi `PendingModelChangesWarning`.

---

## 5. Cấu hình kết nối Database

### 5.1 Connection String trong `appsettings.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=app.db"
  }
}
```

**Các loại connection string phổ biến:**

| Database | Connection String |
|---|---|
| **SQLite** | `Data Source=app.db` |
| **SQL Server** | `Server=localhost;Database=MyDb;Trusted_Connection=true` |
| **PostgreSQL** | `Host=localhost;Database=mydb;Username=user;Password=pass` |
| **MySQL** | `Server=localhost;Database=mydb;Uid=root;Pwd=pass;` |

### 5.2 Đăng ký DbContext trong `Program.cs`

```csharp
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));
```

---

## 6. Tạo EF Core Migration

```bash
# Tạo migration đầu tiên
dotnet ef migrations add InitialCreate

# Apply migration vào database
dotnet ef database update

# Xem danh sách migrations
dotnet ef migrations list

# Xóa migration cuối (nếu chưa apply)
dotnet ef migrations remove

# Rollback về migration cụ thể
dotnet ef database update <TênMigration>
```

### Auto-Migration khi khởi động

```csharp
// Program.cs
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate(); // Tự động apply tất cả pending migrations
}
```

---

## 7. Controller và Endpoints

**File:** `backend/Controllers/ProductsController.cs`

```csharp
[ApiController]
[Route("api/[controller]")] // → /api/products
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext context)
    {
        _context = context;
    }

    // GET /api/products
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Product>>> GetProducts()
        => Ok(await _context.Products.ToListAsync());

    // GET /api/products/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<Product>> GetProduct(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return NotFound();
        return Ok(product);
    }

    // POST /api/products
    [HttpPost]
    public async Task<ActionResult<Product>> CreateProduct([FromBody] Product product)
    {
        _context.Products.Add(product);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
    }

    // PUT /api/products/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult<Product>> UpdateProduct(int id, [FromBody] Product product)
    {
        var existing = await _context.Products.FindAsync(id);
        if (existing == null) return NotFound();
        existing.Name = product.Name;
        existing.Price = product.Price;
        await _context.SaveChangesAsync();
        return Ok(existing);
    }

    // DELETE /api/products/{id}
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteProduct(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return NotFound();
        _context.Products.Remove(product);
        await _context.SaveChangesAsync();
        return Ok();
    }
}
```

### Bảng Endpoints

| Method | URL | Body | Response | HTTP Status |
|---|---|---|---|---|
| `GET` | `/api/products` | – | Array of products | 200 OK |
| `GET` | `/api/products/{id}` | – | Single product | 200 / 404 |
| `POST` | `/api/products` | Product JSON | Created product | 201 Created |
| `PUT` | `/api/products/{id}` | Product JSON | Updated product | 200 / 404 |
| `DELETE` | `/api/products/{id}` | – | Success message | 200 / 404 |

---

## 8. Cấu hình CORS và Swagger

```csharp
// Program.cs
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

builder.Services.AddSwaggerGen(c =>
    c.SwaggerDoc("v1", new() { Title = "Products API", Version = "v1" }));

// Middleware Pipeline
app.UseCors("AllowAll");  // PHẢI đặt trước MapControllers
app.UseSwagger();
app.UseSwaggerUI();
app.MapControllers();
```

> **Tại sao cần CORS?**
> Browser chặn requests từ `file://` đến `http://localhost:5555` (khác origin).
> CORS cho phép backend whitelist các origins được phép gọi API.

---

## 9. Frontend với Axios

### Cài đặt qua CDN

```html
<script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>
```

### Tạo Axios Instance

```javascript
const api = axios.create({
  baseURL: 'http://localhost:5555',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});
```

### Các phương thức

```javascript
// GET – Lấy danh sách
const { data } = await api.get('/api/products');

// GET – Lấy theo ID
const { data } = await api.get(`/api/products/${id}`);

// POST – Tạo mới
const { data } = await api.post('/api/products', {
  name: 'Sản phẩm mới', price: 100000, stock: 5
});

// PUT – Cập nhật
const { data } = await api.put(`/api/products/${id}`, { id, name: 'Tên mới' });

// DELETE – Xóa
await api.delete(`/api/products/${id}`);
```

### Interceptors – Tự động log/xử lý request

```javascript
// Log trước khi gửi request
api.interceptors.request.use(config => {
  console.log(`→ ${config.method.toUpperCase()} ${config.url}`);
  return config;
});

// Log khi nhận response
api.interceptors.response.use(
  response => { console.log(`← ${response.status}`); return response; },
  error => { console.error(`✗ ${error.message}`); return Promise.reject(error); }
);
```

---

## 10. Hướng dẫn chạy project

### Bước 1: Chạy Backend

```bash
cd e:\TH_bua_3\backend
dotnet run --launch-profile http
```

### Bước 2: Mở Frontend

Mở file `e:\TH_bua_3\frontend\index.html` trong trình duyệt.

### URL quan trọng

| URL | Chức năng |
|---|---|
| `http://localhost:5555/swagger` | Swagger UI |
| `http://localhost:5555/api/products` | API endpoint |
| `frontend/index.html` | Frontend UI |

---

## 11. FAQ

**Q: Database được lưu ở đâu?**
A: File `app.db` trong thư mục `backend/`, tự động tạo khi chạy lần đầu.

**Q: Thêm field mới vào Model cần làm gì?**
A: `dotnet ef migrations add AddNewField` → `dotnet ef database update`

**Q: Khác nhau giữa `Migrate()` và `EnsureCreated()`?**
A: `Migrate()` chạy migration files (có thể rollback). `EnsureCreated()` tạo schema trực tiếp (không rollback được).

**Q: Muốn đổi sang SQL Server?**
A: Cài `Microsoft.EntityFrameworkCore.SqlServer`, đổi `UseSqlite()` thành `UseSqlServer()`, cập nhật connection string.
