import '@/assets/styles/App.css';
import { routesConfig } from './Router'
import { useRoutes } from 'react-router-dom'
import { RouteTitleManager } from '@/shared/seo/seo';
import { AuthProvider } from './providers/AuthProvider';
import { NotificationsProvider } from './providers/NotificationProvider';


function App() {
  const routes = useRoutes(routesConfig)
  return (
    <AuthProvider>
      <NotificationsProvider>
          <RouteTitleManager routes={routesConfig} />
          {routes}
      </NotificationsProvider>
    </AuthProvider>
  )
}

export default App
