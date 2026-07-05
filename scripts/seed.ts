/**
 * ORZU – Seed Script
 * ─────────────────────────────────────────────────────────────────────
 * Populates the database with initial data for development:
 *   • 1 admin user  (admin@orzu.com / Admin123!)
 *   • 8 categories  (Handbags, Tote Bags, Clutches, etc.)
 *   • 24+ products  (3 per category) with images, colors, sizes
 *   • 2 sample deals (flash sale + percentage)
 *
 * Idempotent – safe to run multiple times (skips if admin exists).
 *
 * Usage:  npx tsx scripts/seed.ts
 *         (run from project root)
 */

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { eq, sql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';
import * as schema from '../lib/schema';

// ── DB connection ──────────────────────────────────────────────────
const dbPath = `file:${path.join(process.cwd(), 'data', 'app.db')}`;

const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const client = createClient({ url: dbPath });
const db = drizzle(client, { schema });

// ── Helpers ────────────────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .replace(/^-+|-+$/g, '');
}

const COLORS = [
  { name: 'Black', hexCode: '#1a1a1a' },
  { name: 'Tan', hexCode: '#d4a574' },
  { name: 'Burgundy', hexCode: '#800020' },
  { name: 'Navy', hexCode: '#0a2342' },
  { name: 'Cream', hexCode: '#f5f0e1' },
  { name: 'Olive', hexCode: '#556b2f' },
  { name: 'Rose Gold', hexCode: '#b76e79' },
  { name: 'Camel', hexCode: '#c19a6b' },
  { name: 'Dusty Rose', hexCode: '#c08081' },
  { name: 'Blush', hexCode: '#de5d83' },
  { name: 'White', hexCode: '#fafafa' },
  { name: 'Grey', hexCode: '#808080' },
];

// ── Category definitions ─────────────────────────────────────────
interface CatDef {
  name: string;
  description: string;
  sortOrder: number;
}

const CATEGORIES: CatDef[] = [
  { name: 'Handbags', description: 'Essential everyday handbags crafted for style and functionality', sortOrder: 1 },
  { name: 'Tote Bags', description: 'Spacious and chic tote bags for work, travel, and shopping', sortOrder: 2 },
  { name: 'Clutches', description: 'Elegant clutch bags for evenings, weddings, and special occasions', sortOrder: 3 },
  { name: 'Shoulder Bags', description: 'Versatile shoulder bags that complement every outfit', sortOrder: 4 },
  { name: 'Crossbody Bags', description: 'Hands-free crossbody bags perfect for on-the-go lifestyles', sortOrder: 5 },
  { name: 'Backpacks', description: 'Stylish backpack designs that blend fashion with practicality', sortOrder: 6 },
  { name: 'Sling Bags', description: 'Modern sling bags for a sleek, urban look', sortOrder: 7 },
  { name: 'Wallets & Accessories', description: 'Premium wallets, cardholders, and small leather accessories', sortOrder: 8 },
];

// ── Product definitions ───────────────────────────────────────────
interface ProdDef {
  name: string;
  description: string;
  price: number;
  discountPrice: number | null;
  material: string;
  stock: number;
  isNew: boolean;
  isTrending: boolean;
  tags: string;
  colorIndices: number[];
  sizes: string[];
  imageCount: number;
}

function productsForCategory(catName: string): ProdDef[] {
  const all: Record<string, ProdDef[]> = {
    'Handbags': [
      { name: 'ORZU Classic Leather Handbag', description: 'Timeless elegance meets modern sophistication. Crafted from premium full-grain leather with gold-toned hardware, adjustable shoulder straps, and a spacious main compartment with zip closure and interior pockets.', price: 12999, discountPrice: 9999, material: 'Full-Grain Leather', stock: 25, isNew: true, isTrending: true, tags: 'classic,leather,premium,everyday,formal', colorIndices: [0, 1, 2], sizes: ['Medium', 'Large'], imageCount: 4 },
      { name: 'ORZU Quilted Chain Handbag', description: 'Inspired by iconic quilted designs with diamond-pattern stitching, detachable chain strap, magnetic snap closure, and interior zip pocket with card slots.', price: 15999, discountPrice: 12499, material: 'Grained Leather', stock: 18, isNew: true, isTrending: true, tags: 'quilted,chain,designer,evening,trendy', colorIndices: [0, 2, 4], sizes: ['Medium'], imageCount: 4 },
      { name: 'ORZU Structured Top-Handle Bag', description: 'A structured silhouette with rigid top handle and detachable shoulder strap. Features lock-and-key closure, protective metal feet, and organized interior compartments.', price: 18999, discountPrice: null, material: 'Saffiano Leather', stock: 12, isNew: false, isTrending: false, tags: 'structured,top-handle,formal,luxury,executive', colorIndices: [0, 3, 7], sizes: ['Medium'], imageCount: 3 },
    ],
    'Tote Bags': [
      { name: 'ORZU Large Shopping Tote', description: 'Your everyday essential – generously sized with reinforced stitching, sturdy flat handles, optional crossbody strap, and enough room for a 15" laptop. Available in versatile neutral shades.', price: 8999, discountPrice: 7499, material: 'Vegan Leather', stock: 40, isNew: true, isTrending: true, tags: 'shopping,tote,large,everyday,work', colorIndices: [0, 4, 10], sizes: ['Large'], imageCount: 3 },
      { name: 'ORZU Woven Straw Tote', description: 'Summer-ready woven raffia tote with playful tassel accents and cotton lining. Brings effortless bohemian charm to any beach day or brunch outing.', price: 6499, discountPrice: 4999, material: 'Raffia', stock: 30, isNew: true, isTrending: false, tags: 'woven,straw,summer,beach,bohemian', colorIndices: [1, 4, 10], sizes: ['Medium', 'Large'], imageCount: 3 },
      { name: 'ORZU Canvas Tote with Pockets', description: 'Lightweight, durable canvas tote with bold ORZU print and 8 exterior pockets. Machine washable – perfect for markets, gym, and errands.', price: 4499, discountPrice: 3499, material: 'Canvas', stock: 55, isNew: false, isTrending: false, tags: 'canvas,pockets,lightweight,casual,printed', colorIndices: [4, 10, 0], sizes: ['Medium', 'Large'], imageCount: 3 },
    ],
    'Clutches': [
      { name: 'ORZU Pearl-Embellished Clutch', description: 'Show-stopping clutch adorned with hand-sewn freshwater pearls on silk crepe. Magnetic flap closure, satin-lined interior with zip pocket and mirror. The ultimate wedding guest accessory.', price: 8499, discountPrice: 6999, material: 'Silk Crepe', stock: 15, isNew: true, isTrending: true, tags: 'pearl,embellished,wedding,evening,luxury', colorIndices: [10, 4], sizes: ['One Size'], imageCount: 4 },
      { name: 'ORZU Minimalist Envelope Clutch', description: 'Sleek envelope-style clutch with detachable wrist strap, magnetic closure, card slots, and a slim profile that fits your phone, keys, and lipstick.', price: 5499, discountPrice: null, material: 'Smooth Leather', stock: 22, isNew: false, isTrending: false, tags: 'minimalist,envelope,wristlet,everyday,evening', colorIndices: [0, 3, 8], sizes: ['One Size'], imageCount: 3 },
      { name: 'ORZU Metallic Fold-Over Clutch', description: 'Make an entrance with this metallic fold-over clutch. Reflective finish catches every light with a surprisingly spacious interior. Perfect for galas and parties.', price: 7499, discountPrice: 5999, material: 'Metallic Leather', stock: 10, isNew: true, isTrending: false, tags: 'metallic,fold-over,party,glamorous,gold', colorIndices: [6, 0], sizes: ['One Size'], imageCount: 3 },
    ],
    'Shoulder Bags': [
      { name: 'ORZU Saddle Shoulder Bag', description: 'Equestrian-inspired saddle-shaped bag with curved flap, signature turn-lock closure, and adjustable leather strap. Pebbled leather develops a beautiful patina over time.', price: 11999, discountPrice: 9499, material: 'Pebbled Leather', stock: 20, isNew: true, isTrending: true, tags: 'saddle,equestrian,classic,shoulder,adjustable', colorIndices: [1, 2, 0], sizes: ['Small', 'Medium'], imageCount: 4 },
      { name: 'ORZU Chain Strap Shoulder Bag', description: 'Bold chain-embellished shoulder bag that transitions from desk to dinner. Edgy, spacious, and fashion-forward.', price: 13999, discountPrice: null, material: 'Patent Leather', stock: 14, isNew: false, isTrending: true, tags: 'chain,shoulder,patent,edgy,versatile', colorIndices: [0, 2, 5], sizes: ['Medium'], imageCount: 3 },
      { name: 'ORZU Soft Leather Hobo Bag', description: 'Slouchy, crescent-shaped hobo bag in impossibly soft Nappa leather. Drapes beautifully over the shoulder with internal zip compartment and magnetic closure.', price: 9999, discountPrice: 7999, material: 'Nappa Leather', stock: 28, isNew: true, isTrending: false, tags: 'hobo,slouchy,soft,crescent,casual', colorIndices: [1, 9, 4], sizes: ['Medium', 'Large'], imageCount: 3 },
    ],
    'Crossbody Bags': [
      { name: 'ORZU Mini Crossbody Bag', description: 'Compact but mighty – fits phone, cards, and keys. Adjustable strap with hidden magnetic flap closure. Your go-to for hands-free convenience.', price: 5499, discountPrice: 4499, material: 'Smooth Leather', stock: 35, isNew: true, isTrending: true, tags: 'mini,crossbody,compact,adjustable,casual', colorIndices: [0, 1, 9, 10], sizes: ['Small'], imageCount: 3 },
      { name: 'ORZU Camera Crossbody Bag', description: 'Structured camera-style bag with multi-pocket exterior, padded interior, and weather-resistant finish. Designed for the modern explorer.', price: 7999, discountPrice: null, material: 'Nylon-Leather Trim', stock: 20, isNew: false, isTrending: true, tags: 'camera,multi-pocket,travel,structured,utility', colorIndices: [0, 5, 3], sizes: ['Medium'], imageCount: 3 },
    ],
    'Backpacks': [
      { name: 'ORZU Leather Backpack', description: 'Luxury meets utility in full-grain leather. Padded laptop compartment (fits 15.6"), organizer pockets, and trolley sleeve. The patina will tell your story.', price: 15999, discountPrice: 12999, material: 'Full-Grain Leather', stock: 15, isNew: true, isTrending: true, tags: 'leather,backpack,laptop,travel,premium', colorIndices: [0, 2, 1], sizes: ['Large'], imageCount: 4 },
      { name: 'ORZU Convertible Backpack', description: '3-in-1 design: wear as backpack, carry as tote, or sling crossbody. Water-resistant nylon with vegan leather accents. Perfect for commuting.', price: 8499, discountPrice: 6999, material: 'Nylon / Vegan Leather', stock: 25, isNew: true, isTrending: false, tags: 'convertible,backpack,tote,sling,commuter', colorIndices: [0, 3, 5], sizes: ['Medium'], imageCount: 3 },
    ],
    'Sling Bags': [
      { name: 'ORZU Crescent Sling Bag', description: 'Trend-forward crescent silhouette with smooth zip-around closure and adjustable nylon strap with quick-release buckle. Surprisingly roomy interior.', price: 4999, discountPrice: 3999, material: 'Vegan Leather', stock: 30, isNew: true, isTrending: true, tags: 'crescent,sling,festival,trendy,zip', colorIndices: [0, 8, 6], sizes: ['Small', 'Medium'], imageCount: 3 },
      { name: 'ORZU Utility Sling Pack', description: 'Tactical-inspired sling with MOLLE webbing, multiple zip compartments, and padded tablet sleeve. Asymmetric strap distributes weight evenly.', price: 6499, discountPrice: null, material: 'Polyester / Leather Trim', stock: 18, isNew: false, isTrending: false, tags: 'utility,tactical,sling,multi-pocket,tablet', colorIndices: [0, 5, 3], sizes: ['Medium'], imageCount: 3 },
    ],
    'Wallets & Accessories': [
      { name: 'ORZU Zip-Around Wallet', description: 'Spacious zip-around wallet with 12 card slots, two bill compartments, zip coin pocket, and ID window. Saffiano leather with gold-toned hardware.', price: 4499, discountPrice: 3499, material: 'Saffiano Leather', stock: 40, isNew: true, isTrending: true, tags: 'wallet,zip-around,cardholder,essential,leather', colorIndices: [0, 1, 9, 3], sizes: ['One Size'], imageCount: 3 },
      { name: 'ORZU Cardholder & Keychain Set', description: 'Sleek 4-slot cardholder with RFID-blocking lining, paired with matching detachable keychain. Comes in a gift box — perfect for gifting.', price: 2999, discountPrice: 2499, material: 'Grained Leather', stock: 50, isNew: true, isTrending: false, tags: 'cardholder,keychain,set,gift,rfid', colorIndices: [0, 2, 9, 1], sizes: ['One Size'], imageCount: 3 },
      { name: 'ORZU Compact Phone Pouch', description: 'Slim phone pouch that holds most smartphones with a card slot and detachable wrist strap. Available in metallic and pastel finishes.', price: 2499, discountPrice: null, material: 'Smooth Leather', stock: 60, isNew: false, isTrending: false, tags: 'phone,pouch,wristlet,compact,casual', colorIndices: [8, 9, 6], sizes: ['One Size'], imageCount: 3 },
    ],
  };
  return all[catName] || [];
}

// ── Main ──────────────────────────────────────────────────────────
async function seed() {
  console.log('🌱 ORZU Seed Script — Starting...\n');

  // ── Check if seed already applied (idempotent) ───────────────────
  const existing = await db.select({ id: schema.authUsers.id })
    .from(schema.authUsers)
    .where(eq(schema.authUsers.email, 'admin@orzu.com'))
    .limit(1);

  if (existing.length > 0) {
    console.log('✓ Seed already applied (admin user found). Skipping.\n');
    return;
  }

  // ── 1. Admin User ───────────────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash('Admin123!', 12);
  await db.insert(schema.authUsers).values({
    id: crypto.randomUUID(),
    name: 'ORZU Admin',
    email: 'admin@orzu.com',
    phone: '+92 300 111 2222',
    passwordHash: adminPasswordHash,
    role: 'admin',
  } satisfies schema.NewAuthUser);
  console.log('✅ Admin user created  →  admin@orzu.com / Admin123!');

  // ── 2. Categories ──────────────────────────────────────────────
  for (const cat of CATEGORIES) {
    await db.insert(schema.categories).values({
      name: cat.name,
      slug: slugify(cat.name),
      description: cat.description,
      sortOrder: cat.sortOrder,
    } satisfies schema.NewCategory);
  }
  console.log(`✅ ${CATEGORIES.length} categories created`);

  // ── 3. Products ─────────────────────────────────────────────────
  let totalProducts = 0;

  for (let ci = 0; ci < CATEGORIES.length; ci++) {
    const cat = CATEGORIES[ci];
    const catSlug = slugify(cat.name);
    const catId = ci + 1; // autoincrement starts at 1
    const products = productsForCategory(cat.name);

    for (const prod of products) {
      const prodSlug = slugify(prod.name);
      const sku = `ORZU-${catSlug.toUpperCase().slice(0, 4)}-${String(++totalProducts).padStart(3, '0')}`;

      const [insertedProduct] = await db.insert(schema.products).values({
        name: prod.name,
        slug: prodSlug,
        description: prod.description,
        sku,
        categoryId: catId,
        price: prod.price,
        discountPrice: prod.discountPrice,
        material: prod.material,
        stock: prod.stock,
        status: 'active',
        isNew: prod.isNew,
        isTrending: prod.isTrending,
        tags: prod.tags,
      } satisfies schema.NewProduct).returning();

      const productId = insertedProduct.id;

      // ── Product Images ──────────────────────────────────────────
      for (let i = 1; i <= prod.imageCount; i++) {
        const bgColor = COLORS[prod.colorIndices[0] % COLORS.length].hexCode.replace('#', '');
        const url = `https://placehold.co/600x750/${bgColor}/ffffff?text=${encodeURIComponent(prod.name.slice(0, 20))}`;
        await db.insert(schema.productImages).values({
          productId,
          url,
          alt: `${prod.name} – View ${i}`,
          sortOrder: i,
        } satisfies schema.NewProductImage);
      }

      // ── Product Colors ──────────────────────────────────────────
      for (const ci of prod.colorIndices) {
        const color = COLORS[ci % COLORS.length];
        await db.insert(schema.productColors).values({
          productId,
          name: color.name,
          hexCode: color.hexCode,
        } satisfies schema.NewProductColor);
      }

      // ── Product Sizes ───────────────────────────────────────────
      for (const size of prod.sizes) {
        await db.insert(schema.productSizes).values({
          productId,
          name: size,
        } satisfies schema.NewProductSize);
      }
    }
  }
  console.log(`✅ ${totalProducts} products created (with images, colors, sizes)`);

  // ── 4. Deals ────────────────────────────────────────────────────
  const now = new Date();
  const dayMillis = 86_400_000;

  // Flash Sale – ends in 3 days
  await db.insert(schema.deals).values({
    title: '48-Hour Flash Sale',
    description: 'Up to 35% off on selected handbags and clutches. Limited stock — grab yours before they\'re gone!',
    type: 'flash_sale',
    discountValue: 35,
    minPurchase: 5000,
    startDate: new Date(now.getTime() - dayMillis),
    endDate: new Date(now.getTime() + 3 * dayMillis),
    isActive: true,
  } satisfies schema.NewDeal);

  // Seasonal offer
  await db.insert(schema.deals).values({
    title: 'Summer Essentials – 20% Off Totes',
    description: 'Beat the heat with our breezy tote collection. Enjoy 20% off on all tote bags this season!',
    type: 'percentage',
    discountValue: 20,
    minPurchase: 3000,
    startDate: new Date(now.getTime() - 5 * dayMillis),
    endDate: new Date(now.getTime() + 25 * dayMillis),
    isActive: true,
  } satisfies schema.NewDeal);

  console.log('✅ 2 deals created');

  // ── 5. Sample analytics ─────────────────────────────────────────
  const pages = ['/', '/products', '/products/handbags', '/products/clutches', '/deals', '/cart'];
  for (let i = 0; i < 50; i++) {
    await db.insert(schema.pageVisits).values({
      path: pages[Math.floor(Math.random() * pages.length)],
      sessionId: `seed-session-${Math.floor(Math.random() * 20) + 1}`,
      timestamp: new Date(now.getTime() - Math.random() * 720 * 3_600_000),
    } satisfies schema.NewPageVisit);
  }
  console.log('✅ 50 sample page visits created (for analytics)');

  // ── 6. Newsletter subscriber ────────────────────────────────────
  await db.insert(schema.newsletterSubscribers).values({
    email: 'hello@orzu.com',
    isActive: true,
  } satisfies schema.NewNewsletterSubscriber);
  console.log('✅ 1 newsletter subscriber created');

  console.log('\n🎉 ORZU database seeded successfully!');
  console.log('   ─────────────────────────────────────');
  console.log('   Admin: admin@orzu.com / Admin123!');
  console.log(`   Products: ${totalProducts} across ${CATEGORIES.length} categories`);
}

seed()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(() => {
    client.close();
    process.exit(0);
  });
