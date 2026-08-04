import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import AppRoutes from './routes/AppRoutes'
import AppProviders from './context/AppProviders'

function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <AppRoutes />
      </AppProviders>
    </BrowserRouter>
  )
}

export default App
