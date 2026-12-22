import { supabaseAdmin } from "@/lib/supabase";

/**
 * Marca un firmante local como "excluido" (quitado en Legal Manager) y recalcula
 * el contador del documento: total_firmantes = firmantes no excluidos, para que
 * "x de y firmados" no lo cuente. Idempotente: si ya estaba excluido no hace nada
 * (la ruta, el webhook y la sincronización pueden llegar los tres).
 *
 * No cambia el estado del documento: si con esto se completa, LM manda
 * "solicitud.completada" y ese flujo lo cierra.
 *
 * @returns true si lo excluyó ahora; false si ya estaba excluido o no existe.
 */
export async function aplicarExclusionLocal(
  docId: string,
  firmanteId: string,
  metadatos: Record<string, unknown>,
): Promise<boolean> {
  const { data: frm } = await supabaseAdmin
    .from("sgcc_firmantes")
    .select("id, estado")
    .eq("id", firmanteId)
    .eq("firma_documento_id", docId)
    .maybeSingle();
  if (!frm || frm.estado === "excluido") return false;

  // sgcc_firmantes no tiene updated_at.
  const { error } = await supabaseAdmin.from("sgcc_firmantes").update({ estado: "excluido" }).eq("id", frm.id);
  if (error) throw new Error(`No se pudo marcar el firmante excluido: ${error.message}`);

  const [{ count: total }, { count: firmados }] = await Promise.all([
    supabaseAdmin
      .from("sgcc_firmantes")
      .select("id", { count: "exact", head: true })
      .eq("firma_documento_id", docId)
      .neq("estado", "excluido"),
    supabaseAdmin
      .from("sgcc_firmantes")
      .select("id", { count: "exact", head: true })
      .eq("firma_documento_id", docId)
      .eq("estado", "firmado"),
  ]);
  await supabaseAdmin
    .from("sgcc_firma_documentos")
    .update({ total_firmantes: total ?? 0, firmantes_completados: firmados ?? 0 })
    .eq("id", docId);

  await supabaseAdmin.from("sgcc_firma_registros").insert({
    firma_documento_id: docId,
    firmante_id: frm.id,
    accion: "excluido",
    canal_otp: "lm",
    metadatos: { proveedor: "lm", ...metadatos },
  });
  return true;
}
