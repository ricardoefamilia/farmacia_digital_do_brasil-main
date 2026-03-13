import React from "react";
import { motion } from "framer-motion";
import { User, Stethoscope, ChevronRight } from "lucide-react";

export default function ProfileSelector({ govSession, onSelect }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Gov.br header */}
        <div className="bg-[#1351B4] rounded-t-2xl px-8 py-6 text-white">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-[#1351B4] font-extrabold text-sm leading-none">gov</span>
            </div>
            <p className="text-2xl font-bold leading-tight">.br</p>
          </div>
          <p className="text-blue-200 text-sm mt-2">
            Autenticado — CPF: {govSession.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}
          </p>
        </div>

        <div className="bg-white rounded-b-2xl shadow-xl p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Como deseja acessar?</h2>
          <p className="text-sm text-slate-500 mb-6">
            Selecione o perfil de acesso para este sistema.
          </p>

          <div className="space-y-4">
            <button
              onClick={() => onSelect("sus")}
              className="w-full flex items-center gap-4 p-5 rounded-xl border-2 border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition-all group text-left"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-blue-200 transition-colors">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-slate-800">Usuário SUS</p>
                <p className="text-sm text-slate-500 mt-0.5">
                  Paciente — solicitar medicamentos para mim mesmo
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
            </button>

            <button
              onClick={() => onSelect("ceaf")}
              className="w-full flex items-center gap-4 p-5 rounded-xl border-2 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all group text-left"
            >
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-emerald-200 transition-colors">
                <Stethoscope className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-slate-800">Atendente CEAF</p>
                <p className="text-sm text-slate-500 mt-0.5">
                  Profissional de farmácia — atender um paciente
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}