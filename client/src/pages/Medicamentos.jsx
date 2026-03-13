import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Pill, 
  CheckCircle, 
  XCircle,
  Loader2,
  Filter
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Medicamentos() {
  const [search, setSearch] = useState("");
  const [tratamentoFilter, setTratamentoFilter] = useState("todos");

  const { data: medicamentos = [], isLoading } = useQuery({
    queryKey: ["medicamentos"],
    queryFn: () => base44.entities.Medicamento.list("-nome"),
  });

  const tratamentos = [...new Set(medicamentos.map(m => m.tratamento).filter(Boolean))];

  const filteredMedicamentos = medicamentos.filter(med => {
    const matchSearch = 
      med.nome?.toLowerCase().includes(search.toLowerCase()) ||
      med.principio_ativo?.toLowerCase().includes(search.toLowerCase());
    const matchTratamento = tratamentoFilter === "todos" || med.tratamento === tratamentoFilter;
    return matchSearch && matchTratamento;
  });

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl md:text-3xl font-bold">Lista de Medicamentos</h1>
          <p className="text-blue-100 mt-2">
            Consulte os medicamentos disponíveis no programa
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="shadow-lg border-0 mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  placeholder="Buscar por nome ou princípio ativo..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>
              <div className="w-full md:w-64">
                <Select value={tratamentoFilter} onValueChange={setTratamentoFilter}>
                  <SelectTrigger className="h-12">
                    <Filter className="w-4 h-4 mr-2 text-slate-400" />
                    <SelectValue placeholder="Filtrar por tratamento" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os tratamentos</SelectItem>
                    {tratamentos.map((trat) => (
                      <SelectItem key={trat} value={trat}>
                        {trat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : filteredMedicamentos.length === 0 ? (
          <div className="text-center py-20">
            <Pill className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">
              Nenhum medicamento encontrado
            </h3>
            <p className="text-slate-500">
              Tente ajustar os filtros de busca
            </p>
          </div>
        ) : (
          <>
            <p className="text-slate-500 mb-4">
              {filteredMedicamentos.length} medicamento(s) encontrado(s)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMedicamentos.map((med) => (
                <Card 
                  key={med.id} 
                  className="hover:shadow-lg transition-shadow border-0 shadow-md"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                        <Pill className="w-6 h-6 text-blue-600" />
                      </div>
                      {med.disponivel !== false ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Disponível
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-700 border-red-200">
                          <XCircle className="w-3 h-3 mr-1" />
                          Indisponível
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">
                      {med.nome}
                    </h3>
                    <p className="text-sm text-slate-500 mb-3">
                      {med.principio_ativo}
                    </p>
                    {med.apresentacao && (
                      <p className="text-xs text-slate-400 mb-1">
                        <span className="font-medium">Apresentação:</span> {med.apresentacao}
                      </p>
                    )}
                    {med.concentracao && (
                      <p className="text-xs text-slate-400 mb-3">
                        <span className="font-medium">Concentração:</span> {med.concentracao}
                      </p>
                    )}
                    {med.tratamento && (
                      <Badge variant="outline" className="text-xs">
                        {med.tratamento}
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}