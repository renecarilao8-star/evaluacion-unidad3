<<<<<<<<< Temporary merge branch 1
# evaluacion-unidad3
Eva3 Base de datos no estructuradas 
=========
# Evaluación Unidad 3 — Búsqueda avanzada con MongoDB

Entidad asignada: **Libro** (relación **1:N** con Usuario — un usuario puede
tener cero o muchos libros, y cada libro pertenece a un único usuario).

## 1. Instalación

```bash
cd proyecto-eva3
npm install
cp .env.example .env
# edita .env si tu MongoDB no es local, o usa MongoDB Atlas
npm start
```

Abre `http://localhost:3000` para ver la tabla, y usa Postman/Insomnia para probar
la API en `http://localhost:3000/api/usuarios` y `http://localhost:3000/api/libros`.

## 2. Estructura

```
proyecto-eva3/
├── config/db.js          → conexión Mongoose
├── models/Usuario.js     → esquema con TODOS los campos del enunciado + validaciones + bcrypt
├── models/Libro.js       → entidad relacionada 1:N (usuario, titulo, autor, editorial, isbn,
│                            genero, paginas, fechaPublicacion, idioma, estado)
├── routes/usuarios.js    → POST + GET (con $lookup hacia libros)
├── routes/libros.js      → CRUD básico de Libro, para poder generar datos de prueba
├── public/index.html     → vista con tabla (Usuario + sus Libros)
└── server.js
```

## 3. Campos de la clase Libro

| Campo | Tipo | Detalle |
|---|---|---|
| usuario | ObjectId (ref Usuario) | Obligatorio. Relación 1:N |
| titulo | String | Obligatorio |
| autor | String | Obligatorio |
| editorial | String | Opcional |
| isbn | String | Obligatorio, único, validado con regex (ISBN-10 o ISBN-13) |
| genero | String | Opcional (género literario, no confundir con género de Usuario) |
| paginas | Number | Opcional, mínimo 1 |
| fechaPublicacion | Date | Opcional, no puede ser futura |
| idioma | String | Opcional |
| estado | String | `enum`: disponible / prestado / perdido / en_reparacion, default `disponible` |

## 4. Mapeo contra la rúbrica

| # | Criterio | Dónde está resuelto |
|---|----------|----------------------|
| 1 | Actualización del esquema de Usuario | `models/Usuario.js` — todos los campos del enunciado con sus tipos exactos |
| 2 | Validaciones y seguridad | `required` en obligatorios, validador de RUT chileno, regex de correo, regex ISO-3166 para nacionalidad, `enum` de género, `bcrypt` en pre-save, `activo` default `true`, `fechaRegistro` default `Date.now` + `immutable` |
| 3 | Creación de esquema/modelo de Libro | `models/Libro.js` |
| 4 | Método POST | `routes/usuarios.js` → `POST /api/usuarios` (manejo de errores 400/409) |
| 5 | Método GET | `routes/usuarios.js` → `GET /api/usuarios` y `GET /api/usuarios/:id` |
| 6 | Agregación `$lookup` | Dentro del `GET`, `Usuario.aggregate()` con `$lookup` desde `libros` hacia `usuarios` (`localField: '_id'`, `foreignField: 'usuario'`) |
| 7 | Vista HTML | `public/index.html` — tabla que consume `/api/usuarios` vía `fetch` y muestra Nombre, RUT y libros asociados (título, autor, ISBN) |
| 8 | Relación Usuario–Libro | Campo `usuario: { type: ObjectId, ref: 'Usuario' }` en `Libro.js` — referencia entre colecciones (no embebido), consultable vía agregación |
| 9-10 | Ejecución y calidad del código | Estructura modular (`config/`, `models/`, `routes/`, `public/`), manejo de errores en cada endpoint |
| 11 | Entrega | Ver sección siguiente |

## 5. Cómo fusionarlo con tu proyecto de clases

1. Copia `models/Usuario.js` sobre tu modelo actual (o mergea solo los campos
   nuevos si ya tienes lógica adicional).
2. Copia `models/Libro.js` y `routes/libros.js` tal cual.
3. Mergea el `GET` con `$lookup` de `routes/usuarios.js` en tu ruta existente.
4. Asegúrate de que `server.js` monte `/api/libros` y sirva `public/index.html`.
5. Prueba localmente antes de subir a GitHub.

## 6. Entrega (criterio 11)

```bash
git init
git add .
git commit -m "Evaluación Unidad 3 - Usuario + Libro"
git branch -M main
git remote add origin <URL_DE_TU_REPOSITORIO>
git push -u origin main
```

- El repositorio debe ser **público**.
- Comparte la URL con tu profesor por la plataforma indicada.
- `.env` no se sube (está en `.gitignore`), pero sí `.env.example`.

## 7. Ejemplos de body para probar

**POST /api/usuarios**
```json
{
  "nombre": "Juan Pérez",
  "rut": "12345678-5",
  "correo": "juan.perez@correo.com",
  "telefono": "+56912345678",
  "fechaNacimiento": "1995-04-12",
  "nacionalidad": "CL",
  "genero": "M",
  "direccion": {
    "comuna": "Providencia",
    "calle": "Av. Suecia",
    "numero": "123",
    "departamentoOficina": "Depto 45"
  },
  "contrasena": "MiClaveSegura123"
}
```

**POST /api/libros** (usar el `_id` devuelto por el POST anterior)
```json
{
  "titulo": "Cien años de soledad",
  "autor": "Gabriel García Márquez",
  "editorial": "Sudamericana",
  "isbn": "9780307474728",
  "genero": "Realismo mágico",
  "paginas": 471,
  "fechaPublicacion": "1967-05-30",
  "idioma": "Español",
  "estado": "disponible",
  "usuario": "<ID_DEL_USUARIO_CREADO>"
}
```

> Nota: el RUT `12345678-5` es solo un ejemplo con formato válido; usa un RUT
> real cuyo dígito verificador sea correcto al probar.
>>>>>>>>> Temporary merge branch 2
