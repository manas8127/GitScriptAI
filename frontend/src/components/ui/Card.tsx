import React, { useState } from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const baseStyle: React.CSSProperties = {
  backgroundColor: '#0E0E1A',
  border: '1px solid #1E1E32',
  borderRadius: '4px',
  padding: '16px',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s ease, background-color 0.15s ease',
};

const hoverStyle: React.CSSProperties = {
  border: '1px solid #2A2A42',
  backgroundColor: '#141420',
};

export const Card: React.FC<CardProps> = ({ children, className }) => {
  const [hovered, setHovered] = useState(false);

  const style: React.CSSProperties = {
    ...baseStyle,
    ...(hovered ? hoverStyle : {}),
  };

  return (
    <div
      style={style}
      className={className}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {children}
    </div>
  );
};

export default Card;
