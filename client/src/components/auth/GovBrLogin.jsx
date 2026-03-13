import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Shield, AlertCircle, Lock } from "lucide-react";

// Simulated gov.br login - stores session in sessionStorage
const GOV_BR_SESSION_KEY = "govbr_session";

export function getGovBrSession() {
  try {
    const raw = sessionStorage.getItem(GOV_BR_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearGovBrSession() {
  sessionStorage.removeItem(GOV_BR_SESSION_KEY);
}

// perfil: "sus" | "ceaf"
export function getGovBrProfile() {
  return sessionStorage.getItem("govbr_profile") || null;
}

export function setGovBrProfile(perfil) {
  sessionStorage.setItem("govbr_profile", perfil);
}

export function getGovBrPaciente() {
  try {
    const raw = sessionStorage.getItem("govbr_paciente");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setGovBrPaciente(paciente) {
  sessionStorage.setItem("govbr_paciente", JSON.stringify(paciente));
}

export function clearGovBrPaciente() {
  sessionStorage.removeItem("govbr_paciente");
}

export default function GovBrLogin({ onSuccess }) {
  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formatCpf = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const rawCpf = cpf.replace(/\D/g, "");

    if (rawCpf.length !== 11) {
      setError("CPF inválido. Informe os 11 dígitos.");
      return;
    }
    if (senha.length < 4) {
      setError("Senha inválida.");
      return;
    }

    setLoading(true);
    setError("");

    // Simulate network delay
    await new Promise((r) => setTimeout(r, 1800));

    // Simulate successful login - in real scenario this would call gov.br OAuth
    // Simulated data that would come from gov.br OAuth response
    const session = {
      cpf: rawCpf,
      nome: "Cidadão Autenticado",
      cartao_sus: "",
      sexo: "",
      nivel: "prata",
      loggedAt: new Date().toISOString(),
    };

    sessionStorage.setItem(GOV_BR_SESSION_KEY, JSON.stringify(session));
    setLoading(false);
    onSuccess(session);
  };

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
            <div>
              <p className="text-2xl font-bold leading-tight">.br</p>
            </div>
          </div>
          <p className="text-blue-200 text-sm mt-2">
            Acesse com sua conta gov.br para continuar
          </p>
        </div>

        <Card className="rounded-t-none border-t-0 shadow-xl">
          <CardContent className="p-8">
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-5 h-5 text-[#1351B4]" />
              <p className="text-sm text-slate-600">
                Ambiente simulado — nenhum dado real é enviado
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cpf" className="text-slate-700 font-medium">
                  CPF *
                </Label>
                <Input
                  id="cpf"
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(e) => setCpf(formatCpf(e.target.value))}
                  className="h-12 text-base"
                  inputMode="numeric"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="senha" className="text-slate-700 font-medium">
                  Senha *
                </Label>
                <div className="relative">
                  <Input
                    id="senha"
                    type="password"
                    placeholder="Digite sua senha"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    className="h-12 text-base pr-10"
                  />
                  <Lock className="absolute right-3 top-3.5 w-4 h-4 text-slate-400" />
                </div>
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
                className="w-full h-12 bg-[#1351B4] hover:bg-[#0D3D8A] text-white text-base font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Autenticando...
                  </>
                ) : (
                  "Entrar com gov.br"
                )}
              </Button>
            </form>

            <p className="text-xs text-slate-400 text-center mt-6">
              Esta é uma simulação do login gov.br para fins de demonstração.
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}