import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Upload, 
  FileText, 
  Check, 
  X, 
  Loader2,
  AlertCircle
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function DocumentosForm({ data, onChange, tipo = "pessoais" }) {
  const [uploading, setUploading] = useState({});

  const documentosPessoais = [
    {
      id: "documento_identidade_url",
      title: "Documento de Identidade",
      description: "RG, CNH ou outro documento com foto",
      required: true
    },
    {
      id: "comprovante_residencia_url",
      title: "Comprovante de Residência",
      description: "Conta de luz, água ou telefone (máx. 3 meses)",
      required: true
    }
  ];

  const documentosMedicos = [
    {
      id: "receita_medica_url",
      title: "Receita Médica",
      description: "Receita atualizada com CRM do médico",
      required: true
    },
    {
      id: "laudo_medico_url",
      title: "Laudo Médico",
      description: "Laudo com CID e descrição do tratamento",
      required: true
    }
  ];

  const documentos = tipo === "pessoais" ? documentosPessoais : documentosMedicos;

  const handleFileUpload = async (docId, file) => {
    if (!file) return;

    setUploading(prev => ({ ...prev, [docId]: true }));

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange({ ...data, [docId]: file_url });
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
    } finally {
      setUploading(prev => ({ ...prev, [docId]: false }));
    }
  };

  const removeFile = (docId) => {
    const newData = { ...data };
    delete newData[docId];
    onChange(newData);
  };

  return (
    <div className="space-y-6">
      <Alert className="bg-blue-50 border-blue-200">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          {tipo === "pessoais" 
            ? "Envie seus documentos pessoais para validação. Formatos aceitos: PDF, JPG, PNG."
            : "Envie os documentos médicos necessários. A receita deve estar legível e atualizada."
          }
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {documentos.map((doc) => (
          <Card 
            key={doc.id}
            className={`border-2 border-dashed transition-all ${
              data[doc.id] 
                ? "border-green-300 bg-green-50/50" 
                : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/30"
            }`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-medium text-slate-900 flex items-center gap-2">
                    {doc.title}
                    {doc.required && <span className="text-red-500 text-sm">*</span>}
                  </h4>
                  <p className="text-sm text-slate-500 mt-1">{doc.description}</p>
                </div>
                {data[doc.id] && (
                  <div className="flex items-center gap-1">
                    <Check className="w-5 h-5 text-green-600" />
                  </div>
                )}
              </div>

              {data[doc.id] ? (
                <div className="flex items-center justify-between bg-white rounded-lg p-3 border">
                  <div className="flex items-center gap-3">
                    <FileText className="w-8 h-8 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-700">Documento enviado</p>
                      <a 
                        href={data[doc.id]} 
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
                    onClick={() => removeFile(doc.id)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Label 
                  htmlFor={doc.id}
                  className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all"
                >
                  {uploading[doc.id] ? (
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-slate-400 mb-2" />
                      <span className="text-sm font-medium text-slate-700">
                        Clique para enviar
                      </span>
                      <span className="text-xs text-slate-500 mt-1">
                        PDF, JPG ou PNG (máx. 10MB)
                      </span>
                    </>
                  )}
                  <input
                    id={doc.id}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => handleFileUpload(doc.id, e.target.files[0])}
                    disabled={uploading[doc.id]}
                  />
                </Label>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}