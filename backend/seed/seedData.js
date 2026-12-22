require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

const SEED_CATEGORIES = [
  {
    name: 'Sea Fish',
    description:
      'Wild-caught marine fish harvested daily from coastal waters and chilled on crushed ice.',
    image: '/images/pomfret.jpg',
    status: 'Active',
  },
  {
    name: 'Prawns & Shrimp',
    description:
      'Sweet, firm-textured jumbo tiger prawns and white shrimp, deveined or shell-on.',
    image: '/images/tiger-prawns.jpg',
    status: 'Active',
  },
  {
    name: 'Crabs & Lobsters',
    description:
      'Live coastal mud crabs, blue swimmer crabs, and spiny rock lobsters.',
    image: '/images/mud-crab.jpg',
    status: 'Active',
  },
  {
    name: 'Fillets & Steaks',
    description:
      'Precision-cut boneless fillets and thick grill-ready steaks trimmed by fishmongers.',
    image: '/images/salmon-fillet.jpg',
    status: 'Active',
  },
  {
    name: 'Squid & Shellfish',
    description:
      'Cleaned squid rings, whole tubes, black mussels, and briny coastal oysters.',
    image: '/images/mussels.jpg',
    status: 'Active',
  },
  {
    name: 'Freshwater Catch',
    description:
      'Mild, flaky river and lake varieties ideal for traditional curries and pan-frying.',
    image: '/images/sea-bass.jpg',
    status: 'Active',
  },
];

const SEED_PRODUCTS = [
  {
    name: 'Norwegian Atlantic Salmon Fillet',
    categoryName: 'Fillets & Steaks',
    price: 1450,
    unit: 'per kg',
    stock: 18,
    status: 'Active',
    featured: true,
    bestSeller: true,
    origin: 'Cold-Water Fjords',
    cutType: 'Skin-On Boneless Fillet',
    image: '/images/salmon-fillet.jpg',
    description:
      'Rich, buttery Atlantic salmon fillets trimmed cleanly and packed over crushed ice. Ideal for pan-searing, baking, or sashimi-grade preparation.',
  },
  {
    name: 'Jumbo Black Tiger Prawns',
    categoryName: 'Prawns & Shrimp',
    price: 920,
    unit: 'per kg',
    stock: 26,
    status: 'Active',
    featured: true,
    bestSeller: true,
    origin: 'Bay of Bengal Coast',
    cutType: 'Head-On / Deveined Option',
    image: '/images/tiger-prawns.jpg',
    description:
      'Firm, sweet-tasting jumbo tiger prawns harvested from coastal brackish waters and chilled within two hours of landing.',
  },
  {
    name: 'Silver Pomfret (Whole Cleaned)',
    categoryName: 'Sea Fish',
    price: 1120,
    unit: 'per kg',
    stock: 14,
    status: 'Active',
    featured: true,
    bestSeller: true,
    origin: 'Arabian Sea Catch',
    cutType: 'Whole Gutted & Scaled',
    image: '/images/pomfret.jpg',
    description:
      'Delicate, flaky white flesh with a clean mild flavour. Delivered cleaned and ready for coastal tawa fry or curry.',
  },
  {
    name: 'Thick-Cut Ocean Salmon Steaks',
    categoryName: 'Fillets & Steaks',
    price: 1080,
    unit: 'per kg',
    stock: 20,
    status: 'Active',
    featured: true,
    bestSeller: false,
    origin: 'North Atlantic Harvest',
    cutType: 'Center-Cut Bone-In Steaks',
    image: '/images/salmon-steaks.jpg',
    description:
      'Thick, meaty center-cut salmon steaks trimmed evenly for charcoal grilling, pan-roasting, or spiced coastal curry.',
  },
  {
    name: 'Wild Coastal Red Snapper',
    categoryName: 'Sea Fish',
    price: 760,
    unit: 'per kg',
    stock: 12,
    status: 'Active',
    featured: false,
    bestSeller: true,
    origin: 'Mangalore Coast',
    cutType: 'Whole Cleaned / Curry Cut',
    image: '/images/red-snapper.jpg',
    description:
      'Whole wild-caught red snapper prized for its subtly sweet flavour and moist medium-firm flakes.',
  },
  {
    name: 'Coastal Mud Crab (Cleaned)',
    categoryName: 'Crabs & Lobsters',
    price: 890,
    unit: 'per kg',
    stock: 9,
    status: 'Active',
    featured: true,
    bestSeller: false,
    origin: 'Pulicat Backwaters',
    cutType: 'Halved & Cleaned',
    image: '/images/mud-crab.jpg',
    description:
      'Meaty coastal mud crabs known for rich claw meat and natural sweetness, cleaned and shell-cracked.',
  },
  {
    name: 'Cleaned Squid Rings & Tubes',
    categoryName: 'Squid & Shellfish',
    price: 540,
    unit: 'per kg',
    stock: 24,
    status: 'Active',
    featured: false,
    bestSeller: true,
    origin: 'Tuticorin Coast',
    cutType: 'Skinned & Sliced Rings',
    image: '/images/squid-rings.jpg',
    description:
      'Tender coastal squid cleaned thoroughly with skin and quill removed, sliced into uniform rings.',
  },
  {
    name: 'Fresh Coastal Octopus Cut',
    categoryName: 'Squid & Shellfish',
    price: 1180,
    unit: 'per kg',
    stock: 11,
    status: 'Active',
    featured: true,
    bestSeller: false,
    origin: 'Deep Sea Line-Caught',
    cutType: 'Cleaned & Tenderized Tentacles',
    image: '/images/tuna-steaks.jpg',
    description:
      'Tender coastal octopus tentacles cleaned, trimmed, and packed over crushed ice.',
  },
  {
    name: 'Fresh Black Sea Mussels',
    categoryName: 'Squid & Shellfish',
    price: 460,
    unit: 'per kg',
    stock: 30,
    status: 'Active',
    featured: false,
    bestSeller: false,
    origin: 'Malabar Coast',
    cutType: 'Scrubbed & Debearded',
    image: '/images/mussels.jpg',
    description:
      'Plump black mussels harvested from clean tidal waters, scrubbed and debearded before dispatch.',
  },
  {
    name: 'Indian Sea Bass (Bhetki Fillet)',
    categoryName: 'Freshwater Catch',
    price: 840,
    unit: 'per kg',
    stock: 16,
    status: 'Active',
    featured: false,
    bestSeller: true,
    origin: 'Estuary Harvest',
    cutType: 'Boneless Fillet',
    image: '/images/sea-bass.jpg',
    description:
      'Clean-tasting, delicately sweet Bhetki fillets with tender white flakes.',
  },
  {
    name: 'Briny Coastal Rock Oysters',
    categoryName: 'Squid & Shellfish',
    price: 780,
    unit: 'per kg',
    stock: 8,
    status: 'Active',
    featured: false,
    bestSeller: false,
    origin: 'Karwar Bay',
    cutType: 'Whole In-Shell (Chilled)',
    image: '/images/oysters.jpg',
    description:
      'Hand-harvested coastal rock oysters stored in temperature-controlled brine ice packs.',
  },
  {
    name: 'Spiny Rock Lobster Tail',
    categoryName: 'Crabs & Lobsters',
    price: 2150,
    unit: 'per kg',
    stock: 0,
    status: 'Active',
    featured: false,
    bestSeller: false,
    origin: 'Rameswaram Deep Catch',
    cutType: 'Split & Cleaned Tail',
    image: '/images/lobster.jpg',
    description:
      'Sweet, succulent spiny rock lobster sourced from morning boat auctions.',
  },
];

const runSeed = async () => {
  const shouldReset = process.argv.includes('--reset');

  await connectDB();
  console.log('Connected to MongoDB for seeding...');

  if (shouldReset) {
    await Promise.all([
      Payment.deleteMany({}),
      Order.deleteMany({}),
      Product.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);
    console.log('Cleared existing AquaMart collections.');
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@aquamart.in';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'customer@aquamart.in';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer@12345';

  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'AquaMart Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'Admin',
    });
  }

  let customer = await User.findOne({ email: customerEmail });
  if (!customer) {
    customer = await User.create({
      name: 'Arvind Menon',
      email: customerEmail,
      password: customerPassword,
      role: 'Customer',
    });
  }

  const categoryMap = new Map();
  for (const catData of SEED_CATEGORIES) {
    let cat = await Category.findOne({ name: catData.name });
    if (!cat) {
      cat = await Category.create(catData);
    }
    categoryMap.set(cat.name, cat);
  }

  const createdProducts = [];
  for (const prodData of SEED_PRODUCTS) {
    const category = categoryMap.get(prodData.categoryName);
    let prod = await Product.findOne({ name: prodData.name });
    if (!prod) {
      prod = await Product.create({
        name: prodData.name,
        description: prodData.description,
        category: category._id,
        image: prodData.image,
        price: prodData.price,
        unit: prodData.unit,
        stock: prodData.stock,
        status: prodData.status,
        featured: prodData.featured,
        bestSeller: prodData.bestSeller,
        origin: prodData.origin,
        cutType: prodData.cutType,
      });
    }
    createdProducts.push(prod);
  }

  const existingOrderCount = await Order.countDocuments();
  if (existingOrderCount === 0 && createdProducts.length >= 2) {
    const p1 = createdProducts[0];
    const p2 = createdProducts[1];
    const subtotal = p1.price * 1 + p2.price * 2;

    const sampleOrder = await Order.create({
      orderRef: 'AQM-2026-481201',
      user: customer._id,
      customerName: customer.name,
      email: customer.email,
      phone: '+91 98450 21478',
      address: '42 Marine Drive, Ernakulam, Kochi, Kerala 682031',
      items: [
        {
          product: p1._id,
          name: p1.name,
          unitPrice: p1.price,
          unit: p1.unit,
          quantity: 1,
          image: p1.image,
        },
        {
          product: p2._id,
          name: p2.name,
          unitPrice: p2.price,
          unit: p2.unit,
          quantity: 2,
          image: p2.image,
        },
      ],
      subtotal,
      deliveryFee: 0,
      totalAmount: subtotal,
      paymentMethod: 'Razorpay',
      paymentStatus: 'Paid',
      orderStatus: 'Delivered',
      paymentRef: 'pay_seed_992104',
      stockDeducted: true,
    });

    await Payment.create({
      paymentRef: 'pay_seed_992104',
      order: sampleOrder._id,
      orderRef: sampleOrder.orderRef,
      user: customer._id,
      customerName: customer.name,
      razorpayOrderId: 'order_seed_992104',
      razorpayPaymentId: 'pay_seed_992104',
      method: 'Razorpay',
      amount: subtotal,
      status: 'Paid',
      paidAt: new Date(),
    });
  }

  console.log(
    `Seed complete: ${categoryMap.size} categories, ${createdProducts.length} products.`
  );
  await mongoose.disconnect();
};

runSeed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
