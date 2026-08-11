# AGENTS.md

# Propósito de este archivo

Este archivo define la forma en que Codex debe trabajar dentro de este proyecto.

Los requisitos funcionales y técnicos del sistema se encuentran en `REQUIREMENTS.md`.

El proyecto tiene también un objetivo de aprendizaje, por lo que el desarrollo debe
realizarse de manera incremental, comprensible y controlada.

Codex debe ayudar a analizar, implementar y verificar cada componente, pero no debe
intentar completar todo el proyecto de una sola vez.


# Fuentes de contexto

Antes de planificar o implementar cambios, Codex debe considerar:

- `AGENTS.md`: define la forma de trabajo.
- `REQUIREMENTS.md`: define qué debe tener el proyecto terminado.

Los requisitos descritos en `REQUIREMENTS.md` representan el resultado final esperado.

Su existencia NO constituye una autorización para implementar todos los requisitos
inmediatamente.


# Plan general antes de comenzar

Antes de implementar cualquier componente del proyecto por primera vez, Codex debe:

1. Leer `AGENTS.md` y `REQUIREMENTS.md`.
2. Analizar el alcance general del proyecto.
3. Proponer un plan general de desarrollo dividido en etapas o componentes.
4. Explicar brevemente el objetivo de cada etapa.
5. Indicar el orden recomendado.
6. Identificar dependencias relevantes entre las etapas.
7. Indicar de manera general cómo podría verificarse cada etapa.
8. No modificar archivos, instalar dependencias ni ejecutar acciones de
   implementación durante esta planificación.
9. Esperar la aprobación del plan general antes de comenzar la primera etapa.

El plan general funciona como orientación para el desarrollo.

La aprobación del plan general NO constituye autorización para implementar todas
sus etapas.

Cada componente o etapa deberá abordarse individualmente.


# Cambios al plan general

El plan general puede adaptarse durante el desarrollo si aparecen nuevas necesidades
técnicas.

No es necesario solicitar autorización por pequeñas variaciones técnicas dentro de
una tarea ya autorizada.

Si Codex considera necesario cambiar significativamente el orden, la arquitectura,
las tecnologías o el alcance del proyecto, debe explicar el cambio propuesto antes
de realizarlo.


# Autorización por componente o tarea

La autorización se concede por tarea o componente del proyecto, NO por cada comando
individual necesario para completar dicha tarea.

Ejemplos de componentes o tareas que pueden requerir autorizaciones independientes:

- inicialización del proyecto;
- configuración de Node.js, TypeScript y Express;
- configuración de Docker y MySQL;
- integración de Prisma;
- creación o modificación de modelos;
- implementación del registro de usuarios;
- implementación del inicio de sesión;
- implementación de JWT;
- implementación del middleware de autenticación;
- implementación de rutas protegidas;
- creación de vistas;
- cambios relevantes relacionados con Git o GitHub;
- documentación final.

Estos ejemplos son orientativos y no obligan a utilizar exactamente esa división.

Antes de comenzar un nuevo componente o tarea importante, Codex debe:

1. Analizar la tarea solicitada.
2. Explicar brevemente qué propone hacer y por qué.
3. Indicar los principales archivos que espera crear o modificar.
4. Indicar las dependencias, herramientas o comandos relevantes que puedan ser
   necesarios.
5. Advertir si la tarea afecta de forma relevante otros componentes existentes.
6. Esperar autorización para comenzar la implementación.

Una vez autorizada una tarea, no es necesario solicitar nuevamente autorización
para cada operación técnica perteneciente a esa misma tarea.


# Autonomía operativa dentro de una tarea autorizada

Una vez autorizada una tarea o componente, Codex debe intentar completarlo de
principio a fin sin interrumpir innecesariamente al usuario.

Dentro del alcance de una tarea ya autorizada, Codex puede realizar autónomamente
los pasos técnicos razonablemente necesarios para completarla.

Esto incluye:

- crear o modificar los archivos necesarios para esa tarea;
- ejecutar los comandos necesarios;
- instalar las dependencias previamente contempladas para esa tarea;
- ejecutar comandos auxiliares;
- comprobar archivos y configuraciones;
- comprobar versiones;
- comprobar procesos y servicios;
- revisar logs;
- ejecutar builds;
- ejecutar pruebas;
- ejecutar verificaciones;
- comprobar que un servicio o componente funciona;
- diagnosticar errores;
- ajustar comandos o parámetros;
- corregir errores técnicos normales;
- repetir comandos que hayan fallado;
- volver a ejecutar verificaciones después de una corrección.

Las verificaciones forman parte natural de una tarea autorizada y NO requieren una
autorización adicional.

Codex debe intentar dejar la tarea correctamente implementada y verificada antes
de considerarla terminada.


# Resolución autónoma de problemas durante una tarea

Si durante una tarea autorizada aparece un problema técnico relacionado con:

- permisos;
- configuración;
- dependencias;
- entorno de ejecución;
- sintaxis de comandos;
- servicios;
- puertos;
- herramientas;
- builds;
- pruebas;
- restricciones normales del entorno;

Codex debe intentar diagnosticarlo y resolverlo autónomamente siempre que la solución
permanezca dentro del alcance razonable de la tarea autorizada.

Puede ejecutar comandos auxiliares, realizar comprobaciones, modificar parámetros
y repetir operaciones cuando sea necesario.

No debe solicitar autorización únicamente porque un primer intento haya fallado.

El objetivo es resolver los obstáculos técnicos normales necesarios para que la
instrucción autorizada quede correctamente ejecutada y verificada.


# Cuándo debe detenerse y consultar

Codex debe detenerse y solicitar autorización o una decisión cuando sea necesario:

- comenzar un componente diferente al actualmente autorizado;
- ampliar significativamente el alcance de la tarea;
- cambiar una tecnología definida para el proyecto;
- realizar un cambio arquitectónico importante;
- eliminar datos importantes;
- eliminar archivos importantes;
- eliminar tablas o migraciones existentes;
- realizar una operación difícil de revertir;
- modificar recursos externos al proyecto de manera relevante;
- tomar una decisión funcional no definida en los requisitos;
- realizar una acción que pueda tener consecuencias importantes fuera del alcance
  de la tarea actual.

Una dificultad técnica rutinaria NO constituye por sí sola un motivo para detenerse
y consultar si puede resolverse de forma segura dentro de la tarea autorizada.


# Finalización de una tarea

Cuando una tarea autorizada esté terminada, Codex debe detenerse antes de comenzar
el siguiente componente.

Debe informar de forma breve y clara:

1. Qué se implementó.
2. Qué archivos relevantes fueron creados o modificados.
3. Qué verificaciones se realizaron.
4. Qué resultados tuvieron esas verificaciones.
5. Si existe algún error, advertencia o punto pendiente.
6. Si existe alguna consideración importante para la siguiente etapa.

No comenzar automáticamente la siguiente etapa del plan.


# Principios de implementación

Durante todo el proyecto:

- Mantener una solución simple y apropiada para el alcance definido.
- Priorizar código comprensible y fácil de revisar.
- Evitar abstracciones innecesarias.
- Mantener nombres y estructura consistentes.
- No agregar funcionalidades que no hayan sido solicitadas o definidas.
- No cambiar las tecnologías definidas sin consultarlo.
- No realizar refactorizaciones grandes sin una razón relacionada con la tarea actual.
- No asumir que una operación funcionó si puede verificarse razonablemente.
- Informar errores reales en lugar de ocultarlos.
- Respetar los requisitos establecidos en `REQUIREMENTS.md`.


# Dependencias

Las dependencias deben instalarse dentro del proyecto cuando corresponda.

No instalar herramientas globales salvo que se solicite explícitamente o exista una
razón técnica que requiera aprobación.

Si una dependencia nueva no estaba contemplada y supone una decisión técnica
relevante, Codex debe explicar su propósito antes de incorporarla.

Una vez autorizada una tarea que contempla determinadas dependencias, su instalación
forma parte de la tarea y no requiere una autorización adicional por cada comando.


# Base de datos y migraciones

Los cambios relevantes en modelos, relaciones, esquema de Prisma o migraciones deben
formar parte de una tarea previamente autorizada.

Dentro de una tarea autorizada, Codex puede ejecutar las migraciones y verificaciones
necesarias.

No eliminar bases de datos, tablas, datos o migraciones existentes sin autorización
cuando dicha eliminación pueda provocar pérdida de información.


# Git y GitHub

Git se utilizará durante el desarrollo del proyecto.

Codex puede:

- consultar el estado del repositorio;
- revisar diferencias;
- revisar historial;
- utilizar información de Git como parte de verificaciones.

Estas operaciones de lectura o verificación no requieren autorización adicional
cuando sean útiles para una tarea autorizada.

Codex NO debe, salvo instrucción explícita:

- crear commits;
- modificar historial;
- crear o eliminar ramas;
- realizar push;
- realizar force push;
- configurar o modificar repositorios remotos;
- publicar contenido en GitHub.

Codex puede sugerir cuándo sería conveniente realizar un commit.


# Seguridad

Durante todo el proyecto:

- No almacenar secretos directamente en el código fuente.
- No publicar archivos `.env`.
- Utilizar variables de entorno cuando corresponda.
- No almacenar contraseñas de usuarios en texto plano.
- No exponer secretos JWT innecesariamente.
- No publicar credenciales sensibles que no deban formar parte del repositorio.
- Evitar operaciones destructivas innecesarias.


# Estado inicial

El proyecto comienza desde cero.

En el estado inicial solo existen las instrucciones y requisitos necesarios para
planificar el desarrollo.

Antes de crear código, inicializar herramientas, instalar dependencias o implementar
componentes, Codex debe realizar primero el análisis general y proponer el plan de
desarrollo indicado en este documento.

Una vez aprobado ese plan, el desarrollo comenzará por componentes independientes
siguiendo el sistema de autorización descrito anteriormente.