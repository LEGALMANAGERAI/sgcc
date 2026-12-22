"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserMinus } from "lucide-react";

interface Props {
  documentId: string;
  firmanteId: string;
  nombre: string;
}

const MOTIVO_SUGERIDO = "Incluido por error: actúa a través de su apoderado";

/** Quita (excluye) en Legal Manager a un firmante que aún no ha firmado. */
export function QuitarFirmante({ documentId, firmanteId, nombre }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [motivo, setMotivo] = useState(MOTIVO_SUGERIDO);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const quitar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const m = motivo.trim();
    if (m.length < 5 || m.length > 500) return setError("El motivo debe tener entre 5 y 500 caracteres.");
    // ponytail: confirm() nativo; modal propio si se pide otro estilo.
    if (!window.confirm(`¿Quitar a ${nombre} de esta firma? Ya no podrá firmar el documento.`)) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/firmas/${documentId}/firmantes/${firmanteId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motivo: m }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) return setError(data.error ?? "No se pudo quitar el firmante.");
      setOpen(false);
      router.refresh();
    } catch {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  const idp = `qf-${firmanteId}`;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="mt-1 inline-flex items-center gap-1 text-xs text-red-600 hover:underline"
      >
        <UserMinus className="w-3 h-3" />
        Quitar firmante
      </button>
    );
  }

  return (
    <form onSubmit={quitar} className="mt-2 space-y-2 rounded-lg border border-red-200 bg-red-50 p-3 max-w-sm">
      <p className="text-xs text-gray-700">
        Quitar a <span className="font-medium text-gray-900">{nombre}</span>. No contará en el total de firmantes.
      </p>
      <div>
        <label htmlFor={`${idp}-motivo`} className="block text-xs text-gray-600 mb-1">
          Motivo (5 a 500 caracteres)
        </label>
        <textarea
          id={`${idp}-motivo`}
          required
          minLength={5}
          maxLength={500}
          rows={3}
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
        />
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
        >
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Quitar firmante
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => setOpen(false)}
          className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
