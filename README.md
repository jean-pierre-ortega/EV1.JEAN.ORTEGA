## Proyecto Desarrollo de Software

Descripción

Este proyecto corresponde al desarrollo de una aplicación web realizada para la evaluación de la asignatura, enfocada principalmente en implementar un flujo básico de desarrollo moderno utilizando Node.js, TypeScript, Express, Prisma y MySQL.

La aplicación permite registrar usuarios, iniciar sesión y autenticar las solicitudes mediante JWT. Las contraseñas se almacenan utilizando hash con bcrypt y se implementó un middleware encargado de validar el token antes de permitir el acceso a recursos protegidos.

Durante el registro se añadieron criterios básicos de validación, como exigir que la contraseña incluya al menos un número y un símbolo.

Como parte del modelo de dominio se desarrolló además un CRUD de proyectos, permitiendo crear, consultar, modificar y eliminar proyectos asociados al usuario autenticado mediante created_by.

Finalmente, se desarrollaron vistas con HTML, CSS y JavaScript, utilizando Bootstrap para los estilos y el diseño responsive. Adicionalmente se creó una vista sencilla para gestionar proyectos. Esta última no correspondía directamente a un requisito de la evaluación, pero se añadió para completar el flujo visual de la aplicación y permitir utilizar el CRUD desde la propia interfaz.

## Tecnologías utilizadas

Se trabajó principalmente con las siguientes herramientas:

- Node.js y TypeScript: utilizados siguiendo las orientaciones tecnológicas entregadas durante la asignatura y como base para desarrollar el servidor.
- Express: utilizado para organizar las rutas HTTP, controladores y middleware de la aplicación.
- Prisma: utilizado como ORM para definir los modelos y gestionar la comunicación entre la aplicación y MySQL.
- MySQL: utilizado como sistema de persistencia para usuarios y proyectos.
- bcrypt: utilizado para almacenar las contraseñas mediante hash en lugar de conservarlas en texto plano.
- JWT: utilizado para identificar al usuario después de iniciar sesión y proteger las operaciones que requieren autenticacion
- Bootstrap, HTML, CSS y JavaScript: utilizados para implementar las vistas de registro, inicio de sesión y gestión de proyectos.
- Docker: utilizado específicamente para ejecutar MySQL en un contenedor.
- Git: utilizado durante todo el desarrollo para mantener un historial incremental de los cambios.


## Desarrollo del proyecto

El desarrollo se realizó de manera incremental. Primero se preparó el entorno base con Node.js, TypeScript y Express, definiendo la estructura inicial de la aplicación y comprobando que el servidor funcionara correctamente.
Posteriormente se levantó MySQL mediante Docker y se configuraron las variables de entorno necesarias para establecer la conexión. Sobre esta base se incorporó Prisma, se definieron los modelos Usuario y Proyecto y se creó la migración inicial de la base de datos.

Una vez preparada la persistencia, se implementó el registro de usuarios. Los datos recibidos son validados antes de almacenarse y las contraseñas son procesadas mediante bcrypt. Después se incorporó el inicio de sesión y la generación de JWT con una duración de una hora.

El siguiente paso fue implementar el middleware de autenticación, encargado de recibir y validar el JWT antes de permitir el acceso a rutas protegidas. Con esta base se desarrolló el CRUD de proyectos, utilizando la identidad autenticada para asociar cada proyecto con su creador.

Finalmente se implementaron las vistas de registro e inicio de sesión solicitadas y, como extensión, una vista para utilizar visualmente el CRUD de proyectos. Al finalizar el desarrollo se realizó una revisión general de los requisitos y se ejecutaron nuevamente las comprobaciones principales del proyecto.

## Uso de Docker

La decisión de utilizar Docker para MySQL fue principalmente personal y de aprendizaje. Había trabajado anteriormente con Docker en otras asignaturas y me había parecido una herramienta interesante, por lo que aproveché la autonomía entregada en esta evaluación para volver a incorporarla y seguir familiarizándome con su funcionamiento.

En este caso decidí utilizarlo solamente para MySQL, mientras que Node.js y las demás dependencias se instalaron de forma local. La idea no era necesariamente dockerizar todo el proyecto, sino aprovechar la base de datos para volver a trabajar con contenedores sin agregar más complejidad de la necesaria.

## Desarrollo asistido por IA

El desarrollo se realizó con apoyo de Codex CLI como agente de programación, ejecutado desde la terminal integrada de PowerShell en Visual Studio Code y utilizando el modelo GPT-5.6 Sol. Antes de comenzar la implementación se definieron los requisitos y se elaboró un plan general, dividiendo el proyecto en etapas.

Como apoyo al trabajo del agente se utilizaron dos documentos principales. REQUIREMENTS.md reunió los requisitos y funcionalidades que debía cumplir el proyecto, mientras que AGENTS.md estableció orientaciones sobre la forma de trabajar dentro del repositorio. Esto permitió mantener una referencia relativamente estable durante el desarrollo.

El flujo utilizado consistió principalmente en planificar una etapa, revisar la propuesta, realizar los ajustes necesarios, permitir su implementación y verificar el resultado antes de continuar. El plan inicial sirvió como guía, pero fue adaptándose según el estado real del proyecto. Por ejemplo, una vez completados los requisitos principales se decidió incorporar una vista para el CRUD de proyectos y dejar la revisión general como etapa final independiente.

Durante las primeras etapas se utilizó un proceso deliberadamente más iterativo, con mayor cantidad de explicaciones, revisiones y verificaciones. Esto se hizo porque el objetivo no era únicamente obtener el software terminado, sino aprovechar su construcción para profundizar en las tecnologías y decisiones utilizadas. A medida que avanzó el proyecto y el procedimiento estuvo más claro, se entregó mayor autonomía al agente para resolver tareas rutinarias sin interrumpir constantemente el desarrollo.

## Uso de tokens y observaciones

La sesión principal de Codex con GPT-5.6 Sol registró aproximadamente:
1,12 millones de tokens de entrada no cacheados.
28,84 millones de tokens de contexto cacheado.
126 mil tokens de salida.
Ocupando solo 1 ventana de contexto.

El consumo fue relativamente alto para el tamaño del proyecto debido, entre otras cosas, al carácter iterativo del trabajo, las explicaciones solicitadas durante el aprendizaje y la cantidad de verificaciones realizadas en cada etapa.

En este caso se decidió aprovechar deliberadamente la amplia ventana de uso disponible en el plan utilizado. El proyecto consumió solo una parte del límite disponible (10%), por lo que fue posible priorizar el aprendizaje y la experimentación sin que la optimización estricta del consumo fuera el objetivo principal.

Sin embargo, registrar estas cifras también permitió considerar el uso de IA desde una perspectiva de recursos. En futuros proyectos un flujo similar podría optimizarse utilizando instrucciones más específicas, realizando pruebas focalizadas durante cambios pequeños, reservando verificaciones completas para hitos importantes y comenzando nuevas sesiones cuando mantener un contexto histórico demasiado extenso deje de aportar valor.

La principal conclusión no es simplemente intentar utilizar menos tokens, sino utilizar los recursos de IA de forma proporcional al objetivo. En un contexto de aprendizaje puede ser razonable invertir más recursos en explicaciones y verificaciones; en un contexto productivo, una mayor experiencia debería permitir realizar el mismo trabajo con instrucciones más precisas y un flujo más eficiente.

## Estado final

Al finalizar el proyecto se realizó una revisión general contrastando la implementación con los requisitos definidos para la evaluación. Se comprobó el funcionamiento de la base de datos, Prisma, registro de usuarios, bcrypt, inicio de sesión, JWT, middleware, CRUD de proyectos y vistas.
El proyecto quedó funcional y los requisitos principales de la evaluación fueron cubiertos. Las funcionalidades adicionales, como la interfaz visual para gestionar proyectos, se mantuvieron como extensiones del alcance original.