import React, { useState } from 'react';
import { Compass, RotateCcw, AlertCircle, ArrowLeft, CheckCircle2, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';

export const AssistantDecisionTree: React.FC = () => {
  const [selectedMainTiming, setSelectedMainTiming] = useState<string | null>(null);
  const [stepHistory, setStepHistory] = useState<string[]>([]);
  const [subBranch, setSubBranch] = useState<string | null>(null);
  const [finalDecision, setFinalDecision] = useState<{ text: string; type: 'warning' | 'success' | 'danger' | 'info' } | null>(null);

  const resetAll = () => {
    setSelectedMainTiming(null);
    setStepHistory([]);
    setSubBranch(null);
    setFinalDecision(null);
  };

  const handleSelectTiming = (timing: string) => {
    setSelectedMainTiming(timing);
    setStepHistory(['main']);
    setSubBranch(null);
    setFinalDecision(null);
  };

  const setAnswer = (text: string, type: 'warning' | 'success' | 'danger' | 'info') => {
    setFinalDecision({ text, type });
  };

  // Quick Independent Buttons
  const handleQuickAction = (actionType: 'carga' | 'amplitude' | 'trocar') => {
    resetAll();
    if (actionType === 'carga') {
      setSelectedMainTiming('quick_carga');
    } else if (actionType === 'amplitude') {
      setSelectedMainTiming('quick_amplitude');
    } else if (actionType === 'trocar') {
      setSelectedMainTiming('quick_trocar');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-zinc-900 via-[#1A120B] to-zinc-900 border border-[#FF6A00]/40 p-5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6A00]/15 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FF6A00]/15 border border-[#FF6A00]/30 flex items-center justify-center shrink-0">
            <Compass className="w-6 h-6 text-[#FF6A00]" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FF6A00]/20 text-[#FF6A00] text-[10px] font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-3 h-3" />
              <span>Mapa de Decisão Interativo</span>
            </div>
            <h2 className="text-lg font-extrabold text-white font-['Montserrat']">
              ASSISTENTE DO JOELHO
            </h2>
            <p className="text-xs text-zinc-300 font-normal leading-relaxed">
              Orientação prática em segundos. Responda às perguntas abaixo para tomar a decisão correta no seu treino de hoje.
            </p>
          </div>
        </div>
      </div>

      {/* Main Interactive Flow Box */}
      <div className="bg-zinc-900/90 border border-white/10 rounded-3xl p-5 sm:p-6 shadow-xl space-y-6">
        {/* Navigation Breadcrumb / Reset Header */}
        {(selectedMainTiming || finalDecision) && (
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <button
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#FF6A00] font-medium transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Recomeçar Diagnóstico</span>
            </button>
            <span className="text-[10px] text-[#FF6A00] font-bold uppercase tracking-wider">
              {finalDecision ? 'Orientação Concluída' : 'Em Andamento'}
            </span>
          </div>
        )}

        {/* STEP 1: Timing Selection */}
        {!selectedMainTiming && (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-white font-['Montserrat'] tracking-tight flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#FF6A00] text-white text-xs flex items-center justify-center font-bold">1</span>
              Quando a dor apareceu?
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => handleSelectTiming('antes')}
                className="p-4 rounded-2xl bg-zinc-800/80 hover:bg-zinc-800 border border-white/10 hover:border-[#FF6A00]/50 text-left transition-all duration-200 group flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-[#FF6A00] transition-colors">• Antes do treino</h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Senti incômodo ao acordar ou aquecer</p>
                </div>
              </button>

              <button
                onClick={() => handleSelectTiming('durante')}
                className="p-4 rounded-2xl bg-zinc-800/80 hover:bg-zinc-800 border border-white/10 hover:border-[#FF6A00]/50 text-left transition-all duration-200 group flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-[#FF6A00] transition-colors">• Durante o exercício</h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Apareceu nas repetições, carga ou amplitude</p>
                </div>
              </button>

              <button
                onClick={() => handleSelectTiming('apos')}
                className="p-4 rounded-2xl bg-zinc-800/80 hover:bg-zinc-800 border border-white/10 hover:border-[#FF6A00]/50 text-left transition-all duration-200 group flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-[#FF6A00] transition-colors">• Após terminar</h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">O treino acabou e o joelho começou a fisgar</p>
                </div>
              </button>

              <button
                onClick={() => handleSelectTiming('dia_seguinte')}
                className="p-4 rounded-2xl bg-zinc-800/80 hover:bg-zinc-800 border border-white/10 hover:border-[#FF6A00]/50 text-left transition-all duration-200 group flex items-center justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-[#FF6A00] transition-colors">• No dia seguinte</h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5">24h depois com dor ou rigidez articular</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* FLOW: ANTES DO TREINO */}
        {selectedMainTiming === 'antes' && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-3 rounded-xl bg-[#FF6A00]/10 border border-[#FF6A00]/20 text-xs text-[#FF6A00] font-semibold">
              Situação: Dor percebida Antes do Treino
            </div>
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              A dor está maior que a do último treino?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Não aumente carga nem amplitude hoje. Faça um treino conservador e observe a resposta do joelho.", "warning")}
                className="py-3 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs transition-all"
              >
                SIM (Dor Maior)
              </button>
              <button
                onClick={() => setAnswer("Mantenha o planejamento e reavalie o joelho durante o aquecimento.", "success")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition-all"
              >
                NÃO (Dor Igual/Menor)
              </button>
            </div>
          </div>
        )}

        {/* FLOW: DURANTE O EXERCÍCIO */}
        {selectedMainTiming === 'durante' && !subBranch && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-3 rounded-xl bg-[#FF6A00]/10 border border-[#FF6A00]/20 text-xs text-[#FF6A00] font-semibold">
              Situação: Dor Durante o Exercício
            </div>
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              Quando exatamente a dor apareceu durante a série?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Calma, se a dor tiver sido leve, praticamente um incômodo sutil, pode ser por sua articulação ainda estar sendo lubrificada, se o incômodo persistir na segunda série, não insista no exercício para este dia.", "info")}
                className="p-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-left text-xs font-bold text-white hover:text-[#FF6A00] transition-all"
              >
                • Primeiras repetições
              </button>
              <button
                onClick={() => setSubBranch('ultimas_reps')}
                className="p-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-left text-xs font-bold text-white hover:text-[#FF6A00] transition-all"
              >
                • Últimas repetições
              </button>
              <button
                onClick={() => setAnswer("Retorne para a carga anterior. Seu joelho ainda não demonstrou capacidade para essa progressão.", "warning")}
                className="p-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-left text-xs font-bold text-white hover:text-[#FF6A00] transition-all"
              >
                • Após aumentar carga
              </button>
              <button
                onClick={() => setAnswer("Reduza a amplitude até um movimento confortável antes de tentar evoluir novamente.", "warning")}
                className="p-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-left text-xs font-bold text-white hover:text-[#FF6A00] transition-all"
              >
                • Após aumentar amplitude
              </button>
            </div>
          </div>
        )}

        {/* SUB-BRANCH: Primeiras repetições */}
        {subBranch === 'primeiras_reps' && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              A dor diminuiu conforme você continuou o movimento?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Continue apenas se a dor permanecer estável e o movimento estiver controlado.", "info")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition-all"
              >
                SIM (Diminuiu)
              </button>
              <button
                onClick={() => setAnswer("Interrompa esse exercício e escolha uma variação mais confortável.", "danger")}
                className="py-3 px-4 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold text-xs transition-all"
              >
                NÃO (Aumentou ou Mantive)
              </button>
            </div>
          </div>
        )}

        {/* SUB-BRANCH: Últimas repetições */}
        {subBranch === 'ultimas_reps' && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              A execução técnica permaneceu boa no final da série?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Esse pode ser seu limite atual. Consolide esse desempenho antes de evoluir.", "info")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition-all"
              >
                SIM (Técnica Boa)
              </button>
              <button
                onClick={() => setAnswer("A técnica se perdeu. Encerre a série e mantenha esse limite nas próximas sessões.", "warning")}
                className="py-3 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs transition-all"
              >
                NÃO (Técnica Ruim)
              </button>
            </div>
          </div>
        )}

        {/* FLOW: APÓS TERMINAR O TREINO */}
        {selectedMainTiming === 'apos' && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-3 rounded-xl bg-[#FF6A00]/10 border border-[#FF6A00]/20 text-xs text-[#FF6A00] font-semibold">
              Situação: Dor Após Terminar o Treino
            </div>
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              A dor desapareceu em até 24 horas?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Seu joelho respondeu bem ao treino. Continue observando a evolução.", "success")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition-all"
              >
                SIM (Sumiu em 24h)
              </button>
              <button
                onClick={() => setAnswer("Reduza carga ou volume na próxima sessão e observe a resposta.", "warning")}
                className="py-3 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs transition-all"
              >
                NÃO (Persiste)
              </button>
            </div>
          </div>
        )}

        {/* FLOW: NO DIA SEGUINTE */}
        {selectedMainTiming === 'dia_seguinte' && !subBranch && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <div className="p-3 rounded-xl bg-[#FF6A00]/10 border border-[#FF6A00]/20 text-xs text-[#FF6A00] font-semibold">
              Situação: Avaliação no Dia Seguinte
            </div>
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              Existe inchaço visível ou sensível no joelho?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Evite progredir o treino até que o joelho volte ao estado habitual.", "danger")}
                className="py-3 px-4 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold text-xs transition-all"
              >
                SIM (Tem Inchaço)
              </button>
              <button
                onClick={() => setSubBranch('sem_inchaco')}
                className="py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-white font-bold text-xs transition-all"
              >
                NÃO (Sem Inchaço)
              </button>
            </div>
          </div>
        )}

        {/* SUB-BRANCH: Sem Inchaço no dia seguinte */}
        {subBranch === 'sem_inchaco' && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              A dor de hoje está maior do que a dor que você sentia antes do treino?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Seu corpo ainda não recuperou completamente. Diminua a exigência na próxima sessão.", "warning")}
                className="py-3 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs transition-all"
              >
                SIM (Dor Maior)
              </button>
              <button
                onClick={() => setAnswer("Mantenha o planejamento observando a resposta nas próximas sessões.", "success")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs transition-all"
              >
                NÃO (Dor Igual/Menor)
              </button>
            </div>
          </div>
        )}

        {/* FLOW: QUICK ACTION BUTTONS */}
        {selectedMainTiming === 'quick_carga' && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              O joelho ficou sem dor e sem inchaço nas últimas 48h E sua execução está 100% controlada?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Pode progredir a carga em no máximo 5% a 10% mantendo a mesma técnica.", "success")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs"
              >
                SIM
              </button>
              <button
                onClick={() => setAnswer("Mantenha a carga atual. A estabilidade articular vem antes da carga.", "warning")}
                className="py-3 px-4 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs"
              >
                NÃO
              </button>
            </div>
          </div>
        )}

        {selectedMainTiming === 'quick_amplitude' && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              Você consegue controlar o movimento na amplitude atual sem sobressaltos ou dor?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Aumente a amplitude de forma milimétrica mantendo a velocidade lenta na descida.", "success")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs"
              >
                SIM
              </button>
              <button
                onClick={() => setAnswer("Mantenha a amplitude protegida. Ganhar controle no ângulo atual é a prioridade.", "warning")}
                className="py-3 px-4 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs"
              >
                NÃO
              </button>
            </div>
          </div>
        )}

        {selectedMainTiming === 'quick_trocar' && !finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold text-white font-['Montserrat']">
              O exercício atual gera dor persistente mesmo após reduzir carga e amplitude?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAnswer("Sim. Substitua por uma variação mais protegida (ex: troque agachamento livre por Leg Press com pés altos ou Agachamento Taça).", "danger")}
                className="py-3 px-4 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 font-bold text-xs"
              >
                SIM
              </button>
              <button
                onClick={() => setAnswer("Não troque ainda. Faça pequenos ajustes na cadência e postura antes de descartar o movimento.", "info")}
                className="py-3 px-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs"
              >
                NÃO
              </button>
            </div>
          </div>
        )}

        {/* FINAL DECISION RESULT DISPLAY */}
        {finalDecision && (
          <div className="space-y-4 animate-fadeIn">
            <div className={`p-5 rounded-2xl border ${
              finalDecision.type === 'danger'
                ? 'bg-red-950/40 border-red-500/40 text-red-200'
                : finalDecision.type === 'warning'
                ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                : finalDecision.type === 'success'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                : 'bg-sky-950/40 border-sky-500/40 text-sky-200'
            }`}>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-80">
                    RECOMENDAÇÃO DO ASSISTENTE
                  </span>
                  <p className="text-sm font-extrabold font-['Montserrat'] leading-relaxed">
                    "{finalDecision.text}"
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={resetAll}
              className="w-full py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4 text-[#FF6A00]" />
              <span>Fazer Outra Pergunta ao Assistente</span>
            </button>
          </div>
        )}
      </div>

      {/* área Extra do Assistente: Independent Buttons */}
      <div className="space-y-3 pt-2">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-['Montserrat'] px-1">
          Área de Ação Direta no Treino
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            id="btn-quick-carga"
            onClick={() => handleQuickAction('carga')}
            className="p-3.5 rounded-2xl bg-zinc-900 border border-white/10 hover:border-[#FF6A00]/50 text-left transition-all text-xs font-bold text-white hover:text-[#FF6A00] flex items-center justify-between group"
          >
            <span>Posso aumentar carga hoje?</span>
            <Compass className="w-4 h-4 text-[#FF6A00] group-hover:rotate-45 transition-transform" />
          </button>

          <button
            id="btn-quick-amplitude"
            onClick={() => handleQuickAction('amplitude')}
            className="p-3.5 rounded-2xl bg-zinc-900 border border-white/10 hover:border-[#FF6A00]/50 text-left transition-all text-xs font-bold text-white hover:text-[#FF6A00] flex items-center justify-between group"
          >
            <span>Posso aumentar amplitude?</span>
            <Compass className="w-4 h-4 text-[#FF6A00] group-hover:rotate-45 transition-transform" />
          </button>

          <button
            id="btn-quick-trocar"
            onClick={() => handleQuickAction('trocar')}
            className="p-3.5 rounded-2xl bg-zinc-900 border border-white/10 hover:border-[#FF6A00]/50 text-left transition-all text-xs font-bold text-white hover:text-[#FF6A00] flex items-center justify-between group"
          >
            <span>Devo trocar o exercício?</span>
            <Compass className="w-4 h-4 text-[#FF6A00] group-hover:rotate-45 transition-transform" />
          </button>
        </div>
      </div>

      {/* Non-Diagnostic Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-zinc-950 border border-white/5 text-[11px] text-zinc-500 leading-relaxed flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
        <p>
          <strong>Aviso de Autonomia Responsável:</strong> As orientações deste assistente são estritamente educacionais para autogestão das variáveis do treino (carga, amplitude, técnica). Elas nunca fornecem diagnósticos nem substituem avaliação por médicos, fisioterapeutas e profissionais de educação física capacitados.
        </p>
      </div>
    </div>
  );
};
