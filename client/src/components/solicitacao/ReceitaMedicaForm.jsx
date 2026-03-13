import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Upload,
  FileText,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  Info,
  CheckCircle2,
  Eye,
} from "lucide-react";

const MEDICAMENTOS_LISTA = [
  "Adalimumabe",
  "Bevacizumabe",
  "Bortezomibe",
  "Cetuximabe",
  "Ciclosporina",
  "Dasatinibe",
  "Erlotinibe",
  "Etanercepte",
  "Etoposídeo",
  "Filgrastim",
  "Gefitinibe",
  "Imatinibe",
  "Infliximabe",
  "Insulina Detemir",
  "Insulina Glargina",
  "Insulina Humana NPH",
  "Insulina Humana Regular",
  "Interferona alfa-2a",
  "Interferona alfa-2b",
  "Interferona beta-1a",
  "Interferona beta-1b",
  "Irinotecan",
  "Lenalidomida",
  "Metotrexato",
  "Micofenolato de Mofetila",
  "Nilotinibe",
  "Oxaliplatina",
  "Paclitaxel",
  "Pegfilgrastim",
  "Peginterferona alfa-2a",
  "Peginterferona alfa-2b",
  "Raloxifeno",
  "Rituximabe",
  "Sirolimo",
  "Sorafenibe",
  "Sunitinibe",
  "Tacrolimo",
  "Talidomida",
  "Trastuzumabe",
];

const compressImage = async (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        const maxDimension = 1920;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => resolve(new File([blob], file.name, { type: "image/jpeg" })),
          "image/jpeg",
          0.85
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

function MedicamentoCombobox({ value, onChange }) {
  const [query, setQuery] = useState(value || "");
  const [open, setOpen] = useState(false);

  const filtered = MEDICAMENTOS_LISTA.filter((m) =>
    m.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (med) => {
    setQuery(med);
    onChange(med);
    setOpen(false);
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
    onChange(e.target.value);
    setOpen(true);
  };

  return (
    <div className="relative">
      <Input
        placeholder="Digite ou selecione o medicamento"
        value={query}
        onChange={handleInputChange}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        className="h-10"
      />
      {open && filtered.length > 0 && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {filtered.map((med) => (
            <div
              key={med}
              className="px-3 py-2 text-sm cursor-pointer hover:bg-blue-50 hover:text-blue-700"
              onMouseDown={() => handleSelect(med)}
            >
              {med}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ReceitaMedicaForm({ data, onChange, profile }) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewType, setPreviewType] = useState(null);
  const [showLegibilidadeModal, setShowLegibilidadeModal] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);

  const isSus = profile === "sus";
  const medicamentos = data.medicamentos_prescritos || [];

  const handleChange = (field, value) => {
    onChange({ ...data, [field]: value });
  };

  const handleFileSelected = async (file) => {
    if (!file) return;

    // Gera preview local antes de fazer upload
    if (file.type.startsWith("image/")) {
      const localUrl = URL.createObjectURL(file);
      setPreviewUrl(localUrl);
      setPreviewType("image");
    } else if (file.type === "application/pdf") {
      setPreviewUrl(null);
      setPreviewType("pdf");
    }

    setPendingFile(file);
    setShowLegibilidadeModal(true);
  };

  const handleConfirmUpload = async () => {
    setShowLegibilidadeModal(false);
    const file = pendingFile;
    if (!file) return;

    setUploading(true);
    setUploadProgress(10);

    try {
      let fileToUpload = file;
      if (file.type.startsWith("image/")) {
        setUploadProgress(30);
        fileToUpload = await compressImage(file);
      }
      setUploadProgress(50);
      const { file_url } = await base44.integrations.Core.UploadFile({ file: fileToUpload });
      setUploadProgress(100);
      handleChange("receita_medica_url", file_url);
      setPreviewUrl(null);
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
    } finally {
      setTimeout(() => {
        setUploading(false);
        setUploadProgress(0);
        setPendingFile(null);
      }, 500);
    }
  };

  const handleCancelUpload = () => {
    setShowLegibilidadeModal(false);
    setPendingFile(null);
    setPreviewUrl(null);
    setPreviewType(null);
  };

  const addMedicamento = () => {
    const newMed = isSus
      ? { nome: "", posologia: "" }
      : { nome: "", quantidades: { mes1: "", mes2: "", mes3: "", mes4: "", mes5: "", mes6: "" } };
    handleChange("medicamentos_prescritos", [...medicamentos, newMed]);
  };

  const removeMedicamento = (index) => {
    handleChange("medicamentos_prescritos", medicamentos.filter((_, i) => i !== index));
  };

  const updateMedicamento = (index, field, value) => {
    const newMeds = [...medicamentos];
    newMeds[index] = { ...newMeds[index], [field]: value };
    handleChange("medicamentos_prescritos", newMeds);
  };

  return (
    <div className="space-y-6">
      {/* Modal legibilidade */}
      <Dialog open={showLegibilidadeModal} onOpenChange={() => {}}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" /> Verifique a legibilidade da receita
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-slate-700">
              Confirme que a receita está <strong>legível e completa</strong>. Receitas ilegíveis ou com informações faltando podem resultar na <strong>negação da sua solicitação</strong>.
            </p>
            {previewType === "image" && previewUrl && (
              <div className="rounded-lg overflow-hidden border border-slate-200 max-h-64 flex items-center justify-center bg-slate-50">
                <img
                  src={previewUrl}
                  alt="Preview da receita"
                  className="max-h-64 object-contain"
                />
              </div>
            )}
            {previewType === "pdf" && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 flex flex-col items-center gap-2 text-slate-500">
                <FileText className="w-10 h-10" />
                <p className="text-sm">Arquivo PDF selecionado. Certifique-se de que está legível antes de confirmar.</p>
              </div>
            )}
            <p className="text-xs text-amber-700 flex items-start gap-1 bg-amber-50 border border-amber-200 rounded-lg p-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              A receita está legível e todas as informações estão visíveis?
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCancelUpload}>
              Não, selecionar outro arquivo
            </Button>
            <Button onClick={handleConfirmUpload} className="bg-blue-600 hover:bg-blue-700">
              <CheckCircle2 className="w-4 h-4 mr-1" /> Sim, está legível
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Aviso CID — apenas SUS */}
      {isSus && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 flex items-start gap-3 text-sm text-blue-800">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Atenção:</strong> cada condição clínica (CID) gera uma <strong>solicitação distinta</strong>. Finalize esta solicitação e, se necessário, abra uma nova para outro CID. Cada solicitação será consultada de forma independente e poderá ter avaliações diferentes.
          </span>
        </div>
      )}

      {/* CID-10 + Data da Prescrição */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="cid10">CID-10 *</Label>
          <Input
            id="cid10"
            placeholder="Ex: E10"
            value={data.cid10 || ""}
            onChange={(e) => handleChange("cid10", e.target.value)}
            className="h-12"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="data_prescricao">Data da Prescrição *</Label>
          <Input
            id="data_prescricao"
            type="date"
            value={data.data_prescricao || ""}
            onChange={(e) => handleChange("data_prescricao", e.target.value)}
            className="h-12"
          />
        </div>
      </div>

      {/* Medicamentos Prescritos */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-900">Medicamentos Prescritos</h3>
            <Button onClick={addMedicamento} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Medicamento
            </Button>
          </div>

          {medicamentos.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">
              Nenhum medicamento adicionado. Clique em "Adicionar Medicamento"
            </p>
          ) : (
            <div className="space-y-4">
              {medicamentos.map((med, index) => (
                <Card key={index} className="border-slate-200">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-sm font-medium text-slate-700">
                        Medicamento {index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeMedicamento(index)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <Label>Nome do Medicamento *</Label>
                        <MedicamentoCombobox
                          value={med.nome}
                          onChange={(val) => updateMedicamento(index, "nome", val)}
                        />
                      </div>
                      {isSus ? (
                        <div className="space-y-2">
                          <Label>Posologia *</Label>
                          <Textarea
                            placeholder="Ex: 1x ao dia, após o almoço, por 60 dias"
                            value={med.posologia || ""}
                            onChange={(e) => updateMedicamento(index, "posologia", e.target.value)}
                            className="min-h-[80px]"
                          />
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Label>Quantidade Solicitada (por mês) *</Label>
                          <p className="text-xs text-slate-500">Informe a quantidade para cada mês (até 6 meses)</p>
                          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                            {[1, 2, 3, 4, 5, 6].map((mes) => (
                              <div key={mes} className="space-y-1">
                                <Label className="text-xs text-slate-500 text-center block">Mês {mes}</Label>
                                <Input
                                  type="number"
                                  min="0"
                                  placeholder="0"
                                  value={med.quantidades?.[`mes${mes}`] || ""}
                                  onChange={(e) => {
                                    const qtds = { ...(med.quantidades || {}), [`mes${mes}`]: e.target.value };
                                    updateMedicamento(index, "quantidades", qtds);
                                  }}
                                  className="h-10 text-center text-sm"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload da Receita — apenas SUS */}
      {isSus && (
        <Card className="border-2 border-dashed border-slate-200">
          <CardContent className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Upload da Receita Médica *</h3>

            {data.receita_medica_url ? (
              <div className="flex items-center justify-between bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Receita enviada</p>
                    <a
                      href={data.receita_medica_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Visualizar arquivo
                    </a>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleChange("receita_medica_url", "")}
                  className="text-red-500 hover:text-red-600"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div>
                <Label
                  htmlFor="receita-upload"
                  className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all"
                >
                  <Upload className="w-10 h-10 text-slate-400 mb-3" />
                  <span className="text-sm font-medium text-slate-700">
                    Clique para enviar a receita
                  </span>
                  <span className="text-xs text-slate-500 mt-1">
                    PDF, JPG ou PNG (imagens serão comprimidas automaticamente)
                  </span>
                  <input
                    id="receita-upload"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => handleFileSelected(e.target.files[0])}
                    disabled={uploading}
                  />
                </Label>

                {uploading && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
                      <span>Enviando arquivo...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Nome do Médico + CRM — por último */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="nome_medico">Nome do Médico *</Label>
          <Input
            id="nome_medico"
            placeholder="Nome completo"
            value={data.nome_medico || ""}
            onChange={(e) => handleChange("nome_medico", e.target.value)}
            className="h-12"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="crm_medico">CRM do Médico *</Label>
          <Input
            id="crm_medico"
            placeholder="Ex: 12345 PE"
            value={data.crm_medico || ""}
            onChange={(e) => handleChange("crm_medico", e.target.value)}
            className="h-12"
          />
        </div>
      </div>
    </div>
  );
}