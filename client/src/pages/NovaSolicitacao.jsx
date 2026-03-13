import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { createNotificacao } from "@/components/notifications/createNotificacao";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Check, Loader2, AlertCircle, AlertTriangle, MapPin } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import StepIndicator from "@/components/solicitacao/StepIndicator";
import ValidacaoClinicaModal, { validarMedicamentos } from "@/components/solicitacao/ValidacaoClinicaModal";
import GovBrLogin, {
  getGovBrSession,
  getGovBrProfile,
  setGovBrProfile,
  getGovBrPaciente,
  setGovBrPaciente,
} from "@/components/auth/GovBrLogin";
import ProfileSelector from "@/components/auth/ProfileSelector";
import CpfPacienteSelector from "@/components/auth/CpfPacienteSelector";
import DadosPessoaisForm from "@/components/solicitacao/DadosPessoaisForm";
import { useQuery } from "@tanstack/react-query";
import DocumentosForm from "@/components/solicitacao/DocumentosForm";
import ReceitaMedicaForm from "@/components/solicitacao/ReceitaMedicaForm";
import ExamesForm from "@/components/solicitacao/ExamesForm";
import DocumentosCeafForm from "@/components/solicitacao/DocumentosCeafForm";

const stepsSus = [
  { id: 1, title: "Dados Pessoais" },
  { id: 2, title: "Receita Médica" },
  { id: 3, title: "Exames Médicos" },
];

const stepsCeaf = [
  { id: 1, title: "Dados Pessoais" },
  { id: 2, title: "Receita Médica" },
  { id: 3, title: "Documentos" },
];

export default function NovaSolicitacao() {
  const navigate = useNavigate();
  const [govSession, setGovSession] = useState(null);
  const [profile, setProfile] = useState(null); // "sus" | "ceaf"
  const steps = profile === "ceaf" ? stepsCeaf : stepsSus;
  const [paciente, setPaciente] = useState(null); // dados do paciente (sus ou ceaf)
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [criticasClinicas, setCriticasClinicas] = useState(null); // null = modal fechado

  const { data: farmacias = [] } = useQuery({
    queryKey: ["farmacias-ativas-nova"],
    queryFn: () => base44.entities.Farmacia.filter({ ativa: true }),
  });

  // Farmácia vinculada ao município do paciente
  const farmaciaDoMunicipio = farmacias.find(
    (f) => (f.municipios_atendidos || []).includes(formData.municipio)
  );

  useEffect(() => {
    const session = getGovBrSession();
    const savedProfile = getGovBrProfile();
    const savedPaciente = getGovBrPaciente();
    if (session) setGovSession(session);
    if (savedProfile) setProfile(savedProfile);
    if (savedPaciente) {
      setPaciente(savedPaciente);
      setFormData((prev) => ({
        ...prev,
        nome_completo: savedPaciente.nome,
        cpf: savedPaciente.cpf,
        cartao_sus: savedPaciente.cartao_sus || "",
        sexo: savedPaciente.sexo || "",
      }));
    }
  }, []);

  // 1. Login gov.br
  if (!govSession) {
    return (
      <GovBrLogin
        onSuccess={(session) => {
          setGovSession(session);
        }}
      />
    );
  }

  // 2. Seleção de perfil
  if (!profile) {
    return (
      <ProfileSelector
        govSession={govSession}
        onSelect={(p) => {
          setProfile(p);
          setGovBrProfile(p);
          if (p === "sus") {
            const pat = {
              cpf: govSession.cpf,
              nome: govSession.nome,
              cartao_sus: govSession.cartao_sus || "",
              sexo: govSession.sexo || "",
            };
            setPaciente(pat);
            setGovBrPaciente(pat);
            setFormData((prev) => ({
              ...prev,
              nome_completo: pat.nome,
              cpf: pat.cpf,
              cartao_sus: pat.cartao_sus,
              sexo: pat.sexo,
            }));
          }
        }}
      />
    );
  }

  // 3. Se CEAF e ainda não selecionou paciente
  if (profile === "ceaf" && !paciente) {
    return (
      <CpfPacienteSelector
        onSelect={(pat) => {
          setPaciente(pat);
          setGovBrPaciente(pat);
          setFormData((prev) => ({
            ...prev,
            nome_completo: pat.nome,
            cpf: pat.cpf,
            cartao_sus: pat.cartao_sus || "",
            sexo: pat.sexo || "",
          }));
        }}
      />
    );
  }

  const generateProtocolo = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 900000) + 100000;
    return `FD${year}${random}`;
  };

  const validateStep = () => {
    setError("");
    if (currentStep === 0) {
      const required = ["nome_completo", "cpf", "uf", "municipio", "endereco", "telefone"];
      const missing = required.filter(field => !formData[field]);
      if (missing.length > 0) {
        setError("Por favor, preencha todos os campos obrigatórios.");
        return false;
      }
      if (!formData.peso || !formData.altura) {
        setError("Por favor, informe o peso e a altura do paciente.");
        return false;
      }
      // Validação de município atendido (apenas SUS)
      if (profile === "sus" && farmacias.length > 0) {
        const municipiosAtendidos = farmacias.flatMap((f) => f.municipios_atendidos || []);
        if (municipiosAtendidos.length > 0 && !municipiosAtendidos.includes(formData.municipio)) {
          setError(`O município "${formData.municipio}" não é atendido por nenhuma farmácia deste programa.`);
          return false;
        }
      }
    }
    if (currentStep === 1) {
      if (profile === "sus" && !formData.receita_medica_url) {
        setError("Por favor, envie a receita médica.");
        return false;
      }
      if (!formData.cid10 || !formData.nome_medico || !formData.crm_medico) {
        setError("Por favor, preencha todos os dados do médico.");
        return false;
      }
      if (!formData.data_prescricao) {
        setError("Por favor, informe a data da prescrição.");
        return false;
      }
      if (formData.data_prescricao) {
        const dataPrescricao = new Date(formData.data_prescricao);
        const tresMesesAtras = new Date();
        tresMesesAtras.setMonth(tresMesesAtras.getMonth() - 3);
        if (dataPrescricao < tresMesesAtras) {
          setError("A data da prescrição é mais antiga que 3 meses. Por favor, obtenha uma receita atualizada.");
          return false;
        }
      }
      if (!formData.medicamentos_prescritos || formData.medicamentos_prescritos.length === 0) {
        setError("Por favor, adicione pelo menos um medicamento prescrito.");
        return false;
      }
    }
    if (currentStep === 2 && profile === "ceaf") {
      const docs = formData.documentos_apresentados || [];
      const faltando = [];
      if (!docs.includes("Documento de Identificação")) faltando.push("Documento de Identificação");
      if (!docs.includes("Receita Médica")) faltando.push("Receita Médica");
      if (faltando.length > 0) {
        setError(`Os seguintes documentos obrigatórios não foram marcados: ${faltando.join(", ")}.`);
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;

    // Validação clínica ao sair da aba "Receita Médica" (step 1)
    if (currentStep === 1) {
      const criticas = validarMedicamentos(
        formData.medicamentos_prescritos || [],
        formData.data_nascimento,
        profile
      );
      if (criticas.length > 0) {
        setCriticasClinicas(criticas);
        return;
      }
    }

    if (currentStep === 0 && profile === "sus") {
      setShowAddressModal("confirmar_municipio");
      return;
    }
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  };

  // Prosseguir mesmo com avisos: marca os medicamentos bloqueantes como indeferidos
  const handleProsseguirComCriticas = () => {
    const criticas = criticasClinicas || [];
    const nomesNegados = criticas.filter((c) => c.tipo === "bloqueante").map((c) => c.medicamento);
    if (nomesNegados.length > 0) {
      const meds = (formData.medicamentos_prescritos || []).map((m) =>
        nomesNegados.includes((m.nome || "").trim()) ? { ...m, status_critica: "indeferido" } : m
      );
      setFormData((prev) => ({ ...prev, medicamentos_prescritos: meds }));
    }
    setCriticasClinicas(null);
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
  };

  // Salvar com recibo de negativa: cria a solicitação com status nao_aprovada e meds bloqueantes indeferidos
  const handleSalvarNegado = async () => {
    const criticas = criticasClinicas || [];
    const nomesNegados = criticas.filter((c) => c.tipo === "bloqueante").map((c) => c.medicamento);
    const meds = (formData.medicamentos_prescritos || []).map((m) =>
      nomesNegados.includes((m.nome || "").trim()) ? { ...m, status_critica: "indeferido" } : m
    );
    const todosNegados = meds.every((m) => m.status_critica === "indeferido");
    setCriticasClinicas(null);
    setSubmitting(true);
    setError("");
    try {
      const protocolo = generateProtocolo();
      const solicitacao = await base44.entities.Solicitacao.create({
        ...formData,
        medicamentos_prescritos: meds,
        protocolo,
        tipo: "nova",
        status: todosNegados ? "nao_aprovada" : "pendente",
      });
      await createNotificacao({
        titulo: todosNegados ? "Solicitação indeferida por diretriz clínica" : "Nova solicitação recebida",
        mensagem: `Solicitação ${protocolo} de ${formData.nome_completo}: itens negados por diretriz clínica.`,
        tipo: todosNegados ? "error" : "warning",
        categoria: "solicitacao",
        referencia_id: solicitacao.id,
        referencia_tipo: "Solicitacao",
      });
      navigate(createPageUrl(`Confirmacao?protocolo=${protocolo}`));
    } catch (err) {
      setError("Ocorreu um erro ao enviar sua solicitação. Tente novamente.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddressConfirmed = () => {
    setShowAddressModal(false);
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setError("");
    }
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setSubmitting(true);
    setError("");
    try {
      const protocolo = generateProtocolo();
      const solicitacao = await base44.entities.Solicitacao.create({
        ...formData,
        protocolo,
        tipo: "nova",
        status: "pendente",
      });
      await createNotificacao({
        titulo: "Nova solicitação recebida",
        mensagem: `Nova solicitação ${protocolo} enviada por ${formData.nome_completo}. Aguardando avaliação.`,
        tipo: "info",
        categoria: "solicitacao",
        referencia_id: solicitacao.id,
        referencia_tipo: "Solicitacao",
      });
      navigate(createPageUrl(`Confirmacao?protocolo=${protocolo}`));
    } catch (err) {
      setError("Ocorreu um erro ao enviar sua solicitação. Tente novamente.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <DadosPessoaisForm
            data={formData}
            onChange={setFormData}
            govSession={govSession}
            paciente={paciente}
            profile={profile}
            showConfirmModal={showAddressModal === "confirmar"}
            setShowConfirmModal={(v) => setShowAddressModal(v ? "confirmar" : false)}
            onContinue={handleAddressConfirmed}
          />
        );
      case 1:
        return <ReceitaMedicaForm data={formData} onChange={setFormData} profile={profile} />;
      case 2:
        return profile === "ceaf"
          ? <DocumentosCeafForm data={formData} onChange={setFormData} />
          : <ExamesForm data={formData} onChange={setFormData} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl md:text-3xl font-bold">Solicitar Medicamentos</h1>
          <p className="text-blue-100 mt-2">
            {profile === "ceaf"
              ? `Atendimento para CPF: ${paciente?.cpf?.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}`
              : "Preencha o formulário abaixo para solicitar seus medicamentos"}
          </p>
        </div>
      </section>

      {/* Modal de validação clínica */}
      {criticasClinicas && (
        <ValidacaoClinicaModal
          criticas={criticasClinicas}
          onEditar={() => setCriticasClinicas(null)}
          onSalvarNegado={handleSalvarNegado}
          onProsseguir={handleProsseguirComCriticas}
        />
      )}

      {/* Modal confirmação de município + farmácia vinculada (apenas SUS) */}
      <Dialog open={showAddressModal === "confirmar_municipio"} onOpenChange={(v) => !v && setShowAddressModal(false)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-blue-700">
              <MapPin className="w-5 h-5" /> Confirme seu município de residência
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm text-slate-700">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-lg font-bold text-slate-900">{formData.municipio} / {formData.uf}</p>
            </div>

            {farmaciaDoMunicipio && (
              <>
                <p className="text-slate-600 leading-relaxed">
                  Esta farmácia será responsável pelo atendimento da sua solicitação. Certifique-se de que o município está correto antes de continuar.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Farmácia de Atendimento</p>
                  <p className="font-bold text-slate-900">{farmaciaDoMunicipio.nome}</p>
                  {farmaciaDoMunicipio.endereco && <p className="text-slate-600">{farmaciaDoMunicipio.endereco}</p>}
                  <p className="text-slate-600">{farmaciaDoMunicipio.municipio}{farmaciaDoMunicipio.uf ? `/${farmaciaDoMunicipio.uf}` : ""}</p>
                  {farmaciaDoMunicipio.telefone && <p className="text-slate-600">📞 {farmaciaDoMunicipio.telefone}</p>}
                  {farmaciaDoMunicipio.dias_atendimento && <p className="text-slate-600">📅 {farmaciaDoMunicipio.dias_atendimento}</p>}
                  {farmaciaDoMunicipio.horario_atendimento && <p className="text-slate-600">🕐 {farmaciaDoMunicipio.horario_atendimento}</p>}
                </div>
              </>
            )}
          </div>
          <DialogFooter className="gap-2 flex-row justify-end">
            <Button variant="outline" onClick={() => setShowAddressModal(false)}>Corrigir</Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => {
              // Salva ID e nome da farmácia vinculada na solicitação
              if (farmaciaDoMunicipio) {
                setFormData((prev) => ({
                  ...prev,
                  unidade_dispensacao_id: farmaciaDoMunicipio.id,
                  unidade_dispensacao_nome: farmaciaDoMunicipio.nome,
                }));
              }
              setShowAddressModal(false);
              setCurrentStep(currentStep + 1);
            }}>
              Confirmar e continuar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="shadow-xl border-0">
          <CardHeader className="border-b bg-slate-50/50">
            <StepIndicator steps={steps} currentStep={currentStep} />
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CardTitle className="text-xl mb-6 text-slate-800">
                {steps[currentStep].title}
              </CardTitle>
              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {renderStepContent()}
            </motion.div>

            <div className="flex justify-between mt-8 pt-6 border-t">
              <Button variant="outline" onClick={handleBack} disabled={currentStep === 0} className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Voltar
              </Button>
              {currentStep < steps.length - 1 ? (
                <Button onClick={handleNext} className="gap-2 bg-blue-600 hover:bg-blue-700">
                  Continuar
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button onClick={handleSubmit} disabled={submitting} className="gap-2 bg-green-600 hover:bg-green-700">
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Enviar Solicitação
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}