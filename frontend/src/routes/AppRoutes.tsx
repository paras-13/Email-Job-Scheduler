import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/ui/Loading';
import ComposeEmailPage from '../pages/ComposeEmailPage';

interface ProtectedRouteProps {
    children: React.ReactNode
}

const ProtectedRoute = ({ children} : ProtectedRouteProps) => {
    const { isAuthenticated, isLoading } = useAuth();
    
    if (isLoading) {
        return (
            <Loading />
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/" replace />
      }
      return children;
};
    
const AppRoutes = () => {
  const {isAuthenticated} = useAuth();
    return (
        <Router>
            <Routes>
                <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard"/> : <Navigate to="/login" />} />
                <Route path="/login" element={<LoginPage />}/>
                <Route 
                    path="/dashboard" 
                    element={
                        <ProtectedRoute>
                            <DashboardPage />
                        </ProtectedRoute>
                    } 
                />
                <Route 
                    path="/compose-email" 
                    element={
                        <ProtectedRoute>
                            <ComposeEmailPage />
                        </ProtectedRoute>
                    } 
                />
            </Routes>
        </Router>
    );
};

export default AppRoutes;