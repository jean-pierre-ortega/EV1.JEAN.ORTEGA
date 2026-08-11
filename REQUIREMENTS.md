# REQUIREMENTS.md

# Requisitos del proyecto

Este documento define los requisitos funcionales y técnicos que debe cumplir el
proyecto terminado.

`AGENTS.md` define la forma de trabajo de Codex.

La existencia de estos requisitos NO significa que deban implementarse todos de
una sola vez. El desarrollo se realizará progresivamente según el plan y las
autorizaciones definidas en `AGENTS.md`.


# 1. Contexto general

Se desarrollará un Software de Gestión de Proyectos.

El sistema debe incorporar persistencia de datos mediante una base de datos y un
ORM, además de funcionalidades de autenticación de usuarios.

El proyecto deberá permitir registrar usuarios, iniciar sesión, proteger las claves
almacenadas, generar JWT y validar mediante middleware si un usuario se encuentra
autenticado.

También deberá trabajar con los modelos `Usuario` y `Proyecto` y disponer de vistas
básicas para Registro e Inicio de Sesión.


# 2. Tecnologías definidas para esta implementación

Para desarrollar los requisitos se utilizará:

- Node.js como entorno de ejecución.
- TypeScript como lenguaje principal.
- Express como framework para el servidor web y API.
- Prisma como ORM.
- MySQL como sistema gestor de base de datos.
- Docker para ejecutar MySQL.
- bcrypt para realizar el hash y verificación de contraseñas.
- JWT para autenticación mediante tokens.
- Bootstrap para los estilos básicos de las vistas web.
- Git para control de versiones.


Estas tecnologías corresponden a las decisiones tomadas para implementar el
proyecto.


# 3. Base de datos y ORM

La aplicación debe establecer correctamente la conexión y configuración entre
la aplicación y la base de datos mediante el ORM definido.

Para este proyecto:

- ORM: Prisma
- Base de datos: MySQL
- MySQL se ejecutará mediante Docker.

La configuración solicitada para la base de datos es:

- Nombre de la Base de Datos: `desarrollo_software_1`
- Username: `root`
- Clave: `desarrollo_software_1`

La configuración correspondiente deberá manejarse mediante variables de entorno.

Prisma deberá representar correctamente la estructura y las relaciones necesarias
de la base de datos.


# 4. Modelo Usuario

Se debe generar un modelo llamado `Usuario`.

Debe contener los siguientes campos:

- Id
- Nombre
- Correo
- Clave

## Restricción del Correo

`Correo` debe funcionar como Identificador Único.

No deben existir dos usuarios almacenados con el mismo correo.

## Restricción de la Clave

La clave del usuario no debe almacenarse directamente en texto plano.

Antes de persistirla se debe generar un hash mediante `bcrypt`.


# 5. Modelo Proyecto

Se debe generar o actualizar un modelo llamado `Proyecto`.

Debe contener los siguientes campos:

- Id
- Nombre
- Fecha de Inicio
- Estado
- Responsable
- Monto
- `created_by`

`created_by` debe corresponder al Id del usuario.

Prisma deberá representar de manera apropiada la relación necesaria entre
`Proyecto` y `Usuario` para cumplir este requisito.


# 6. Rutas requeridas

La API debe definir rutas para las siguientes funcionalidades:

1. Registro de Usuario.
2. Inicio de Sesión de Usuario.

Los nombres concretos de los endpoints y los métodos HTTP correspondientes se
definirán durante la implementación siguiendo una estructura clara y coherente.


# 7. Controlador de Autenticación

Se debe generar un Controlador de Autenticación.

Este controlador será responsable de conectar las rutas de autenticación con
los modelos correspondientes.

Debe encargarse al menos de las siguientes funcionalidades:

- Registro de Usuario.
- Inicio de Sesión de Usuario.


# 8. Registro de Usuario

La función de Registro de Usuario debe permitir crear un nuevo `Usuario`.

Durante el registro:

1. Se deben recibir los datos necesarios del usuario.
2. Se debe proteger la `Clave` antes de almacenarla.
3. Se debe utilizar `bcrypt` para generar el hash de la clave.
4. El hash generado debe persistirse en la base de datos.
5. La persistencia debe realizarse mediante Prisma.
6. No debe almacenarse la clave original en texto plano.


# 9. Inicio de Sesión de Usuario

La función de Inicio de Sesión debe permitir autenticar a un usuario registrado.

El proceso debe:

1. Recibir las credenciales correspondientes.
2. Buscar al usuario mediante el modelo `Usuario`.
3. Comprobar que el usuario exista.
4. Utilizar `bcrypt` para comparar la clave ingresada con el hash almacenado.
5. Comprobar que las credenciales sean correctas.
6. Generar un JWT cuando las credenciales sean correctas.
7. Devolver el JWT al cliente.

Si las credenciales no son correctas, no debe generarse ni devolverse un JWT
válido.


# 10. Protección de la Clave mediante bcrypt

Los datos de autenticación almacenados deben protegerse según los requerimientos
del proyecto.

La `Clave` de `Usuario` debe almacenarse utilizando hash de contraseña.

Para esta implementación se utilizará la librería `bcrypt`.

Durante el Registro de Usuario:

Clave ingresada
    -> bcrypt
    -> hash
    -> almacenamiento mediante Prisma
    -> MySQL

Durante el Inicio de Sesión:

Clave ingresada
    +
Hash almacenado
    -> bcrypt
    -> comparación
    -> credenciales válidas o inválidas

La clave original nunca debe quedar almacenada en la base de datos.

El sistema no debe intentar descifrar el hash, sino verificar la clave ingresada
mediante el mecanismo de comparación proporcionado por `bcrypt`.


# 11. JWT

Cuando las credenciales de Inicio de Sesión sean correctas, la aplicación debe
generar y devolver un JSON Web Token (JWT).

El JWT se utilizará posteriormente para comprobar si un usuario se encuentra
autenticado.

El secreto utilizado para generar y validar JWT debe manejarse mediante una
variable de entorno y no debe escribirse directamente en el código fuente.

El JWT podrá contener la información mínima necesaria para identificar al usuario,
por ejemplo su Id.

La clave del usuario no debe incluirse dentro del JWT.


# 12. Middleware de autenticación

Se debe generar un middleware que valide si el usuario se encuentra autenticado
o no mediante un JWT.

El middleware debe ser capaz de:

1. Recibir u obtener el JWT enviado por el cliente.
2. Comprobar que exista un token.
3. Validar el JWT.
4. Rechazar la solicitud cuando el token no sea válido.
5. Permitir continuar la solicitud cuando el token sea válido.

Cuando corresponda, el middleware podrá dejar disponible para las siguientes
funciones la identidad obtenida desde el JWT.


# 13. Demostración del middleware

El proyecto debe permitir verificar el funcionamiento del middleware JWT.

Debe ser posible comprobar al menos:

- una solicitud sin JWT;
- una solicitud con JWT inválido;
- una solicitud con JWT válido.

El acceso deberá ser permitido únicamente cuando corresponda según la
autenticación.

La ruta concreta utilizada para demostrar el middleware se definirá durante la
implementación sin agregar funcionalidades innecesarias al proyecto.


# 14. Relación entre Usuario y Proyecto

El campo `created_by` de `Proyecto` debe corresponder al Id de un `Usuario`.

La relación correspondiente debe quedar representada correctamente mediante
Prisma.

Cuando una funcionalidad requiera conocer al usuario autenticado, podrá utilizarse
la identidad obtenida desde el JWT y validada por el middleware.

No se debe agregar un sistema adicional de roles o permisos salvo que sea necesario
para cumplir un requisito explícito.


# 15. Vista de Inicio de Sesión

Se debe construir una vista de Inicio de Sesión utilizando HTML, JavaScript
y Bootstrap para los estilos básicos.

La vista debe:

- contener los datos necesarios para iniciar sesión;
- interactuar con la funcionalidad de Inicio de Sesión;
- permitir manejar apropiadamente el resultado de la operación.

Solo se requieren estilos básicos.

No es necesario desarrollar una interfaz visual compleja.


# 16. Vista de Registro

Se debe construir una vista de Registro.

La vista debe:

- permitir ingresar los datos necesarios para registrar un `Usuario`;
- interactuar con la funcionalidad de Registro de Usuario;
- manejar apropiadamente el resultado de la operación.

Solo se requieren estilos básicos.

No es necesario desarrollar una interfaz visual compleja.


# 17. Variables de entorno

Se deben configurar variables de entorno para las configuraciones necesarias de
la aplicación.

Deben contemplarse como mínimo los datos necesarios para utilizar:

- Base de Datos: `desarrollo_software_1`
- Username: `root`
- Clave: `desarrollo_software_1`

También deberá manejarse mediante variables de entorno:

- la información necesaria para la conexión de Prisma con MySQL;
- el secreto utilizado para generar y validar JWT;
- otras configuraciones sensibles que aparezcan durante la implementación.

El archivo `.env` real no debe incluirse en el control de versiones

Se podrá utilizar `.env.example` para documentar las variables necesarias sin
publicar secretos.


# 18. Docker y MySQL

MySQL se ejecutará mediante Docker.

El proyecto deberá incluir la configuración necesaria para levantar una instancia
de MySQL compatible con los requisitos establecidos.

Debe quedar disponible:

- Base de Datos: `desarrollo_software_1`
- Username: `root`
- Clave: `desarrollo_software_1`

La aplicación Node.js podrá ejecutarse directamente en el entorno local y
conectarse al MySQL ejecutado mediante Docker.

No es requisito de esta implementación ejecutar Node.js dentro de Docker.


# 19. Verificación funcional

Las funcionalidades deben verificarse durante el desarrollo.

Las pruebas manuales de la API podrán realizarse mediante Postman antes de depender
de las vistas web.


## Registro

Debe comprobarse:

- registro correcto de un usuario;
- persistencia del usuario;
- unicidad del correo;
- almacenamiento de la clave como hash generado mediante `bcrypt`;
- ausencia de la clave original en texto plano.


## Inicio de Sesión

Debe comprobarse:

- Inicio de Sesión con credenciales correctas;
- comparación de la clave mediante `bcrypt`;
- generación del JWT;
- devolución del JWT al cliente;
- comportamiento frente a credenciales incorrectas.


## Middleware

Debe comprobarse:

- comportamiento sin JWT;
- comportamiento con JWT inválido;
- comportamiento con JWT válido.


## Base de datos y ORM

Debe comprobarse:

- conexión correcta con MySQL;
- configuración mediante las variables correspondientes;
- funcionamiento de Prisma;
- existencia del modelo `Usuario`;
- existencia del modelo `Proyecto`;
- presencia de todos los campos solicitados;
- relación correspondiente a `created_by`.


## Vistas

Debe comprobarse:

- funcionamiento de la vista de Registro;
- funcionamiento de la vista de Inicio de Sesión;
- comunicación entre las vistas y las funcionalidades correspondientes del backend.


# 20. Git

El proyecto utilizará Git como sistema de control de versiones.

El desarrollo se versionará progresivamente mediante Git local.

Posteriormente, el usuario creará manualmente un repositorio en GitHub y decidirá
cuándo conectar el repositorio local con dicho repositorio remoto.

Codex no debe crear repositorios de GitHub, configurar repositorios remotos ni
realizar push salvo que reciba una instrucción explícita para hacerlo.

No deben publicarse:

- `.env`;
- secretos JWT;
- información sensible que no deba formar parte del repositorio;
- `node_modules`.

# 21. Documentación final

El proyecto deberá contar con un `README.md` que facilite su revisión y ejecución.

El README deberá documentar, cuando corresponda:

- descripción general del proyecto;
- tecnologías utilizadas;
- instalación de dependencias;
- configuración de variables de entorno;
- cómo levantar MySQL mediante Docker;
- configuración necesaria de Prisma;
- migraciones necesarias;
- cómo ejecutar el servidor;
- funcionalidades implementadas;
- endpoints relevantes;
- procedimiento básico para comprobar el funcionamiento.

El README está dirigido a una persona que quiera revisar o ejecutar el proyecto.

No debe confundirse con `AGENTS.md`, que contiene instrucciones para Codex.

# 22. Alcance y forma de implementación

Este documento describe el resultado final esperado del proyecto.

NO constituye una instrucción para implementar todos los componentes inmediatamente.

Codex debe seguir las reglas establecidas en `AGENTS.md`.

Cada componente será planificado, autorizado, implementado y verificado de manera
progresiva.