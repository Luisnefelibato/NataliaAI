import { Hono } from 'hono'

const app = new Hono()

// API health check endpoint
app.get('/api/health', (c) => {
  return c.json({ 
    status: 'ok', 
    app: 'Natalia v2.0',
    timestamp: new Date().toISOString()
  })
})

// All other routes serve the static HTML
app.get('*', (c) => {
  return c.redirect('/index.html')
})

export default app
