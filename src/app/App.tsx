import '@/assets/styles/App.css';
import { routesConfig } from './Router'
import { useRoutes } from 'react-router-dom'
import { AuthProvider } from './providers/AuthProvider';
import { NotificationsProvider } from './providers/NotificationProvider';


function App() {
  const routes = useRoutes(routesConfig)
  return (
    <AuthProvider>
      <NotificationsProvider>
          {routes}
      </NotificationsProvider>
    </AuthProvider>
  )
}

export default App
