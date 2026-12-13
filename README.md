# 🎲 Diario de Campaña D&D 5e

Hoja de personaje completa, gestor de equipo y herramientas de mesa para tus partidas de Dungeons & Dragons 5ª edición. Funciona directamente en el navegador y puede instalarse como aplicación en el móvil para usarse **sin conexión**.

## ✨ Características

- **Gestión de personajes**: crea, edita y elimina personajes con todos sus datos (clase, nivel, raza, alineamiento, trasfondo…).
- **Estadísticas completas**: atributos, tiradas de salvación y las 18 habilidades con cálculo automático de modificadores y bonificación por competencia.
- **Puntos de vida**: vida actual y máxima con barra visual, ajustes rápidos (±1, ±5) y registro de daño/curación.
- **Inventario y dinero**: objetos con cantidad y peso, armas con daño y bonificadores, y monedas (platino, oro, plata).
- **Hechizos**: listado completo con nivel, escuela, tiempo, alcance, duración, componentes y descripción.
- **Marcas y símbolos**: iconos SVG para gremios, facciones y tatuajes.
- **Lanzador de dados**: d2, d4, d6, d8, d10, d12, d20 y d100, con ventaja, desventaja, porcentaje, múltiples dados y modificadores.
- **Tabla comparativa**: ranking de personajes por dinero, daño realizado y recibido.
- **Exportar/Importar**: copias de seguridad de la campaña completa o de personajes individuales en JSON.
- **Tema claro y oscuro**.
- **PWA instalable**: se puede añadir a la pantalla de inicio del móvil y funciona offline.

## 🚀 Uso

### Online
Accede directamente desde GitHub Pages:

https://xiaokun1690.github.io/Dnd.xk169/
### Instalar como app en el móvil
1. Abre la URL en **Chrome** (Android) o **Safari** (iOS).
2. Toca el menú → **"Instalar aplicación"** o **"Añadir a pantalla de inicio"**.
3. Se creará un icono. Al abrirlo funciona a pantalla completa y **sin conexión** (tras la primera carga).

### Local
1. Descarga o clona el repositorio.
2. Sírvelo con cualquier servidor local (Live Server, `python -m http.server`, etc.).
3. Abre `http://localhost:PUERTO`.

> El Service Worker requiere `localhost` o HTTPS para funcionar.

## 🛠️ Tecnologías

- HTML5, CSS3 y JavaScript vanilla (sin dependencias).
- `localStorage` para persistencia de datos.
- Service Worker + Web App Manifest para PWA.
- Web Audio API para el sonido de los dados.
- Iconos SVG inline.

## 📱 Compatibilidad

Probado en Chrome, Edge, Firefox y Safari (escritorio y móvil). Requiere un navegador moderno con soporte de ES6, `localStorage` y Service Workers.

## 🤝 Contribuir

Las sugerencias, mejoras y reportes de bugs son bienvenidos. Abre un *issue* o envía un *pull request*.

## 📜 Licencia

Este proyecto está bajo la licencia MIT. Consulta el archivo `LICENSE` para más detalles.

---

Hecho con ❤️ para jugadores de D&D.
