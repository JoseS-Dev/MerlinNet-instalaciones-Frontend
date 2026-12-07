import '@/assets/styles/App.css';
import { Suspense } from 'react';
import AOS from 'aos';
import { routesConfig } from './Router'
import { useRoutes } from 'react-router-dom'
import { Loader } from '@/components/common/Loader';
import { AuthProvider } from './providers/AuthProvider';


AOS.init({
  duration: 800,
  easing: 'ease-in-out',
  once: true,
  mirror: false,
});

function App() {
  const routes = useRoutes(routesConfig)
  return (
    <AuthProvider>
      <Suspense fallback={<Loader />}>
        {routes}
      </Suspense>
    </AuthProvider>
  )
}

export default App
