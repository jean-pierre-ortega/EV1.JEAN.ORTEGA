export interface ProjectData {
  estado: string;
  fecha_inicio: Date;
  monto: string;
  nombre: string;
  responsable: string;
}

type ValidationResult =
  | { valid: true; data: ProjectData }
  | { valid: false; errors: Record<string, string> };

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const amountPattern = /^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/;

function validateText(value: unknown, field: string, maximumLength: number, errors: Record<string, string>): string | undefined {
  if (typeof value !== "string") {
    errors[field] = "Debe ser un texto.";
    return undefined;
  }
  const trimmedValue = value.trim();
  if (trimmedValue.length === 0 || trimmedValue.length > maximumLength) {
    errors[field] = "Debe contener entre 1 y " + maximumLength + " caracteres.";
    return undefined;
  }
  return trimmedValue;
}

function validateDate(value: unknown, errors: Record<string, string>): Date | undefined {
  if (typeof value !== "string" || !datePattern.test(value)) {
    errors.fecha_inicio = "Debe tener el formato YYYY-MM-DD.";
    return undefined;
  }
  const date = new Date(value + "T00:00:00.000Z");
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    errors.fecha_inicio = "Debe ser una fecha válida.";
    return undefined;
  }
  return date;
}

function validateAmount(value: unknown, errors: Record<string, string>): string | undefined {
  if (typeof value !== "number" && typeof value !== "string") {
    errors.monto = "Debe ser un número no negativo con hasta 2 decimales.";
    return undefined;
  }
  if (typeof value === "number" && !Number.isFinite(value)) {
    errors.monto = "Debe ser un número finito.";
    return undefined;
  }
  const normalizedValue = String(value);
  if (!amountPattern.test(normalizedValue)) {
    errors.monto = "Debe ser un número no negativo, con hasta 10 enteros y 2 decimales.";
    return undefined;
  }
  return normalizedValue;
}

export function validateProject(value: unknown): ValidationResult {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { valid: false, errors: { body: "Debe enviarse un objeto JSON." } };
  }
  const input = value as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const nombre = validateText(input.nombre, "nombre", 150, errors);
  const fechaInicio = validateDate(input.fecha_inicio, errors);
  const estado = validateText(input.estado, "estado", 50, errors);
  const responsable = validateText(input.responsable, "responsable", 100, errors);
  const monto = validateAmount(input.monto, errors);

  if (nombre === undefined || fechaInicio === undefined || estado === undefined || responsable === undefined || monto === undefined) {
    return { valid: false, errors };
  }
  return {
    valid: true,
    data: { nombre, fecha_inicio: fechaInicio, estado, responsable, monto },
  };
}

export function parseProjectId(value: string): number | undefined {
  if (!/^[1-9]\d*$/.test(value)) {
    return undefined;
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id > 2_147_483_647) {
    return undefined;
  }
  return id;
}
