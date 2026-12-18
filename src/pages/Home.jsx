import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Home() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/', { replace: true });
  }

  return (
    <div className="page">
      <div className="card">
        {user?.picture && <img className="avatar" src={user.picture} alt={user.name} />}
        <h1>Olá, {user?.name}!</h1>
        <p className="muted">Sessão iniciada com o Facebook.</p>
        <dl className="info">
          <dt>ID do Facebook</dt>
          <dd>{user?.id}</dd>
          <dt>Email</dt>
          <dd>{user?.email ?? 'Não partilhado'}</dd>
        </dl>
        <button className="btn-secondary" onClick={handleLogout}>Terminar sessão</button>
      </div>
    </div>
  );
}
