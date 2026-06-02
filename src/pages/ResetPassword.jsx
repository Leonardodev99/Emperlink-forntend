import { useState, useEffect } from 'react'; // 💡 Adicionado useEffect
import { Link, useNavigate, useSearchParams } from 'react-router-dom'; // 💡 Adicionado useSearchParams
import api from '../services/api'; 
import logo from '../assets/logo.webp';
import '../styles/ResetPassword.css';

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams(); // 🕵️‍♂️ Capturador de parâmetros da URL
  
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // ⚡ Auto-captura o token da URL ao carregar a página
  useEffect(() => {
    const tokenDaUrl = searchParams.get('token');
    if (tokenDaUrl) {
      setToken(tokenDaUrl);
    }
  }, [searchParams]);

  const getPasswordStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (pwd.length >= 12) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = getPasswordStrength(password);
  const strengthLabels = ['', 'Muito fraca', 'Fraca', 'Razoável', 'Forte', 'Muito forte'];
  const strengthColors = ['', '#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'];

  const handleSubmit = async (e) => { 
    e.preventDefault();
    setError('');

    // Validações locais
    if (!token.trim()) {
      setError('Por favor, insira o token recebido por email.');
      return;
    }
    if (token.trim().length < 6) {
      setError('O token inserido é inválido.');
      return;
    }
    if (!password || !confirmPassword) {
      setError('Por favor, preencha todos os campos.');
      return;
    }
    if (password.length < 8) {
      setError('A palavra-passe deve ter pelo menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('As palavras-passe não coincidem.');
      return;
    }
    if (strength < 2) {
      setError('Escolha uma palavra-passe mais forte.');
      return;
    }

    setLoading(true);

    try {
      // 🛰️ Envia o token puro e a nova password para o backend
      await api.post('/password/reset', { token, password });

      setLoading(false);
      setSuccess(true);

      // Redireciona para o login após 3 segundos
      setTimeout(() => navigate('/login'), 3000);

    } catch (err) {
      setLoading(false);
      
      // Captura erros do backend (ex: "Token inválido ou expirado")
      if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Erro ao redefinir a senha. Verifique o token ou tente novamente.');
      }
    }
  };

  return (
    <div className="reset-screen">
      {/* Elementos decorativos de fundo */}
      <div className="reset-bg-shape reset-bg-shape-1"></div>
      <div className="reset-bg-shape reset-bg-shape-2"></div>
      <div className="reset-bg-shape reset-bg-shape-3"></div>

      <div className="reset-container">
        <div className="reset-card">
          {/* Botão voltar */}
          <Link to="/forgot-password" className="reset-back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Voltar
          </Link>

          {!success ? (
            <>
              {/* Cabeçalho */}
              <div className="reset-header">
                <div className="reset-icon-wrapper">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
                  </svg>
                </div>
                <h1 className="reset-title">Redefinir palavra-passe</h1>
                <p className="reset-subtitle">
                  Insira o token recebido por email e escolha uma nova palavra-passe.
                </p>
              </div>

              {/* Formulário */}
              <form className="reset-form" onSubmit={handleSubmit} noValidate>
                {error && (
                  <div className="reset-error" role="alert">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                {/* Token */}
                <div className="reset-field">
                  <label htmlFor="token" className="reset-label">Token de recuperação</label>
                  <div className="reset-input-wrapper">
                    <svg className="reset-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                    <input
                      id="token"
                      type="text"
                      className="reset-input reset-input-token"
                      placeholder="Cole aqui o token"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      autoComplete="one-time-code"
                      maxLength={128}
                    />
                  </div>
                </div>

                {/* Nova palavra-passe */}
                <div className="reset-field">
                  <label htmlFor="password" className="reset-label">Nova palavra-passe</label>
                  <div className="reset-input-wrapper">
                    <svg className="reset-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      className="reset-input"
                      placeholder="Mínimo 8 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      maxLength={128}
                    />
                    <button
                      type="button"
                      className="reset-toggle-password"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Ocultar' : 'Mostrar'}
                    >
                      {showPassword ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>

                  {/* Indicador de força */}
                  {password && (
                    <div className="reset-strength">
                      <div className="reset-strength-bars">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className="reset-strength-bar"
                            style={{
                              background: i <= strength ? strengthColors[strength] : 'rgba(255,255,255,0.1)',
                            }}
                          />
                        ))}
                      </div>
                      <span className="reset-strength-label" style={{ color: strengthColors[strength] }}>
                        {strengthLabels[strength]}
                      </span>
                    </div>
                  )}
                </div>

                {/* Confirmar palavra-passe */}
                <div className="reset-field">
                  <label htmlFor="confirmPassword" className="reset-label">Confirmar palavra-passe</label>
                  <div className="reset-input-wrapper">
                    <svg className="reset-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <input
                      id="confirmPassword"
                      type={showConfirm ? 'text' : 'password'}
                      className="reset-input"
                      placeholder="Repita a palavra-passe"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      maxLength={128}
                    />
                    <button
                      type="button"
                      className="reset-toggle-password"
                      onClick={() => setShowConfirm(!showConfirm)}
                      aria-label={showConfirm ? 'Ocultar' : 'Mostrar'}
                    >
                      {showConfirm ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <span className="reset-hint reset-hint-error">As palavras-passe não coincidem</span>
                  )}
                  {confirmPassword && password === confirmPassword && password.length >= 8 && (
                    <span className="reset-hint reset-hint-success">✓ As palavras-passe coincidem</span>
                  )}
                </div>

                {/* Requisitos */}
                <div className="reset-requirements">
                  <p className="reset-requirements-title">A palavra-passe deve conter:</p>
                  <ul className="reset-requirements-list">
                    <li className={password.length >= 8 ? 'valid' : ''}>
                      {password.length >= 8 ? '✓' : '○'} Pelo menos 8 caracteres
                    </li>
                    <li className={/[A-Z]/.test(password) && /[a-z]/.test(password) ? 'valid' : ''}>
                      {/[A-Z]/.test(password) && /[a-z]/.test(password) ? '✓' : '○'} Letras maiúsculas e minúsculas
                    </li>
                    <li className={/\d/.test(password) ? 'valid' : ''}>
                      {/\d/.test(password) ? '✓' : '○'} Pelo menos um número
                    </li>
                    <li className={/[^A-Za-z0-9]/.test(password) ? 'valid' : ''}>
                      {/[^A-Za-z0-9]/.test(password) ? '✓' : '○'} Um caractere especial (recomendado)
                    </li>
                  </ul>
                </div>

                <button type="submit" className="reset-button" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="reset-spinner"></span>
                      A redefinir...
                    </>
                  ) : (
                    'Redefinir palavra-passe'
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Estado de sucesso */
            <div className="reset-success">
              <div className="reset-success-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h2 className="reset-success-title">Palavra-passe redefinida!</h2>
              <p className="reset-success-text">
                A sua palavra-passe foi alterada com sucesso. Já pode entrar com as novas credenciais.
              </p>
              <p className="reset-success-hint">A redirecionar para o login...</p>
              <Link to="/login" className="reset-button">
                Ir para o login
              </Link>
            </div>
          )}

          {/* Rodapé */}
          <div className="reset-footer">
            <p>
              Lembrou-se da palavra-passe?{' '}
              <Link to="/login" className="reset-link reset-link-bold">Entrar</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
