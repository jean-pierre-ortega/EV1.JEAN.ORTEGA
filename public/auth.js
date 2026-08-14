"use strict";

const view = document.body.dataset.authView;
const form = document.querySelector("form");
const statusMessage = document.querySelector("#statusMessage");
const submitButton = document.querySelector("#submitButton");
const buttonLabel = submitButton?.querySelector(".button-label");
const spinner = submitButton?.querySelector(".spinner-border");
const successActions = document.querySelector("#successActions");
const encoder = new TextEncoder();

const endpoints = {
  register: "/api/auth/register",
  login: "/api/auth/login",
};

const inputNames = view === "register"
  ? ["nombre", "correo", "clave"]
  : ["correo", "clave"];

const inputs = Object.fromEntries(
  inputNames.map((name) => [name, document.querySelector("#" + name)]),
);

function clearFeedback() {
  statusMessage.className = "alert d-none";
  statusMessage.textContent = "";
  successActions?.classList.add("d-none");
  form.classList.remove("was-validated");

  for (const name of inputNames) {
    inputs[name].classList.remove("is-invalid");
    inputs[name].removeAttribute("aria-invalid");
    const feedback = document.querySelector("#" + name + "Error");
    if (feedback) feedback.textContent = "";
  }
}

function showStatus(message, type) {
  statusMessage.className = "alert alert-" + type;
  statusMessage.textContent = message;
}

function showFieldError(name, message) {
  const input = inputs[name];
  const feedback = document.querySelector("#" + name + "Error");
  if (!input || !feedback) return;

  input.classList.add("is-invalid");
  input.setAttribute("aria-invalid", "true");
  feedback.textContent = message;
}

function setSubmitting(isSubmitting) {
  submitButton.disabled = isSubmitting;
  spinner?.classList.toggle("d-none", !isSubmitting);
  if (buttonLabel) {
    buttonLabel.textContent = isSubmitting
      ? "Procesando..."
      : view === "register" ? "Crear cuenta" : "Ingresar";
  }
}

function validatePassword(password) {
  if (encoder.encode(password).length > 72) {
    return "La clave no puede superar 72 bytes UTF-8.";
  }

  if (view !== "register") return undefined;
  if (password.length < 8) return "La clave debe tener al menos 8 caracteres.";
  if (!/\d/.test(password)) return "La clave debe contener al menos un número.";
  if (!/[^\p{L}\p{N}\s]/u.test(password)) {
    return "La clave debe contener al menos un símbolo.";
  }
  return undefined;
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback();

  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    form.reportValidity();
    return;
  }

  const passwordError = validatePassword(inputs.clave.value);
  if (passwordError) {
    showFieldError("clave", passwordError);
    showStatus("Revisa los datos indicados antes de continuar.", "danger");
    inputs.clave.focus();
    return;
  }

  const body = view === "register"
    ? {
        nombre: inputs.nombre.value,
        correo: inputs.correo.value,
        clave: inputs.clave.value,
      }
    : {
        correo: inputs.correo.value,
        clave: inputs.clave.value,
      };

  if (view === "login") sessionStorage.removeItem("authToken");
  setSubmitting(true);

  try {
    const response = await fetch(endpoints[view], {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await readJson(response);

    if (!response.ok) {
      if (payload.details && typeof payload.details === "object") {
        for (const [name, message] of Object.entries(payload.details)) {
          if (typeof message === "string") showFieldError(name, message);
        }
      }

      showStatus(
        typeof payload.error === "string"
          ? payload.error
          : "No fue posible completar la solicitud.",
        "danger",
      );
      document.querySelector(".form-control.is-invalid")?.focus();
      return;
    }

    if (view === "register") {
      if (!payload.usuario || typeof payload.usuario.nombre !== "string") {
        throw new Error("La respuesta de registro no tiene el formato esperado.");
      }

      form.reset();
      showStatus("La cuenta de " + payload.usuario.nombre + " fue creada correctamente.", "success");
      successActions?.classList.remove("d-none");
      return;
    }

    if (
      typeof payload.token !== "string" ||
      !payload.usuario ||
      typeof payload.usuario.nombre !== "string"
    ) {
      throw new Error("La respuesta de inicio de sesión no tiene el formato esperado.");
    }

    sessionStorage.setItem("authToken", payload.token);
    inputs.clave.value = "";
    window.location.assign("/projects");
  } catch (error) {
    console.error("No fue posible completar la autenticación:", error);
    showStatus(
      "No fue posible conectar con el servicio. Inténtalo nuevamente.",
      "danger",
    );
  } finally {
    setSubmitting(false);
  }
});

for (const name of inputNames) {
  inputs[name].addEventListener("input", () => {
    inputs[name].classList.remove("is-invalid");
    inputs[name].removeAttribute("aria-invalid");
    const feedback = document.querySelector("#" + name + "Error");
    if (feedback) feedback.textContent = "";
  });
}
