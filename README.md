# Puentes

**Becas, movilidades y convocatorias académicas para la comunidad Udelar, reunidas en un solo lugar.**

🌐 **Sitio en vivo:** [puentesuy.github.io/puentes](https://puentesuy.github.io/puentes)

> Proyecto independiente. No es un sitio oficial de la Universidad de la República.

---

## El problema

Las oportunidades de becas, intercambios y convocatorias para estudiantes, docentes y egresados de la Udelar están repartidas entre decenas de portales: servicios centrales, facultades, embajadas, fundaciones y organismos internacionales. Es fácil enterarse de una convocatoria cuando ya cerró.

**Puentes** las centraliza en una sola página y las ordena por urgencia, para que lo primero que se vea sea lo que está por cerrar.

## Funcionalidades

- **Próximo cierre destacado:** cuenta regresiva hasta la convocatoria más cercana a vencer, con aviso de "Hoy" cuando cierra en el día.
- **Estado automático:** cada convocatoria se clasifica como *abierta*, *cierra pronto* (14 días o menos) o *cerrada* según su fecha límite. Las cerradas se ocultan solas, sin intervención manual.
- **Línea de tiempo de cierres:** visualización SVG generada dinámicamente que ubica cada fecha límite en una escala proporcional y agrupa las que coinciden. Las etiquetas se acomodan en carriles para que no se superpongan.
- **Filtros combinables:** por público, área y estado. La selección se guarda entre visitas.
- **Búsqueda insensible a tildes:** buscar "economia" encuentra "Economía". Recorre título, organismo, destino, tipo y descripción.
- **Enlace a la fuente oficial** en cada convocatoria, más un listado de portales institucionales de referencia.

## Stack y decisiones técnicas

| Capa | Elección | Por qué |
|---|---|---|
| Frontend | HTML, CSS y **JavaScript vanilla** (sin frameworks ni dependencias) | Carga rápida, cero build, fácil de mantener a largo plazo |
| Datos | Un archivo **`convocatorias.json`** separado del código | Actualizar contenido no requiere tocar lógica; cualquier cambio queda versionado en Git |
| Hosting | **GitHub Pages** | Gratis, con HTTPS y despliegue automático en cada push |
| Visualizaciones | **SVG generado desde JS** | Escala a cualquier ancho de pantalla sin librerías de gráficos |

Algunos detalles de implementación:

- **Datos desacoplados de la presentación:** el sitio lee `convocatorias.json` con `fetch` al cargar. Para sumar o editar una convocatoria se modifica solo ese archivo.
- **Manejo de fechas en hora local:** las fechas se construyen a partir de sus componentes locales para evitar los corrimientos de día que provoca interpretar fechas en UTC.
- **Seguridad:** todo contenido dinámico se escapa antes de insertarse en el HTML, y los enlaces externos usan `rel="noopener"`.
- **Persistencia robusta:** los filtros se guardan en `localStorage`. Al restaurarlos se validan contra las opciones existentes y la lectura está protegida ante datos corruptos.
- **Formato regional:** fechas formateadas con `Intl.DateTimeFormat` en `es-UY`.

## Estructura del proyecto

```
puentes/
├── index.html           # Estructura de la página
├── estilos.css          # Estilos
├── app.js               # Lógica: carga de datos, estados, filtros, búsqueda, línea de tiempo
├── convocatorias.json   # Datos de las convocatorias (se actualiza semanalmente)
├── portada.jpg          # Imagen de portada (fallback del video)
├── portada-960.mp4      # Video de portada, versión liviana
└── portada-1920.mp4     # Video de portada, alta resolución
```

## Ejecutar en local

El sitio carga los datos con `fetch`, que los navegadores bloquean al abrir el archivo directamente (`file://`). Por eso hay que servir la carpeta con un servidor local:

```bash
git clone https://github.com/puentesuy/puentes.git
cd puentes
python -m http.server 8000
```

Después abrir [http://localhost:8000](http://localhost:8000).

## Autor

Desarrollado y mantenido por **Facundo Silva**, estudiante de Computación en la Udelar.

[GitHub](https://github.com/facundo-silva) · [LinkedIn](https://www.linkedin.com/in/facundo-silva-/)
