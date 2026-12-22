const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const request = require('supertest');
const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = 'aquamart_test_jwt_secret_123456';
process.env.RAZORPAY_KEY_ID = 'rzp_test_aquamart123';
process.env.RAZORPAY_KEY_SECRET = 'rzp_test_secret_aquamart_987';

const app = require('../server');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Cart = require('../models/Cart');
const { generateToken, calculateTotals } = require('../utils/helpers');
const { verifySignature } = require('../utils/razorpay');

const makeId = () => new mongoose.Types.ObjectId();

describe('AquaMart Backend Business Logic & API Tests', () => {
  let restorers = [];

  const stubMethod = (obj, method, fn) => {
    const original = obj[method];
    obj[method] = fn;
    restorers.push(() => {
      obj[method] = original;
    });
  };

  beforeEach(() => {
    restorers = [];
  });

  afterEach(() => {
    while (restorers.length > 0) {
      restorers.pop()();
    }
  });

  describe('1. Authentication & Role Authorization', () => {
    it('forces Customer role on registration and strips password from response', async () => {
      const newId = makeId();
      stubMethod(User, 'findOne', async () => null);
      stubMethod(User, 'create', async (data) => ({
        _id: newId,
        name: data.name,
        email: data.email,
        role: data.role,
      }));

      const res = await request(app).post('/api/auth/register').send({
        name: 'Priya Nair',
        email: 'priya@example.com',
        password: 'Password123',
        role: 'Admin',
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.user.role, 'Customer');
      assert.equal(res.body.user.password, undefined);
      assert.ok(res.body.token);
    });

    it('rejects duplicate email registration with 409', async () => {
      stubMethod(User, 'findOne', async () => ({ _id: makeId() }));

      const res = await request(app).post('/api/auth/register').send({
        name: 'Priya Nair',
        email: 'priya@example.com',
        password: 'Password123',
      });

      assert.equal(res.status, 409);
      assert.equal(res.body.success, false);
    });

    it('verifies hashed password on login and rejects wrong password', async () => {
      const hashedPassword = await bcrypt.hash('Secret123', 10);
      const userId = makeId();

      stubMethod(User, 'findOne', () => ({
        select: async () => ({
          _id: userId,
          name: 'Arvind Menon',
          email: 'arvind@example.com',
          role: 'Customer',
          password: hashedPassword,
          matchPassword: (plain) => bcrypt.compare(plain, hashedPassword),
        }),
      }));

      const okRes = await request(app).post('/api/auth/login').send({
        email: 'arvind@example.com',
        password: 'Secret123',
      });
      assert.equal(okRes.status, 200);
      assert.ok(okRes.body.token);
      assert.equal(okRes.body.user.password, undefined);

      const badRes = await request(app).post('/api/auth/login').send({
        email: 'arvind@example.com',
        password: 'WrongPassword',
      });
      assert.equal(badRes.status, 401);
    });

    it('returns 401 without token and 403 when Customer hits Admin routes', async () => {
      const noAuthRes = await request(app).get('/api/admin/dashboard');
      assert.equal(noAuthRes.status, 401);

      const customerId = makeId();
      const customerToken = generateToken({ _id: customerId, role: 'Customer' });
      stubMethod(User, 'findById', async () => ({
        _id: customerId,
        name: 'Regular Customer',
        email: 'cust@example.com',
        role: 'Customer',
      }));

      const forbiddenRes = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${customerToken}`);

      assert.equal(forbiddenRes.status, 403);
    });
  });

  describe('2. Product Validation & Error Handling', () => {
    it('rejects negative prices and negative stock values', async () => {
      const adminId = makeId();
      const adminToken = generateToken({ _id: adminId, role: 'Admin' });
      stubMethod(User, 'findById', async () => ({
        _id: adminId,
        name: 'Admin User',
        email: 'admin@aquamart.in',
        role: 'Admin',
      }));

      const negPriceRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Silver Pomfret',
          description: 'Fresh whole catch',
          category: 'Sea Fish',
          image: '/images/pomfret.jpg',
          price: -50,
          stock: 10,
        });

      assert.equal(negPriceRes.status, 400);
      assert.match(negPriceRes.body.message, /non-negative/i);

      const negStockRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Silver Pomfret',
          description: 'Fresh whole catch',
          category: 'Sea Fish',
          image: '/images/pomfret.jpg',
          price: 900,
          stock: -3,
        });

      assert.equal(negStockRes.status, 400);
      assert.match(negStockRes.body.message, /stock/i);
    });

    it('returns 400 for invalid product ID and 404 when missing', async () => {
      const badIdRes = await request(app).get('/api/products/not-a-valid-id');
      assert.equal(badIdRes.status, 400);

      stubMethod(Product, 'findById', () => ({
        populate: async () => null,
      }));
      const missingRes = await request(app).get(`/api/products/${makeId()}`);
      assert.equal(missingRes.status, 404);
    });
  });

  describe('3. Order Creation & Server-Side Total Calculation', () => {
    it('applies free delivery >= 1500 and 60 fee below 1500', () => {
      const below = calculateTotals([{ unitPrice: 500, quantity: 2 }]);
      assert.equal(below.subtotal, 1000);
      assert.equal(below.deliveryFee, 60);
      assert.equal(below.totalAmount, 1060);

      const above = calculateTotals([{ unitPrice: 800, quantity: 2 }]);
      assert.equal(above.subtotal, 1600);
      assert.equal(above.deliveryFee, 0);
      assert.equal(above.totalAmount, 1600);
    });

    it('recalculates order totals from DB product prices and ignores tampered client totals', async () => {
      const customerId = makeId();
      const prodId = makeId();
      const token = generateToken({ _id: customerId, role: 'Customer' });

      stubMethod(User, 'findById', async () => ({
        _id: customerId,
        name: 'Rohan',
        email: 'rohan@example.com',
        role: 'Customer',
      }));

      stubMethod(Product, 'find', async () => [
        {
          _id: prodId,
          name: 'Norwegian Atlantic Salmon Fillet',
          price: 1450,
          unit: 'per kg',
          stock: 10,
          status: 'Active',
          image: '/images/salmon-fillet.jpg',
        },
      ]);

      let savedPayload = null;
      stubMethod(Order, 'create', async (doc) => {
        savedPayload = doc;
        return { _id: makeId(), ...doc };
      });

      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({
          customerName: 'Rohan Deshmukh',
          email: 'rohan@example.com',
          phone: '9820451092',
          address: '704 Sea Breeze Apartments, Worli, Mumbai 400018',
          paymentMethod: 'Razorpay',
          totalAmount: 1,
          items: [{ productId: prodId.toString(), quantity: 2, unitPrice: 1 }],
        });

      assert.equal(res.status, 201);
      assert.equal(savedPayload.subtotal, 2900);
      assert.equal(savedPayload.deliveryFee, 0);
      assert.equal(savedPayload.totalAmount, 2900);
      assert.equal(savedPayload.items[0].unitPrice, 1450);
    });

    it('blocks customers from viewing another customer order (403)', async () => {
      const ownerId = makeId();
      const otherUserId = makeId();
      const otherToken = generateToken({ _id: otherUserId, role: 'Customer' });

      stubMethod(User, 'findById', async () => ({
        _id: otherUserId,
        name: 'Other User',
        email: 'other@example.com',
        role: 'Customer',
      }));

      stubMethod(Order, 'findOne', async () => ({
        _id: makeId(),
        orderRef: 'AQM-2026-111111',
        user: ownerId,
      }));

      const res = await request(app)
        .get(`/api/orders/${makeId()}`)
        .set('Authorization', `Bearer ${otherToken}`);

      assert.equal(res.status, 403);
    });
  });

  describe('4. Razorpay Signature Verification & Idempotent Payment Handling', () => {
    it('verifies valid Razorpay HMAC-SHA256 signatures and rejects invalid ones', () => {
      const orderId = 'order_Test123456';
      const paymentId = 'pay_Test987654';
      const validSig = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      assert.equal(verifySignature({ orderId, paymentId, signature: validSig }), true);
      assert.equal(verifySignature({ orderId, paymentId, signature: 'tampered_sig' }), false);
    });

    it('verifies payment once, deducts stock once, and handles duplicate callbacks idempotently', async () => {
      const customerId = makeId();
      const orderId = makeId();
      const prodId = makeId();
      const token = generateToken({ _id: customerId, role: 'Customer' });

      const rzpOrderId = 'order_RzpIdem001';
      const rzpPaymentId = 'pay_RzpIdem001';
      const validSig = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${rzpOrderId}|${rzpPaymentId}`)
        .digest('hex');

      stubMethod(User, 'findById', async () => ({
        _id: customerId,
        name: 'Arvind',
        email: 'arvind@example.com',
        role: 'Customer',
      }));

      let stockDeductCount = 0;
      let paymentUpsertCount = 0;

      const orderDoc = {
        _id: orderId,
        orderRef: 'AQM-2026-555111',
        user: customerId,
        customerName: 'Arvind',
        totalAmount: 1450,
        razorpayOrderId: rzpOrderId,
        paymentStatus: 'Pending',
        orderStatus: 'Pending',
        stockDeducted: false,
        items: [{ product: prodId, name: 'Salmon Fillet', quantity: 1, unitPrice: 1450 }],
        save: async () => orderDoc,
      };

      stubMethod(Order, 'findById', async () => orderDoc);
      stubMethod(Product, 'findOneAndUpdate', async () => {
        stockDeductCount += 1;
        return { _id: prodId, stock: 9 };
      });
      stubMethod(Cart, 'findOneAndUpdate', async () => null);

      let storedPayment = null;
      stubMethod(Payment, 'findOne', async () => storedPayment);
      stubMethod(Payment, 'findOneAndUpdate', async (_q, update) => {
        paymentUpsertCount += 1;
        storedPayment = { _id: makeId(), ...update.$set };
        return storedPayment;
      });

      const badSigRes = await request(app)
        .post('/api/payments/verify')
        .set('Authorization', `Bearer ${token}`)
        .send({
          orderId: orderId.toString(),
          razorpay_order_id: rzpOrderId,
          razorpay_payment_id: rzpPaymentId,
          razorpay_signature: 'invalid_signature',
        });
      assert.equal(badSigRes.status, 400);
      assert.equal(stockDeductCount, 0);

      const firstRes = await request(app)
        .post('/api/payments/verify')
        .set('Authorization', `Bearer ${token}`)
        .send({
          orderId: orderId.toString(),
          razorpay_order_id: rzpOrderId,
          razorpay_payment_id: rzpPaymentId,
          razorpay_signature: validSig,
        });
      assert.equal(firstRes.status, 200);
      assert.equal(firstRes.body.idempotent, false);
      assert.equal(orderDoc.paymentStatus, 'Paid');
      assert.equal(orderDoc.orderStatus, 'Confirmed');
      assert.equal(stockDeductCount, 1);
      assert.equal(paymentUpsertCount, 1);

      const retryRes = await request(app)
        .post('/api/payments/verify')
        .set('Authorization', `Bearer ${token}`)
        .send({
          orderId: orderId.toString(),
          razorpay_order_id: rzpOrderId,
          razorpay_payment_id: rzpPaymentId,
          razorpay_signature: validSig,
        });
      assert.equal(retryRes.status, 200);
      assert.equal(retryRes.body.idempotent, true);
      assert.equal(stockDeductCount, 1);
      assert.equal(paymentUpsertCount, 1);
    });
  });
});
