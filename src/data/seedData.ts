import type { Drink, InventoryItem, Order, StockLog, Topping } from '../types';
import { getLocalDateKey } from '../utils/format';

export const PHOTO_PRESETS = [
  {
    label: 'Trà sữa đường đen',
    url: '/src/assets/images/milk_tea_classic_1798183268230.jpg',
  },
  {
    label: 'Trà sữa dâu kem cheese',
    url: '/src/assets/images/milk_tea_strawberry_1798183268067.jpg',
  },
  {
    label: 'Matcha latte kem sữa',
    url: '/src/assets/images/milk_tea_matcha_1798183269512.jpg',
  },
  {
    label: 'Trà sữa khoai môn',
    url: '/src/assets/images/milk_tea_taro_1798183270777.jpg',
  },
  {
    label: 'Trà đào cam sả',
    url: '/src/assets/images/tea_peach_orange_1798183271036.jpg',
  },
  {
    label: 'Ô long nướng kem mặn',
    url: '/src/assets/images/milk_tea_oolong_1798183270996.jpg',
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-oolong',
    sku: 'NL-001',
    name: 'Trà Ô long nướng',
    category: 'Trà & Bột',
    unit: 'g',
    quantity: 1450,
    minQuantity: 500,
    unitCost: 420,
    supplier: 'Nông trại Cầu Đất',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
  },
  {
    id: 'inv-black-tea',
    sku: 'NL-002',
    name: 'Hồng trà Assam',
    category: 'Trà & Bột',
    unit: 'g',
    quantity: 1800,
    minQuantity: 600,
    unitCost: 310,
    supplier: 'Trà Bảo Lộc',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
  },
  {
    id: 'inv-matcha',
    sku: 'NL-003',
    name: 'Bột Matcha Uji',
    category: 'Trà & Bột',
    unit: 'g',
    quantity: 180,
    minQuantity: 250,
    unitCost: 1450,
    supplier: 'KyoMatcha VN',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 10).toISOString(),
  },
  {
    id: 'inv-milk',
    sku: 'NL-004',
    name: 'Sữa tươi thanh trùng',
    category: 'Sữa & Kem',
    unit: 'ml',
    quantity: 8200,
    minQuantity: 3000,
    unitCost: 38,
    supplier: 'Đà Lạt Milk',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
  },
  {
    id: 'inv-creamer',
    sku: 'NL-005',
    name: 'Bột sữa béo thực vật',
    category: 'Sữa & Kem',
    unit: 'g',
    quantity: 2600,
    minQuantity: 1000,
    unitCost: 130,
    supplier: 'Nguyên liệu Mộc',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
  },
  {
    id: 'inv-cheese',
    sku: 'NL-006',
    name: 'Kem cheese tươi',
    category: 'Sữa & Kem',
    unit: 'g',
    quantity: 420,
    minQuantity: 500,
    unitCost: 260,
    supplier: 'Đà Lạt Milk',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  },
  {
    id: 'inv-pearl',
    sku: 'NL-007',
    name: 'Trân châu đen đường nâu',
    category: 'Topping & Mứt',
    unit: 'g',
    quantity: 2200,
    minQuantity: 800,
    unitCost: 95,
    supplier: 'Xưởng Bếp Mộc',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
  },
  {
    id: 'inv-strawberry',
    sku: 'NL-008',
    name: 'Mứt dâu tây tươi Đà Lạt',
    category: 'Topping & Mứt',
    unit: 'ml',
    quantity: 640,
    minQuantity: 700,
    unitCost: 185,
    supplier: 'Nông sản Xuân Hương',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
  },
  {
    id: 'inv-taro',
    sku: 'NL-009',
    name: 'Khoai môn nghiền tươi',
    category: 'Topping & Mứt',
    unit: 'g',
    quantity: 1200,
    minQuantity: 450,
    unitCost: 140,
    supplier: 'Xưởng Bếp Mộc',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 7).toISOString(),
  },
  {
    id: 'inv-peach',
    sku: 'NL-010',
    name: 'Đào ngâm & siro đào',
    category: 'Topping & Mứt',
    unit: 'ml',
    quantity: 1900,
    minQuantity: 600,
    unitCost: 120,
    supplier: 'Nguyên liệu Mộc',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 14).toISOString(),
  },
  {
    id: 'inv-brownsugar',
    sku: 'NL-011',
    name: 'Syrup đường nâu Hàn Quốc',
    category: 'Đường & Syrup',
    unit: 'ml',
    quantity: 1550,
    minQuantity: 500,
    unitCost: 115,
    supplier: 'Nguyên liệu Mộc',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 16).toISOString(),
  },
  {
    id: 'inv-cup',
    sku: 'BB-001',
    name: 'Ly nhựa PP in logo milk tea',
    category: 'Bao bì',
    unit: 'ly',
    quantity: 145,
    minQuantity: 180,
    unitCost: 1200,
    supplier: 'Bao bì An Lành',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
  },
  {
    id: 'inv-straw',
    sku: 'BB-002',
    name: 'Ống hút giấy trân châu',
    category: 'Bao bì',
    unit: 'cái',
    quantity: 420,
    minQuantity: 150,
    unitCost: 350,
    supplier: 'Bao bì An Lành',
    updatedAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
  },
];

export const INITIAL_TOPPINGS: Topping[] = [
  {
    id: 'top-pearl-black',
    name: 'Trân châu đen đường nâu',
    price: 8000,
    available: true,
    inventoryId: 'inv-pearl',
    inventoryAmount: 45,
  },
  {
    id: 'top-pearl-white',
    name: 'Trân châu trắng giòn',
    price: 8000,
    available: true,
  },
  {
    id: 'top-cheese-foam',
    name: 'Kem cheese mặn béo',
    price: 12000,
    available: true,
    inventoryId: 'inv-cheese',
    inventoryAmount: 35,
  },
  {
    id: 'top-pudding',
    name: 'Pudding trứng mềm',
    price: 10000,
    available: true,
  },
  {
    id: 'top-taro-paste',
    name: 'Khoai môn nghiền thêm',
    price: 12000,
    available: true,
    inventoryId: 'inv-taro',
    inventoryAmount: 50,
  },
  {
    id: 'top-peach-slice',
    name: 'Đào miếng ngâm giòn',
    price: 10000,
    available: true,
    inventoryId: 'inv-peach',
    inventoryAmount: 40,
  },
];

export const INITIAL_DRINKS: Drink[] = [
  {
    id: 'drk-brown-sugar',
    name: 'Sữa tươi trân châu đường nâu',
    category: 'Trà sữa',
    priceM: 42000,
    priceL: 49000,
    description: 'Sữa tươi thanh trùng béo dịu quyện sốt đường nâu nấu thủ công và trân châu dẻo mềm.',
    image: '/src/assets/images/milk_tea_classic_1798183268230.jpg',
    theme: { topColor: '#fbf3e8', midColor: '#d9b48c', bottomColor: '#4e2f1e', hasPearls: true },
    available: true,
    featured: true,
    recipe: [
      { inventoryId: 'inv-milk', amount: 180 },
      { inventoryId: 'inv-brownsugar', amount: 35 },
      { inventoryId: 'inv-pearl', amount: 60 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
  {
    id: 'drk-strawberry-cheese',
    name: 'Trà sữa dâu tây kem cheese',
    category: 'Kem cheese',
    priceM: 48000,
    priceL: 55000,
    description: 'Hồng trà thanh nhẹ hòa quyện mứt dâu tây Đà Lạt và lớp kem cheese mặn mịn.',
    image: '/src/assets/images/milk_tea_strawberry_1798183268067.jpg',
    theme: { topColor: '#fffdf8', midColor: '#f3cfd4', bottomColor: '#d6828e', hasFoam: true, hasFruit: true },
    available: true,
    featured: true,
    recipe: [
      { inventoryId: 'inv-black-tea', amount: 10 },
      { inventoryId: 'inv-strawberry', amount: 40 },
      { inventoryId: 'inv-milk', amount: 120 },
      { inventoryId: 'inv-cheese', amount: 40 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
  {
    id: 'drk-matcha-latte',
    name: 'Matcha latte kem sữa',
    category: 'Matcha & Sữa tươi',
    priceM: 49000,
    priceL: 56000,
    description: 'Bột matcha Uji đánh tay thơm dịu, kết hợp sữa tươi Đà Lạt và bọt kem mịn.',
    image: '/src/assets/images/milk_tea_matcha_1798183269512.jpg',
    theme: { topColor: '#c3d5ab', midColor: '#f7f2e8', bottomColor: '#638148', hasFoam: true },
    available: true,
    featured: true,
    recipe: [
      { inventoryId: 'inv-matcha', amount: 8 },
      { inventoryId: 'inv-milk', amount: 180 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
  {
    id: 'drk-taro-cream',
    name: 'Trà sữa khoai môn nghiền',
    category: 'Trà sữa',
    priceM: 45000,
    priceL: 52000,
    description: 'Khoai môn tươi nghiền tay bùi béo cùng nền sữa tươi và trà xanh nhài nhẹ nhàng.',
    image: '/src/assets/images/milk_tea_taro_1798183270777.jpg',
    theme: { topColor: '#f7f1f8', midColor: '#d9c4dc', bottomColor: '#9c7da4', hasPearls: false },
    available: true,
    featured: true,
    recipe: [
      { inventoryId: 'inv-taro', amount: 70 },
      { inventoryId: 'inv-milk', amount: 160 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
  {
    id: 'drk-peach-orange',
    name: 'Trà đào cam sả',
    category: 'Trà trái cây',
    priceM: 39000,
    priceL: 46000,
    description: 'Hồng trà ủ lạnh thơm mát cùng đào miếng giòn, cam vàng tươi và tinh dầu sả dịu.',
    image: '/src/assets/images/tea_peach_orange_1798183271036.jpg',
    theme: { topColor: '#fae5c0', midColor: '#e7ac62', bottomColor: '#b76c2e', hasFruit: true },
    available: true,
    featured: true,
    recipe: [
      { inventoryId: 'inv-black-tea', amount: 12 },
      { inventoryId: 'inv-peach', amount: 50 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
  {
    id: 'drk-oolong-cheese',
    name: 'Ô long nướng kem mặn',
    category: 'Kem cheese',
    priceM: 46000,
    priceL: 53000,
    description: 'Cốt trà Ô long nướng đậm vị rang mộc, phủ lớp kem sữa mặn béo ngậy tan trong miệng.',
    image: '/src/assets/images/milk_tea_oolong_1798183270996.jpg',
    theme: { topColor: '#fffaf0', midColor: '#9c6a44', bottomColor: '#5c341d', hasFoam: true },
    available: true,
    featured: true,
    recipe: [
      { inventoryId: 'inv-oolong', amount: 12 },
      { inventoryId: 'inv-cheese', amount: 45 },
      { inventoryId: 'inv-creamer', amount: 25 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
  {
    id: 'drk-classic-milk-tea',
    name: 'Hồng trà sữa truyền thống',
    category: 'Trà sữa',
    priceM: 35000,
    priceL: 42000,
    description: 'Hương vị hồng trà Assam đậm đà kết hợp bột sữa béo dịu cân bằng độ ngọt.',
    theme: { topColor: '#f6ebd8', midColor: '#d4ab82', bottomColor: '#8d5d3d', hasPearls: true },
    available: true,
    recipe: [
      { inventoryId: 'inv-black-tea', amount: 12 },
      { inventoryId: 'inv-creamer', amount: 35 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
  {
    id: 'drk-rose-oolong',
    name: 'Trà sữa hoa hồng pastel',
    category: 'Trà sữa',
    priceM: 44000,
    priceL: 51000,
    description: 'Ô long ủ cánh hồng thơm nhẹ, vị sữa mượt mà và sắc hồng phấn dịu mắt.',
    theme: { topColor: '#fff8f6', midColor: '#f4d3d4', bottomColor: '#c9888f', hasFoam: true },
    available: true,
    recipe: [
      { inventoryId: 'inv-oolong', amount: 10 },
      { inventoryId: 'inv-milk', amount: 150 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
  {
    id: 'drk-strawberry-tea',
    name: 'Lục trà dâu tươi thanh mát',
    category: 'Trà trái cây',
    priceM: 40000,
    priceL: 47000,
    description: 'Lục trà nhài thơm dịu lắc cùng sốt dâu tươi chua ngọt giải nhiệt buổi chiều.',
    theme: { topColor: '#fde8e9', midColor: '#e89ba3', bottomColor: '#c45b68', hasFruit: true },
    available: true,
    recipe: [
      { inventoryId: 'inv-black-tea', amount: 10 },
      { inventoryId: 'inv-strawberry', amount: 45 },
      { inventoryId: 'inv-cup', amount: 1 },
      { inventoryId: 'inv-straw', amount: 1 },
    ],
  },
];

// Helper to build deterministic, realistic orders spanning the last 14 days
export function generateSeedOrders(): Order[] {
  const customerNames = [
    'Minh Anh',
    'Khánh Linh',
    'Quốc Bảo',
    'Thảo Vy',
    'Gia Huy',
    'Ngọc Hân',
    'Tuấn Kiệt',
    'Phương Thảo',
    'Đức Anh',
    'Hoài Nam',
    'Bảo Trâm',
    'Anh Thư',
    'Khách vãng lai',
  ];

  const drinkPool = INITIAL_DRINKS;
  const toppingPool = INITIAL_TOPPINGS;
  const now = new Date();
  const orders: Order[] = [];
  let seq = 101;

  // Generate 13 past days (13 days ago -> 1 day ago) + today
  for (let daysAgo = 13; daysAgo >= 0; daysAgo--) {
    const dayDate = new Date(now);
    dayDate.setDate(now.getDate() - daysAgo);
    const dateKey = getLocalDateKey(dayDate);

    // Vary orders per day: weekends slightly busier
    const isWeekend = dayDate.getDay() === 0 || dayDate.getDay() === 6;
    const baseCount = daysAgo === 0 ? 7 : isWeekend ? 10 : 7;
    const count = baseCount + ((daysAgo * 3 + 1) % 3);

    for (let i = 0; i < count; i++) {
      const seed = daysAgo * 31 + i * 7;
      const hour = daysAgo === 0 ? Math.max(8, Math.min(20, 8 + i * 2)) : 8 + ((seed * 3) % 13);
      const minute = (seed * 11) % 60;
      const created = new Date(dayDate);
      created.setHours(hour, minute, 0, 0);

      // Build 1 to 3 items per order
      const itemCount = 1 + (seed % 3 === 0 ? 2 : seed % 2 === 0 ? 1 : 0);
      const items = [];
      let subtotal = 0;

      for (let j = 0; j < itemCount; j++) {
        const dIdx = (seed + j * 5) % drinkPool.length;
        const drink = drinkPool[dIdx];
        const size: 'M' | 'L' = (seed + j) % 3 === 0 ? 'L' : 'M';
        const basePrice = size === 'L' ? drink.priceL : drink.priceM;
        const chosenToppings =
          (seed + j) % 2 === 0
            ? [
                {
                  id: toppingPool[(seed + j) % toppingPool.length].id,
                  name: toppingPool[(seed + j) % toppingPool.length].name,
                  price: toppingPool[(seed + j) % toppingPool.length].price,
                },
              ]
            : [];
        const topTotal = chosenToppings.reduce((s, t) => s + t.price, 0);
        const unitPrice = basePrice + topTotal;
        const qty = (seed + j) % 5 === 0 ? 2 : 1;
        subtotal += unitPrice * qty;

        items.push({
          cartId: `seed-item-${seq}-${j}`,
          drinkId: drink.id,
          drinkName: drink.name,
          size,
          sugar: (['30%', '50%', '70%', '100%'] as const)[(seed + j) % 4],
          ice: (['50%', '100%'] as const)[(seed + j) % 2],
          toppings: chosenToppings,
          quantity: qty,
          unitPrice,
          note: '',
        });
      }

      const discountPercent = seed % 9 === 0 ? 10 : 0;
      const discountAmount = Math.round((subtotal * discountPercent) / 100);
      const total = subtotal - discountAmount;
      const paymentMethod: 'cash' | 'transfer' = seed % 5 < 3 ? 'transfer' : 'cash';
      const orderType: 'dine_in' | 'takeaway' | 'delivery' =
        seed % 3 === 0 ? 'dine_in' : seed % 3 === 1 ? 'takeaway' : 'delivery';

      let status: Order['status'] = 'completed';
      if (daysAgo === 0) {
        if (i === count - 1) status = 'pending';
        else if (i === count - 2) status = 'preparing';
        else status = 'completed';
      } else if (seed % 17 === 0) {
        status = 'cancelled';
      }

      const code = `MT-${String(seq).padStart(4, '0')}`;
      seq++;

      orders.push({
        id: `ord-${seq}-${daysAgo}-${i}`,
        code,
        createdAt: created.toISOString(),
        dateKey,
        customerName: customerNames[seed % customerNames.length],
        orderType,
        tableOrPhone:
          orderType === 'dine_in'
            ? `Bàn ${(seed % 8) + 1}`
            : orderType === 'delivery'
            ? `09${String(12345678 + seed * 113).slice(0, 8)}`
            : 'Mang về',
        items,
        subtotal,
        discountPercent,
        discountAmount,
        total,
        paymentMethod,
        status,
        note: discountPercent > 0 ? 'Ưu đãi khách quen 10%' : '',
        inventoryDeducted: true,
      });
    }
  }

  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const INITIAL_STOCK_LOGS: StockLog[] = [
  {
    id: 'log-1',
    inventoryId: 'inv-milk',
    itemName: 'Sữa tươi thanh trùng',
    unit: 'ml',
    type: 'in',
    amount: 5000,
    balanceAfter: 8200,
    reason: 'Nhập hàng định kỳ sáng từ Đà Lạt Milk',
    createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
  },
  {
    id: 'log-2',
    inventoryId: 'inv-pearl',
    itemName: 'Trân châu đen đường nâu',
    unit: 'g',
    type: 'in',
    amount: 1000,
    balanceAfter: 2200,
    reason: 'Bổ sung mẻ trân châu mới',
    createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
  },
  {
    id: 'log-3',
    inventoryId: 'inv-cheese',
    itemName: 'Kem cheese tươi',
    unit: 'g',
    type: 'out',
    amount: 180,
    balanceAfter: 420,
    reason: 'Pha chế ca sáng & thử nghiệm mẻ kem mới',
    createdAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
  },
  {
    id: 'log-4',
    inventoryId: 'inv-cup',
    itemName: 'Ly nhựa PP in logo milk tea',
    unit: 'ly',
    type: 'sale',
    amount: 35,
    balanceAfter: 145,
    reason: 'Trừ kho tự động theo đơn hàng trong ngày',
    createdAt: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
  },
];
