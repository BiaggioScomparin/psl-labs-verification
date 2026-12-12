import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 py-6 transition-colors duration-200 text-xs">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/brand/psl-labs-premium-synthesis-line.png"
            alt="PSL LABS - Premium Synthesis Line"
            className="h-7 w-auto object-contain dark:hidden"
          />
          <img
            src="/brand/psl-labs-premium-synthesis-line-white.png"
            alt="PSL LABS - Premium Synthesis Line"
            className="h-7 w-auto object-contain hidden dark:block"
          />
        </div>

        <p className="text-center sm:text-right">
          © {new Date().getFullYear()} PSL LABS S.A. · Sistema Oficial de Verificação de Autenticidade · {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
