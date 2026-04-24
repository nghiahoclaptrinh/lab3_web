# 🚀 Hướng Dẫn Chạy Project

## Yêu cầu

| Công cụ | Kiểm tra | Tải về |
|---|---|---|
| .NET SDK 10 | `dotnet --version` | https://dotnet.microsoft.com/download |
| Trình duyệt | Chrome / Edge / Firefox | – |

---

## ▶️ BƯỚC 1 – Chạy Backend (API Server)

Mở **Command Prompt** hoặc **Terminal**, chạy lần lượt:

```cmd
cd e:\TH_bua_3\backend
dotnet run --launch-profile http
```

**Kết quả mong đợi** (xuất hiện trong terminal):

```
Building...
info: Applying migration 'InitialCreate'...
info: Now listening on: http://localhost:5555
info: Application started. Press Ctrl+C to shut down.
```

> ✅ Backend đang chạy tại **http://localhost:5555**
> Để dừng: nhấn **Ctrl + C**

---

## ▶️ BƯỚC 2 – Mở Frontend (Giao diện)

Mở **File Explorer**, điều hướng đến:

```
e:\TH_bua_3\frontend\
```

Nhấp đúp vào file **`index.html`** → Trình duyệt sẽ tự mở.

Hoặc kéo thả file `index.html` vào cửa sổ trình duyệt.

> ✅ Giao diện CRUD sẽ tự động tải danh sách sản phẩm từ API

---

## 🔗 Các địa chỉ quan trọng

| Địa chỉ | Chức năng |
|---|---|
| `http://localhost:5555/swagger` | **Swagger UI** – test API trực tiếp trên trình duyệt |
| `http://localhost:5555/api/products` | Lấy danh sách sản phẩm (JSON) |
| `http://localhost:5555/api/products/1` | Lấy sản phẩm ID=1 (JSON) |
| `e:\TH_bua_3\frontend\index.html` | Giao diện CRUD Frontend |

---

## 🧪 Test API bằng Swagger

1. Đảm bảo backend đang chạy (Bước 1)
2. Mở trình duyệt, vào: **http://localhost:5555/swagger**
3. Swagger UI hiển thị tất cả endpoints:

### GET /api/products – Lấy danh sách
- Click **GET /api/products** → **Try it out** → **Execute**
- Xem kết quả JSON bên dưới

### POST /api/products – Thêm mới
- Click **POST /api/products** → **Try it out**
- Nhập body JSON:
```json
{
  "name": "Tai nghe Sony WH-1000XM5",
  "description": "Tai nghe chống ồn cao cấp",
  "price": 8500000,
  "stock": 15
}
```
- Click **Execute**

### PUT /api/products/{id} – Cập nhật
- Click **PUT /api/products/{id}** → **Try it out**
- Nhập `id = 1`, body:
```json
{
  "id": 1,
  "name": "Laptop Dell XPS 15 (Updated)",
  "description": "Đã cập nhật",
  "price": 36000000,
  "stock": 8
}
```

### DELETE /api/products/{id} – Xóa
- Click **DELETE /api/products/{id}** → **Try it out**
- Nhập `id = 1` → **Execute**

---

## 🗄️ Tạo Migration (khi thêm/sửa Model)

Mỗi khi thay đổi Model (thêm field, đổi kiểu dữ liệu...), cần:

```cmd
cd e:\TH_bua_3\backend

:: Bước 1: Tạo migration mới
dotnet ef migrations add <TênMigration>

:: Ví dụ:
dotnet ef migrations add AddProductImage

:: Bước 2: Apply vào database
dotnet ef database update
```

> Khi chạy `dotnet run`, migration sẽ tự động được apply (nhờ `db.Database.Migrate()` trong Program.cs)

---

## 📂 File Database

Database SQLite được lưu tại:
```
e:\TH_bua_3\backend\app.db
```

Để xem nội dung database, dùng:
- **DB Browser for SQLite**: https://sqlitebrowser.org/ (miễn phí)
- Hoặc extension **SQLite Viewer** trong VS Code

---

## ❓ Xử lý lỗi thường gặp

### Lỗi: `dotnet` không được nhận dạng
```
'dotnet' is not recognized as an internal or external command
```
**Giải quyết**: Dùng đường dẫn đầy đủ:
```cmd
"C:\Program Files\dotnet\dotnet.exe" run --launch-profile http
```

### Lỗi: Cổng 5555 đã bị dùng
```
Failed to bind to address http://localhost:5555: address already in use
```
**Giải quyết**: Tìm và tắt process đang dùng cổng đó:
```cmd
netstat -ano | findstr :5555
taskkill /PID <số_pid> /F
```

### Frontend không load được dữ liệu
- Kiểm tra backend có đang chạy không
- Mở F12 → Console xem lỗi CORS hay network error
- Đảm bảo URL trong `app.js` là `http://localhost:5555`

---

## 📋 Tóm tắt nhanh

```
Terminal 1:
  cd e:\TH_bua_3\backend
  dotnet run --launch-profile http

Trình duyệt:
  - Swagger:  http://localhost:5555/swagger
  - Frontend: e:\TH_bua_3\frontend\index.html
```
