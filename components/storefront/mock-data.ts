/**
 * @deprecated Use real database queries via services/product-service.ts and
 *             lib/repositories/ instead. Kept temporarily for components that
 *             haven't been migrated yet (wishlist, admin products, product detail).
 *
 * Mock product data for storefront pages.
 */

export interface MockProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice: number | null;
  material: string;
  stock: number;
  isNew: boolean;
  isTrending: boolean;
  category: string;
  categorySlug: string;
  tags: string;
  image: string;
  images: string[];
  colors: { name: string; hexCode: string }[];
  sizes: string[];
  sku: string;
}

export const MOCK_PRODUCTS: MockProduct[] = [
  {
    id: 1,
    name: 'Elena Leather Handbag',
    slug: 'elena-leather-handbag',
    description:
      'The Elena handbag is crafted from premium Italian leather with gold-toned hardware. Features a spacious interior with multiple compartments, a detachable shoulder strap, and a protective dust bag. Perfect for both day and evening wear.',
    price: 5800,
    discountPrice: 4500,
    material: 'Italian Leather',
    stock: 15,
    isNew: true,
    isTrending: true,
    category: 'Handbags',
    categorySlug: 'handbags',
    tags: 'leather,premium,new',
    image: 'https://placehold.co/600x750/1a1a1a/ffffff?text=Elena%20Leather%20Handbag',
    images: ['https://placehold.co/600x750/1a1a1a/ffffff?text=Elena%20Leather%20Handbag', 'https://placehold.co/600x750/1a1a1a/ffffff?text=Elena%20Leather%20Handbag', 'https://placehold.co/600x750/1a1a1a/ffffff?text=Elena%20Leather%20Handbag'],
    colors: [
      { name: 'Black', hexCode: '#1a1a1a' },
      { name: 'Tan', hexCode: '#d4a574' },
      { name: 'Burgundy', hexCode: '#800020' },
    ],
    sizes: ['Medium', 'Large'],
    sku: 'ORZ-HB-001',
  },
  {
    id: 2,
    name: 'Aria Tote Bag',
    slug: 'aria-tote-bag',
    description:
      'A spacious tote bag designed for the modern woman on the go. Made from durable canvas with genuine leather trims. Features a magnetic snap closure, interior zip pocket, and reinforced bottom for extra stability.',
    price: 3200,
    discountPrice: null,
    material: 'Canvas & Leather',
    stock: 28,
    isNew: false,
    isTrending: true,
    category: 'Tote Bags',
    categorySlug: 'tote-bags',
    tags: 'canvas,tote,everyday',
    image: 'https://placehold.co/600x750/d4a574/ffffff?text=Aria%20Tote%20Bag',
    images: ['https://placehold.co/600x750/d4a574/ffffff?text=Aria%20Tote%20Bag', 'https://placehold.co/600x750/d4a574/ffffff?text=Aria%20Tote%20Bag'],
    colors: [
      { name: 'Navy', hexCode: '#0a2342' },
      { name: 'Cream', hexCode: '#f5f0e1' },
      { name: 'Olive', hexCode: '#556b2f' },
    ],
    sizes: ['One Size'],
    sku: 'ORZ-TB-002',
  },
  {
    id: 3,
    name: 'Sofia Mini Clutch',
    slug: 'sofia-mini-clutch',
    description:
      'An elegant mini clutch perfect for evening occasions. Features a crystal-embellished clasp, satin lining, and a removable chain strap. Fits your phone, lipstick, and cards.',
    price: 2500,
    discountPrice: 1800,
    material: 'Satin & Crystal',
    stock: 10,
    isNew: true,
    isTrending: false,
    category: 'Clutches',
    categorySlug: 'clutches',
    tags: 'evening,mini,clutch',
    image: 'https://placehold.co/600x750/800020/ffffff?text=Sofia%20Mini%20Clutch',
    images: ['https://placehold.co/600x750/800020/ffffff?text=Sofia%20Mini%20Clutch', 'https://placehold.co/600x750/800020/ffffff?text=Sofia%20Mini%20Clutch', 'https://placehold.co/600x750/800020/ffffff?text=Sofia%20Mini%20Clutch'],
    colors: [
      { name: 'Rose Gold', hexCode: '#b76e79' },
      { name: 'Silver', hexCode: '#c0c0c0' },
      { name: 'Black', hexCode: '#1a1a1a' },
    ],
    sizes: ['One Size'],
    sku: 'ORZ-CL-003',
  },
  {
    id: 4,
    name: 'Luna Crossbody Bag',
    slug: 'luna-crossbody-bag',
    description:
      'A compact crossbody bag with an adjustable strap for hands-free convenience. Features a flap-over magnetic closure, multiple card slots, and a back zip pocket for your phone.',
    price: 2800,
    discountPrice: null,
    material: 'Genuine Leather',
    stock: 22,
    isNew: false,
    isTrending: true,
    category: 'Crossbody Bags',
    categorySlug: 'crossbody-bags',
    tags: 'crossbody,leather,compact',
    image: 'https://placehold.co/600x750/0a2342/ffffff?text=Luna%20Crossbody%20Bag',
    images: ['https://placehold.co/600x750/0a2342/ffffff?text=Luna%20Crossbody%20Bag', 'https://placehold.co/600x750/0a2342/ffffff?text=Luna%20Crossbody%20Bag', 'https://placehold.co/600x750/0a2342/ffffff?text=Luna%20Crossbody%20Bag'],
    colors: [
      { name: 'Brown', hexCode: '#8b4513' },
      { name: 'Black', hexCode: '#1a1a1a' },
      { name: 'Red', hexCode: '#b22222' },
    ],
    sizes: ['One Size'],
    sku: 'ORZ-CB-004',
  },
  {
    id: 5,
    name: 'Zara Shoulder Bag',
    slug: 'zara-shoulder-bag',
    description:
      'A chic shoulder bag with a distinctive knot detail on the front strap. Made from pebble-textured leather with gold-toned hardware. Features a roomy interior with zip divider.',
    price: 4200,
    discountPrice: 3500,
    material: 'Pebble Leather',
    stock: 18,
    isNew: true,
    isTrending: false,
    category: 'Shoulder Bags',
    categorySlug: 'shoulder-bags',
    tags: 'shoulder,leather,chic',
    image: 'https://placehold.co/600x750/c19a6b/ffffff?text=Zara%20Shoulder%20Bag',
    images: ['https://placehold.co/600x750/c19a6b/ffffff?text=Zara%20Shoulder%20Bag', 'https://placehold.co/600x750/c19a6b/ffffff?text=Zara%20Shoulder%20Bag'],
    colors: [
      { name: 'Camel', hexCode: '#c19a6b' },
      { name: 'White', hexCode: '#fafafa' },
      { name: 'Black', hexCode: '#1a1a1a' },
    ],
    sizes: ['Medium'],
    sku: 'ORZ-SB-005',
  },
  {
    id: 6,
    name: 'Nova Backpack',
    slug: 'nova-backpack',
    description:
      'A stylish yet functional backpack with padded laptop compartment, front organizer pockets, and adjustable padded shoulder straps. Made from water-resistant nylon.',
    price: 3800,
    discountPrice: null,
    material: 'Water-resistant Nylon',
    stock: 30,
    isNew: false,
    isTrending: false,
    category: 'Backpacks',
    categorySlug: 'backpacks',
    tags: 'backpack,nylon,laptop',
    image: 'https://placehold.co/600x750/556b2f/ffffff?text=Nova%20Backpack',
    images: ['https://placehold.co/600x750/556b2f/ffffff?text=Nova%20Backpack', 'https://placehold.co/600x750/556b2f/ffffff?text=Nova%20Backpack'],
    colors: [
      { name: 'Grey', hexCode: '#808080' },
      { name: 'Navy', hexCode: '#0a2342' },
      { name: 'Dusty Rose', hexCode: '#c08081' },
    ],
    sizes: ['One Size'],
    sku: 'ORZ-BP-006',
  },
  {
    id: 7,
    name: 'Raya Sling Bag',
    slug: 'raya-sling-bag',
    description:
      'A trendy sling bag with a curved silhouette and adjustable strap. Features a top zip closure, interior slip pocket, and lightweight construction for all-day comfort.',
    price: 1800,
    discountPrice: 1400,
    material: 'PU Leather',
    stock: 5,
    isNew: false,
    isTrending: true,
    category: 'Sling Bags',
    categorySlug: 'sling-bags',
    tags: 'sling,trendy,lightweight',
    image: 'https://placehold.co/600x750/b76e79/ffffff?text=Raya%20Sling%20Bag',
    images: ['https://placehold.co/600x750/b76e79/ffffff?text=Raya%20Sling%20Bag', 'https://placehold.co/600x750/b76e79/ffffff?text=Raya%20Sling%20Bag'],
    colors: [
      { name: 'Pink', hexCode: '#ffb6c1' },
      { name: 'Lavender', hexCode: '#e6e6fa' },
      { name: 'Black', hexCode: '#1a1a1a' },
    ],
    sizes: ['One Size'],
    sku: 'ORZ-SL-007',
  },
  {
    id: 8,
    name: 'Mira Card Holder Wallet',
    slug: 'mira-card-holder-wallet',
    description:
      'A sleek card holder wallet with 6 card slots, a clear ID window, and a zip coin pocket. Made from RFID-blocking material for security. Slim design fits in any bag.',
    price: 1200,
    discountPrice: null,
    material: 'RFID-blocking Leather',
    stock: 45,
    isNew: true,
    isTrending: false,
    category: 'Wallets & Accessories',
    categorySlug: 'wallets',
    tags: 'wallet,leather,rfid,mini',
    image: 'https://placehold.co/600x750/c08081/ffffff?text=Mira%20Card%20Holder%20Walle',
    images: ['https://placehold.co/600x750/c08081/ffffff?text=Mira%20Card%20Holder%20Walle', 'https://placehold.co/600x750/c08081/ffffff?text=Mira%20Card%20Holder%20Walle'],
    colors: [
      { name: 'Tan', hexCode: '#d4a574' },
      { name: 'Black', hexCode: '#1a1a1a' },
      { name: 'Teal', hexCode: '#008080' },
    ],
    sizes: ['One Size'],
    sku: 'ORZ-WA-008',
  },
  {
    id: 9,
    name: 'Iris Structured Handbag',
    slug: 'iris-structured-handbag',
    description:
      'A structured handbag with a timeless silhouette. Features a top handle, detachable shoulder strap, and a signature lock closure. The interior includes a zip compartment and two slip pockets.',
    price: 6500,
    discountPrice: null,
    material: 'Saffiano Leather',
    stock: 8,
    isNew: false,
    isTrending: false,
    category: 'Handbags',
    categorySlug: 'handbags',
    tags: 'handbag,saffiano,structured',
    image: 'https://placehold.co/600x750/1a1a1a/ffffff?text=Iris%20Structured%20Handba',
    images: ['https://placehold.co/600x750/1a1a1a/ffffff?text=Iris%20Structured%20Handba', 'https://placehold.co/600x750/1a1a1a/ffffff?text=Iris%20Structured%20Handba', 'https://placehold.co/600x750/1a1a1a/ffffff?text=Iris%20Structured%20Handba'],
    colors: [
      { name: 'Red', hexCode: '#b22222' },
      { name: 'Navy', hexCode: '#0a2342' },
      { name: 'Blush', hexCode: '#de5d83' },
    ],
    sizes: ['Medium', 'Large'],
    sku: 'ORZ-HB-009',
  },
  {
    id: 10,
    name: 'Vera Large Tote',
    slug: 'vera-large-tote',
    description:
      'An extra-large tote bag with reinforced stitching and metal feet for durability. Features a magnetic closure, interior laptop sleeve, and multiple organizer pockets. Perfect for work or travel.',
    price: 4500,
    discountPrice: 3800,
    material: 'Vegan Leather',
    stock: 12,
    isNew: false,
    isTrending: false,
    category: 'Tote Bags',
    categorySlug: 'tote-bags',
    tags: 'tote,large,vegan,work',
    image: 'https://placehold.co/600x750/8b4513/ffffff?text=Vera%20Large%20Tote',
    images: ['https://placehold.co/600x750/8b4513/ffffff?text=Vera%20Large%20Tote', 'https://placehold.co/600x750/8b4513/ffffff?text=Vera%20Large%20Tote', 'https://placehold.co/600x750/8b4513/ffffff?text=Vera%20Large%20Tote'],
    colors: [
      { name: 'Black', hexCode: '#1a1a1a' },
      { name: 'Taupe', hexCode: '#483c32' },
    ],
    sizes: ['Large'],
    sku: 'ORZ-TB-010',
  },
  {
    id: 11,
    name: 'Celeste Evening Clutch',
    slug: 'celeste-evening-clutch',
    description:
      'A glamorous evening clutch with metallic finish and a decorative chain strap. The magnetic flap opens to a satin-lined interior with a mirror and card slots.',
    price: 3500,
    discountPrice: null,
    material: 'Metallic Leather',
    stock: 7,
    isNew: true,
    isTrending: false,
    category: 'Clutches',
    categorySlug: 'clutches',
    tags: 'evening,clutch,metallic',
    image: 'https://placehold.co/600x750/ffd700/ffffff?text=Celeste%20Evening%20Clutch',
    images: ['https://placehold.co/600x750/ffd700/ffffff?text=Celeste%20Evening%20Clutch', 'https://placehold.co/600x750/ffd700/ffffff?text=Celeste%20Evening%20Clutch', 'https://placehold.co/600x750/ffd700/ffffff?text=Celeste%20Evening%20Clutch'],
    colors: [
      { name: 'Gold', hexCode: '#ffd700' },
      { name: 'Silver', hexCode: '#c0c0c0' },
    ],
    sizes: ['One Size'],
    sku: 'ORZ-CL-011',
  },
  {
    id: 12,
    name: 'Daisy Crossbody Phone Bag',
    slug: 'daisy-crossbody-phone-bag',
    description:
      'A tiny crossbody bag designed to hold your phone, cards, and keys. Features a front fla\'p with magnetic closure, adjustable strap, and contrast stitching.',
    price: 1500,
    discountPrice: null,
    material: 'Grained Leather',
    stock: 35,
    isNew: false,
    isTrending: true,
    category: 'Crossbody Bags',
    categorySlug: 'crossbody-bags',
    tags: 'crossbody,mini,phone',
    image: 'https://placehold.co/600x750/de5d83/ffffff?text=Daisy%20Crossbody%20Phone%20',
    images: ['https://placehold.co/600x750/de5d83/ffffff?text=Daisy%20Crossbody%20Phone%20', 'https://placehold.co/600x750/de5d83/ffffff?text=Daisy%20Crossbody%20Phone%20'],
    colors: [
      { name: 'Yellow', hexCode: '#ffd700' },
      { name: 'White', hexCode: '#fafafa' },
      { name: 'Green', hexCode: '#2e8b57' },
    ],
    sizes: ['One Size'],
    sku: 'ORZ-CB-012',
  },
];

export const MOCK_CATEGORIES = [
  { name: 'All Products', slug: '', count: 12 },
  { name: 'Handbags', slug: 'handbags', count: 2 },
  { name: 'Tote Bags', slug: 'tote-bags', count: 2 },
  { name: 'Clutches', slug: 'clutches', count: 2 },
  { name: 'Shoulder Bags', slug: 'shoulder-bags', count: 1 },
  { name: 'Crossbody Bags', slug: 'crossbody-bags', count: 2 },
  { name: 'Backpacks', slug: 'backpacks', count: 1 },
  { name: 'Sling Bags', slug: 'sling-bags', count: 1 },
  { name: 'Wallets & Accessories', slug: 'wallets', count: 1 },
];

export const MOCK_COLORS = [
  { name: 'Black', hexCode: '#1a1a1a', slug: 'black' },
  { name: 'Brown', hexCode: '#8b4513', slug: 'brown' },
  { name: 'Navy', hexCode: '#0a2342', slug: 'navy' },
  { name: 'Red', hexCode: '#b22222', slug: 'red' },
  { name: 'Tan', hexCode: '#d4a574', slug: 'tan' },
  { name: 'White', hexCode: '#fafafa', slug: 'white' },
  { name: 'Pink', hexCode: '#ffb6c1', slug: 'pink' },
  { name: 'Gold', hexCode: '#ffd700', slug: 'gold' },
];

export const MOCK_SIZES = ['One Size', 'Small', 'Medium', 'Large'];
