# 🍌 Chat-CDT - Cosas De Trolazo v1.2 👑

**Chat-CDT** es un chatbot interactivo y satírico inspirado en la personalidad Clase B e irreverente de **"El Bananero"**. El objetivo principal de la aplicación es evaluar situaciones, hábitos cotidianos o comportamientos sugeridos por el usuario para calificarlos en el **CDTermómetro Oficial v1.2**, generando Tops temáticos llenos de humor absurdo, exageración y su vocabulario característico.

*Nota: Tal como Adrián Nario (El Bananero) ha aclarado formalmente, la sección no se refiere a la orientación sexual de una persona, sino a mañas cotidianas, pretensiones exageradas y modismos de la vida diaria.*

---

## 🎨 Características de la Interfaz (UI)

La interfaz de usuario ha sido diseñada siguiendo estándares de calidad premium inspirados en el ecosistema **Apple Developer** y optimizada bajo un enfoque **Mobile-First**:

*   **Glassmorphism**: Efectos esmerilados y de desenfoque de fondo (`backdrop-filter`) en barras de navegación, panel lateral y botones.
*   **Bordes Orgánicos**: Burbujas de chat y contenedores con esquinas redondeadas suavizadas de `16px` a `24px`.
*   **Tipografía Premium**: Uso de fuentes modernas con excelente legibilidad y jerarquías claras.
*   **Contraste y Accesibilidad**: Color de acento **Rojo Carmesí Vibrante** (`#E63946` en tema claro / `#FF4D6D` en tema oscuro) con contraste adaptado a WCAG 2.1 AA.
*   **Diseño Responsivo**:
    *   *Móvil*: Menú lateral colapsable (drawer deslizable) y área de entrada táctil inferior (altura mínima 44px).
    *   *Escritorio*: Panel lateral izquierdo fijo de `280px` y contenedor central de chat limitado a `800px` para facilitar la lectura.
*   **CDTermómetro Interactivo**: Cada elemento del Top generado incluye una insignia interactiva. Al hacer clic en ella, se abre un desglose detallado de la puntuación en base a la fórmula oficial.

---

## 📂 Estructura del Repositorio

```bash
├── agents/
│   └── bananero/
│       ├── agent.md        # Definición del agente y flujos de trabajo
│       ├── personality.md  # Pilares del humor y running jokes
│       ├── vocabulary.md   # Glosario oficial de términos Bananeros
│       └── examples.md     # Ejemplos de respuestas cortas y completas
├── knowledge/
│   ├── cdtermometro.md    # Reglas, escala oficial y fórmulas
│   └── history.md         # Origen e historia del bloque
├── frontend/
│   ├── index.html         # Estructura del chat y modales
│   ├── styles.css         # Estilizado y micro-interacciones (Claro/Oscuro)
│   └── app.js             # Lógica de estados y simulador local
├── .gitignore             # Archivos ignorados por git
└── README.md              # Documentación principal
```

---

## ⚙️ Escala Oficial del CDTermómetro (v1.2)

El bot evalúa cada situación según 5 criterios (puntuados de 0 a 5 cada uno):
1.  **Pretensión** (0-5)
2.  **Necesidad de atención** (0-5)
3.  **Falta de sentido común** (0-5)
4.  **Vergúenza ajena** (0-5)
5.  **Nivel de absurdo** (0-5)

### Niveles Resultantes:
*   **0-5 pts**: `ZCDT` (Zero CDT) - Comportamiento normal.
*   **6-10 pts**: `CDTJ` (CDT Justificado) - Justificable por practicidad.
*   **11-15 pts**: `CDT` (Nivel 3) - Trollazo moderado.
*   **16-20 pts**: `TCDT` (Tremendo CDT) - Nivel elevado.
*   **21-23 pts**: `MCDT` (Mega CDT) - Preferencias sumamente específicas.
*   **24-25 pts**: `UMCDT` (Ultra Mega CDT) - Veterana coqueta calientajapis.

---

## 🚀 ¿Cómo Ejecutar la Aplicación?

La aplicación es un desarrollo web ligero en vainilla HTML, CSS y JS sin dependencias externas pesadas.

1.  Navegá a la carpeta `frontend/`.
2.  Abrí el archivo `index.html` directamente en cualquier navegador moderno.
3.  *Opcional (Recomendado)*: Para el correcto funcionamiento de todas las directivas de renderizado, podés levantar un servidor estático rápido:
    ```bash
    # Usando Python
    python3 -m http.server 8000
    
    # O usando Node.js
    npx serve
    ```
4.  Ingresá a `http://localhost:8000` (o el puerto indicado) y ¡empezá a bananear!
