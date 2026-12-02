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
          <p className="initial-tag">&#9733; 5.0 on Google &middot; Local Enfield business</p>
          <h1 id="hero-title">Air Conditioning Service &amp; Repairs Across Adelaide</h1>
          <p className="initial-lead">
            Aircon blowing warm, leaking or overdue for its pre-summer service? Air Cool Dynamics services, repairs and
            installs ducted, split system and evaporative air conditioning, plus commercial refrigeration and coolrooms,
            for homes and businesses right across Adelaide and the surrounding suburbs.
          </p>
          <div className="initial-ctas">
            <a href="tel:+611300019568">Call 1300 019 568</a>
            <a href="#quote">Get a free quote &rarr;</a>
          </div>
          {showLoadError && (
            <p role="alert">Some homepage content could not be loaded. Please refresh the page or call 1300 019 568.</p>
          )}
        </div>
      </section>
    </main>
  </div>
);

export default HomepageInitial;
