import { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import QRCameraScanner from './QRCameraScanner';
import { Lock, Camera, Sun, Moon } from 'lucide-react';

export default function Navbar() {
  const { lang, changeLang } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white transition-colors duration-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-3">

          {/* Logo Oficial PSL Labs */}
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/brand/psl-labs-premium-synthesis-line.png"
              alt="PSL LABS - Premium Synthesis Line"
              className="h-9 sm:h-10 w-auto max-w-[150px] sm:max-w-none object-contain dark:hidden"
            />
            <img
              src="/brand/psl-labs-premium-synthesis-line-white.png"
              alt="PSL LABS - Premium Synthesis Line"
              className="h-9 sm:h-10 w-auto max-w-[150px] sm:max-w-none object-contain hidden dark:block"
            />
          </Link>

          {/* Controles essenciais */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCameraOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#145C46] hover:bg-[#0f4a38] text-white px-3.5 py-2 rounded-lg shadow-xs transition cursor-pointer"
              title="Abrir Câmera para Ler QR Code"
            >
              <Camera className="w-4 h-4" />
              <span className="hidden sm:inline">Escanear QR</span>
            </button>

            <div className="flex items-center bg-slate-100 dark:bg-slate-900 rounded-lg p-0.5 border border-slate-200 dark:border-slate-800 text-xs font-medium">
              {[
                { id: 'pt', label: '🇧🇷 PT-BR' },
                { id: 'en', label: 'EN' },
                { id: 'py', label: 'PY' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => changeLang(item.id)}
                  className={`px-2 py-1 rounded-md transition cursor-pointer whitespace-nowrap ${
                    lang === item.id
                      ? 'bg-[#145C46] text-white font-semibold shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
              title={theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
              aria-label="Alternar tema"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center justify-center p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 transition"
              title="Painel Administrativo"
            >
              <Lock className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <QRCameraScanner
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
      />
    </>
  );
}
