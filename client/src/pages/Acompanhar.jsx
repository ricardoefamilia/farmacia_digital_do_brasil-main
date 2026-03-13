import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import GovBrLogin, {
  getGovBrSession,
  getGovBrProfile,
  setGovBrProfile,
  getGovBrPaciente,
  setGovBrPaciente,
} from "@/components/auth/GovBrLogin";
import ProfileSelector from "@/components/auth/ProfileSelector";
import CpfPacienteSelector from "@/components/auth/CpfPacienteSelector";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Loader2, 
  Hash, 
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Package,
  XCircle
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const statusConfig = {
  pendente: {
    label: "Pendente",
    color: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: Clock,
    description: "Sua solicitação está aguardando análise"
  },
  em_analise: {
    label: "Em Análise",
    color: "bg-blue-100 text-blue-800 border-blue-200",
    icon: Search,
    description: "Sua solicitação está sendo analisada pela equipe técnica"
  },
  aguardando_documentos: {
    label: "Aguardando Documentos",
    color: "bg-orange-100 text-orange-800 border-orange-200",
    icon: FileText,
    description: "É necessário enviar documentos adicionais"
  },
  aprovada: {
    label: "Aprovada",
    color: "bg-green-100 text-green-800 border-green-200",
    icon: CheckCircle,
    description: "Sua solicitação foi aprovada"
  },
  disponivel_retirada: {
    label: "Disponível para Retirada",
    color: "bg-emerald-100 text-emerald-800 border-emerald-200",
    icon: Package,
    description: "Seu medicamento está disponível para retirada"
  },
  reprovada: {
    label: "Reprovada",
    color: "bg-red-100 text-red-800 border-red-200",
    icon: XCircle,
    description: "Sua solicitação foi reprovada"
  },
  finalizada: {
    label: "Finalizada",
    color: "bg-slate-100 text-slate-800 border-slate-200",
    icon: CheckCircle,
    description: "Medicamento retirado com sucesso"
  }
};

export default function Acompanhar() {
  const [govSession, setGovSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [paciente, setPaciente] = useState(null);
  const [protocolo, setProtocolo] = useState("");
  const [cpf, setCpf] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [solicitacao, setSolicitacao] = useState(null);

  useEffect(() => {
    const session = getGovBrSession();
    const savedProfile = getGovBrProfile();
    const savedPaciente = getGovBrPaciente();
    if (session) setGovSession(session);
    if (savedProfile) setProfile(savedProfile);
    if (savedPaciente) {
      setPaciente(savedPaciente);
      setCpf(savedPaciente.cpf);
    }
  }, []);

  if (!govSession) {
    return <GovBrLogin onSuccess={(session) => setGovSession(session)} />;
  }

  if (!profile) {
    return (
      <ProfileSelector
        govSession={govSession}
        onSelect={(p) => {
          setProfile(p);
          setGovBrProfile(p);
          if (p === "sus") {
            const pat = { cpf: govSession.cpf, nome: govSession.nome };
            setPaciente(pat);
            setGovBrPaciente(pat);
            setCpf(govSession.cpf);
          }
        }}
      />
    );
  }

  if (profile === "ceaf" && !paciente) {
    return (
      <CpfPacienteSelector
        onSelect={(pat) => {
          setPaciente(pat);
          setGovBrPaciente(pat);
          setCpf(pat.cpf);
        }}
      />
    );
  }

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!protocolo && !cpf) {
      setError("Informe o número do protocolo ou CPF");
      return;
    }

    setLoading(true);
    setError("");
    setSolicitacao(null);

    try {
      let results;
      
      if (protocolo) {
        results = await base44.entities.Solicitacao.filter({ protocolo });
      } else {
        results = await base44.entities.Solicitacao.filter({ cpf }, "-created_date", 1);
      }

      if (results && results.length > 0) {
        setSolicitacao(results[0]);
      } else {
        setError("Nenhuma solicitação encontrada com os dados informados");
      }
    } catch (err) {
      setError("Erro ao buscar solicitação. Tente novamente.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const status = solicitacao ? statusConfig[solicitacao.status] || statusConfig.pendente : null;
  const StatusIcon = status?.icon || Clock;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl md:text-3xl font-bold">Acompanhar Solicitação</h1>
          <p className="text-blue-100 mt-2">
            Consulte o status da sua solicitação de medicamentos
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Form */}
        <Card className="shadow-xl border-0 mb-8">
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSearch} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="protocolo" className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-slate-400" />
                    Número do Protocolo
                  </Label>
                  <Input
                    id="protocolo"
                    placeholder="Ex: FD2024123456"
                    value={protocolo}
                    onChange={(e) => setProtocolo(e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cpf" className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-slate-400" />
                    ou CPF do Paciente
                  </Label>
                  <Input
                    id="cpf"
                    placeholder="000.000.000-00"
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    className="h-12"
                  />
                </div>
              </div>
              
              {error && (
                <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  {error}
                </div>
              )}

              <Button 
                type="submit" 
                disabled={loading}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Search className="w-5 h-5 mr-2" />
                    Consultar Solicitação
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        <AnimatePresence>
          {solicitacao && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="shadow-xl border-0 overflow-hidden">
                {/* Status Banner */}
                <div className={`p-6 ${status.color.replace('text-', 'bg-').split(' ')[0]}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg">
                        <StatusIcon className={`w-7 h-7 ${status.color.split(' ')[1]}`} />
                      </div>
                      <div>
                        <Badge className={`${status.color} border mb-1`}>
                          {status.label}
                        </Badge>
                        <p className="text-slate-700 text-sm">{status.description}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <CardContent className="p-6 md:p-8">
                  {/* Protocol Info */}
                  <div className="bg-slate-50 rounded-xl p-4 mb-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider">Protocolo</p>
                        <p className="text-xl font-bold text-slate-900 font-mono">
                          {solicitacao.protocolo}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500 uppercase tracking-wider">Data da Solicitação</p>
                        <p className="text-sm font-medium text-slate-700">
                          {format(new Date(solicitacao.created_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Patient Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        Dados do Paciente
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-slate-500">Nome Completo</p>
                          <p className="font-medium text-slate-700">{solicitacao.nome_completo}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">CPF</p>
                          <p className="font-medium text-slate-700">{solicitacao.cpf}</p>
                        </div>
                        {solicitacao.telefone && (
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-slate-400" />
                            <p className="text-slate-700">{solicitacao.telefone}</p>
                          </div>
                        )}
                        {solicitacao.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-slate-400" />
                            <p className="text-slate-700">{solicitacao.email}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        Informações da Solicitação
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-slate-500">Tratamento</p>
                          <p className="font-medium text-slate-700">{solicitacao.tratamento}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Tipo</p>
                          <p className="font-medium text-slate-700 capitalize">{solicitacao.tipo}</p>
                        </div>
                        {solicitacao.farmacia_retirada && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-slate-400" />
                            <p className="text-slate-700">Farmácia {solicitacao.farmacia_retirada.toUpperCase()}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Rejection Reason */}
                  {solicitacao.status === "reprovada" && solicitacao.motivo_reprovacao && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                      <h4 className="font-semibold text-red-800 mb-2">Motivo da Reprovação</h4>
                      <p className="text-red-700 text-sm">{solicitacao.motivo_reprovacao}</p>
                    </div>
                  )}

                  {/* Pickup Info */}
                  {solicitacao.status === "disponivel_retirada" && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                      <h4 className="font-semibold text-emerald-800 mb-2 flex items-center gap-2">
                        <Package className="w-5 h-5" />
                        Medicamento Disponível para Retirada
                      </h4>
                      <p className="text-emerald-700 text-sm">
                        Dirija-se à farmácia {solicitacao.farmacia_retirada?.toUpperCase()} com seu documento 
                        de identidade para retirar seu medicamento.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}