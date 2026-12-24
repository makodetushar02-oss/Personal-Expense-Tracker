import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import LoadingHud from './LoadingHud'

/**
 * Protects authenticated routes and redirects unauthenticated users to /auth.
 */
function ProtectedRoute({ children }) {
  const { user, isCheckingAuth } = useAuth()

  if (isCheckingAuth) {
    return (
      <LoadingHud
        variant="fullscreen"
        label="LOADING"
        fileTag="[ SESSION_01 ]"
        codeTag="PET-2K26"
        statusText="CHECKING SESSION..."
      />
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  return children
}

export default ProtectedRoute
