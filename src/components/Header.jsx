// src/components/Header.jsx
import React from 'react';
import { FaShoppingCart, FaBars, FaSearch } from 'react-icons/fa';
import './Header.css'; // Create styles as needed

const Header = ({
  cartCount = 0,
  onMenuClick,
  onSearchClick,
  onCartClick,
}) => {
  return (
    <header className="header" dir="rtl">
      {/* Top banner */}
      <div className="header__banner" role="note">
        <span>شحن سريع لـ 58 ولاية - الدفع عند الاستلام</span>
      </div>

      {/* Main navigation */}
      <nav className="header__main" aria-label="التنقل الرئيسي">
        {/* Side menu icon */}
        <button
          type="button"
          className="header__icon header__menu"
          aria-label="القائمة الجانبية"
          onClick={onMenuClick}
        >
          <FaBars size={20} aria-hidden="true" />
        </button>

        {/* Logo / brand */}
        <a href="/" className="header__logo" aria-label="دار نسيج | DAR NASSIJ">
          <img
            src="/logo.png"
            alt="دار نسيج | DAR NASSIJ"
            className="header__logo-img"
          />
          <span className="header__brand">دار نسيج | DAR NASSIJ</span>
        </a>

        {/* Search & Cart */}
        <div className="header__actions">
          <button
            type="button"
            className="header__icon header__search"
            aria-label="بحث"
            onClick={onSearchClick}
          >
            <FaSearch size={20} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="header__icon header__cart"
            aria-label={`سلة المشتريات (${cartCount} عنصر)`}
            onClick={onCartClick}
          >
            <FaShoppingCart size={20} aria-hidden="true" />
            {cartCount > 0 && (
              <span className="header__cart-count" aria-live="polite">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Header;