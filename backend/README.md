# AquaMart Backend API (Node.js + Express + MongoDB + Razorpay)

RESTful backend for the **AquaMart** Fish & Seafood E-Commerce platform. Built with Express 5, Mongoose 9, JWT authentication, bcryptjs password hashing, and Razorpay test-mode payment verification.

## Tech Stack

- **Runtime & Framework:** Node.js, Express.js (`^5.3.0`)
- **Database:** MongoDB with Mongoose (`^9.13.6`)
- **Auth & Security:** `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`
- **Payments:** `razorpay` (Test/Sandbox Mode + HMAC-SHA256 verification)
- **Testing:** Built-in `node --test` + `supertest`

## Project Structure

```text
backend/
  config/
    db.js
  controllers/
    adminController.js
    authController.js
    cartController.js
    categoryController.js
    orderController.js
    paymentController.js
    productController.js
  middleware/
    authMiddleware.js
    errorMiddleware.js
  models/
    Cart.js
    Category.js
    Order.js
    Payment.js
    Product.js
    User.js
  routes/
    adminRoutes.js
    authRoutes.js
    cartRoutes.js
    categoryRoutes.js
    orderRoutes.js
    paymentRoutes.js
    productRoutes.js
  seed/
    seedData.js
  tests/
    api.test.js
  utils/
    helpers.js
    razorpay.js
  .env.example
  .gitignore
  package.json
  server.js
```

## Installation & Setup

1. **Install dependencies**

```bash
cd backend
npm install
```

2. **Configure environment variables**

Copy `.env.example` to `.env` and fill in your values (never commit `.env`):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

MONGO_URI=mongodb+srv://<db_username>:<db_password>@<cluster_host>/aquamart?retryWrites=true&w=majority
# Optional DNS fallback if local OS blocks SRV DNS queries
# MONGO_DNS_SERVERS=8.8.8.8,1.1.1.1

JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d

RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```

3. **Seed sample seafood catalog & accounts (optional)**

Make sure `MONGO_URI` points to an accessible MongoDB Atlas or local MongoDB instance, then run:

```bash
npm run seed
# Or wipe and re-seed:
node seed/seedData.js --reset
```

4. **Run the server**

```bash
# Development with auto-reload
npm run dev

# Production
npm start
```

Server starts at `http://localhost:5000` (health check at `GET /api/health`).

## Running Tests

```bash
npm test
```

## API Endpoints Overview

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new `Customer` account (`name`, `email`, `password`). Server always assigns `Customer` role.
- `POST /api/auth/login` — Authenticate and receive JWT Bearer token.
- `POST /api/auth/logout` — Client-token logout confirmation.
- `GET /api/auth/me` — Get current logged-in user (protected).

### Categories (`/api/categories`)
- `GET /api/categories` — List active categories (`?includeInactive=true` for all).
- `GET /api/categories/:id` — Get category by ID or slug.
- `POST /api/categories` — Create category (**Admin**).
- `PUT /api/categories/:id` — Update category (**Admin**).
- `DELETE /api/categories/:id` — Delete category if no products reference it (**Admin**).

### Products (`/api/products`)
- `GET /api/products` — List products with `?search=`, `?category=`, `?inStock=true`, `?featured=true`, `?bestSeller=true`, `?sort=price-asc|price-desc|name-asc|newest`, `?page=1`, `?limit=8`.
- `GET /api/products/:id` — Get product details by ID.
- `POST /api/products` — Create product with non-negative `price`/`stock` & valid category (**Admin**).
- `PUT /api/products/:id` — Update product (**Admin**).
- `DELETE /api/products/:id` — Delete product (**Admin**).

### Cart (`/api/cart`, Protected)
- `GET /api/cart` — View user's cart with server-calculated subtotal, delivery fee, and total.
- `POST /api/cart` — Add item `{ productId, quantity }`.
- `PUT /api/cart/:productId` — Set item quantity `{ quantity }` (removes if `<= 0`).
- `DELETE /api/cart/:productId` — Remove item from cart.
- `DELETE /api/cart` — Clear entire cart.

### Orders (`/api/orders`, Protected)
- `POST /api/orders` — Create order from request items or user's cart; server validates stock and recalculates totals (`deliveryFee = 0` when `subtotal >= 1500`, else `60`).
- `GET /api/orders/my-orders` — List orders belonging to the logged-in customer.
- `GET /api/orders/:id` — View individual order details (owner or Admin only).

### Razorpay Payments (`/api/payments`)
- `POST /api/payments/create-order` *(Protected)* — Creates a Razorpay order in test mode for a pending order and returns `keyId` + `razorpayOrder`.
- `POST /api/payments/verify` *(Protected)* — Verifies HMAC-SHA256 `razorpay_signature`, deducts inventory safely, marks order `Paid` & `Confirmed`, and handles duplicate callbacks idempotently.
- `POST /api/payments/failure` *(Protected)* — Records failed or cancelled payment outcomes safely without overwriting `Paid` orders.

### Admin Dashboard (`/api/admin`, Protected + Admin Role)
- `GET /api/admin/dashboard` — Total orders, total paid revenue, total products, active categories, recent orders, and low-stock items.
- `GET /api/admin/orders` — All orders (`?status=`, `?page=`, `?limit=`).
- `PATCH /api/admin/orders/:id/status` — Update status (`Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`); safely restores stock if cancelled.
- `GET /api/admin/payments` — Payment records (`?status=`) and collected/pending totals.

## Razorpay Test Mode Setup

1. Create a free Razorpay account and switch the dashboard toggle to **Test Mode**.
2. Go to **Account & Settings → API Keys** and generate a Test Key (`rzp_test_...`) and Secret.
3. Put `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` into `backend/.env` (never expose `RAZORPAY_KEY_SECRET` to the frontend).
