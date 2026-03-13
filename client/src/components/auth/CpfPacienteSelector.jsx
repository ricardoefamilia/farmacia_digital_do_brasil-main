import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Stethoscope, CreditCard, ArrowRight, AlertCircle, Loader2 } from "lucide-react";

// Simula busca de dados do paciente pelo CPF
function simulateFetchPatient(cpf) {
  // Em produção, chamaria uma API real
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        cpf,
        nome: "Paciente Simulado",
        cartao_sus: "",
        sexo: "",
      });
    }, 800);
  });
}

export default function CpfPacienteSelector({ onSelect }) {
  const [cpf, setCpf] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formatCpf = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const rawCpf = cpf.replace(/\D/g, "");
    if (rawCpf.length !== 11) {
      setError("Informe um CPF válido com 11 dígitos.");
      return;
    }
    setLoading(true);
    setError("");
    const patient = await simulateFetchPatient(rawCpf);
    setLoading(false);
    onSelect(patient);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="bg-emerald-600 rounded-t-2xl px-8 py-6 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-bold text-lg">Atendente CEAF</p>
              <p className="text-emerald-100 text-sm">Informe o CPF do paciente</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-b-2xl shadow-xl p-8">
          <p className="text-sm text-slate-500 mb-6">
            Para iniciar o atendimento, informe o CPF do paciente. Os dados serão carregados automaticamente.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cpf-paciente" className="flex items-center gap-2 text-slate-700 font-medium">
                <CreditCard className="w-4 h-4 text-slate-400" />
                CPF do Paciente *
              </Label>
              <Input
                id="cpf-paciente"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(formatCpf(e.target.value))}
                className="h-12 text-base"
                inputMode="numeric"
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Carregando dados...
                </>
              ) : (
                <>
                  Iniciar Atendimento
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}