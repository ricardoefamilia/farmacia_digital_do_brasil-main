import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Code, 
  Copy, 
  Check,
  Server,
  Key,
  FileJson,
  ArrowRight,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ApiDocs() {
  const [copiedCode, setCopiedCode] = useState(null);

  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const endpoints = [
    {
      method: "GET",
      path: "/api/v1/solicitacoes",
      description: "Lista todas as solicitações",
      params: ["page", "limit", "status", "cpf"],
      response: `{
  "data": [
    {
      "id": "sol_123abc",
      "protocolo": "FD2024001234",
      "nome_completo": "João Silva",
      "cpf": "123.456.789-00",
      "status": "em_analise",
      "tipo": "nova",
      "tratamento": "DIABETES MELITO TIPO I",
      "created_date": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}`
    },
    {
      method: "GET",
      path: "/api/v1/solicitacoes/{protocolo}",
      description: "Busca uma solicitação pelo protocolo",
      params: [],
      response: `{
  "id": "sol_123abc",
  "protocolo": "FD2024001234",
  "nome_completo": "João Silva",
  "cpf": "123.456.789-00",
  "cartao_sus": "123456789012345",
  "municipio": "RECIFE",
  "telefone": "(81) 99999-9999",
  "email": "joao@email.com",
  "farmacia_retirada": "recife",
  "tratamento": "DIABETES MELITO TIPO I",
  "tipo": "nova",
  "status": "em_analise",
  "documento_identidade_url": "https://...",
  "receita_medica_url": "https://...",
  "created_date": "2024-01-15T10:30:00Z"
}`
    },
    {
      method: "POST",
      path: "/api/v1/solicitacoes",
      description: "Cria uma nova solicitação",
      params: [],
      body: `{
  "nome_completo": "João Silva",
  "cpf": "123.456.789-00",
  "cartao_sus": "123456789012345",
  "municipio": "RECIFE",
  "telefone": "(81) 99999-9999",
  "email": "joao@email.com",
  "farmacia_retirada": "recife",
  "tratamento": "DIABETES MELITO TIPO I",
  "tipo": "nova"
}`,
      response: `{
  "id": "sol_456def",
  "protocolo": "FD2024001235",
  "status": "pendente",
  "message": "Solicitação criada com sucesso"
}`
    },
    {
      method: "PATCH",
      path: "/api/v1/solicitacoes/{id}/status",
      description: "Atualiza o status de uma solicitação",
      params: [],
      body: `{
  "status": "aprovada",
  "observacoes": "Documentação validada"
}`,
      response: `{
  "id": "sol_123abc",
  "protocolo": "FD2024001234",
  "status": "aprovada",
  "message": "Status atualizado com sucesso"
}`
    },
    {
      method: "GET",
      path: "/api/v1/medicamentos",
      description: "Lista todos os medicamentos disponíveis",
      params: ["tratamento", "disponivel"],
      response: `{
  "data": [
    {
      "id": "med_001",
      "nome": "Insulina Glargina",
      "principio_ativo": "Insulina Glargina",
      "apresentacao": "Solução injetável",
      "concentracao": "100 UI/mL",
      "tratamento": "DIABETES MELITO TIPO I",
      "disponivel": true
    }
  ]
}`
    },
    {
      method: "GET",
      path: "/api/v1/farmacias",
      description: "Lista todas as farmácias",
      params: ["municipio", "ativa"],
      response: `{
  "data": [
    {
      "id": "farm_001",
      "nome": "Farmácia Central Recife",
      "municipio": "RECIFE",
      "endereco": "Rua do Sol, 123 - Boa Vista",
      "telefone": "(81) 3184-0001",
      "horario_funcionamento": "Seg a Sex, 7h às 17h",
      "ativa": true
    }
  ]
}`
    }
  ];

  const methodColors = {
    GET: "bg-green-100 text-green-700",
    POST: "bg-blue-100 text-blue-700",
    PATCH: "bg-amber-100 text-amber-700",
    DELETE: "bg-red-100 text-red-700"
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-slate-800 to-slate-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
              <Code className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Documentação da API</h1>
              <p className="text-slate-400 mt-1">
                API RESTful para integração com sistemas externos
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Quick Start */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Início Rápido</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                  <Key className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">1. Autenticação</h3>
                <p className="text-sm text-slate-500">
                  Obtenha sua API Key no painel administrativo para autenticar suas requisições.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4">
                  <Server className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">2. Base URL</h3>
                <p className="text-sm text-slate-500">
                  Use a URL base: <code className="bg-slate-100 px-1 rounded">https://api.farmaciadigital.gov.br</code>
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center mb-4">
                  <FileJson className="w-6 h-6 text-amber-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">3. Formato</h3>
                <p className="text-sm text-slate-500">
                  Todas as requisições e respostas utilizam o formato JSON.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Authentication */}
        <section className="mb-12">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5 text-blue-600" />
                Autenticação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-4">
                Inclua sua API Key no header de todas as requisições:
              </p>
              <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 text-slate-400 hover:text-white"
                  onClick={() => copyToClipboard('Authorization: Bearer YOUR_API_KEY', 'auth')}
                >
                  {copiedCode === 'auth' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
                <pre className="text-green-400">Authorization: Bearer YOUR_API_KEY</pre>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Endpoints */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Endpoints</h2>
          <div className="space-y-6">
            {endpoints.map((endpoint, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="border-0 shadow-lg overflow-hidden">
                  <CardHeader className="bg-slate-50 border-b">
                    <div className="flex items-center gap-3">
                      <Badge className={`${methodColors[endpoint.method]} font-mono`}>
                        {endpoint.method}
                      </Badge>
                      <code className="text-slate-700 font-mono">{endpoint.path}</code>
                    </div>
                    <p className="text-slate-600 mt-2">{endpoint.description}</p>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Tabs defaultValue="response" className="w-full">
                      <TabsList className="w-full justify-start rounded-none border-b bg-transparent h-auto p-0">
                        {endpoint.params?.length > 0 && (
                          <TabsTrigger 
                            value="params" 
                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
                          >
                            Parâmetros
                          </TabsTrigger>
                        )}
                        {endpoint.body && (
                          <TabsTrigger 
                            value="body"
                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
                          >
                            Body
                          </TabsTrigger>
                        )}
                        <TabsTrigger 
                          value="response"
                          className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
                        >
                          Resposta
                        </TabsTrigger>
                      </TabsList>
                      
                      {endpoint.params?.length > 0 && (
                        <TabsContent value="params" className="p-4 m-0">
                          <div className="space-y-2">
                            {endpoint.params.map((param) => (
                              <div key={param} className="flex items-center gap-2">
                                <code className="bg-slate-100 px-2 py-1 rounded text-sm">{param}</code>
                                <span className="text-slate-500 text-sm">- opcional</span>
                              </div>
                            ))}
                          </div>
                        </TabsContent>
                      )}
                      
                      {endpoint.body && (
                        <TabsContent value="body" className="p-0 m-0">
                          <div className="bg-slate-900 p-4 relative">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="absolute top-2 right-2 text-slate-400 hover:text-white"
                              onClick={() => copyToClipboard(endpoint.body, `body-${index}`)}
                            >
                              {copiedCode === `body-${index}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            </Button>
                            <pre className="text-amber-300 text-sm overflow-x-auto">{endpoint.body}</pre>
                          </div>
                        </TabsContent>
                      )}
                      
                      <TabsContent value="response" className="p-0 m-0">
                        <div className="bg-slate-900 p-4 relative">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="absolute top-2 right-2 text-slate-400 hover:text-white"
                            onClick={() => copyToClipboard(endpoint.response, `resp-${index}`)}
                          >
                            {copiedCode === `resp-${index}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </Button>
                          <pre className="text-green-400 text-sm overflow-x-auto">{endpoint.response}</pre>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Status Codes */}
        <section className="mt-12">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Códigos de Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Badge className="bg-green-100 text-green-700">200</Badge>
                  <span className="text-slate-600">Sucesso</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-blue-100 text-blue-700">201</Badge>
                  <span className="text-slate-600">Criado com sucesso</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-amber-100 text-amber-700">400</Badge>
                  <span className="text-slate-600">Requisição inválida</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-red-100 text-red-700">401</Badge>
                  <span className="text-slate-600">Não autorizado</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-red-100 text-red-700">404</Badge>
                  <span className="text-slate-600">Não encontrado</span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-red-100 text-red-700">500</Badge>
                  <span className="text-slate-600">Erro interno</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}