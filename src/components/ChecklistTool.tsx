import React, { useState, useEffect } from 'react';
import { CheckSquare, CheckCircle, AlertTriangle, ShieldCheck, RefreshCw, Save } from 'lucide-react';
import { ChecklistState } from '../types';

export const ChecklistTool: React.FC = () => {
  const [checklist, setChecklist] = useState<ChecklistState>({
    hasPain: false,
    hasSwelling: false,
    sleptWell: true,
    feelsInstability: false,
    executionControlled: true,
    worthIncreasingWeight: false,
  });

  const [savedLogs, setSavedLogs] = useState<{ date: string; summary: string }[]>([]);
  const [savedMessage, setSavedMessage] = useState(false);

  useEffect(() => {
    const history = localStorage.getItem('joelho_novo_checklist_history');
    if (history) {
      try {
        setSavedLogs(JSON.parse(history));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const toggleItem = (key: keyof ChecklistState) => {
    setChecklist(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const calculateStatus = () => {
    if (checklist.hasSwelling || (checklist.hasPain && checklist.feelsInstability)) {
      return {
        label: 'TREINO CONSERVADOR E RESTRITO',
        color: 'border-red-500/50 bg-red-950/30 text-red-300',
        advice: 'Evite cargas pesadas hoje. Foque em isometrias e amplitudes curtas protegidas.'
      };
    }
    if (checklist.hasPain || !checklist.sleptWell || !checklist.executionControlled) {
      return {
        label: 'TREINO DE MANUTENÇÃO SEM AUMENTO DE CARGA',
        color: 'border-amber-500/50 bg-amber-950/30 text-amber-300',
        advice: 'Treino liberado com carga moderada. Mantenha os parâmetros do último treino.'
      };
    }
    return {
      label: 'TREINO LIBERADO PARA EVOLUÇÃO CONTROLADA',
      color: 'border-emerald-500/50 bg-emerald-950/30 text-emerald-300',
      advice: 'Sua articulação e técnica estão prontas. Pode buscar pequenos progressos.'
    };
  };

  const handleSaveChecklist = () => {
    const newEntry = {
      date: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
      summary: statusInfo.label
    };
    const updated = [newEntry, ...savedLogs].slice(0, 5);
    setSavedLogs(updated);
    localStorage.setItem('joelho_novo_checklist_history', JSON.stringify(updated));
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  const statusInfo = calculateStatus();

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
      <div className="rounded-3xl bg-zinc-900 border border-white/10 p-5 sm:p-6 shadow-xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FF6A00]/15 border border-[#FF6A00]/30 flex items-center justify-center shrink-0">
            <CheckSquare className="w-5 h-5 text-[#FF6A00]" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white font-['Montserrat']">
              CHECKLIST PRÉ-TREINO
            </h2>
            <p className="text-xs text-zinc-400">
              Responda com honestidade antes de pegar os halteres ou a barra.
            </p>
          </div>
        </div>

        {/* Interactive Checklist Items */}
        <div className="space-y-2.5">
          {/* 1. Hoje estou com dor? */}
          <label 
            onClick={() => toggleItem('hasPain')}
            className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
              checklist.hasPain 
                ? 'bg-amber-950/30 border-amber-500/50 text-amber-200' 
                : 'bg-zinc-800/60 border-white/5 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <span className="text-xs font-semibold">• Hoje estou com dor no joelho?</span>
            <input 
              type="checkbox" 
              checked={checklist.hasPain} 
              onChange={() => {}} 
              className="w-4 h-4 accent-[#FF6A00] rounded cursor-pointer"
            />
          </label>

          {/* 2. Existe inchaço? */}
          <label 
            onClick={() => toggleItem('hasSwelling')}
            className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
              checklist.hasSwelling 
                ? 'bg-red-950/30 border-red-500/50 text-red-200' 
                : 'bg-zinc-800/60 border-white/5 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <span className="text-xs font-semibold">• Existe inchaço visível ou sensível?</span>
            <input 
              type="checkbox" 
              checked={checklist.hasSwelling} 
              onChange={() => {}} 
              className="w-4 h-4 accent-[#FF6A00] rounded cursor-pointer"
            />
          </label>

          {/* 3. Dormi bem? */}
          <label 
            onClick={() => toggleItem('sleptWell')}
            className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
              checklist.sleptWell 
                ? 'bg-zinc-800/60 border-white/5 text-zinc-300' 
                : 'bg-amber-950/30 border-amber-500/50 text-amber-200'
            }`}
          >
            <span className="text-xs font-semibold">• Dormi bem e sinto o corpo descansado?</span>
            <span className="text-xs font-bold text-[#FF6A00]">
              {checklist.sleptWell ? 'SIM' : 'NÃO'}
            </span>
          </label>

          {/* 4. Sinto instabilidade? */}
          <label 
            onClick={() => toggleItem('feelsInstability')}
            className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
              checklist.feelsInstability 
                ? 'bg-red-950/30 border-red-500/50 text-red-200' 
                : 'bg-zinc-800/60 border-white/5 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <span className="text-xs font-semibold">• Sinto instabilidade ou "falseio" articular?</span>
            <input 
              type="checkbox" 
              checked={checklist.feelsInstability} 
              onChange={() => {}} 
              className="w-4 h-4 accent-[#FF6A00] rounded cursor-pointer"
            />
          </label>

          {/* 5. Minha execução está controlada? */}
          <label 
            onClick={() => toggleItem('executionControlled')}
            className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
              checklist.executionControlled 
                ? 'bg-zinc-800/60 border-white/5 text-zinc-300' 
                : 'bg-amber-950/30 border-amber-500/50 text-amber-200'
            }`}
          >
            <span className="text-xs font-semibold">• Minha execução técnica está 100% controlada?</span>
            <span className="text-xs font-bold text-[#FF6A00]">
              {checklist.executionControlled ? 'SIM' : 'NÃO'}
            </span>
          </label>

          {/* 6. Vale aumentar carga hoje? */}
          <label 
            onClick={() => toggleItem('worthIncreasingWeight')}
            className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
              checklist.worthIncreasingWeight 
                ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-200' 
                : 'bg-zinc-800/60 border-white/5 text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <span className="text-xs font-semibold">• Vale a pena aumentar carga no treino de hoje?</span>
            <input 
              type="checkbox" 
              checked={checklist.worthIncreasingWeight} 
              onChange={() => {}} 
              className="w-4 h-4 accent-[#FF6A00] rounded cursor-pointer"
            />
          </label>
        </div>

        {/* Dynamic Status Display */}
        <div className={`p-4 rounded-2xl border ${statusInfo.color} space-y-1.5`}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <h3 className="text-xs font-extrabold uppercase tracking-wide font-['Montserrat']">
              {statusInfo.label}
            </h3>
          </div>
          <p className="text-xs font-medium opacity-90 leading-relaxed">
            {statusInfo.advice}
          </p>
        </div>

        {/* Final Message */}
        <div className="p-4 rounded-2xl bg-zinc-950 border border-white/5 text-center space-y-3">
          <p className="text-xs text-zinc-300 font-semibold italic">
            "Treino revisado. Agora tome decisões com consciência e observe a resposta do seu joelho."
          </p>

          <button
            onClick={handleSaveChecklist}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FF6A00] hover:bg-[#FF5500] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Avaliação do Dia</span>
          </button>
          {savedMessage && (
            <span className="text-[11px] text-emerald-400 font-bold block animate-fadeIn">
              ✓ Avaliação registrada no seu histórico local!
            </span>
          )}
        </div>
      </div>

      {/* History log */}
      {savedLogs.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest px-1">
            Histórico das Últimas Avaliações
          </h4>
          <div className="space-y-1.5">
            {savedLogs.map((log, index) => (
              <div key={index} className="p-3 rounded-xl bg-zinc-900 border border-white/5 text-xs flex items-center justify-between text-zinc-400">
                <span>{log.date}</span>
                <span className="font-bold text-zinc-200">{log.summary}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
