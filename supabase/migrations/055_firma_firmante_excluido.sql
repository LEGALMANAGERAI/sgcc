-- 055: firmante "excluido" (quitado de una firma de Legal Manager antes de firmar).
-- Solo AGREGA valores a los CHECK de 008/054; no cambia ni borra datos.
--   sgcc_firmantes.estado        + 'excluido'
--   sgcc_firma_registros.accion  + 'excluido'
ALTER TABLE sgcc_firmantes DROP CONSTRAINT IF EXISTS sgcc_firmantes_estado_check;
ALTER TABLE sgcc_firmantes ADD CONSTRAINT sgcc_firmantes_estado_check
  CHECK (estado IN ('pendiente', 'enviado', 'visto', 'firmado', 'rechazado', 'expirado', 'cancelado', 'excluido'));

ALTER TABLE sgcc_firma_registros DROP CONSTRAINT IF EXISTS sgcc_firma_registros_accion_check;
ALTER TABLE sgcc_firma_registros ADD CONSTRAINT sgcc_firma_registros_accion_check
  CHECK (accion IN (
    'otp_solicitado', 'otp_verificado', 'firmado', 'rechazado',
    'visto', 'enviado', 'documento_creado', 'recordatorio_enviado', 'cancelado',
    'contacto_actualizado', 'reactivado', 'expirado', 'por_vencer', 'excluido'
  ));

-- Reversa (solo si no hay filas con 'excluido'):
-- ALTER TABLE sgcc_firmantes DROP CONSTRAINT IF EXISTS sgcc_firmantes_estado_check;
-- ALTER TABLE sgcc_firmantes ADD CONSTRAINT sgcc_firmantes_estado_check
--   CHECK (estado IN ('pendiente','enviado','visto','firmado','rechazado','expirado','cancelado'));
-- ALTER TABLE sgcc_firma_registros DROP CONSTRAINT IF EXISTS sgcc_firma_registros_accion_check;
-- ALTER TABLE sgcc_firma_registros ADD CONSTRAINT sgcc_firma_registros_accion_check
--   CHECK (accion IN ('otp_solicitado','otp_verificado','firmado','rechazado','visto','enviado',
--                     'documento_creado','recordatorio_enviado','cancelado',
--                     'contacto_actualizado','reactivado','expirado','por_vencer'));
