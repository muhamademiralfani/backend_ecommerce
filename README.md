# E-Commerce API with Express, TypeScript, and MongoDB

## Setup

1. Install dependencies:
  npm install

2. Buat file .env
  MONGO_URI=<MongoDB Connection URI>
  JWT_SECRET=<Secret key for JWT tokens>
  PORT=5000

3. Jalankan proyek (development):
  npx ts-node-dev src/server.ts

## API Endpoints

- POST /api/auth/register - Register user
- POST /api/auth/login - Login dan dapatkan token JWT
- GET /api/products - List produk
- POST /api/products - Tambah produk (admin only)
- PUT /api/products/:id - Update produk (admin only)
- DELETE /api/products/:id - Hapus produk (admin only)
- POST /api/orders - Buat order (user)
- GET /api/orders - Lihat riwayat order (user)
- GET /api/orders/admin - Lihat semua order (admin)
- PUT /api/orders/admin/:id - Update status order (admin)

