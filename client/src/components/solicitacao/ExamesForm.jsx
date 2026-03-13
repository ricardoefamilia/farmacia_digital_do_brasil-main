import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
  Loader2,
  Plus,
  AlertCircle,
  Info,
  Eye,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ExamesForm({ data, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [previewUrls, setPreviewUrls] = useState([]);

  const exames = data.exames_url || [];

  // Prepare previews and open modal for the selected files
  const handleFilesSelected = (files) => {
    if (!files || files.length === 0) return;

    const fileArr = Array.from(files);
    const urls = fileArr.map((f) =>
      f.type.startsWith("image/") ? URL.createObjectURL(f) : null
    );

    setPendingFiles(fileArr);
    setPreviewUrls(urls);
    setPreviewIndex(0);
    setShowModal(true);
  };

  const handleConfirmUpload = async () => {
    setShowModal(false);
    setUploading(true);

    try {
      const uploadPromises = pendingFiles.map((file) =>
        base44.integrations.Core.UploadFile({ file })
      );
      const results = await Promise.all(uploadPromises);
      const newUrls = results.map((r) => r.file_url);
      onChange({ ...data, exames_url: [...exames, ...newUrls] });
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
    } finally {
      setUploading(false);
      setPendingFiles([]);
      setPreviewUrls([]);
    }
  };

  const handleCancelUpload = () => {
    setShowModal(false);
    setPendingFiles([]);
    setPreviewUrls([]);
  };

  const removeExame = (index) => {
    onChange({ ...data, exames_url: exames.filter((_, i) => i !== index) });
  };

  const currentFile = pendingFiles[previewIndex];
  const currentPreviewUrl = previewUrls[previewIndex];

  return (
    <div className="space-y-6">
      {/* Modal de legibilidade */}
      <Dialog open={showModal} onOpenChange={() => {}}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              Verifique a legibilidade dos exames
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <p className="text-sm text-slate-700">
              Confirme que os exames estão <strong>legíveis e completos</strong>. Arquivos ilegíveis podem resultar na{" "}
              <strong>negação da sua solicitação</strong>.
            </p>

            {/* Navegação entre arquivos */}
            {pendingFiles.length > 1 && (
              <div className="flex items-center justify-between text-sm text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                <button
                  className="text-blue-600 disabled:opacity-30"
                  disabled={previewIndex === 0}
                  onClick={() => setPreviewIndex((i) => i - 1)}
                >
                  ← Anterior
                </button>
                <span>
                  Arquivo {previewIndex + 1} de {pendingFiles.length}
                </span>
                <button
                  className="text-blue-600 disabled:opacity-30"
                  disabled={previewIndex === pendingFiles.length - 1}
                  onClick={() => setPreviewIndex((i) => i + 1)}
                >
                  Próximo →
                </button>
              </div>
            )}

            {/* Preview */}
            {currentPreviewUrl ? (
              <div className="rounded-lg overflow-hidden border border-slate-200 max-h-64 flex items-center justify-center bg-slate-50">
                <img
                  src={currentPreviewUrl}
                  alt={`Preview ${previewIndex + 1}`}
                  className="max-h-64 object-contain"
                />
              </div>
            ) : currentFile ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 flex flex-col items-center gap-2 text-slate-500">
                <FileText className="w-10 h-10" />
                <p className="text-sm text-center">
                  <strong>{currentFile.name}</strong>
                  <br />
                  Arquivo PDF — certifique-se de que está legível antes de confirmar.
                </p>
              </div>
            ) : null}

            <p className="text-xs text-amber-700 flex items-start gap-1 bg-amber-50 border border-amber-200 rounded-lg p-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              Todos os exames estão legíveis e com informações visíveis?
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={handleCancelUpload}>
              Não, selecionar outros arquivos
            </Button>
            <Button
              onClick={handleConfirmUpload}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <CheckCircle2 className="w-4 h-4 mr-1" /> Sim, estão legíveis
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Alerta informativo */}
      <Alert className="bg-blue-50 border-blue-200">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800 space-y-1">
          <p>
            <strong>Atenção:</strong> anexe apenas os exames relacionados à condição clínica desta solicitação.
          </p>
          <p className="text-xs mt-1">
            Algumas condições clínicas têm diagnóstico exclusivamente clínico e <strong>não exigem exames complementares</strong>. Caso seja o seu caso, você pode prosseguir sem anexar exames.
          </p>
        </AlertDescription>
      </Alert>

      {/* Exames já enviados */}
      {exames.length > 0 && (
        <div className="space-y-3">
          <Label className="text-slate-700">Exames enviados ({exames.length})</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exames.map((url, index) => (
              <Card key={index} className="border-green-200 bg-green-50/50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700">Exame {index + 1}</p>
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline"
                        >
                          Visualizar
                        </a>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeExame(index)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Botões de upload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-2 border-dashed border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 transition-all">
          <CardContent className="p-6">
            <Label
              htmlFor="exame-upload"
              className="flex flex-col items-center justify-center cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                    <Plus className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Adicionar um exame</span>
                  <span className="text-xs text-slate-400 mt-1">PDF, JPG ou PNG</span>
                </>
              )}
              <input
                id="exame-upload"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
                disabled={uploading}
              />
            </Label>
          </CardContent>
        </Card>

        <Card className="border-2 border-dashed border-emerald-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all">
          <CardContent className="p-6">
            <Label
              htmlFor="exames-multiple-upload"
              className="flex flex-col items-center justify-center cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mb-3">
                    <Plus className="w-6 h-6 text-emerald-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Adicionar múltiplos</span>
                  <span className="text-xs text-slate-400 mt-1">Selecione vários arquivos</span>
                </>
              )}
              <input
                id="exames-multiple-upload"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                multiple
                onChange={(e) => handleFilesSelected(e.target.files)}
                disabled={uploading}
              />
            </Label>
          </CardContent>
        </Card>
      </div>

      {exames.length === 0 && (
        <p className="text-center text-slate-500 text-sm">
          Nenhum exame enviado ainda. Caso não sejam necessários para sua condição, você pode prosseguir.
        </p>
      )}
    </div>
  );
}