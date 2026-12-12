import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import QRCameraScanner from '../components/QRCameraScanner';
import { useLanguage } from '../context/LanguageContext';
import { ShieldCheck, QrCode, Search, Camera } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [inputCode, setInputCode] = useState('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const handleVerify = (e) => {
    e.preventDefault();
    const clean = inputCode.trim();
    if (!clean) return;
    router.push(`/v/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <Head>
        <title>PSL LABS | Verificação Oficial de Autenticidade</title>
        <meta
          name="description"
          content="Escaneie o QR Code ou digite o código do frasco para confirmar a originalidade do seu produto PSL LABS."
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>

      <Navbar />

      <main className="flex-grow flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
        <div className="w-full max-w-xl space-y-6">

          {/* Cabeçalho simples e direto */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-[#145C46] dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {lang === 'py'
                  ? 'Verificación Oficial · PSL LABS'
                  : lang === 'en'
                    ? 'Official Verification · PSL LABS'
                    : 'Verificação Oficial · PSL LABS'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t.hero.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-md mx-auto">
              {t.hero.terminalSub}
            </p>
          </div>

          {/* Card único de escaneamento e verificação */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">

            {/* Ação principal: Câmera QR Code */}
            <button
              type="button"
              onClick={() => setIsCameraOpen(true)}
              className="w-full bg-[#145C46] hover:bg-[#0f4a38] active:scale-[0.99] text-white font-semibold py-4 px-5 rounded-xl flex items-center justify-center gap-2.5 transition cursor-pointer text-sm sm:text-base shadow-xs"
            >
              <Camera className="w-5 h-5" />
              <span>{t.hero.scanCameraBtn}</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              <span className="px-3 text-xs font-medium text-slate-400">
                {lang === 'py' ? 'o ingrese el código' : lang === 'en' ? 'or enter code' : 'ou digite o código'}
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            </div>

            {/* Formulário manual de código */}
            <form onSubmit={handleVerify} className="space-y-3">
              <div className="relative">
                <QrCode className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  placeholder={t.hero.inputPlaceholder}
                  className="w-full pl-10 pr-4 py-3.5 bg-[#F8FAFC] dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono text-sm sm:text-base uppercase tracking-wider placeholder:text-slate-400 placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-[#145C46] focus:border-transparent transition font-semibold"
                />
              </div>

              <button
                type="submit"
                disabled={!inputCode.trim()}
                className="w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-45 text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer text-sm"
              >
                <Search className="w-4 h-4" />
                <span>{t.hero.verifyBtn}</span>
              </button>
            </form>
          </div>

          {/* Legenda rápida de resultado */}
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-300 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
              <span>Original</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-300 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
              <span>Já Lido</span>
            </div>
            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-900 dark:text-red-300 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0" />
              <span>Inválido</span>
            </div>
          </div>

        </div>
      </main>

      <Footer />

      <QRCameraScanner
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
      />
    </div>
  );
}
