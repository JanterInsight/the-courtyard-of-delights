import './Footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <p className="footer-text">
          © 2026 El Patio De Las Delicias. Todos los derechos reservados.
          <br />
          Hecho por{' '}
          <a
            href="https://janterinsight.github.io/professional-portfolio/"
            target="_blank"
            rel="noopener noreferrer"
            hrefLang="en"
            className="footer-link"
          >
            Janlier Rojas Santana
          </a>
        </p>
      </div>
    </footer>
  );
}
