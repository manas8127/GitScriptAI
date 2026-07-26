import React from 'react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

const containerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '16px',
};

const textGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '4px',
};

const titleStyle: React.CSSProperties = {
  fontFamily: '"Playfair Display", "DM Serif Display", Georgia, serif',
  fontSize: '18px',
  fontWeight: 400,
  color: '#F0EDE8',
  margin: 0,
  lineHeight: '1.3',
};

const subtitleStyle: React.CSSProperties = {
  fontFamily: 'Inter, sans-serif',
  fontSize: '12px',
  fontVariant: 'small-caps',
  letterSpacing: '0.1em',
  color: '#8888A0',
  textTransform: 'uppercase',
  margin: 0,
  lineHeight: '1.4',
};

const actionStyle: React.CSSProperties = {
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
};

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  action,
}) => {
  return (
    <div style={containerStyle}>
      <div style={textGroupStyle}>
        <h2 style={titleStyle}>{title}</h2>
        {subtitle && <p style={subtitleStyle}>{subtitle}</p>}
      </div>
      {action && <div style={actionStyle}>{action}</div>}
    </div>
  );
};

export default SectionHeader;
