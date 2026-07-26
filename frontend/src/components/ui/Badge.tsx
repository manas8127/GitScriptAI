import React from 'react';

type BadgeVariant = 'critical' | 'warning' | 'info' | 'ok' | 'neutral';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  critical: {
    backgroundColor: '#C8432D',
    borderColor: '#C8432D',
    color: '#F0EDE8',
  },
  warning: {
    backgroundColor: '#8B6914',
    borderColor: '#8B6914',
    color: '#F0EDE8',
  },
  info: {
    backgroundColor: '#2A3A5C',
    borderColor: '#2A3A5C',
    color: '#8B9BB4',
  },
  ok: {
    backgroundColor: '#1A3D2E',
    borderColor: '#1A3D2E',
    color: '#2E7D52',
  },
  neutral: {
    backgroundColor: '#141420',
    borderColor: '#2A2A42',
    color: '#8888A0',
  },
};

const baseStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '2px 7px',
  border: '1px solid',
  borderRadius: '2px',
  fontSize: '11px',
  fontFamily: 'Inter, sans-serif',
  fontVariant: 'small-caps',
  letterSpacing: '0.06em',
  fontWeight: 500,
  lineHeight: '16px',
  whiteSpace: 'nowrap',
};

export const Badge: React.FC<BadgeProps> = ({ variant, children }) => {
  const style: React.CSSProperties = {
    ...baseStyle,
    ...variantStyles[variant],
  };

  return <span style={style}>{children}</span>;
};

export default Badge;
