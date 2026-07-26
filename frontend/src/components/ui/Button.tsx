import React, { useState } from 'react';

type ButtonVariant = 'primary' | 'ghost' | 'danger';

interface ButtonProps {
  variant: ButtonVariant;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

const baseStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
  padding: '7px 14px',
  borderRadius: '6px',
  border: '1px solid transparent',
  fontFamily: 'Inter, sans-serif',
  fontSize: '13px',
  fontWeight: 500,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  cursor: 'pointer',
  lineHeight: '1',
  transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
  whiteSpace: 'nowrap',
};

const disabledStyle: React.CSSProperties = {
  opacity: 0.4,
  cursor: 'not-allowed',
  pointerEvents: 'none',
};

type StyleMap = {
  default: React.CSSProperties;
  hover: React.CSSProperties;
};

const variantStyles: Record<ButtonVariant, StyleMap> = {
  primary: {
    default: {
      backgroundColor: '#D4AF37',
      borderColor: '#D4AF37',
      color: '#08080E',
    },
    hover: {
      backgroundColor: '#B8962E',
      borderColor: '#B8962E',
      color: '#08080E',
    },
  },
  ghost: {
    default: {
      backgroundColor: 'transparent',
      borderColor: '#2A2A42',
      color: '#8888A0',
    },
    hover: {
      backgroundColor: 'transparent',
      borderColor: '#D4AF37',
      color: '#F0EDE8',
    },
  },
  danger: {
    default: {
      backgroundColor: 'transparent',
      borderColor: '#C8432D',
      color: '#C8432D',
    },
    hover: {
      backgroundColor: 'rgba(200, 67, 45, 0.13)',
      borderColor: '#C8432D',
      color: '#C8432D',
    },
  },
};

export const Button: React.FC<ButtonProps> = ({
  variant,
  children,
  onClick,
  disabled = false,
}) => {
  const [hovered, setHovered] = useState(false);

  const variantStyle = hovered && !disabled
    ? variantStyles[variant].hover
    : variantStyles[variant].default;

  const style: React.CSSProperties = {
    ...baseStyle,
    ...variantStyle,
    ...(disabled ? disabledStyle : {}),
  };

  return (
    <button
      style={style}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </button>
  );
};

export default Button;
