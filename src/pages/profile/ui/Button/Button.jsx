import React from 'react';
import styles from './Button.module.css';

const Button = ({
  children,
  type = 'button',
  disabled,
  className = '',
  onClick,
  style,
  ...rest
}) => {
  console.log(className);
  return (
    <button
      type={type}
      disabled={disabled}
      className={`${styles.button} ${className}`}
      onClick={onClick}
      style={style}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;