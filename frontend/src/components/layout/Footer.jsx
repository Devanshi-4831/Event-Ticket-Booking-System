import { Link } from 'react-router-dom';
import { Tent, Headset, Ticket, MailOpen } from 'lucide-react';
import { useBooking } from '../../context/BookingContext';

export default function Footer() {
  const { showToast } = useBooking();

  return (
    <footer className="footer">
      <div className="footer-partner-band">
        <div className="container footer-partner-inner">
          <div className="footer-partner-left">
            <Tent size={26} className="footer-partner-icon" />
            <div className="footer-partner-text">
              <strong>List your Show</strong>
              <span>
                Got a show, event, activity or a great experience? Partner with us &amp;
                get listed on ShowSpot
              </span>
            </div>
          </div>

          <button
            type="button"
            className="btn footer-contact-btn"
            onClick={() =>
              showToast('Partner with ShowSpot: partners@showspot.com', 'info')
            }
          >
            Contact today!
          </button>
        </div>
      </div>

      <div className="footer-support-band">
        <div className="container footer-support-grid">
          <button
            type="button"
            className="footer-support-item"
            onClick={() => showToast('24/7 Customer Care is online to help!', 'info')}
          >
            <Headset size={26} strokeWidth={1.4} />
            <span>24/7 CUSTOMER CARE</span>
          </button>

          <Link to="/tickets" className="footer-support-item">
            <Ticket size={26} strokeWidth={1.4} />
            <span>RESEND BOOKING CONFIRMATION</span>
          </Link>

          <a href="/#newsletter" className="footer-support-item">
            <MailOpen size={26} strokeWidth={1.4} />
            <span>SUBSCRIBE TO THE NEWSLETTER</span>
          </a>
        </div>
      </div>

      <div className="footer-bottom-band">
        <div className="container footer-bottom-inner">
          <div className="footer-divider-line" />
          <img
            src="/ShowSpot Logo.png"
            alt="ShowSpot"
            className="footer-logo-img"
          />
          <div className="footer-divider-line" />
        </div>
        <p className="footer-copyright">
          Copyright 2026 © ShowSpot Entertainment Pvt. Ltd. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
