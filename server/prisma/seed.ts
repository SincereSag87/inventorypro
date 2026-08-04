import { PrismaClient } from '@prisma/client'
import { splitStock } from '../src/lib/inventory.js'

const prisma = new PrismaClient()

const productsSeed = [
  { sku: 'ELE-1042', name: 'Wireless Barcode Scanner', category: 'Electronics', price: 89.99, initialStock: 142, supplier: 'Globex Supply Co.' },
  { sku: 'ELE-1088', name: '10" Rugged Tablet', category: 'Electronics', price: 349.0, initialStock: 18, supplier: 'Vertex Wholesale' },
  { sku: 'ELE-1103', name: 'Thermal Label Printer', category: 'Electronics', price: 219.5, initialStock: 0, supplier: 'Globex Supply Co.' },
  { sku: 'ELE-1157', name: 'USB-C Dock Station', category: 'Electronics', price: 64.0, initialStock: 76, supplier: 'Northwind Traders' },
  { sku: 'HRD-2011', name: 'Steel Shelving Unit', category: 'Hardware', price: 128.0, initialStock: 54, supplier: 'Acme Distribution' },
  { sku: 'HRD-2049', name: 'Pallet Jack, 5000 lb', category: 'Hardware', price: 410.0, initialStock: 9, supplier: 'Acme Distribution' },
  { sku: 'HRD-2076', name: 'Heavy-Duty Zip Ties (500ct)', category: 'Hardware', price: 14.25, initialStock: 320, supplier: 'Initech Logistics' },
  { sku: 'HRD-2098', name: 'Cordless Impact Driver', category: 'Hardware', price: 95.0, initialStock: 23, supplier: 'Vertex Wholesale' },
  { sku: 'OFF-3015', name: 'Ergonomic Office Chair', category: 'Office', price: 179.99, initialStock: 41, supplier: 'Northwind Traders' },
  { sku: 'OFF-3042', name: 'Standing Desk Converter', category: 'Office', price: 145.0, initialStock: 12, supplier: 'Northwind Traders' },
  { sku: 'OFF-3061', name: 'A4 Copy Paper (10 reams)', category: 'Office', price: 38.5, initialStock: 210, supplier: 'Initech Logistics' },
  { sku: 'OFF-3084', name: 'Wireless Presenter Remote', category: 'Office', price: 22.0, initialStock: 0, supplier: 'Vertex Wholesale' },
  { sku: 'PKG-4021', name: 'Corrugated Shipping Boxes (M)', category: 'Packaging', price: 0.85, initialStock: 4200, supplier: 'Initech Logistics' },
  { sku: 'PKG-4033', name: 'Stretch Wrap Film', category: 'Packaging', price: 19.99, initialStock: 88, supplier: 'Acme Distribution' },
  { sku: 'PKG-4058', name: 'Bubble Mailers (100ct)', category: 'Packaging', price: 24.5, initialStock: 19, supplier: 'Initech Logistics' },
  { sku: 'PKG-4072', name: 'Fragile Warning Labels', category: 'Packaging', price: 6.75, initialStock: 540, supplier: 'Globex Supply Co.' },
  { sku: 'APP-5010', name: 'Hi-Vis Safety Vest', category: 'Apparel', price: 16.0, initialStock: 96, supplier: 'Vertex Wholesale' },
  { sku: 'APP-5027', name: 'Steel-Toe Work Boots', category: 'Apparel', price: 88.0, initialStock: 14, supplier: 'Northwind Traders' },
  { sku: 'APP-5044', name: 'Insulated Work Gloves', category: 'Apparel', price: 21.5, initialStock: 63, supplier: 'Acme Distribution' },
  { sku: 'APP-5059', name: 'Company Polo Shirt', category: 'Apparel', price: 27.0, initialStock: 0, supplier: 'Northwind Traders' },
  { sku: 'PER-6008', name: 'Bottled Water (24-pack)', category: 'Perishables', price: 8.99, initialStock: 132, supplier: 'Globex Supply Co.' },
  { sku: 'PER-6015', name: 'Break Room Coffee (5 lb)', category: 'Perishables', price: 34.0, initialStock: 22, supplier: 'Initech Logistics' },
  { sku: 'PER-6029', name: 'Snack Assortment Box', category: 'Perishables', price: 29.5, initialStock: 8, supplier: 'Globex Supply Co.' },
  { sku: 'PER-6037', name: 'First Aid Refill Kit', category: 'Perishables', price: 41.25, initialStock: 47, supplier: 'Acme Distribution' },
]

const warehousesSeed = [
  { name: 'Main Distribution Center', shortName: 'Main', location: 'Columbus, OH', manager: 'Derek Holloway', capacity: 5200, status: 'active' },
  { name: 'East Coast DC', shortName: 'East', location: 'Newark, NJ', manager: 'Priya Nair', capacity: 2200, status: 'active' },
  { name: 'West Coast DC', shortName: 'West', location: 'Reno, NV', manager: 'Owen Castellano', capacity: 1250, status: 'active' },
  { name: 'Central Fulfillment Hub', shortName: 'Central', location: 'Austin, TX', manager: 'Unassigned', capacity: 3000, status: 'pending' },
]

const customersSeed = [
  { name: 'Harborview Retail Group', email: 'purchasing@harborviewretail.com', phone: '(555) 128-6640', location: 'Tacoma, WA', segment: 'Retail', status: 'active', totalOrders: 142, lifetimeValue: 218400 },
  { name: 'Bramwell & Sons Hardware', email: 'orders@bramwellhardware.com', phone: '(555) 774-2210', location: 'Louisville, KY', segment: 'Wholesale', status: 'active', totalOrders: 96, lifetimeValue: 341200 },
  { name: 'Nova Office Supply Co.', email: 'accounts@novaofficesupply.com', phone: '(555) 390-5581', location: 'Raleigh, NC', segment: 'Retail', status: 'active', totalOrders: 58, lifetimeValue: 76300 },
  { name: 'Cascade Outdoor Outfitters', email: 'buying@cascadeoutdoor.com', phone: '(555) 902-1147', location: 'Boise, ID', segment: 'Retail', status: 'prospect', totalOrders: 3, lifetimeValue: 4200 },
  { name: 'Metro Builders Supply', email: 'procurement@metrobuilders.com', phone: '(555) 664-3390', location: 'Phoenix, AZ', segment: 'Wholesale', status: 'active', totalOrders: 210, lifetimeValue: 512800 },
  { name: 'QuickCart Online', email: 'ops@quickcartonline.com', phone: '(555) 517-2298', location: 'Remote', segment: 'Online', status: 'active', totalOrders: 384, lifetimeValue: 129600 },
  { name: 'Fieldstone Marketplace', email: 'vendors@fieldstonemkt.com', phone: '(555) 823-0064', location: 'Remote', segment: 'Online', status: 'prospect', totalOrders: 0, lifetimeValue: 0 },
  { name: 'Union Depot Wholesale', email: 'ap@uniondepot.com', phone: '(555) 441-7723', location: 'St. Louis, MO', segment: 'Wholesale', status: 'inactive', totalOrders: 47, lifetimeValue: 98700 },
  { name: 'Willow Creek General Store', email: 'owner@willowcreekgeneral.com', phone: '(555) 205-9938', location: 'Bend, OR', segment: 'Retail', status: 'inactive', totalOrders: 21, lifetimeValue: 15800 },
]

const suppliersSeed = [
  { name: 'Acme Distribution', contactName: 'Diane Foster', email: 'diane.foster@acmedist.com', phone: '(555) 201-4488', category: 'Hardware', location: 'Columbus, OH', status: 'active' },
  { name: 'Northwind Traders', contactName: 'Marcus Webb', email: 'marcus.webb@northwindtraders.com', phone: '(555) 330-1197', category: 'Office', location: 'Portland, OR', status: 'active' },
  { name: 'Globex Supply Co.', contactName: 'Priya Anand', email: 'priya.anand@globexsupply.com', phone: '(555) 442-7765', category: 'Electronics', location: 'Austin, TX', status: 'active' },
  { name: 'Initech Logistics', contactName: 'Sam Reyes', email: 'sam.reyes@initechlogistics.com', phone: '(555) 118-9902', category: 'Packaging', location: 'Newark, NJ', status: 'active' },
  { name: 'Vertex Wholesale', contactName: 'Lena Ortiz', email: 'lena.ortiz@vertexwholesale.com', phone: '(555) 675-3320', category: 'Apparel', location: 'Denver, CO', status: 'pending' },
  { name: 'Sterling Import Partners', contactName: 'Grace Kim', email: 'grace.kim@sterlingimport.com', phone: '(555) 809-2214', category: 'Electronics', location: 'Seattle, WA', status: 'pending' },
  { name: 'Harborline Freight Co.', contactName: 'Tom Baptiste', email: 'tom.baptiste@harborlinefreight.com', phone: '(555) 566-0043', category: 'Packaging', location: 'Savannah, GA', status: 'inactive' },
  { name: 'Bluepeak Industrial', contactName: 'Renee Castillo', email: 'renee.castillo@bluepeakind.com', phone: '(555) 291-6678', category: 'Hardware', location: 'Salt Lake City, UT', status: 'inactive' },
]

const teamSeed = [
  { name: 'Raymond Wannamaker', email: 'raymond@inventorypro.com', role: 'Admin', status: 'active' },
  { name: 'Derek Holloway', email: 'derek.holloway@inventorypro.com', role: 'Manager', status: 'active' },
  { name: 'Priya Nair', email: 'priya.nair@inventorypro.com', role: 'Manager', status: 'active' },
  { name: 'Owen Castellano', email: 'owen.castellano@inventorypro.com', role: 'Staff', status: 'active' },
  { name: 'Sofia Marchetti', email: 'sofia.marchetti@inventorypro.com', role: 'Staff', status: 'invited' },
  { name: 'Jamal Peterson', email: 'jamal.peterson@inventorypro.com', role: 'Staff', status: 'suspended' },
]

// [customer index, status, orderDate, [productIndex, quantity][]]
const ordersSeed: [number, string, string, [number, number][]][] = [
  [0, 'delivered', '2026-07-10', [[8, 4], [10, 10]]],
  [5, 'shipped', '2026-07-14', [[0, 20]]],
  [1, 'processing', '2026-07-18', [[5, 2], [7, 5]]],
  [4, 'delivered', '2026-07-20', [[4, 15]]],
  [2, 'pending', '2026-07-22', [[9, 6], [11, 12]]],
  [7, 'cancelled', '2026-07-23', [[12, 500]]],
  [5, 'shipped', '2026-07-26', [[3, 30], [2, 8]]],
  [8, 'delivered', '2026-07-27', [[20, 40], [22, 10]]],
  [3, 'pending', '2026-07-29', [[16, 25], [17, 10]]],
  [0, 'processing', '2026-07-31', [[18, 18]]],
  [1, 'shipped', '2026-08-01', [[6, 40], [13, 20]]],
  [5, 'pending', '2026-08-03', [[1, 5]]],
]

async function main() {
  console.log('Clearing existing data...')
  await prisma.orderLineItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.stockRecord.deleteMany()
  await prisma.product.deleteMany()
  await prisma.warehouse.deleteMany()
  await prisma.customer.deleteMany()
  await prisma.supplier.deleteMany()
  await prisma.teamMember.deleteMany()

  console.log('Seeding products...')
  const products = []
  for (const p of productsSeed) {
    const product = await prisma.product.create({
      data: { sku: p.sku, name: p.name, category: p.category, price: p.price, supplier: p.supplier },
    })
    products.push({ ...product, initialStock: p.initialStock })
  }

  console.log('Seeding warehouses...')
  const warehouses = []
  for (const w of warehousesSeed) {
    warehouses.push(await prisma.warehouse.create({ data: w }))
  }

  console.log('Seeding stock records...')
  for (const product of products) {
    const quantities = splitStock(product.initialStock, warehouses.length)
    for (let i = 0; i < warehouses.length; i++) {
      await prisma.stockRecord.create({
        data: {
          productId: product.id,
          warehouseId: warehouses[i]!.id,
          quantity: quantities[i] ?? 0,
        },
      })
    }
  }

  console.log('Seeding customers...')
  const customers = []
  for (const c of customersSeed) {
    customers.push(await prisma.customer.create({ data: c }))
  }

  console.log('Seeding suppliers...')
  for (const s of suppliersSeed) {
    await prisma.supplier.create({ data: s })
  }

  console.log('Seeding team members...')
  for (const t of teamSeed) {
    await prisma.teamMember.create({ data: t })
  }

  console.log('Seeding orders...')
  let orderSeq = 1031
  for (const [customerIndex, status, orderDate, items] of ordersSeed) {
    const customer = customers[customerIndex]!
    const order = await prisma.order.create({
      data: {
        orderNumber: `ORD-${orderSeq}`,
        customerId: customer.id,
        customerName: customer.name,
        status,
        orderDate,
      },
    })
    orderSeq += 1
    for (const [productIndex, quantity] of items) {
      const product = products[productIndex]!
      await prisma.orderLineItem.create({
        data: {
          orderId: order.id,
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          quantity,
          unitPrice: product.price,
        },
      })
    }
  }

  console.log('Seed complete.')
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
