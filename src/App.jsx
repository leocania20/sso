import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';

function Loading() {
  return (
    <div className="page">
      <div className="spinner" aria-label="A carregar" />
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { status } = useAuth();
  if (status === 'loading') return <Loading />;
  return status === 'authenticated' ? children : <Navigate to="/" replace />;
}

function PublicRoute({ children }) {
  const { status } = useAuth();
  if (status === 'loading') return <Loading />;
  return status === 'authenticated' ? <Navigate to="/home" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
