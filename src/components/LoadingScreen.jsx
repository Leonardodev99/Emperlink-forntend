import { useEffect, useState } from "react";
import logo from "../assets/logo.webp";
import "../styles/LoadingScreen.css";

function LoadingScreen({ onFinish, duration = 5000 }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      if (onFinish) onFinish();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onFinish]);

  if (!visible) return null;

  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-content">
        <div className="logo-wrapper">
          <img
            src={logo}
            alt="EmpreLink"
            className="loading-logo"
          />
        </div>

        <h1 className="loading-title">EmpreLink</h1>
        <p className="loading-subtitle">
          Conectando empresas, empreendedores e clientes
        </p>

        <div className="loading-bar">
          <div className="loading-bar-fill" />
        </div>

        <span className="loading-text">A carregar...</span>
      </div>
    </div>
  );
}

export default LoadingScreen;
