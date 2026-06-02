import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.webp';
import api from '../services/api';
import '../styles/Register.css';

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const userTypes = [
    {
      id: 'client',
      label: 'Cliente',
      description: 'Quero descobrir produtos e serviços',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
    {
      id: 'entrepreneur',
      label: 'Empreendedor',
      description: 'Sou profissional autónomo ou freelancer',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      ),
    },
    {
      id: 'company',
      label: 'Empresa',
      description: 'Represento uma empresa ou organização',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 21h18M3 7v14M21 7v14M6 11h2M6 15h2M6 19h2M12 11h2M12 15h2M12 19h2M16 11h2M16 15h2M16 19h2M3 7l9-4 9 4" />
        </svg>
      ),
    },
  ];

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

  // 📌 Submissão do Formulário conectada ao Backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validações Locais do Frontend
    if (!name.trim()) {
      setError('Por favor, insira o seu nome.');
      return;
    }
    // Ajustado para 5 para bater certo com a validação do Sequelize backend
    if (name.trim().length < 5) {
      setError('O nome deve ter pelo menos 5 caracteres.');
      return;
    }
    if (/^\d/.test(name.trim())) {
      setError('O nome não pode começar com um número.');
      return;
    }

    if (!email.trim()) {
      setError('Por favor, insira o seu email.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Por favor, insira um email válido.');
      return;
    }

    if (!password) {
      setError('Por favor, insira uma palavra-passe.');
      return;
    }
    if (password.length < 8) {
      setError('A palavra-passe deve ter pelo menos 8 caracteres.');
      return;
    }

    if (!userType) {
      setError('Por favor, selecione o tipo de utilizador.');
      return;
    }

    if (!acceptTerms) {
      setError('Deve aceitar os termos e condições.');
      return;
    }

    setLoading(true);

    try {
      // 📌 Chamada HTTP POST para a rota pública do backend '/' mapeada para UserController.store
      await api.post('/users', {
        name: name.trim(),
        email: email.trim(),
        password,
        user_type: userType 
      });

      setLoading(false);
      setSuccess(true);
      
      // Redireciona após 2.5 segundos
      setTimeout(() => navigate('/login'), 2500);

    } catch (err) {
      setLoading(false);
      
      // 📌 Captura os erros enviados pelo UserController.store (error.errors.map)
      if (err.response && err.response.data && err.response.data.errors) {
       
        setError(err.response.data.errors[0]);
      } else if (err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error);
      } else {
        setError('Não foi possível conectar ao servidor. Tente mais tarde.');
      }
    }
  };

  return (
    <div className="register-screen">
      <div className="register-bg-shape register-bg-shape-1"></div>
      <div className="register-bg-shape register-bg-shape-2"></div>
      <div className="register-bg-shape register-bg-shape-3"></div>

      <div className="register-container">
        <div className="register-card">
          <Link to="/login" className="register-back">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Voltar ao login
          </Link>

          {!success ? (
            <>
              <div className="register-header">
                <img src={logo} alt="Logo" className="register-logo" />
                <h1 className="register-title">Criar conta</h1>
                <p className="register-subtitle">Preencha os dados abaixo para começar.</p>
              </div>

              <form className="register-form" onSubmit={handleSubmit} noValidate>
                {error && (
                  <div className="register-error" role="alert">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                {/* Nome */}
                <div className="register-field">
                  <label htmlFor="name" className="register-label">Nome completo</label>
                  <div className="register-input-wrapper">
                    <svg className="register-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <input
                      id="name"
                      type="text"
                      className="register-input"
                      placeholder="O seu nome"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      maxLength={100}
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="register-field">
                  <label htmlFor="email" className="register-label">Email</label>
                  <div className="register-input-wrapper">
                    <svg className="register-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                    <input
                      id="email"
                      type="email"
                      className="register-input"
                      placeholder="seu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      maxLength={255}
                    />
                  </div>
                </div>

                {/* Palavra-passe */}
                <div className="register-field">
                  <label htmlFor="password" className="register-label">Palavra-passe</label>
                  <div className="register-input-wrapper">
                    <svg className="register-input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      className="register-input"
                      placeholder="Mínimo 8 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      maxLength={128}
                    />
                    <button
                      type="button"
                      className="register-toggle-password"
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

                  {password && (
                    <div className="register-strength">
                      <div className="register-strength-bars">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div
                            key={i}
                            className="register-strength-bar"
                            style={{
                              background: i <= strength ? strengthColors[strength] : 'rgba(255,255,255,0.1)',
                            }}
                          />
                        ))}
                      </div>
                      <span className="register-strength-label" style={{ color: strengthColors[strength] }}>
                        {strengthLabels[strength]}
                      </span>
                    </div>
                  )}
                </div>

                {/* Tipo de utilizador */}
                <div className="register-field">
                  <label className="register-label">Tipo de utilizador</label>
                  <div className="register-types">
                    {userTypes.map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        className={`register-type ${userType === type.id ? 'active' : ''}`}
                        onClick={() => setUserType(type.id)}
                      >
                        <div className="register-type-icon">{type.icon}</div>
                        <div className="register-type-info">
                          <span className="register-type-label">{type.label}</span>
                          <span className="register-type-desc">{type.description}</span>
                        </div>
                        <div className="register-type-check">
                          {userType === type.id && (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Termos */}
                <label className="register-terms">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                  />
                  <span>
                    Aceito os <a href="#" className="register-link">termos e condições</a> e a{' '}
                    <a href="#" className="register-link">política de privacidade</a>.
                  </span>
                </label>

                <button type="submit" className="register-button" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="register-spinner"></span>
                      A criar conta...
                    </>
                  ) : (
                    'Criar conta'
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="register-success">
              <div className="register-success-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <h2 className="register-success-title">Conta criada!</h2>
              <p className="register-success-text">
                Bem-vindo, <strong>{name}</strong>! A sua conta foi criada com sucesso.
              </p>
              <p className="register-success-hint">A redirecionar para o login...</p>
            </div>
          )}

          <div className="register-footer">
            <p>
              Já tem uma conta?{' '}
              <Link to="/login" className="register-link register-link-bold">Entrar</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;