import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { 
  FileText, 
  RefreshCw, 
  ClipboardEdit, 
  Search,
  ChevronRight,
  FileCheck,
  UserCircle,
  Send,
  MapPin,
  Package,
  ClipboardCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  const actions = [
    {
      title: "Nova Solicitação",
      description: "Solicite seus medicamentos de forma simples e rápida",
      icon: FileText,
      color: "from-blue-500 to-blue-600",
      shadowColor: "shadow-blue-500/20",
      page: "NovaSolicitacao",
      buttonText: "Solicitar agora"
    },
    {
      title: "Renovação",
      description: "Renove sua solicitação de medicamentos",
      icon: RefreshCw,
      color: "from-emerald-500 to-emerald-600",
      shadowColor: "shadow-emerald-500/20",
      page: "Renovacao",
      buttonText: "Renovar agora"
    },
    {
      title: "Adequação",
      description: "Ajuste a quantidade de medicamentos",
      icon: ClipboardEdit,
      color: "from-amber-500 to-amber-600",
      shadowColor: "shadow-amber-500/20",
      page: "Adequacao",
      buttonText: "Adequar agora"
    },
    {
      title: "Avaliação",
      description: "Avalie e autorize solicitações pendentes",
      icon: ClipboardCheck,
      color: "from-purple-500 to-purple-600",
      shadowColor: "shadow-purple-500/20",
      page: "Avaliacao",
      buttonText: "Avaliar"
    },
    {
      title: "Acompanhar",
      description: "Acompanhe o status da sua solicitação",
      icon: Search,
      color: "from-violet-500 to-violet-600",
      shadowColor: "shadow-violet-500/20",
      page: "Acompanhar",
      buttonText: "Acompanhar"
    }
  ];

  const steps = [
    {
      number: 1,
      title: "Documentação",
      description: "Prepare seus documentos pessoais, exames e receita médica",
      icon: FileCheck
    },
    {
      number: 2,
      title: "Cadastro",
      description: "Faça o cadastro com os dados do paciente",
      icon: UserCircle
    },
    {
      number: 3,
      title: "Solicitação",
      description: "Envie os documentos de forma online",
      icon: Send
    },
    {
      number: 4,
      title: "Avaliação",
      description: "Profissionais de saúde analisam sua solicitação",
      icon: ClipboardEdit
    },
    {
      number: 5,
      title: "Acompanhamento",
      description: "Acompanhe todas as etapas do processo",
      icon: Search
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-6">
              Solicite os medicamentos do SUS{" "}
              <span className="text-blue-200">sem sair de casa</span>
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl">
              A Farmácia Digital agiliza o seu acesso aos medicamentos fornecidos 
              gratuitamente pelo Componente Especializado da Assistência Farmacêutica (CEAF).
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to={createPageUrl("NovaSolicitacao")}>
                <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 shadow-xl shadow-blue-900/20 w-full sm:w-auto">
                  <FileText className="w-5 h-5 mr-2" />
                  Nova Solicitação
                </Button>
              </Link>
              <Link to={createPageUrl("Acompanhar")}>
                <Button size="lg" variant="outline" className="border-white/30 text-white bg-white/10 hover:bg-white/20 w-full sm:w-auto">
                  <Search className="w-5 h-5 mr-2" />
                  Acompanhar Pedido
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Action Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {actions.map((action, index) => (
            <motion.div
              key={action.page}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className={`bg-white border-0 shadow-xl ${action.shadowColor} hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 h-full`}>
                <CardContent className="p-6 flex flex-col h-full">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4 shadow-lg ${action.shadowColor}`}>
                    <action.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    {action.title}
                  </h3>
                  <p className="text-slate-500 text-sm mb-4 flex-grow">
                    {action.description}
                  </p>
                  <Link to={createPageUrl(action.page)}>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-between text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-0"
                    >
                      {action.buttonText}
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Steps Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Primeira solicitação: passo a passo
          </h2>
          <p className="text-slate-500 max-w-2xl mx-auto">
            Siga estas etapas simples para solicitar seus medicamentos pela primeira vez
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative"
            >
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30">
                    {step.number}
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 left-full w-full h-0.5 bg-gradient-to-r from-blue-200 to-blue-100" />
                  )}
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg shadow-slate-200/50 border border-slate-100 w-full">
                  <step.icon className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                  <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500">{step.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center mt-12"
        >
          <Link to={createPageUrl("NovaSolicitacao")}>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/30">
              Solicitar agora
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </motion.div>
      </section>


    </div>
  );
}