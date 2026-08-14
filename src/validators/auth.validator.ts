export interface RegistrationData {
  nombre: string;
  correo: string;
  clave: string;
}

export interface LoginData {
  correo: string;
  clave: string;
}

type ValidationResult =
  | { valid: true; data: RegistrationData }
  | { valid: false; errors: Record<string, string> };

type LoginValidationResult =
  | { valid: true; data: LoginData }
  | { valid: false; errors: Record<string, string> };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const digitPattern = /\d/;
const symbolPattern = /[^\p{L}\p{N}\s]/u;

export function validateRegistration(body: unknown): ValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      valid: false,
      errors: { body: "El cuerpo debe ser un objeto JSON." },
    };
  }

  const input = body as Record<string, unknown>;
  const errors: Record<string, string> = {};

  if (typeof input.nombre !== "string") {
    errors.nombre = "El nombre es obligatorio y debe ser texto.";
  }

  if (typeof input.correo !== "string") {
    errors.correo = "El correo es obligatorio y debe ser texto.";
  }

  if (typeof input.clave !== "string") {
    errors.clave = "La clave es obligatoria y debe ser texto.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const nombre = (input.nombre as string).trim();
  const correo = (input.correo as string).trim().toLowerCase();
  const clave = input.clave as string;

  if (nombre.length === 0 || nombre.length > 100) {
    errors.nombre = "El nombre debe tener entre 1 y 100 caracteres.";
  }

  if (
    correo.length === 0 ||
    correo.length > 191 ||
    !emailPattern.test(correo)
  ) {
    errors.correo = "El correo no tiene un formato válido.";
  }

  if (clave.length < 8) {
    errors.clave = "La clave debe tener al menos 8 caracteres.";
  } else if (!digitPattern.test(clave)) {
    errors.clave = "La clave debe contener al menos un número.";
  } else if (!symbolPattern.test(clave)) {
    errors.clave = "La clave debe contener al menos un símbolo.";
  } else if (Buffer.byteLength(clave, "utf8") > 72) {
    errors.clave = "La clave no puede superar 72 bytes UTF-8.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data: { nombre, correo, clave } };
}

export function validateLogin(body: unknown): LoginValidationResult {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      valid: false,
      errors: { body: "El cuerpo debe ser un objeto JSON." },
    };
  }

  const input = body as Record<string, unknown>;
  const errors: Record<string, string> = {};

  if (typeof input.correo !== "string") {
    errors.correo = "El correo es obligatorio y debe ser texto.";
  }

  if (typeof input.clave !== "string") {
    errors.clave = "La clave es obligatoria y debe ser texto.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const correo = (input.correo as string).trim().toLowerCase();
  const clave = input.clave as string;

  if (
    correo.length === 0 ||
    correo.length > 191 ||
    !emailPattern.test(correo)
  ) {
    errors.correo = "El correo no tiene un formato válido.";
  }

  if (clave.length === 0) {
    errors.clave = "La clave no puede estar vacía.";
  } else if (Buffer.byteLength(clave, "utf8") > 72) {
    errors.clave = "La clave no puede superar 72 bytes UTF-8.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, data: { correo, clave } };
}
