import '@/assets/styles/App.css';
import { routesConfig } from './Router'
import { useRoutes } from 'react-router-dom'

function App() {
  const routes = useRoutes(routesConfig)
  return (
    <>
      {routes}
    </>
  )
}

export default App
