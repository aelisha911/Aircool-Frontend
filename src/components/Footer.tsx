import { Link } from "react-router-dom";
import { Smartphone, PhoneCall, Mail, MapPin, Clock } from "lucide-react";
import logo from "../assets/AirCool-LOGO-removebg.png";
import Accreditations from "./Accreditations";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__container">
        <div className="site-footer__grid">
          <div className="site-footer__group">
            <Link to="/" className="site-footer__brand-link">
              <img src={logo} alt="AirCool Dynamics Logo" className="site-footer__logo" />
            </Link>
            <p className="site-footer__description">
              Your trusted partner for all HVAC and cooling needs. Professional service, reliable results.
            </p>

            <Accreditations />
          </div>

          <div className="site-footer__group">
            <h4 className="site-footer__heading">Quick Links</h4>
            <ul className="site-footer__links">
              {[
                { label: "Home", path: "/" },
                { label: "Services", path: "/services" },
                { label: "About Us", path: "/about" },
                { label: "Contact", path: "/contact" },
                { label: "Admin", path: "/admin" },
              ].map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="site-footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__group">
            <h4 className="site-footer__heading">Services</h4>
            <ul className="site-footer__links">
              {[
                // { label: "Heating & Cooling", path: "/services/heating-cooling" },
                
                
                { label: "Central Ducted Air Conditioning", path: "/services/central-ducted-air-conditioning" },
                { label: "Split Type AC Unit", path: "/services/split-type-air-conditioning" },
                { label: "Evaporative Air Conditioning", path: "/services/evaporative-air-conditioning" },
                { label: "Ducted Gas Heating", path: "/services/ducted-gas-heating-adelaide" },
                { label: "Air Conditioning Installation & Replacement", path: "/services/installation-services" },
                { label: "Air Conditioning Service & Repairs", path: "/services/service-maintenance" },
                { label: "Commercial Air Conditioning", path: "/services/fridge-coolroom" },
                // { label: "Replacement", path: "/services/replacement" },
              ].map((service) => (
                <li key={service.path}>
                  <Link to={service.path} className="site-footer__link">
                    {service.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__group">
            <h4 className="site-footer__heading">Contact Us</h4>
            <ul className="site-footer__contact-list">
              <li className="site-footer__contact-item">
                <MapPin size={16} className="site-footer__icon" />
                <span>1/3 Eversley Ave, Enfield SA 5085</span>
              </li>
              <li className="site-footer__contact-item">
                <Smartphone size={16} className="site-footer__icon" />
                <a href="tel:1300019568" className="site-footer__link">1300 019 568</a>
              </li>
              <li className="site-footer__contact-item">
                <PhoneCall size={16} className="site-footer__icon" />
                <a href="tel:0490089857" className="site-footer__link">0490 089 857</a>
              </li>
              <li className="site-footer__contact-item">
                <Mail size={16} className="site-footer__icon" />
                <a href="mailto:aircooldynamics@gmail.com" className="site-footer__link">aircooldynamics@gmail.com</a>
              </li>
              <li className="site-footer__contact-item">
                <Clock size={16} className="site-footer__icon" />
                <span>Mon-Fri: 7am–6pm,<br />Sat-Sun: 9am–3pm</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__legal">
          <p>&copy; {new Date().getFullYear()} AirCool Dynamics. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
