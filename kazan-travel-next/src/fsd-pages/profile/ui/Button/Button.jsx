"use client";

import React from 'react';
import styles from './Button.module.css';

const Button = ({
  children,
  type = 'button',        
  disabled,
  className = '',
  onClick,
  ...rest                 
}) => {
  
  return (
    <button
      type={type}
      disabled={disabled}
      className={`${styles.button} ${className}`}
      onClick={onClick}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;