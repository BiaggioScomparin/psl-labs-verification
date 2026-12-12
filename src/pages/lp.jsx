import { useState, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import compoundsData from '../data/compounds.json';
import {
  Search,
  X,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  QrCode,
  FlaskConical,
  Thermometer,
  Info,
  Calculator,
  ArrowLeft
} from 'lucide-react';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '5511999999999';

const CATEGORY_OPTIONS = [
  { id: 'TODOS', label: 'Todos' },
  { id: 'Metabolismo & Shape', label: 'Metabolismo & GLP-1' },
  { id: 'Regeneração & Articulações', label: 'Regeneração' },
  { id: 'Longevidade & Biohacking', label: 'Longevidade & NAD+' },
  { id: 'Estética & Pele', label: 'Estética & Pele' },
  { id: 'Cérebro & Foco', label: 'Cérebro & Foco' },
  { id: 'Massa Magra & GH', label: 'Massa Magra & GH' },
  { id: 'Imunidade & Vitalidade', label: 'Imunidade & Vitalidade' }
];

export default function PSLInformativeGuidePage() {
  const [currentView, setCurrentView] = useState('guide'); // 'guide' | 'calc'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [selectedDoses, setSelectedDoses] = useState({});
  const [activeCompound, setActiveCompound] = useState(null);

  // Estado da calculadora informativa
  const [calcPeptideSelect, setCalcPeptideSelect] = useState('100');
  const [calcManualMg, setCalcManualMg] = useState(100);
  const [calcWaterMl, setCalcWaterMl] = useState(5);
  const [calcDoseAmount, setCalcDoseAmount] = useState(2);
  const [calcDoseUnit, setCalcDoseUnit] = useState('mg');
  const [calcSyringeType, setCalcSyringeType] = useState(100);

  const compounds = useMemo(() => {
    return compoundsData.map((comp) => ({
      ...comp,
      defaultDoseIndex: comp.defaultDoseIndex || 0
    }));
  }, []);

  const handleSelectDose = (compoundId, doseIdx) => {
    setSelectedDoses((prev) => ({
      ...prev,
      [compoundId]: doseIdx
    }));
  };

  const filteredCompounds = useMemo(() => {
    return compounds.filter((comp) => {
      if (selectedCategory !== 'TODOS') {
        if (!comp.line?.toLowerCase().includes(selectedCategory.toLowerCase())) {
          return false;
        }
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = comp.name?.toLowerCase().includes(query);
        const matchesDesc = comp.desc?.toLowerCase().includes(query);
        const matchesLine = comp.line?.toLowerCase().includes(query);
        const matchesDose = comp.doses?.some(
          (d) => d.label?.toLowerCase().includes(query) || d.code?.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesDesc && !matchesLine && !matchesDose) return false;
      }

      return true;
    });
  }, [compounds, selectedCategory, searchQuery]);

  const openCalculatorForProduct = (doseNum, doseUnit) => {
    setCurrentView('calc');
    if (doseUnit === 'mg' && ['5', '10', '15', '20', '30', '50', '60', '80', '100'].includes(String(doseNum))) {
      setCalcPeptideSelect(String(doseNum));
    } else {
      setCalcPeptideSelect('custom');
      setCalcManualMg(doseUnit === 'mcg' ? doseNum / 1000 : doseNum);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const calcResults = useMemo(() => {
    const vialMg =
      calcPeptideSelect === 'custom'
        ? parseFloat(calcManualMg) || 10
        : parseFloat(calcPeptideSelect) || 10;
    const waterMl = parseFloat(calcWaterMl) || 2.0;
    const targetDose = parseFloat(calcDoseAmount) || 500;
    const targetDoseMg = calcDoseUnit === 'mcg' ? targetDose / 1000 : targetDose;

    const concentrationMgPerMl = vialMg / waterMl;
    const neededMl = targetDoseMg / concentrationMgPerMl;
    const units = neededMl * 100;
    const totalDoses = Math.max(1, Math.floor(vialMg / targetDoseMg));
    const roundedUnits = Math.round(units * 10) / 10;

    const ratio = Math.min(Math.max(roundedUnits / calcSyringeType, 0), 1);
    const barrelWidth = 230;
    const filledWidth = Math.max(ratio * barrelWidth, 4);

    return {
      vialMg,
      waterMl,
      concentrationMgPerMl,
      roundedUnits,
      totalDoses,
      filledWidth,
      plungerX: 30 + filledWidth,
      rodX: 30 + filledWidth + 2,
      thumbX: 30 + filledWidth + 140
    };
  }, [calcPeptideSelect, calcManualMg, calcWaterMl, calcDoseAmount, calcDoseUnit, calcSyringeType]);

  const openWhatsApp = (customText) => {
    const text =
      customText ||
      'Olá, PSL Labs! Vi o guia informativo e gostaria de tirar dúvidas ou receber atendimento pelo WhatsApp.';
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const openCompoundWhatsApp = (comp, dose) => {
    const label = dose?.label ? ` (${dose.label})` : '';
    openWhatsApp(
      `Olá, PSL Labs! Gostaria de mais informações sobre o composto ${comp.name}${label} (linha ${comp.line}).`
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased pb-20 md:pb-12 selection:bg-[#145C46] selection:text-white">
      <Head>
        <title>PSL Labs | Guia Informativo de Peptídeos</title>
        <meta
          name="description"
          content="Guia informativo oficial PSL Labs com fichas técnicas, concentrações de referência, calculadora de reconstituição e atendimento via WhatsApp."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#145C46" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </Head>

      {/* CABEÇALHO LIMPO COM LOGO OFICIAL PSL LABS */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center shrink-0" title="PSL Labs - Página Inicial">
            <img
              src="/brand/psl-labs-premium-synthesis-line.png"
              alt="PSL Labs - Premium Synthesis Line"
              className="h-9 sm:h-11 w-auto max-w-[145px] sm:max-w-none object-contain"
            />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setCurrentView('guide')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  currentView === 'guide'
                    ? 'bg-[#145C46] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Guia Informativo
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('calc')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  currentView === 'calc'
                    ? 'bg-[#145C46] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Calculadora
              </button>
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#145C46] bg-white border border-slate-200 px-3 py-2 rounded-lg transition"
            >
              <QrCode className="w-3.5 h-3.5 text-[#145C46]" />
              <span className="hidden sm:inline">Verificar QR</span>
            </Link>

            <button
              type="button"
              onClick={() => openWhatsApp()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#25D366] hover:bg-[#20ba5a] text-white px-3.5 py-2 rounded-lg transition cursor-pointer shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">

        {/* FAIXA INTRODUTÓRIA INFORMATIVA */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 mb-6 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#145C46]">
                <ShieldCheck className="w-4 h-4" />
                <span>Guia Técnico e Informativo · PT-BR</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Informações sobre Compostos PSL Labs
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Consulte a finalidade estudada, concentrações de referência, forma de conservação e orientações de
                reconstituição dos peptídeos. Caso queira atendimento ou mais detalhes, clique para falar no WhatsApp.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs">
                <span className="text-slate-500 block">Compostos</span>
                <strong className="text-slate-900 text-sm">{compounds.length} fichas</strong>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                <span className="text-emerald-700 block">Padrão Analítico</span>
                <strong className="text-[#145C46] text-sm">≥ 99,4% HPLC</strong>
              </div>
              <button
                type="button"
                onClick={() => openWhatsApp()}
                className="inline-flex items-center gap-2 bg-[#145C46] hover:bg-[#0f4a38] text-white font-semibold text-xs px-4 py-3 rounded-xl transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Atendimento no WhatsApp</span>
              </button>
            </div>
          </div>
        </section>

        {/* ================= GUIA INFORMATIVO ================= */}
        {currentView === 'guide' && (
          <div>
            {/* Busca e Filtros por Categoria */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-6">
              <div className="relative mb-3">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar composto por nome, área ou concentração (ex: GHK-Cu, KLOW, BPC-157, 100mg)..."
                  className="w-full pl-10 pr-10 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#145C46] focus:bg-white transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                      selectedCategory === cat.id
                        ? 'bg-[#145C46] text-white'
                        : 'bg-[#F8FAFC] text-slate-600 border border-slate-200 hover:border-[#145C46]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Contador */}
            <div className="flex items-center justify-between mb-4 px-1 text-xs text-slate-500">
              <span>
                Exibindo <strong className="text-slate-900">{filteredCompounds.length}</strong> composto(s)
              </span>
              <span className="text-[#145C46] font-medium">
                Conteúdo informativo e técnico
              </span>
            </div>

            {/* Grid de Fichas Informativas */}
            {filteredCompounds.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                Nenhum composto encontrado para &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCompounds.map((comp) => {
                  const doseIdx = selectedDoses[comp.id] ?? (comp.defaultDoseIndex || 0);
                  const currentDose = comp.doses[doseIdx] || comp.doses[0];

                  return (
                    <article
                      key={comp.id}
                      className={`bg-white rounded-2xl border p-5 flex flex-col justify-between shadow-xs transition ${
                        comp.isTopSeller
                          ? 'border-emerald-300 ring-1 ring-emerald-100'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        {/* Badges fáceis de identificar */}
                        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                          <span className="text-[11px] font-semibold text-[#145C46] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            {comp.line}
                          </span>
                          <span className="text-[11px] font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">
                            HPLC ≥ 99,4%
                          </span>
                        </div>

                        <h2 className="text-lg font-extrabold text-slate-900 leading-snug mb-1.5">
                          {comp.name}
                        </h2>

                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                          {comp.desc}
                        </p>

                        {/* Concentrações de referência */}
                        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 mb-4">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-2">
                            <span>Concentração de referência</span>
                            <span>{comp.doses.length} opção(ões)</span>
                          </div>

                          {comp.doses.length > 5 ? (
                            <select
                              value={doseIdx}
                              onChange={(e) => handleSelectDose(comp.id, parseInt(e.target.value, 10))}
                              className="w-full h-9 px-2.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#145C46]"
                            >
                              {comp.doses.map((d, i) => (
                                <option key={d.code} value={i}>
                                  {d.label} (Código: {d.code})
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {comp.doses.map((d, i) => {
                                const isActive = doseIdx === i;
                                return (
                                  <button
                                    key={d.code}
                                    type="button"
                                    onClick={() => handleSelectDose(comp.id, i)}
                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                      isActive
                                        ? 'bg-[#145C46] text-white'
                                        : 'bg-white border border-slate-200 text-slate-700 hover:border-[#145C46]'
                                    }`}
                                  >
                                    {d.label}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          <div className="mt-2.5 pt-2 border-t border-slate-200/80 text-[11px] text-slate-500 space-y-1">
                            <div className="flex items-center gap-1.5">
                              <FlaskConical className="w-3.5 h-3.5 text-[#145C46] shrink-0" />
                              <span>Apresentação liofilizada estéril ({currentDose.label})</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Thermometer className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                              <span>Conservar refrigerado entre 2°C e 8°C após diluição</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Ações informativas + WhatsApp */}
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => openCompoundWhatsApp(comp, currentDose)}
                          className="w-full h-10 bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Consultar no WhatsApp</span>
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveCompound({ comp, dose: currentDose })}
                            className="h-9 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Info className="w-3.5 h-3.5 text-[#145C46]" />
                            <span>Ver Ficha</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openCalculatorForProduct(currentDose.doseNum, currentDose.doseUnit)}
                            className="h-9 bg-white hover:bg-emerald-50 border border-emerald-200 text-[#145C46] font-semibold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Calculator className="w-3.5 h-3.5" />
                            <span>Calcular</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= CALCULADORA INFORMATIVA ================= */}
        {currentView === 'calc' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 shadow-xs max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-semibold uppercase text-[#145C46] tracking-wider block mb-1">
                  Ferramenta Matemática Educacional
                </span>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Calculadora de Reconstituição
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCurrentView('guide')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#145C46] border border-slate-200 px-3 py-2 rounded-lg cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao Guia</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-start mb-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    1. Concentração do Frasco (mg)
                  </label>
                  <select
                    value={calcPeptideSelect}
                    onChange={(e) => setCalcPeptideSelect(e.target.value)}
                    className="w-full h-11 px-3 bg-white border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:border-[#145C46]"
                  >
                    <option value="5">5 mg</option>
                    <option value="10">10 mg (ex: BPC-157, Tirzepatida)</option>
                    <option value="15">15 mg</option>
                    <option value="20">20 mg</option>
                    <option value="30">30 mg</option>
                    <option value="50">50 mg (ex: GHK-Cu 50 mg)</option>
                    <option value="60">60 mg</option>
                    <option value="80">80 mg (ex: KLOW Blend 80 mg)</option>
                    <option value="100">100 mg (ex: GHK-Cu 100 mg)</option>
                    <option value="custom">Outro valor manual...</option>
                  </select>
                </div>

                {calcPeptideSelect === 'custom' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Massa total no frasco (mg)
                    </label>
                    <input
                      type="number"
                      value={calcManualMg}
                      onChange={(e) => setCalcManualMg(e.target.value)}
                      className="w-full h-11 px-3 bg-white border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:border-[#145C46]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    2. Água Bacteriostática Adicionada (mL)
                  </label>
                  <select
                    value={String(calcWaterMl)}
                    onChange={(e) => setCalcWaterMl(parseFloat(e.target.value))}
                    className="w-full h-11 px-3 bg-white border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:border-[#145C46]"
                  >
                    <option value="1">1,0 mL</option>
                    <option value="2">2,0 mL</option>
                    <option value="3">3,0 mL (padrão frasco 3 mL)</option>
                    <option value="4">4,0 mL</option>
                    <option value="5">5,0 mL (ideal para GHK-Cu 100 mg)</option>
                    <option value="10">10,0 mL (frasco 10 mL)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    3. Referência de Dose por Fração
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={calcDoseAmount}
                      onChange={(e) => setCalcDoseAmount(parseFloat(e.target.value) || 0)}
                      className="flex-1 h-11 px-3 bg-white border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:border-[#145C46]"
                    />
                    <select
                      value={calcDoseUnit}
                      onChange={(e) => setCalcDoseUnit(e.target.value)}
                      className="w-24 h-11 px-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#145C46]"
                    >
                      <option value="mg">mg</option>
                      <option value="mcg">mcg</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    4. Tipo de Seringa (U-100)
                  </label>
                  <select
                    value={calcSyringeType}
                    onChange={(e) => setCalcSyringeType(parseInt(e.target.value, 10))}
                    className="w-full h-11 px-3 bg-white border border-slate-300 rounded-xl text-sm font-medium focus:outline-none focus:border-[#145C46]"
                  >
                    <option value={100}>Seringa 1,0 mL (100 UI)</option>
                    <option value={50}>Seringa 0,5 mL (50 UI)</option>
                    <option value={30}>Seringa 0,3 mL (30 UI)</option>
                  </select>
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-5 text-center space-y-4">
                <div className="bg-[#145C46] text-white p-5 rounded-xl">
                  <div className="text-xs text-emerald-100 font-medium">
                    Marca equivalente na seringa U-100
                  </div>
                  <div className="text-4xl font-extrabold my-1">
                    {calcResults.roundedUnits} UI
                  </div>
                  <div className="text-xs text-emerald-100">
                    {(calcResults.roundedUnits / 100).toFixed(3)} mL
                  </div>
                </div>

                <div className="w-full py-1">
                  <svg viewBox="0 0 320 80" className="w-full h-auto max-h-20">
                    <rect x="30" y="20" width="230" height="40" rx="4" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <rect x="30" y="22" width={calcResults.filledWidth} height="36" fill="#10B981" opacity="0.75" />
                    <rect x={calcResults.plungerX} y="16" width="6" height="48" fill="#145C46" rx="2" />
                    <rect x={calcResults.rodX} y="36" width="140" height="8" fill="#94A3B8" />
                    <rect x={calcResults.thumbX} y="22" width="12" height="36" rx="3" fill="#64748B" />
                    <polygon points="30,28 16,36 16,44 30,52" fill="#94A3B8" />
                    <line x1="16" y1="40" x2="0" y2="40" stroke="#64748B" strokeWidth="2" />
                    <text x="30" y="14" fontSize="9" fontWeight="700" fill="#64748B" textAnchor="middle">0</text>
                    <text x="145" y="14" fontSize="9" fontWeight="700" fill="#64748B" textAnchor="middle">{calcSyringeType / 2}</text>
                    <text x="260" y="14" fontSize="9" fontWeight="700" fill="#64748B" textAnchor="middle">{calcSyringeType} UI</text>
                  </svg>
                </div>

                <div className="text-xs text-slate-700 space-y-1">
                  <div>
                    Rendimento teórico: <strong>{calcResults.totalDoses} frações</strong>
                  </div>
                  <div className="text-[#145C46] font-semibold">
                    Concentração: {calcResults.concentrationMgPerMl.toFixed(2)} mg/mL
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openWhatsApp(
                      `Olá, PSL Labs! Tenho dúvidas sobre diluição/preparo de um frasco de ${calcResults.vialMg} mg com ${calcResults.waterMl} mL.`
                    )
                  }
                  className="w-full py-3 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Tirar Dúvidas no WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Guia de 3 passos */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { num: '1', title: 'Higienização', text: 'Limpe a tampa de borracha do frasco e da água bacteriostática com álcool 70%.' },
                { num: '2', title: 'Transferência Suave', text: 'Deixe o diluente escorrer pela parede interna do vidro, sem jato direto no pó.' },
                { num: '3', title: 'Dissolução e Geladeira', text: 'Gire suavemente por 20s sem agitar. Conserve refrigerado entre 2°C e 8°C.' }
              ].map((s) => (
                <div key={s.num} className="bg-[#F8FAFC] border border-slate-200 p-4 rounded-xl">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-[#145C46] flex items-center justify-center font-bold text-xs mb-2">
                    {s.num}
                  </div>
                  <div className="font-bold text-xs text-slate-900 mb-1">{s.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* MODAL INFORMATIVO DO COMPOSTO */}
      {activeCompound && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setActiveCompound(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="inline-block text-[11px] font-semibold text-[#145C46] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mb-2">
              {activeCompound.comp.line}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mb-2">
              {activeCompound.comp.name}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {activeCompound.comp.desc}
            </p>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 space-y-2 text-xs mb-5">
              <div className="flex justify-between">
                <span className="text-slate-500">Concentração selecionada</span>
                <strong className="text-slate-900">{activeCompound.dose?.label}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pureza analítica</span>
                <strong className="text-[#145C46]">≥ 99,4% (HPLC)</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Armazenamento</span>
                <strong className="text-slate-900">2°C a 8°C (refrigerado)</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Código de referência</span>
                <strong className="font-mono text-slate-800">{activeCompound.dose?.code}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const d = activeCompound.dose;
                  setActiveCompound(null);
                  openCalculatorForProduct(d.doseNum, d.doseUnit);
                }}
                className="h-11 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Calculator className="w-4 h-4 text-[#145C46]" />
                <span>Simular Diluição</span>
              </button>

              <button
                type="button"
                onClick={() => openCompoundWhatsApp(activeCompound.comp, activeCompound.dose)}
                className="h-11 bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Falar no WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTÃO FLUTUANTE WHATSAPP */}
      <button
        type="button"
        onClick={() => openWhatsApp()}
        className="fixed right-4 bottom-20 md:bottom-6 z-30 bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold text-xs px-4 py-3 rounded-full shadow-lg flex items-center gap-2 cursor-pointer transition"
        title="Falar no WhatsApp PSL Labs"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="hidden sm:inline">Falar no WhatsApp</span>
      </button>

      {/* BARRA INFERIOR MOBILE LIMPA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 h-16 flex items-center justify-around md:hidden">
        <button
          type="button"
          onClick={() => setCurrentView('guide')}
          className={`flex flex-col items-center justify-center flex-1 h-full text-[11px] font-semibold cursor-pointer ${
            currentView === 'guide' ? 'text-[#145C46]' : 'text-slate-500'
          }`}
        >
          <Sparkles className="w-4 h-4 mb-0.5" />
          <span>Guia</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('calc')}
          className={`flex flex-col items-center justify-center flex-1 h-full text-[11px] font-semibold cursor-pointer ${
            currentView === 'calc' ? 'text-[#145C46]' : 'text-slate-500'
          }`}
        >
          <Calculator className="w-4 h-4 mb-0.5" />
          <span>Calculadora</span>
        </button>

        <Link
          href="/"
          className="flex flex-col items-center justify-center flex-1 h-full text-[11px] font-semibold text-slate-500"
        >
          <QrCode className="w-4 h-4 mb-0.5" />
          <span>Verificar QR</span>
        </Link>

        <button
          type="button"
          onClick={() => openWhatsApp()}
          className="flex flex-col items-center justify-center flex-1 h-full text-[11px] font-semibold text-[#145C46] cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 mb-0.5" />
          <span>WhatsApp</span>
        </button>
      </div>
    </div>
  );
}
