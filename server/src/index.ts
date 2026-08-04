import express from 'express'
import cors from 'cors'
import productsRouter from './routes/products.js'
import customersRouter from './routes/customers.js'
import suppliersRouter from './routes/suppliers.js'
import warehousesRouter from './routes/warehouses.js'
import inventoryRouter from './routes/inventory.js'
import ordersRouter from './routes/orders.js'
import teamRouter from './routes/team.js'

const app = express()
const PORT = Number(process.env.PORT) || 4000

// CORS_ORIGIN is a comma-separated allowlist (e.g. your Vercel production
// URL, plus localhost for local frontend dev against a deployed API).
// Left unset, all origins are allowed — fine for local dev, not for prod.
const allowedOrigins = process.env.CORS_ORIGIN?.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(
  cors(
    allowedOrigins && allowedOrigins.length > 0
      ? { origin: allowedOrigins }
      : undefined,
  ),
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use('/api/products', productsRouter)
app.use('/api/customers', customersRouter)
app.use('/api/suppliers', suppliersRouter)
app.use('/api/warehouses', warehousesRouter)
app.use('/api/inventory', inventoryRouter)
app.use('/api/orders', ordersRouter)
app.use('/api/team', teamRouter)

app.use((req, res) => {
  res.status(404).json({ error: `Not found: ${req.method} ${req.path}` })
})

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`InventoryPro API listening on http://localhost:${PORT}`)
})
