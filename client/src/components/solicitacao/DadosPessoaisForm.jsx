import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Lock, User, MapPin, Activity, Info, AlertTriangle, UserCheck } from "lucide-react";
import ResponsavelSelector from "@/components/solicitacao/ResponsavelSelector";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getGovBrSession, getGovBrPaciente } from "@/components/auth/GovBrLogin";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

const UFS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA",
  "MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN",
  "RS","RO","RR","SC","SP","SE","TO"
];

function ReadOnlyField({ label, value }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-slate-600">{label}</Label>
      <div className="flex items-center gap-2 h-12 px-3 rounded-lg border border-slate-200 bg-slate-50">
        <span className="text-slate-700 text-sm flex-1">{value || "—"}</span>
        <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </div>
    </div>
  );
}

// Mantida para compatibilidade com importações existentes
export function validarUFPermitida(uf) {
  return true;
}

export default function DadosPessoaisForm({ data, onChange, profile }) {
  const [pesoAlerta, setPesoAlerta] = useState(false);
  const [alturaAlerta, setAlturaAlerta] = useState(false);

  const { data: farmacias = [] } = useQuery({
    queryKey: ["farmacias-ativas-form"],
    queryFn: () => base44.entities.Farmacia.filter({ ativa: true }),
  });

  // Todos os municípios atendidos por pelo menos uma farmácia
  const municipiosAtendidos = [...new Set(
    farmacias.flatMap((f) => f.municipios_atendidos || [])
  )].sort();

  const municipioAtendido = !data.municipio || municipiosAtendidos.length === 0
    ? true
    : municipiosAtendidos.includes(data.municipio);

  const isSus = profile === "sus";

  const govSession = getGovBrSession();
  const paciente = getGovBrPaciente();

  useEffect(() => {
    if (isSus && govSession) {
      const updates = {};
      if (!data.nome_completo && govSession.nome) updates.nome_completo = govSession.nome;
      if (!data.cpf && govSession.cpf) updates.cpf = govSession.cpf;
      if (!data.cartao_sus && govSession.cartao_sus) updates.cartao_sus = govSession.cartao_sus;
      if (!data.data_nascimento && govSession.data_nascimento) updates.data_nascimento = govSession.data_nascimento;
      if (!data.endereco && paciente?.endereco) updates.endereco = paciente.endereco;
      if (Object.keys(updates).length > 0) onChange({ ...data, ...updates });
    }
  }, []);

  const handleChange = (field, value) => onChange({ ...data, [field]: value });

  const handleUFChange = (uf) => {
    handleChange("uf", uf);
  };

  const calcularASC = (peso, altura) => {
    if (!peso || !altura) return "";
    return (0.007184 * Math.pow(peso, 0.425) * Math.pow(altura, 0.725)).toFixed(2);
  };

  const handlePesoAltura = (field, value) => {
    const updated = { ...data, [field]: value };
    updated.superficie_corporal = calcularASC(
      field === "peso" ? value : data.peso,
      field === "altura" ? value : data.altura
    );
    onChange(updated);
  };

  const SectionHeader = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2 mb-4">
      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
        <Icon className="w-4 h-4 text-blue-600" />
      </div>
      <h3 className="font-semibold text-slate-800">{title}</h3>
      <div className="flex-1 h-px bg-slate-100 ml-2" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Mensagem inicial sobre Cartão Nacional de Saúde */}
      <Alert className="bg-blue-50 border-blue-200">
        <Info className="w-4 h-4 text-blue-600" />
        <AlertDescription className="text-blue-800 text-sm">
          Os dados abaixo são provenientes do <strong>Cartão Nacional de Saúde (CNS)</strong> e do seu cadastro no gov.br.
          Campos com o ícone <Lock className="w-3 h-3 inline mx-0.5 text-blue-600" /> não podem ser alterados.
          Caso haja divergência, procure a unidade de saúde responsável pelo seu cadastro.
        </AlertDescription>
      </Alert>

      {/* Alerta município não atendido (SUS) */}
      {isSus && data.municipio && !municipioAtendido && municipiosAtendidos.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription>
            O município <strong>{data.municipio}</strong> não é atendido por nenhuma farmácia cadastrada neste programa.
            Por favor, verifique com a Assistência Farmacêutica do seu estado.
          </AlertDescription>
        </Alert>
      )}

      {/* ── SEÇÃO 1: Identificação ── */}
      <Card>
        <CardContent className="p-6">
          <SectionHeader icon={User} title="Identificação" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {isSus ? (
              <>
                <ReadOnlyField label="Nome Completo" value={data.nome_completo || govSession?.nome} />
                <ReadOnlyField label="CPF" value={data.cpf || govSession?.cpf} />
                <ReadOnlyField label="Cartão SUS" value={data.cartao_sus || govSession?.cartao_sus} />
                <ReadOnlyField label="Data de Nascimento" value={data.data_nascimento || govSession?.data_nascimento} />
                <ReadOnlyField label="Nome da Mãe" value={data.nome_mae || govSession?.nome_mae} />
                <ReadOnlyField label="Sexo" value={data.sexo || govSession?.sexo} />
                <ReadOnlyField label="Raça/Cor e Etnia" value={data.raca_cor || govSession?.raca_cor} />
                <div className="space-y-1.5">
                  <Label>Nome Social</Label>
                  <Input
                    placeholder="Nome social"
                    value={data.nome_social || ""}
                    onChange={(e) => handleChange("nome_social", e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Telefone / WhatsApp *</Label>
                  <Input
                    placeholder="(81) 99999-9999"
                    value={data.telefone || ""}
                    onChange={(e) => handleChange("telefone", e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>E-mail</Label>
                  <Input
                    type="email"
                    placeholder="email@exemplo.com"
                    value={data.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="h-12"
                  />
                </div>
              </>
            ) : (
              <>
                <ReadOnlyField label="Nome Completo" value={data.nome_completo} />
                <ReadOnlyField label="CPF" value={data.cpf} />
                <ReadOnlyField label="Cartão SUS" value={data.cartao_sus} />
                <ReadOnlyField label="Data de Nascimento" value={data.data_nascimento} />
                <ReadOnlyField label="Nome da Mãe" value={data.nome_mae} />
                <ReadOnlyField label="Sexo" value={data.sexo} />
                <ReadOnlyField label="Raça/Cor e Etnia" value={data.raca_cor} />
                <div className="space-y-1.5">
                  <Label>Nome Social</Label>
                  <Input
                    placeholder="Nome social"
                    value={data.nome_social || ""}
                    onChange={(e) => handleChange("nome_social", e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Telefone / WhatsApp *</Label>
                  <Input
                    placeholder="(81) 99999-9999"
                    value={data.telefone || ""}
                    onChange={(e) => handleChange("telefone", e.target.value)}
                    className="h-12"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>E-mail</Label>
                  <Input
                    type="email"
                    placeholder="email@exemplo.com"
                    value={data.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="h-12"
                  />
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ── SEÇÃO RESPONSÁVEL (somente CEAF) ── */}
      {!isSus && (
        <Card>
          <CardContent className="p-6">
            <SectionHeader icon={UserCheck} title="Responsável pela Solicitação" />
            <ResponsavelSelector
              value={data.responsavel_id}
              onChange={(v) => onChange({ ...data, responsavel_id: v })}
            />
          </CardContent>
        </Card>
      )}

      {/* ── SEÇÃO 2: Residência ── */}
      <Card>
        <CardContent className="p-6">
          <SectionHeader icon={MapPin} title="Residência" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label>UF *</Label>
              <Select value={data.uf || ""} onValueChange={handleUFChange}>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  {UFS.map((uf) => (
                    <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Município *</Label>
              {isSus && municipiosAtendidos.length > 0 ? (
                <Select value={data.municipio || ""} onValueChange={(v) => handleChange("municipio", v)}>
                  <SelectTrigger className={`h-12 ${data.municipio && !municipioAtendido ? "border-red-400" : ""}`}>
                    <SelectValue placeholder="Selecione o município" />
                  </SelectTrigger>
                  <SelectContent>
                    {municipiosAtendidos.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  placeholder="Digite o município"
                  value={data.municipio || ""}
                  onChange={(e) => handleChange("municipio", e.target.value)}
                  className="h-12"
                />
              )}
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <Label>Endereço Completo *</Label>
              <Input
                placeholder="Rua, número, bairro, cidade"
                value={data.endereco || ""}
                onChange={(e) => handleChange("endereco", e.target.value)}
                className="h-12"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── SEÇÃO 3: Dados Antropométricos ── */}
      <Card>
        <CardContent className="p-6">
          <SectionHeader icon={Activity} title="Dados Antropométricos" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label>Peso (kg) *</Label>
              <Input
                type="number"
                placeholder="Ex: 70"
                value={data.peso || ""}
                onFocus={() => isSus && setPesoAlerta(true)}
                onBlur={() => setPesoAlerta(false)}
                onChange={(e) => handlePesoAltura("peso", e.target.value)}
                className="h-12"
              />
              {pesoAlerta && isSus && (
                <Alert className="bg-amber-50 border-amber-200 py-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <AlertDescription className="text-amber-800 text-xs">
                    Certifique-se de que esta informação está correta, pois pode interferir na avaliação da solicitação.
                  </AlertDescription>
                </Alert>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Altura (cm) *</Label>
              <Input
                type="number"
                placeholder="Ex: 170"
                value={data.altura || ""}
                onFocus={() => isSus && setAlturaAlerta(true)}
                onBlur={() => setAlturaAlerta(false)}
                onChange={(e) => handlePesoAltura("altura", e.target.value)}
                className="h-12"
              />
              {alturaAlerta && isSus && (
                <Alert className="bg-amber-50 border-amber-200 py-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <AlertDescription className="text-amber-800 text-xs">
                    Certifique-se de que esta informação está correta, pois pode interferir na avaliação da solicitação.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}