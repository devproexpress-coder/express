import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin12345');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch {
      setError('Connexion impossible. Verifiez vos identifiants.');
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-panel">
        <p className="eyebrow">Plateforme B2B</p>
        <h1>Connexion securisee</h1>
        <p className="muted">
          L&apos;inscription fournisseur ou magasin n&apos;est pas libre. Un administrateur cree les comptes et transmet
          un mot de passe temporaire.
        </p>

        <form className="stack-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
          </label>
          <label>
            Mot de passe
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          <button type="submit" className="primary-button">
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}
