using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext context)
    {
        _context = context;
    }

    // ============================================================
    // GET /api/products
    // Lấy danh sách tất cả sản phẩm
    // ============================================================
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Product>>> GetProducts()
    {
        var products = await _context.Products.ToListAsync();
        return Ok(products);
    }

    // ============================================================
    // GET /api/products/{id}
    // Lấy một sản phẩm theo ID
    // ============================================================
    [HttpGet("{id}")]
    public async Task<ActionResult<Product>> GetProduct(int id)
    {
        var product = await _context.Products.FindAsync(id);

        if (product == null)
            return NotFound(new { message = $"Không tìm thấy sản phẩm với ID = {id}" });

        return Ok(product);
    }

    // ============================================================
    // POST /api/products
    // Tạo mới một sản phẩm
    // Body (JSON): { "name": "...", "description": "...", "price": 0, "stock": 0 }
    // ============================================================
    [HttpPost]
    public async Task<ActionResult<Product>> CreateProduct([FromBody] Product product)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        product.CreatedAt = DateTime.UtcNow;
        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        // Trả về 201 Created với location header
        return CreatedAtAction(nameof(GetProduct), new { id = product.Id }, product);
    }

    // ============================================================
    // PUT /api/products/{id}
    // Cập nhật toàn bộ thông tin sản phẩm
    // Body (JSON): { "id": 1, "name": "...", "description": "...", "price": 0, "stock": 0 }
    // ============================================================
    [HttpPut("{id}")]
    public async Task<ActionResult<Product>> UpdateProduct(int id, [FromBody] Product product)
    {
        if (id != product.Id)
            return BadRequest(new { message = "ID trong URL và body không khớp" });

        var existing = await _context.Products.FindAsync(id);
        if (existing == null)
            return NotFound(new { message = $"Không tìm thấy sản phẩm với ID = {id}" });

        // Cập nhật các trường
        existing.Name = product.Name;
        existing.Description = product.Description;
        existing.Price = product.Price;
        existing.Stock = product.Stock;

        await _context.SaveChangesAsync();

        return Ok(existing);
    }

    // ============================================================
    // DELETE /api/products/{id}
    // Xóa một sản phẩm theo ID
    // ============================================================
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteProduct(int id)
    {
        var product = await _context.Products.FindAsync(id);

        if (product == null)
            return NotFound(new { message = $"Không tìm thấy sản phẩm với ID = {id}" });

        _context.Products.Remove(product);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Đã xóa sản phẩm '{product.Name}' thành công" });
    }
}
