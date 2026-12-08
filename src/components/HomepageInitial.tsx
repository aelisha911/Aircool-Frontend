type HomepageInitialProps = {
  showLoadError?: boolean;
};

const HomepageInitial = ({ showLoadError = false }: HomepageInitialProps) => (
  <div className="initial-home">
    <header className="initial-header">
      <a href="/" aria-label="Air Cool Dynamics home">
        <img src="/images/homepage-logo.webp" width="116" height="52" alt="Air Cool Dynamics" />
      </a>
      <a href="tel:+611300019568">1300 019 568</a>
    </header>
    <main>
      <section className="initial-hero" aria-labelledby="hero-title">
        <div className="initial-hero-content">
          <div>
            <p className="initial-tag"><b>&#9733; 5.0</b> on Google &middot; Local Enfield business</p>
            <h1 id="hero-title">Air Conditioning Installation, Servicing &amp; Repairs in Adelaide</h1>
            <p className="initial-lead">
              Air Cool Dynamics installs, services and repairs split systems, ducted air conditioning and evaporative
              cooling for homes and businesses across Adelaide.
            </p>
            <div className="initial-ctas">
              <a href="tel:+611300019568">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                </svg>
                Call 1300 019 568
              </a>
              <a href="#quote">Get a free quote &rarr;</a>
            </div>
            <ul className="initial-trust">
              <li><span className="initial-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span><span><strong>5.0</strong> star rated on Google</span></li>
              <li><svg viewBox="0 0 24 24" fill="none" stroke="#ffb070" strokeWidth="2" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-3 8.5-7 10-4-1.5-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>ARC authorised AU069541</li>
              <li><svg viewBox="0 0 24 24" fill="none" stroke="#ffb070" strokeWidth="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h6M7 14h10"/></svg>SA licence BLD353665</li>
              <li><svg viewBox="0 0 24 24" fill="none" stroke="#ffb070" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Open 7 days</li>
            </ul>
            {showLoadError && (
              <p role="alert">Some homepage content could not be loaded. Please refresh the page or call 1300 019 568.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  </div>
);

export default HomepageInitial;
