import { useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.webp';
import '../styles/ForgotPassword.css';
import api from '../services/api';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');

  if (!email.trim()) {
    setError('Por favor, insira o seu email.');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    setError('Por favor, insira um email válido.');
    return;
  }

  setLoading(true);

  try {
    // 🛰️ Chamada real para a rota /password/forgot 
    const response = await api.post('/password/forgot', { email });
    
    setLoading(false);
    setSuccess(true);
    console.log('Servidor respondeu:', response.data.message);

  } catch (err) {
    setLoading(false);
    
    if (err.response && err.response.data && err.response.data.error) {
      setError(err.response.data.error);
    } else {
      setError('Ocorreu um erro ao processar o seu pedido. Tente mais tarde.');
    }
  }
};

  const handleResend = () => {
    setSuccess(false);
    setEmail('');
  };

  return (
    <div className="forgot-screen">
      {/* Elementos decorativos de fundo */}
      <div className="forgot-bg-shape forgot-bg-shape-1"></div>
      <div className="forgot-bg-shape forgot-bg-shape-2"></div>
      <div className="forgot-bg-shape forgot-bg-shape-3"></div>

      <div className="forgot-container">
        <div className="forgot-card">
          {/* Botão voltar */}
          <Link to="/login" className="forgot-back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Voltar ao login
          </Link>

          {!success ? (
            <>
              {/* Cabeçalho */}
              <div className="forgot-header">
                <div className="forgot-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                  </svg>
                </div>
                <h1 className="forgot-title">Recuperar palavra-passe</h1>
                <p className="forgot-subtitle">
                  Insira o seu email e enviaremos um token para redefinir a sua palavra-passe.
                </p>
              </div>

              {/* Formulário */}
              <form className="forgot-form" onSubmit={handleSubmit} noValidate>
                {error && (
                  <div className="forgot-error" role="alert">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                <div className="forgot-field">
                  <label htmlFor="email" className="forgot-label">Email</label>
                  <div className="forgot-input-wrapper">
                    <svg className="forgot-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                    <input
                      id="email"
                      type="email"
                      className="forgot-input"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      maxLength={255}
                    />
                  </div>
                </div>

                <button type="submit" className="forgot-button" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="forgot-spinner"></span>
                      A enviar...
                    </>
                  ) : (
                    'Enviar token de recuperação'
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Estado de sucesso */
            <div className="forgot-success">
              <div className="forgot-success-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h2 className="forgot-success-title">Email enviado!</h2>
              <p className="forgot-success-text">
                Enviámos um token de recuperação para <strong>{email}</strong>.
                Verifique a sua caixa de entrada e siga as instruções.
              </p>
              <p className="forgot-success-hint">
                Não recebeu o email? Verifique a pasta de spam ou{' '}
                <button type="button" className="forgot-link-button" onClick={handleResend}>
                  tente novamente
                </button>
                .
              </p>
              <Link to="/reset-password" className="forgot-button forgot-button-secondary">
                Já tenho o token
              </Link>
            </div>
          )}

          {/* Rodapé */}
          <div className="forgot-footer">
            <p>
              Lembrou-se da palavra-passe?{' '}
              <Link to="/login" className="forgot-link forgot-link-bold">Entrar</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
