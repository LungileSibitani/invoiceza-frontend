import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [dark, setDark] = useState(true);
  const toggle = () => setDark(d => !d);
  const theme = {
    dark,
    bg:       dark ? '#0d0f14' : '#f4f5f7',
    surface:  dark ? '#141720' : '#ffffff',
    border:   dark ? '#252a38' : '#e2e4e9',
    text:     dark ? '#e8eaf0' : '#111827',
    muted:    dark ? '#6b7280' : '#6b7280',
    input:    dark ? '#1c2030' : '#f9fafb',
    accent:   '#00e5a0',
  };
  return (
    <ThemeContext.Provider value={{ ...theme, toggle }}>
      <div style={{ background: theme.bg, minHeight: '100vh', transition: 'background 0.2s' }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);