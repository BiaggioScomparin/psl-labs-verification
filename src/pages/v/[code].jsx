import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import QRCameraScanner from '../../components/QRCameraScanner';
import { useLanguage } from '../../context/LanguageContext';
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  FlaskConical,
  FileText,
  ArrowLeft,
  RefreshCw,
  Clock,
  Camera,
  CheckCircle2,
  Download,
  ExternalLink
} from 'lucide-react';

const COA_BY_PRODUCT = {
  'ghk-cu-100-mg': {
    reportNo: 'PTL278005',
    lab: 'Peptiloom · Peptide Reports',
    receivedDate: '26/10/2026',
    reportedDate: '29/10/2026',
    sku: 'CU100',
    labBatch: 'LOT-5LXO-01',
    purity: '99.78% (HPLC-UV)',
    netContent: '102.52 mg',
    appearance: 'Pó Liofilizado Azul (Blue Lyophilized Powder)',
    identity: 'Confirmado · GHK-Cu (LC-MS)',
    massPeaks: '[M+2H]²⁺ 171.100 · [M+H]⁺ 341.000',
    fentanyl: 'Não Detectado (No Fentanyl Detected)',
    approval: 'Evan Brooks',
    method: 'HPLC com detecção UV acoplado à espectrometria de massas (LC-MS / LCMS/MS).',
    pdfUrl: '/docs/coa-ghk-cu-100mg.pdf',
    pdfFilename: 'COA-GHK-Cu-100mg-PTL278005.pdf'
  },
  'retatrutida-80mg': {
    reportNo: 'PTL771764',
    lab: 'Peptiloom · Peptide Reports',
    receivedDate: '06/11/2026',
    reportedDate: '09/11/2026',
    sku: 'RT80',
    labBatch: 'LOT-GMP-LY9-KC',
    purity: '99.78% (HPLC-UV)',
    netContent: '82.64 mg',
    appearance: 'Pó Liofilizado Branco (White Lyophilized Powder)',
    identitySummary: 'Confirmado (GLP-3R 80mg)',
    identity: 'Confirmado · GLP RT (LC-MS)',
    massPeaks: '[M+4H]⁴⁺ 1183.300 · [M+3H+K]⁴⁺ 1192.800 · [M+3H]³⁺ 1577.400',
    approval: 'Evan Brooks',
    method: 'HPLC com detecção UV acoplado à espectrometria de massas (LC-MS / LCMS/MS).',
    pdfUrl: '/docs/coa-retatrutida-80mg.pdf',
    pdfFilename: 'COA-Retatrutida-80mg-PTL771764.pdf'
  },
  'klow-80mg': {
    reportNo: 'PTL786441',
    lab: 'Peptiloom · Peptide Reports',
    receivedDate: '26/10/2026',
    reportedDate: '29/10/2026',
    sku: 'KLOW',
    labBatch: 'LOT-GZZHG-LXD-KC',
    purity: '99.73% (HPLC-UV)',
    netContent: '83.64 mg (Blend 80 mg Nominal)',
    appearance: 'Pó Liofilizado Azul (Blue Lyophilized Powder)',
    identity: 'Confirmado · GHK-Cu / KPV / Thymosin Beta-4 / BPC-157',
    massPeaks: 'Todos os 4 peptídeos confirmados por LC-MS',
    fentanyl: 'Não Detectado (No Fentanyl Detected)',
    metals: 'Aprovado (ICP-MS · As, Cd, Pb, Hg abaixo dos limites)',
    endotoxin: 'Aprovado (USP <85> · ≤1 EU/mL)',
    microbial: 'Aprovado (PCR · Sem DNA microbiano detectável)',
    approval: 'Evan Brooks',
    method: 'HPLC-UV acoplado à espectrometria de massas (LC-MS), ICP-MS (metais pesados), USP <85> LAL (endotoxina) e PCR microbiano.',
    components: [
      {
        name: 'GHK-Cu (Tripeptídeo de Cobre)',
        nominal: '50 mg',
        analytical: '52.11 mg',
        vials: 'Frasco 1: 52.47 mg · Frasco 2: 51.74 mg',
        role: 'Remodelação dérmica, síntese de colágeno e regeneração tecidual'
      },
      {
        name: 'KPV (Tripeptídeo Lys-Pro-Val)',
        nominal: '10 mg',
        analytical: '10.35 mg',
        vials: 'Frasco 1: 10.47 mg · Frasco 2: 10.23 mg',
        role: 'Modulação anti-inflamatória derivada do hormônio alfa-MSH'
      },
      {
        name: 'BPC-157 (Pentadecapeptídeo)',
        nominal: '10 mg',
        analytical: '10.65 mg',
        vials: 'Frasco 1: 10.75 mg · Frasco 2: 10.55 mg',
        role: 'Suporte à recuperação tendínea, articular, muscular e gastrointestinal'
      },
      {
        name: 'Thymosin Beta-4 (TB-500 / Tβ4)',
        nominal: '10 mg',
        analytical: '10.53 mg',
        vials: 'Frasco 1: 10.69 mg · Frasco 2: 10.36 mg',
        role: 'Migração celular, reparo tecidual e recuperação estrutural'
      }
    ],
    pdfUrl: '/docs/coa-klow-80mg.pdf',
    pdfFilename: 'COA-KLOW-80mg-PTL786441.pdf'
  },
  'tirzepatida-30mg': {
    reportNo: 'PTL646845',
    lab: 'Peptiloom · Peptide Reports',
    receivedDate: '16/10/2026',
    reportedDate: '19/10/2026',
    sku: 'TR30',
    labBatch: 'LOT-4K-LXD-01',
    purity: '99.70% (HPLC-UV)',
    netContent: '32.90 mg',
    appearance: 'Pó Liofilizado Branco (White Lyophilized Powder)',
    identitySummary: 'Confirmado (GLP-2T 30mg)',
    identity: 'Confirmado · GLP TZ (LC-MS)',
    massPeaks: '[M+4H]⁴⁺ 1203.900 · [M+3H+K]⁴⁺ 1213.300 · [M+3H]³⁺ 1604.700',
    approval: 'Evan Brooks',
    method: 'HPLC com detecção UV acoplado à espectrometria de massas (LC-MS / LCMS/MS).',
    sha256: '60fa44aef3fc2c016500e565ff64bb6d0991577bad1d08acc4c11a8c12767ed2',
    verifyUrl: 'https://verify.peptiloom.com/tests/TR30_KHCPQDE97X36?a=LOT-4K-LXD-01'
  },
  'retatrutida-60mg': {
    reportNo: 'PTL257435',
    lab: 'Peptiloom · Peptide Reports',
    receivedDate: '29/10/2026',
    reportedDate: '01/11/2026',
    sku: 'RT60',
    labBatch: 'LOT-4LY1-01',
    purity: '99.74% (HPLC-UV)',
    netContent: '61.92 mg',
    appearance: 'Pó Liofilizado Branco (White Lyophilized Powder)',
    identitySummary: 'Confirmado (GLP-3R 60mg)',
    identity: 'Confirmado · GLP RT (LC-MS)',
    massPeaks: '[M+4H]⁴⁺ 1183.300 · [M+3H+K]⁴⁺ 1192.800 · [M+3H]³⁺ 1577.400',
    approval: 'Evan Brooks',
    method: 'HPLC com detecção UV acoplado à espectrometria de massas (LC-MS / LCMS/MS).',
    pdfUrl: '/docs/coa-retatrutida-60mg.pdf',
    pdfFilename: 'COA-Retatrutida-60mg-PTL257435.pdf'
  }
};

export default function VerificationPage() {
  const router = useRouter();
  const { code } = router.query;
  const { lang, t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const lastVerifiedCodeRef = useRef('');

  useEffect(() => {
    const rawCode = Array.isArray(code) ? code[0] : code;
    if (!rawCode) return;

    const cleanCode = String(rawCode).trim().toUpperCase();
    if (!/^[A-Z0-9-]{3,32}$/.test(cleanCode)) {
      setError(true);
      setLoading(false);
      return;
    }

    if (lastVerifiedCodeRef.current === cleanCode) return;
    lastVerifiedCodeRef.current = cleanCode;

    setLoading(true);
    fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: cleanCode })
    })
      .then(async (res) => {
        if (!res.ok) {
          setError(true);
          setLoading(false);
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (json) {
          setData(json);
          setError(false);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(true);
        setLoading(false);
      });
  }, [code]);

  const formatDate = (isoString) => {
    if (!isoString) return '--';
    try {
      const d = new Date(isoString);
      return d.toLocaleString(lang === 'py' ? 'es-PY' : 'pt-BR', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch {
      return isoString;
    }
  };

  const getCoaData = (product) => {
    if (!product) return null;
    const id = (product.id || '').toLowerCase();
    const name = (product.name || '').toUpperCase();
    if (COA_BY_PRODUCT[id]) return COA_BY_PRODUCT[id];
    if (name.includes('GHK') && name.includes('100')) return COA_BY_PRODUCT['ghk-cu-100-mg'];
    if ((name.includes('RETATRUTID') || name.includes('GLP-3R') || name.includes('RT80')) && name.includes('80')) return COA_BY_PRODUCT['retatrutida-80mg'];
    if ((name.includes('RETATRUTID') || name.includes('GLP-3R') || name.includes('RT60')) && name.includes('60')) return COA_BY_PRODUCT['retatrutida-60mg'];
    if (name.includes('KLOW') && name.includes('80')) return COA_BY_PRODUCT['klow-80mg'];
    if ((name.includes('TIRZEPATID') || name.includes('GLP-2T') || name.includes('TR30')) && name.includes('30')) return COA_BY_PRODUCT['tirzepatida-30mg'];
    return null;
  };

  const coa = getCoaData(data?.product);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Head>
        <title>
          {data?.product?.name ? `${data.product.name} | Verificação PSL LABS` : 'Verificação de Autenticidade | PSL LABS'}
        </title>
      </Head>

      <Navbar />

      <main className="flex-grow py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">

        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 text-xs text-slate-600 hover:text-[#145C46] dark:text-slate-400 dark:hover:text-emerald-400 transition cursor-pointer font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Início</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCameraOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs bg-white dark:bg-slate-900 hover:bg-slate-50 text-sky-700 dark:text-sky-400 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Escanear Outro QR</span>
          </button>
        </div>

        {loading ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
            <RefreshCw className="w-9 h-9 text-[#145C46] animate-spin mx-auto mb-4" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Consultando Autenticidade...</h2>
            <p className="text-sm text-slate-500">Verificando lote oficial PSL LABS</p>
          </div>
        ) : error || !data?.found ? (
          /* ESTADO VERMELHO: CÓDIGO INVÁLIDO */
          <div className="bg-white dark:bg-slate-900 border-2 border-red-500 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-red-600 text-white px-6 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span className="flex items-center gap-2">
                <XCircle className="w-4 h-4" />
                Código Não Reconhecido
              </span>
              <span>Status: Inválido</span>
            </div>

            <div className="p-8 sm:p-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600 mx-auto mb-5">
                <XCircle className="w-9 h-9" />
              </div>

              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
                {t.status.invalidTitle}
              </h1>
              <p className="text-slate-600 dark:text-slate-300 max-w-lg mx-auto mb-5 text-sm">
                {t.status.invalidSub}
              </p>

              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-4 max-w-lg mx-auto text-xs text-red-800 dark:text-red-300 leading-relaxed mb-6">
                {t.status.invalidAlert}
              </div>

              <div className="text-xs text-slate-500 font-mono mb-6">
                Código consultado: <strong className="text-red-600">{code}</strong>
              </div>

              <button
                type="button"
                onClick={() => router.push('/')}
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3 rounded-xl text-xs transition cursor-pointer"
              >
                Verificar Outro Código
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">

            {data.scanCount === 1 ? (
              /* ESTADO VERDE: ORIGINAL (1ª CONSULTA) */
              <div className="bg-white dark:bg-slate-900 border-2 border-emerald-500 rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-[#145C46] text-white px-6 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Produto Original Confirmado
                  </span>
                  <span>1ª Consulta</span>
                </div>

                <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                    <ShieldCheck className="w-9 h-9" />
                  </div>
                  <div className="flex-grow">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-2">
                      {t.status.firstScanNotice}
                    </span>
                    <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
                      {t.status.authenticTitle}
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                      {t.status.authenticSub}
                    </p>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-emerald-600" />
                        <span>{t.status.firstScanAt}: <strong className="text-slate-900 dark:text-white">{formatDate(data.firstScannedAt)}</strong></span>
                      </div>
                      <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                        {t.status.scanCounter}: 1
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ESTADO AMARELO/ÂMBAR: CONSULTAS MÚLTIPLAS */
              <div className="bg-white dark:bg-slate-900 border-2 border-amber-500 rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-amber-500 text-white px-6 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Atenção: Código Já Consultado
                  </span>
                  <span>{data.scanCount} Consultas</span>
                </div>

                <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                  <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                    <AlertTriangle className="w-9 h-9" />
                  </div>
                  <div className="flex-grow">
                    <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
                      {t.status.warningTitle}
                    </h1>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                      {t.status.warningSub}
                    </p>
                    <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed mb-4">
                      {t.status.warningAlert}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-500 border-t border-slate-100 dark:border-slate-800 pt-3">
                      <div>
                        {t.status.firstScanAt}:{' '}
                        <strong className="text-slate-900 dark:text-white font-mono">{formatDate(data.firstScannedAt)}</strong>
                      </div>
                      <div>
                        {t.status.lastScanAt}:{' '}
                        <strong className="text-amber-700 dark:text-amber-400 font-mono">{formatDate(data.lastScannedAt)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Ficha Limpa do Produto */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800">
                <img
                  src="/brand/psl-labs-premium-synthesis-line.png"
                  alt="PSL LABS"
                  className="h-7 w-auto dark:hidden"
                />
                <img
                  src="/brand/psl-labs-premium-synthesis-line-white.png"
                  alt="PSL LABS"
                  className="h-7 w-auto hidden dark:block"
                />
                <span className="text-xs font-mono text-slate-400">Registro Oficial PSL LABS</span>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start mb-6">
                <img
                  src={data.product?.image || '/brand/psl-labs-premium-synthesis-line.png'}
                  alt={data.product?.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/brand/psl-labs-premium-synthesis-line.png';
                  }}
                  className="w-24 h-24 object-contain rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950 p-2 shrink-0"
                />
                <div className="text-center sm:text-left">
                  <span className="text-xs text-[#145C46] dark:text-emerald-400 font-semibold uppercase tracking-wider block mb-1">
                    {data.product?.category || 'Peptídeo Bioativo'}
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
                    {data.product?.name || 'GHK CU'}
                  </h2>
                  <p className="text-xs text-slate-500 font-mono mb-2">
                    {data.product?.chemicalName}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                    {lang === 'py' ? data.product?.description_py : data.product?.description_pt}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
                <div className="bg-[#F8FAFC] dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 mb-0.5">{t.status.codeLabel}</div>
                  <div className="text-sm font-mono font-bold text-[#145C46] dark:text-emerald-400 break-all">{data.code}</div>
                </div>
                <div className="bg-[#F8FAFC] dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 mb-0.5">{t.status.batchLabel}</div>
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white">{data.batchNumber}</div>
                </div>
                <div className="bg-[#F8FAFC] dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 mb-0.5">{t.status.purityLabel}</div>
                  <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                    {coa ? coa.purity : (data.product?.purity || '99.4% (HPLC)')}
                  </div>
                </div>
                <div className="bg-[#F8FAFC] dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 mb-0.5">{t.status.mfgLabel}</div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{data.mfgDate}</div>
                </div>
                <div className="bg-[#F8FAFC] dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 mb-0.5">{t.status.expLabel}</div>
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{data.expDate}</div>
                </div>
                <div className="bg-[#F8FAFC] dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 mb-0.5">{t.status.originLabel}</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">🇵🇾 {t.status.originVal}</div>
                </div>
              </div>

              {(data.product?.storage_pt || data.product?.storage_py) && (
                <div className="mt-5 p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 flex items-start gap-3 text-xs text-slate-700 dark:text-slate-300">
                  <FlaskConical className="w-5 h-5 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-900 dark:text-white block mb-0.5">{t.status.storageLabel}:</strong>
                    <span>{lang === 'py' ? data.product?.storage_py : data.product?.storage_pt}</span>
                  </div>
                </div>
              )}

              {/* SEÇÃO DO LAUDO COA LABORATORIAL + DOWNLOAD */}
              {coa && (
                <div className="mt-6 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-200/80 dark:border-emerald-800/60 pb-3.5">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#145C46] dark:text-emerald-400 block">
                        Certificado de Análise Laboratorial (CoA)
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {coa.lab} · Relatório {coa.reportNo}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Recebido: {coa.receivedDate} • Emitido: {coa.reportedDate} • SKU: {coa.sku} • Lote Lab: {coa.labBatch}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {coa.pdfUrl ? (
                        <>
                          <a
                            href={coa.pdfUrl}
                            download={coa.pdfFilename}
                            className="inline-flex items-center gap-2 bg-[#145C46] hover:bg-[#0f4a38] text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition shadow-xs"
                          >
                            <Download className="w-4 h-4" />
                            <span>Baixar Laudo CoA (PDF)</span>
                          </a>
                          <a
                            href={coa.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-semibold text-xs px-3 py-2.5 rounded-xl transition"
                            title="Abrir PDF em nova aba"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Abrir</span>
                          </a>
                        </>
                      ) : coa.verifyUrl ? (
                        <a
                          href={coa.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-[#145C46] hover:bg-[#0f4a38] text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition shadow-xs"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Ver Laudo Oficial (Peptiloom)</span>
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 block">Pureza (HPLC-UV)</span>
                      <strong className="text-sm text-[#145C46] dark:text-emerald-400">{coa.purity}</strong>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 block">Conteúdo Líquido</span>
                      <strong className="text-sm text-[#145C46] dark:text-emerald-400">{coa.netContent}</strong>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 block">
                        {coa.fentanyl ? 'Fentanil' : 'Identidade (Resumo)'}
                      </span>
                      <strong className="text-xs text-slate-900 dark:text-white">
                        {coa.fentanyl || coa.identitySummary || 'Confirmado'}
                      </strong>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 block">Identidade (LC-MS)</span>
                      <strong className="text-xs text-slate-900 dark:text-white">{coa.identity}</strong>
                      <span className="text-[10px] font-mono text-slate-500 block mt-0.5">{coa.massPeaks}</span>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 block">Aparência</span>
                      <strong className="text-xs text-slate-900 dark:text-white">{coa.appearance}</strong>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[11px] text-slate-500 block">Aprovação Interna</span>
                      <strong className="text-xs text-slate-900 dark:text-white">{coa.approval}</strong>
                    </div>
                  </div>

                  {coa.components && coa.components.length > 0 && (
                    <div className="bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-800/80 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#145C46] dark:text-emerald-400 uppercase tracking-wider">
                          Composição Analítica dos Componentes (Blend 4 Peptídeos · 80 mg)
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          Pureza HPLC-UV: {coa.purity}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        {coa.components.map((comp) => (
                          <div
                            key={comp.name}
                            className="p-3 rounded-lg bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <strong className="text-slate-900 dark:text-white">{comp.name}</strong>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-[#145C46] dark:text-emerald-300 font-bold text-[11px] shrink-0">
                                {comp.analytical}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              Nominal: <strong>{comp.nominal}</strong> · {comp.vials}
                            </div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-300">
                              {comp.role}
                            </div>
                          </div>
                        ))}
                      </div>
                      {(coa.metals || coa.endotoxin || coa.microbial) && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                          {coa.metals && (
                            <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900">
                              <span className="text-slate-500 block">Metais Pesados</span>
                              <strong className="text-slate-800 dark:text-slate-200">{coa.metals}</strong>
                            </div>
                          )}
                          {coa.endotoxin && (
                            <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900">
                              <span className="text-slate-500 block">Endotoxina</span>
                              <strong className="text-slate-800 dark:text-slate-200">{coa.endotoxin}</strong>
                            </div>
                          )}
                          {coa.microbial && (
                            <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900">
                              <span className="text-slate-500 block">Controle Microbiano</span>
                              <strong className="text-slate-800 dark:text-slate-200">{coa.microbial}</strong>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Método: {coa.method}
                    {coa.sha256 && (
                      <span className="block font-mono text-[10px] mt-1 break-all">
                        SHA-256 Original: {coa.sha256}
                      </span>
                    )}
                  </p>
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                {coa?.pdfUrl ? (
                  <a
                    href={coa.pdfUrl}
                    download={coa.pdfFilename}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#145C46] dark:text-emerald-400 hover:underline"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Baixar Laudo CoA ({coa.reportNo})</span>
                  </a>
                ) : coa?.verifyUrl ? (
                  <a
                    href={coa.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#145C46] dark:text-emerald-400 hover:underline"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Consultar Laudo Original ({coa.reportNo})</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 text-xs text-slate-500">
                    <FileText className="w-4 h-4" />
                    <span>Laudo analítico validado para o lote {data.batchNumber}</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs bg-sky-600 hover:bg-sky-700 text-white font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Escanear Outro Produto</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <QRCameraScanner
          isOpen={isCameraOpen}
          onClose={() => setIsCameraOpen(false)}
        />
      </main>

      <Footer />
    </div>
  );
}
