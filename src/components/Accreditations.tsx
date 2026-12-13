import masterBuildersLogo from "../assets/Master_Builders_logo_same_as_screenshot(1).png";
import arcLogo from "../assets/ARC_logo_same_as_screenshot(1).png";

const Accreditations = () => {
  return (
    <div className="site-footer__accreditations">
      <h4 className="site-footer__accreditations-heading">
        Accreditations
      </h4>
      <div className="site-footer__accreditation-logos">
        <img
          src={arcLogo}
          alt="ARC logo"
          className="site-footer__accreditation-logo"
        />
        <img
          src={masterBuildersLogo}
          alt="Master Builders logo"
          className="site-footer__accreditation-logo"
        />
      </div>

      <div className="site-footer__accreditations-details">
        <p>ABN: 98460798152</p>
        <p>BLD353665</p>
        <p>Refrigerant Trading Authorisation AU069541</p>
      </div>
    </div>
  );
};

export default Accreditations;
