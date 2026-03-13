import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Search, 
  Loader2, 
  Hash, 
  CreditCard,
  ClipboardEdit,
  AlertCircle,
  CheckCircle,
  ArrowRight
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import DocumentosForm from "@/components/solicitacao/DocumentosForm";
import GovBrLogin, {
  getGovBrSession,
  getGovBrProfile,
  setGovBrProfile,
  getGovBrPaciente,
  setGovBrPaciente,
} from "@/components/auth/GovBrLogin";
import ProfileSelector from "@/components/auth/ProfileSelector";
import CpfPacienteSelector from "@/components/auth/CpfPacienteSelector";

export default function Adequacao() {
  const navigate = useNavigate();
  const [govSession, setGovSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [paciente, setPaciente] = useState(null);
  const [step, setStep] = useState(1);
  const [protocolo, setProtocolo] = useState("");
  const [cpf, setCpf] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [solicitacaoOriginal, setSolicitacaoOriginal] = useState(null);
  const [formData, setFormData] = useState({});
  const [observacoes, setObservacoes] = useState("");

  useEffect(() => {
    const session = getGovBrSession();
    const savedProfile = getGovBrProfile();
    const savedPaciente = getGovBrPaciente();
    if (session) setGovSession(session);
    if (savedProfile) setProfile(savedProfile);
    if (savedPaciente) setPaciente(savedPaciente);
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
            const pat = { cpf: govSession.cpf, nome: govSession.nome, cartao_sus: govSession.cartao_sus || "", sexo: govSession.sexo || "" };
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

    try {
      let results;
      
      if (protocolo) {
        results = await base44.entities.Solicitacao.filter({ 
          protocolo, 
          status: { $in: ["aprovada", "disponivel_retirada", "finalizada"] }
        });
      } else {
        results = await base44.entities.Solicitacao.filter({ 
          cpf, 
          status: { $in: ["aprovada", "disponivel_retirada", "finalizada"] }
        }, "-created_date", 1);
      }

      if (results && results.length > 0) {
        setSolicitacaoOriginal(results[0]);
        setStep(2);
      } else {
        setError("Nenhuma solicitação aprovada encontrada. Apenas solicitações aprovadas podem ser adequadas.");
      }
    } catch (err) {
      setError("Erro ao buscar solicitação. Tente novamente.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateProtocolo = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 900000) + 100000;
    return `FD${year}${random}`;
  };

  const handleSubmit = async () => {
    if (!formData.receita_medica_url) {
      setError("Por favor, envie a receita médica com a nova prescrição.");
      return;
    }

    if (!observacoes.trim()) {
      setError("Por favor, descreva o motivo da adequação.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const novoProtocolo = generateProtocolo();
      
      await base44.entities.Solicitacao.create({
        ...solicitacaoOriginal,
        id: undefined,
        created_date: undefined,
        updated_date: undefined,
        protocolo: novoProtocolo,
        tipo: "adequacao",
        status: "pendente",
        receita_medica_url: formData.receita_medica_url,
        laudo_medico_url: formData.laudo_medico_url || solicitacaoOriginal.laudo_medico_url,
        observacoes: observacoes,
        data_aprovacao: undefined,
        data_retirada: undefined,
        motivo_reprovacao: undefined,
      });

      navigate(createPageUrl(`Confirmacao?protocolo=${novoProtocolo}`));
    } catch (err) {
      setError("Ocorreu um erro ao enviar a adequação. Tente novamente.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-r from-amber-500 to-amber-600 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <ClipboardEdit className="w-8 h-8" />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Adequação de Medicamentos</h1>
              <p className="text-amber-100 mt-1">
                Ajuste a quantidade ou tipo de medicamentos
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {step === 1 && (
          <Card className="shadow-xl border-0">
            <CardHeader>
              <CardTitle>Buscar Solicitação para Adequar</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSearch} className="space-y-6">
                <Alert className="bg-amber-50 border-amber-200">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800">
                    Para adequar, informe o protocolo ou CPF de uma solicitação já aprovada.
                  </AlertDescription>
                </Alert>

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
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full h-12 bg-amber-500 hover:bg-amber-600"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      Buscar Solicitação
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {step === 2 && solicitacaoOriginal && (
          <div className="space-y-6">
            {/* Original Request Info */}
            <Card className="shadow-lg border-0 bg-amber-50">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Solicitação Encontrada</h3>
                    <p className="text-sm text-slate-500">Protocolo: {solicitacaoOriginal.protocolo}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Paciente</p>
                    <p className="font-medium">{solicitacaoOriginal.nome_completo}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Tratamento</p>
                    <p className="font-medium">{solicitacaoOriginal.tratamento}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Farmácia</p>
                    <p className="font-medium capitalize">{solicitacaoOriginal.farmacia_retirada}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Status</p>
                    <p className="font-medium capitalize">{solicitacaoOriginal.status?.replace(/_/g, ' ')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Update Documents */}
            <Card className="shadow-xl border-0">
              <CardHeader>
                <CardTitle>Documentos para Adequação</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="observacoes">Motivo da Adequação *</Label>
                  <Textarea
                    id="observacoes"
                    placeholder="Descreva o motivo da adequação (ex: mudança de dosagem, inclusão de novo medicamento, etc.)"
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    className="min-h-[120px]"
                  />
                </div>

                <DocumentosForm
                  data={formData}
                  onChange={setFormData}
                  tipo="medicos"
                />

                <div className="flex justify-between pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setStep(1);
                      setSolicitacaoOriginal(null);
                      setFormData({});
                      setObservacoes("");
                      setError("");
                    }}
                  >
                    Voltar
                  </Button>
                  <Button 
                    onClick={handleSubmit} 
                    disabled={submitting}
                    className="gap-2 bg-amber-500 hover:bg-amber-600"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        Enviar Adequação
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}