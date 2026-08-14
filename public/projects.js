"use strict";

(async function initializeProjectsPage() {
  const token = sessionStorage.getItem("authToken");
  if (!token) {
    window.location.replace("/login");
    return;
  }

  const form = document.querySelector("#projectForm");
  const formTitle = document.querySelector("#projectFormTitle");
  const projectId = document.querySelector("#projectId");
  const saveButton = document.querySelector("#saveProjectButton");
  const saveLabel = saveButton.querySelector(".button-label");
  const saveSpinner = saveButton.querySelector(".spinner-border");
  const cancelButton = document.querySelector("#cancelEditButton");
  const newButton = document.querySelector("#newProjectButton");
  const logoutButton = document.querySelector("#logoutButton");
  const status = document.querySelector("#projectStatus");
  const list = document.querySelector("#projectList");
  const loading = document.querySelector("#projectLoading");
  const empty = document.querySelector("#emptyProjects");
  const count = document.querySelector("#projectCount");
  const fieldNames = ["nombre", "fecha_inicio", "estado", "responsable", "monto"];
  const fields = Object.fromEntries(
    fieldNames.map((name) => [name, document.querySelector("#" + name)]),
  );
  let projects = [];

  class ApiError extends Error {
    constructor(message, details = {}) {
      super(message);
      this.details = details;
    }
  }

  async function request(path, options = {}) {
    const headers = { Authorization: "Bearer " + token };
    if (options.body !== undefined) headers["Content-Type"] = "application/json";

    const response = await fetch(path, { ...options, headers });
    let payload = {};
    if (response.status !== 204) {
      try {
        payload = await response.json();
      } catch {
        payload = {};
      }
    }

    if (response.status === 401) {
      sessionStorage.removeItem("authToken");
      window.location.replace("/login");
      throw new ApiError("La sesión ya no es válida.");
    }

    if (!response.ok) {
      throw new ApiError(
        typeof payload.error === "string" ? payload.error : "No fue posible completar la solicitud.",
        payload.details && typeof payload.details === "object" ? payload.details : {},
      );
    }
    return payload;
  }

  function showStatus(message, type) {
    status.className = "alert alert-" + type;
    status.textContent = message;
  }

  function hideStatus() {
    status.className = "alert d-none";
    status.textContent = "";
  }

  function clearFieldErrors() {
    form.classList.remove("was-validated");
    for (const name of fieldNames) {
      fields[name].classList.remove("is-invalid");
      fields[name].removeAttribute("aria-invalid");
      const feedback = document.querySelector("#" + name + "Error");
      if (feedback) feedback.textContent = "";
    }
  }

  function showFieldErrors(details) {
    for (const [name, message] of Object.entries(details)) {
      if (!fields[name] || typeof message !== "string") continue;
      fields[name].classList.add("is-invalid");
      fields[name].setAttribute("aria-invalid", "true");
      const feedback = document.querySelector("#" + name + "Error");
      if (feedback) feedback.textContent = message;
    }
    document.querySelector(".form-control.is-invalid")?.focus();
  }

  function setSaving(isSaving) {
    saveButton.disabled = isSaving;
    saveSpinner.classList.toggle("d-none", !isSaving);
    saveLabel.textContent = isSaving
      ? "Guardando..."
      : projectId.value ? "Guardar cambios" : "Crear proyecto";
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function formatDate(value) {
    const date = new Date(value + "T00:00:00.000Z");
    return new Intl.DateTimeFormat("es-CL", {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(date);
  }

  function formatAmount(value) {
    return new Intl.NumberFormat("es-CL", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value));
  }

  function addDetail(container, label, value) {
    const wrapper = document.createElement("div");
    wrapper.append(createElement("dt", "", label), createElement("dd", "", value));
    container.append(wrapper);
  }

  function renderProjects() {
    list.replaceChildren();
    loading.classList.add("d-none");
    empty.classList.toggle("d-none", projects.length !== 0);
    count.textContent = projects.length + (projects.length === 1 ? " proyecto" : " proyectos");

    for (const project of projects) {
      const item = createElement("article", "project-item");
      const header = createElement("div", "project-item-header");
      header.append(
        createElement("h3", "", project.nombre),
        createElement("span", "project-status", project.estado),
      );

      const details = createElement("dl", "project-details");
      addDetail(details, "Inicio", formatDate(project.fecha_inicio));
      addDetail(details, "Responsable", project.responsable);
      addDetail(details, "Monto", formatAmount(project.monto));

      const actions = createElement("div", "project-item-actions");
      const editButton = createElement("button", "btn btn-secondary btn-small", "Editar");
      editButton.type = "button";
      editButton.dataset.action = "edit";
      editButton.dataset.projectId = String(project.id);

      const deleteButton = createElement("button", "btn btn-danger-subtle btn-small", "Eliminar");
      deleteButton.type = "button";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.projectId = String(project.id);
      actions.append(editButton, deleteButton);
      item.append(header, details, actions);
      list.append(item);
    }
  }

  function resetForm() {
    form.reset();
    projectId.value = "";
    formTitle.textContent = "Crear proyecto";
    saveLabel.textContent = "Crear proyecto";
    cancelButton.classList.add("d-none");
    clearFieldErrors();
  }

  function beginEdit(project) {
    hideStatus();
    clearFieldErrors();
    projectId.value = String(project.id);
    for (const name of fieldNames) fields[name].value = project[name];
    formTitle.textContent = "Editar proyecto";
    saveLabel.textContent = "Guardar cambios";
    cancelButton.classList.remove("d-none");
    document.querySelector(".project-form-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    fields.nombre.focus({ preventScroll: true });
  }

  async function loadProjects() {
    loading.classList.remove("d-none");
    empty.classList.add("d-none");
    try {
      const payload = await request("/api/projects");
      if (!Array.isArray(payload.proyectos)) throw new ApiError("La lista recibida no tiene el formato esperado.");
      projects = payload.proyectos;
      renderProjects();
    } catch (error) {
      loading.classList.add("d-none");
      if (error instanceof ApiError) showStatus(error.message, "danger");
      else showStatus("No fue posible cargar los proyectos.", "danger");
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideStatus();
    clearFieldErrors();

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      form.reportValidity();
      return;
    }

    const body = Object.fromEntries(
      fieldNames.map((name) => [name, fields[name].value]),
    );
    const editingId = projectId.value;
    const method = editingId ? "PUT" : "POST";
    const path = editingId ? "/api/projects/" + editingId : "/api/projects";
    setSaving(true);

    try {
      await request(path, { method, body: JSON.stringify(body) });
      resetForm();
      showStatus(editingId ? "Proyecto actualizado correctamente." : "Proyecto creado correctamente.", "success");
      await loadProjects();
    } catch (error) {
      if (error instanceof ApiError) {
        showFieldErrors(error.details);
        showStatus(error.message, "danger");
      } else {
        showStatus("No fue posible guardar el proyecto.", "danger");
      }
    } finally {
      setSaving(false);
    }
  });

  list.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.projectId);
    const project = projects.find((item) => item.id === id);
    if (!project) return;

    if (button.dataset.action === "edit") {
      beginEdit(project);
      return;
    }

    if (!window.confirm("¿Eliminar el proyecto “" + project.nombre + "”? Esta acción no se puede deshacer.")) {
      return;
    }

    hideStatus();
    button.disabled = true;
    try {
      await request("/api/projects/" + id, { method: "DELETE" });
      if (projectId.value === String(id)) resetForm();
      showStatus("Proyecto eliminado correctamente.", "success");
      await loadProjects();
    } catch (error) {
      button.disabled = false;
      showStatus(
        error instanceof ApiError ? error.message : "No fue posible eliminar el proyecto.",
        "danger",
      );
    }
  });

  newButton.addEventListener("click", () => {
    hideStatus();
    resetForm();
    document.querySelector(".project-form-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    fields.nombre.focus({ preventScroll: true });
  });

  cancelButton.addEventListener("click", resetForm);
  logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("authToken");
    window.location.assign("/login");
  });

  for (const name of fieldNames) {
    fields[name].addEventListener("input", () => {
      fields[name].classList.remove("is-invalid");
      fields[name].removeAttribute("aria-invalid");
      const feedback = document.querySelector("#" + name + "Error");
      if (feedback) feedback.textContent = "";
    });
  }

  await loadProjects();
})();
