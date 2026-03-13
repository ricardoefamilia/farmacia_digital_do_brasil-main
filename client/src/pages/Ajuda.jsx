import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  HelpCircle, 
  FileText, 
  RefreshCw, 
  ClipboardEdit, 
  Search,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  BookOpen
} from "lucide-react";

export default function Ajuda() {
  const guias = [
    {
      title: "Nova Solicitação",
      description: "Saiba como fazer sua primeira solicitação de medicamentos",
      icon: FileText,
      color: "bg-blue-100 text-blue-600",
      page: "NovaSolicitacao"
    },
    {
      title: "Renovação",
      description: "Aprenda a renovar sua solicitação de medicamentos",
      icon: RefreshCw,
      color: "bg-emerald-100 text-emerald-600",
      page: "Renovacao"
    },
    {
      title: "Adequação",
      description: "Veja como adequar a quantidade de medicamentos",
      icon: ClipboardEdit,
      color: "bg-amber-100 text-amber-600",
      page: "Adequacao"
    },
    {
      title: "Acompanhamento",
      description: "Entenda como acompanhar o status da sua solicitação",
      icon: Search,
      color: "bg-violet-100 text-violet-600",
      page: "Acompanhar"
    }
  ];

  const faqs = [
    {
      question: "Quais documentos são necessários para solicitar medicamentos?",
      answer: "Para nova solicitação, você precisará de: documento de identidade com foto (RG ou CNH), comprovante de residência atualizado (máximo 3 meses), receita médica com CRM do médico, laudo médico com CID e descrição do tratamento, e exames relacionados ao tratamento."
    },
    {
      question: "Quanto tempo leva para minha solicitação ser analisada?",
      answer: "O prazo médio de análise é de 7 a 15 dias úteis, podendo variar conforme a demanda e a complexidade do caso. Você receberá notificações por email e WhatsApp sobre o andamento."
    },
    {
      question: "Como faço para renovar minha solicitação?",
      answer: "Para renovar, acesse a opção 'Renovação' no menu, informe seu protocolo ou CPF, e envie uma receita médica atualizada. Os demais documentos serão aproveitados da solicitação anterior."
    },
    {
      question: "Posso solicitar medicamentos para outra pessoa?",
      answer: "Sim, é possível solicitar medicamentos para terceiros. Basta informar os dados do paciente durante o cadastro. Para retirada, será necessário apresentar documento do paciente e procuração, se aplicável."
    },
    {
      question: "Onde posso retirar meus medicamentos?",
      answer: "Os medicamentos podem ser retirados na farmácia escolhida durante a solicitação. Consulte a lista de farmácias disponíveis na seção 'Farmácias' do site."
    },
    {
      question: "O que fazer se minha solicitação for reprovada?",
      answer: "Caso sua solicitação seja reprovada, você receberá uma notificação com o motivo. Verifique os documentos enviados, corrija as pendências e faça uma nova solicitação."
    },
    {
      question: "Como adequar a quantidade de medicamentos?",
      answer: "A adequação pode ser solicitada quando houver mudança na dosagem ou inclusão/exclusão de medicamentos. Acesse 'Adequação', localize sua solicitação e envie a nova receita médica."
    },
    {
      question: "Quais tratamentos são cobertos pelo programa?",
      answer: "O programa cobre diversos tratamentos de alto custo, incluindo diabetes, hipertensão pulmonar, esclerose múltipla, artrite reumatoide, entre outros. Consulte a lista completa durante a solicitação."
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
              <HelpCircle className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Central de Ajuda</h1>
              <p className="text-blue-100 mt-1">
                Tire suas dúvidas sobre a Farmácia Digital
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Quick Guides */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-600" />
            Guias Rápidos
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {guias.map((guia, index) => (
              <motion.div
                key={guia.page}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link to={createPageUrl(guia.page)}>
                  <Card className="h-full hover:shadow-lg transition-all hover:-translate-y-1 border-0 shadow-md">
                    <CardContent className="p-6">
                      <div className={`w-12 h-12 rounded-xl ${guia.color} flex items-center justify-center mb-4`}>
                        <guia.icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-semibold text-slate-900 mb-2">{guia.title}</h3>
                      <p className="text-sm text-slate-500">{guia.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-blue-600" />
            Perguntas Frequentes
          </h2>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left hover:text-blue-600">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-slate-600">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </section>

        {/* Contact */}
        <section>
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Precisa de mais ajuda?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Telefone</h3>
                <p className="text-slate-500 text-sm mb-3">Seg a Sex, 8h às 17h</p>
                <p className="text-blue-600 font-medium">(81) 3184-0000</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-7 h-7 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Email</h3>
                <p className="text-slate-500 text-sm mb-3">Resposta em até 48h</p>
                <p className="text-emerald-600 font-medium">farmacia@saude.pe.gov.br</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-7 h-7 text-amber-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Presencial</h3>
                <p className="text-slate-500 text-sm mb-3">Atendimento agendado</p>
                <Link to={createPageUrl("Farmacias")}>
                  <Button variant="outline" size="sm" className="mt-1">
                    Ver Farmácias
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}