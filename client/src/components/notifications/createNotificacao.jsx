
import { base44 } from "@/api/base44Client";

/**
 * Creates an in-app notification and optionally sends an email.
 */
export async function createNotificacao({ titulo, mensagem, tipo = "info", categoria, referencia_id, referencia_tipo, emailTo }) {
  await base44.entities.Notificacao.create({
    titulo,
    mensagem,
    tipo,
    categoria,
    referencia_id,
    referencia_tipo,
    lida: false,
  });

  if (emailTo) {
    try {
      await base44.integrations.Core.SendEmail({
        to: emailTo,
        subject: titulo,
        body: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
          <h2 style="color:#1e293b;margin-bottom:8px">${titulo}</h2>
          <p style="color:#475569;line-height:1.6">${mensagem}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0"/>
          <p style="color:#94a3b8;font-size:12px">Farmácia Digital — Sistema de Gestão de Medicamentos</p>
        </div>`,
      });
    } catch (e) {
      console.warn("Email não enviado:", e?.message);
    }
  }
}
