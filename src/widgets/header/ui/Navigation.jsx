import React, { useState, useRef, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { menuItems, icons, currencies } from "@/widgets/header/model/dataNav.jsx";

export const Navigation = ({ isHome = false, isMobile = false }) => {
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState('RUB');
  const currencyDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (currencyDropdownRef.current && !currencyDropdownRef.current.contains(event.target)) {
        setIsCurrencyDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className={`${isMobile ? '' : 'hidden'} lg:flex items-center gap-8`}>
      {menuItems.map((item, index) => {
        if (item.isCurrency) {
          return (
            <div key={index} className="relative flex items-center" ref={currencyDropdownRef}>
              <button
                onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                className={`w-[60px] group text-sm font-medium transition-colors flex items-center ${
                  isHome ? 'text-white hover:text-white/80' : 'text-gray-500 hover:text-gray-700'
                } `}
                aria-label="Выбрать валюту"
              >
                {React.createElement(icons.currency, {
                  size: 20,
                  className: `mr-2 transition-colors ${
                    isHome ? 'text-white/70 group-hover:text-white' : 'text-gray-400 group-hover:text-gray-700'
                  }`,
                })}
                {selectedCurrency}
              </button>
              
              {/* Выпадающее меню */}
              <div
                className={`absolute top-full mt-1 border border-gray-200 rounded-md shadow-lg z-10 w-20 transition-all duration-300 ${
                  isCurrencyDropdownOpen
                    ? 'opacity-100 scale-100'
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}
                style={{ backgroundColor: 'white' }}
              >
                {currencies.map((currency) => (
                  <button
                    key={currency}
                    onClick={() => {
                      setSelectedCurrency(currency);
                      setIsCurrencyDropdownOpen(false);
                    }}
                    className="block w-full px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    {currency}
                  </button>
                ))}
              </div>
            </div>
          );
        }

        return (
          <NavLink
            key={index}
            to={item.src || '#'}
            className={({ isActive }) =>
              `group text-sm transition-all duration-200 flex items-center font-medium ${
                isHome && index !== 0 ? 'text-white hover:text-white/80' : index !== 0 ? 'text-gray-500 hover:text-gray-700' : ''
              } ${isActive && index !== 0 ? (isHome  && index !== 0 ? 'text-white' : index !== 0 ? 'text-gray-700' : '') : ''} ${index === 0 ? 'text-[#EB5F0A]' : ''}`
            }
          >
            {item.icon && (
              <span className="mr-2">
                {React.createElement(icons[item.icon], {
                  size: 20,
                  className: isHome ? 'text-white/70 group-hover:text-white transition-all duration-200' : 'text-gray-400 group-hover:text-gray-700 transition-all duration-200',
                })}
              </span>
            )}
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
};