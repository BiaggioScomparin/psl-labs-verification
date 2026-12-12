import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../lib/translations';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  // PT-BR é sempre o idioma prioritário e padrão
  const [lang, setLang] = useState('pt');

  useEffect(() => {
    const saved = localStorage.getItem('psl_lang_v2');
    if (saved === 'pt' || saved === 'en' || saved === 'py') {
      setLang(saved);
    } else {
      setLang('pt');
      localStorage.setItem('psl_lang_v2', 'pt');
    }
  }, []);

  const changeLang = (newLang) => {
    setLang(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('psl_lang_v2', newLang);
    }
  };

  const t = translations[lang] || translations.pt;

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
