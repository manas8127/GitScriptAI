import React from 'react';

interface FilmSlateProps {
  scene: string;
  location: string;
  timeOfDay: string;
  note?: string;
}

const containerStyle: React.CSSProperties = {
  width: '100%',
  height: '32px',
  backgroundColor: '#0E0E1A',
  borderBottom: '1px solid #1E1E32',
  display: 'flex',
  alignItems: 'center',
  paddingLeft: '16px',
  paddingRight: '16px',
  boxSizing: 'border-box',
  gap: '0',
};

const slateTextStyle: React.CSSProperties = {
  fontFamily: 'Inter, sans-serif',
  fontSize: '10px',
  fontVariant: 'small-caps',
  letterSpacing: '0.15em',
  color: '#D4AF37',
  textTransform: 'uppercase',
  fontWeight: 500,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const separatorStyle: React.CSSProperties = {
  ...slateTextStyle,
  color: '#44445A',
  margin: '0 8px',
  flexShrink: 0,
};

const noteStyle: React.CSSProperties = {
  ...slateTextStyle,
  color: '#C8432D',
  flexShrink: 0,
};

export const FilmSlate: React.FC<FilmSlateProps> = ({
  scene,
  location,
  timeOfDay,
  note,
}) => {
  return (
    <div style={containerStyle}>
      <span style={slateTextStyle}>
        Scene {scene}
      </span>
      <span style={separatorStyle}>&middot;</span>
      <span style={slateTextStyle}>{location}</span>
      <span style={separatorStyle}>&middot;</span>
      <span style={slateTextStyle}>{timeOfDay}</span>
      {note && (
        <>
          <span style={separatorStyle}>&mdash;</span>
          <span style={noteStyle}>{note}</span>
        </>
      )}
    </div>
  );
};

export default FilmSlate;
