# Informe de controles e incidencias

## Simulacros 5–7: ediciones REVISION

Total vigente: 980 preguntas y 295 situaciones. Los 420 ítems nuevos tienen tres alternativas y una única letra de respuesta. Se verificó el número de pregunta y la coincidencia literal de la alternativa elegida con el apartado «Clave» del solucionario (normalizando espacios de maquetación). No existe en estas ediciones una tabla general independiente para un segundo cotejo de letras. Los títulos partidos entre renglones se reconstruyeron contrastando ambos PDF.

Los originales se declaran borradores con auditoría de distractores pendiente. Se conserva esta incidencia en cada ítem nuevo; sus explicaciones se reproducen completas, incluido el análisis de alternativas cuando viene dentro del mismo párrafo. Las etiquetas del solucionario se conservan como clasificación interna para resultados, sin modificar la selección aleatoria. No se detectaron duplicados integrales de premisa, enunciado y alternativas entre los 980 ítems. Las referencias de estudio no constituyen una verificación externa de vigencia.

Se mantienen los identificadores 1–560, por lo que las respuestas, marcas, historial y ciclo previos siguen correspondiendo a las mismas preguntas. Los nuevos identificadores son 561–980.

## Ampliación a cuatro simulacros

Banco actual: **560 preguntas y 160 situaciones**. Se incorporaron los cuadernillos y solucionarios 2, 3 y 4. Se cotejaron automáticamente sus 420 enunciados con los correspondientes solucionarios y sus 420 claves detalladas con las tablas generales. Cada ítem conserva sus tres alternativas, explicaciones por opción y referencia de estudio. No se detectaron duplicados integrales (situación, enunciado y alternativas); los enunciados genéricos repetidos en casos distintos se conservan.

Los nuevos documentos no asignan una competencia a cada ítem. Se identifican como «Gestión integral (sin clasificación en el documento)» en el análisis; no se infiere ni inventa una distribución. La selección de preguntas mezcla todo el banco sin agrupación por competencia.

Prueba de integración superada: cuatro exámenes consecutivos de 140 sin repetir ninguno de los 560 ítems, migración del progreso original, perfiles Mao/Nata independientes, confirmación antes de comenzar otro ciclo, exportación/restauración y comprobación de ancho móvil/escritorio. El refuerzo de errores permite repeticiones deliberadas. El ciclo reserva las preguntas al iniciar cada sesión; las pendientes también se consideran utilizadas. El historial se conserva al reiniciar el ciclo.

Los controles de 140 preguntas descritos abajo corresponden a la primera edición. La vigencia normativa sigue pendiente de verificación externa.

## Controles superados

- Extracción de los dos PDF con Poppler; integridad documentada mediante SHA-256 en `bank.json`.
- Exactamente 140 ítems numerados del 1 al 140, sin números ni enunciados duplicados; 40 situaciones y 8 competencias, con los encabezados originales.
- Tres alternativas distintas por ítem y una clave válida. Coincidencia de las 140 claves detalladas con la tabla general del solucionario.
- Coincidencia textual de los 140 enunciados entre cuadernillo y solucionario, normalizando únicamente espacios y saltos de maquetación.
- Conservación de títulos, premisas, alternativas, explicaciones, análisis de distractores y base de referencia por caso. Las premisas se almacenan una vez y se muestran en un panel compartido durante la respuesta.
- Cinco pruebas automatizadas del núcleo: integridad, rechazo de datos malformados, calificación y pendientes, agregación por competencia y selección sin duplicados.
- Prueba de navegador real de examen, estudio y refuerzo; retroalimentación, marcas, salto y regreso, persistencia tras recarga, resultados e historial, exportación y restauración.
- Extensiones de 20, 40, 70 y 140 ejecutadas y comprobadas en navegador.
- Capturas de inicio, selector, examen, retroalimentación, resultados, historial y biblioteca a 1440 px y 390 px; control automático de desbordamiento horizontal. Apariencias clara y oscura revisadas.
- Navegación y práctica probadas sin red después de la carga inicial. Recursos locales: sin CDN ni servicios externos.

## Incidencias y límites académicos

No se detectaron discrepancias de numeración, enunciados ni claves entre los PDF. Esto comprueba correspondencia documental, no equivale a validar jurídicamente las respuestas.

1. **Vigencia normativa pendiente (ítems 1–140).** Se conserva la base original de cada caso. No se ha hecho una revisión jurídica externa de las normas, las funciones citadas ni el anexo técnico. No se modificó ninguna clave. La propia portada del solucionario pide confrontar las referencias con el texto vigente y la convocatoria oficial.
2. **No es un banco oficial (ítems 1–140).** El material declara que sus ítems son de elaboración original para entrenamiento. El porcentaje simple no se convierte a puntaje oficial ni garantiza superar el concurso. La aplicación informa este alcance en la biblioteca.
3. **Calificación y meta.** 126/140 equivale exactamente a 90 %; para superarlo se necesitan 127 aciertos. La meta inicial de la aplicación es 91 %, que requiere 128/140 para alcanzarla (127/140 es aproximadamente 90,71 %). La meta es configurable.
4. **Documento complementario no recibido.** No se pudo examinar `Super_NEXO_v15.2.txt`. Se aplicaron los principios editoriales explícitos del encargo, sin atribuir a ese archivo contenido no leído.
5. **Normalización de formato.** El extractor transforma saltos de renglón y espacios de maquetación en espacios simples; no conserva la disposición tipográfica del PDF. Los originales se incluyen en `sources` para cotejo.

## Límites técnicos de la verificación

- El navegador administrado del entorno devuelve `ERR_BLOCKED_BY_ADMINISTRATOR` al abrir `file://`. No se pudo comprobar aquí esa apertura directa. La aplicación utiliza scripts clásicos y archivos relativos, sin `fetch`, módulos ni servidor obligatorio. Se entregan la carpeta y un ZIP para abrirla en un navegador local.
- WCAG 2.2 AA es un objetivo de implementación: etiquetas, foco visible, navegación por teclado, semántica nativa, avisos accesibles y movimiento reducido están incorporados. No se realizó una certificación completa con lectores de pantalla o dispositivos físicos.
- Persistencia comprobada en Chromium; los permisos de almacenamiento de cada navegador pueden variar. Se ofrecen respaldos exportables. No existe sincronización automática entre dispositivos.
- Las sesiones de prueba usan un perfil temporal independiente; el producto se entrega sin resultados ni respuestas precargadas.

## Cobertura de las normas de las dos fichas

Se cruzaron las fichas con los 980 ítems originales. Se revisaron los enunciados, las situaciones, las opciones, la retroalimentación y las referencias normativas del banco. Los números de ítem en la tabla son identificadores del banco general. Una referencia en la bibliografía de un cuadernillo no cuenta como pregunta sobre la norma. «Sin cobertura específica localizada» indica que no se identificó un ítem que evalúe directamente ese contenido. Puede haber menciones indirectas.

| Bloque | Cobertura comprobada en los simulacros 1–7 | Vacíos y alcance del simulacro 8 |
| --- | --- | --- |
| Fundamentos | Ley 115 y Decreto 1075 en PEI y gobierno escolar (1, 5). Ley 715 aplicada al manejo de recursos (53). | Incorpora situaciones sobre los artículos constitucionales 13, 44, 67, 68 y 125. Refuerza la distribución de competencias del sector frente a decisiones de planta. |
| Carrera docente y concurso | Decreto Ley 1278 como marco de la gestión docente (17, 57). Resolución 003842 aplicada a funciones y competencias (634, 653). | Añade la distinción entre los estatutos 2277 y 1278, y el concurso de méritos reglamentado por el Decreto 915. |
| Evaluación y ejercicio profesional | Evaluación de desempeño y debido proceso (57–60), con referencia al 1278 y al 1075. | Diferencia evaluación anual, prueba (art. 31 del 1278) y ascenso o reubicación (Decreto 953 de 2025). Incorpora la formación pedagógica para profesionales no licenciados (Decreto 2035 compilado) y el marco de la evaluación anual (Decreto 3782 compilado). |
| Currículo y gestión académica | PEI y direccionamiento institucional (1–4) y evaluación y promoción con el Decreto 1290 (9–12, 25–28). | Añade educación inicial (Decreto 1411). Hace explícita la relación entre PEI, currículo, autonomía y plan de estudios en la Ley 115 y el Decreto 1860 compilado. |
| Inclusión | DUA, PIAR y no discriminación con Decreto 1421 (33–36). Dotación accesible (61–64). | Añade Leyes 1346, 1618, 2216, 982 y 1680. Distingue el derecho a la inclusión, los apoyos para trastornos específicos del aprendizaje y la accesibilidad comunicativa y digital. |
| Convivencia y violencias | Acoso reiterado y protección de estudiantes con Ley 1620, Ley 1098 y Decreto 1965 (69–72). Activación de ruta ante indicios de violencia sexual (73–76). | Ejercita los protocolos tipo I, II y III y el deber de actuación y denuncia con Ley 1146 y su modificación por Ley 2137. Un caso sobre violencia sexual en el banco anterior no equivale a una evaluación específica de estas dos leyes. |
| Familias y participación | Gobierno escolar (5–8) y relación familias–escuela (156), con Decreto 459 y Ley 115. | Distingue consejo y asociación de padres bajo el Decreto 1286 compilado y vincula el Decreto 459 con la Ley 2025. Integra los artículos 6, 7 y 142–145 de la Ley 115. |
| Proyectos y cátedras | No se localizó una pregunta específica para cada mandato de las fichas. | Añade PRAE (Ley 1549 y Decreto 1743), emprendimiento (Ley 1014), Cátedra de la Paz (Ley 1732 y Decreto 1038), Estudios Afrocolombianos (Decreto 1122), educación vial (Ley 1503) e Historia de Colombia (Ley 1874). |
| Socioemocional y salud mental | Sin cobertura normativa específica localizada para las leyes indicadas en la ficha. | Añade las Leyes 2383, 2491 y 2503 y distingue la promoción y prevención escolar en salud mental bajo la Ley 1616 modificada por la Ley 2460. |
| Jornada y organización | Fondos de Servicios Educativos con Decreto 4791 compilado (49–56) y tratamiento de rendimientos (643–645). | Añade la jornada escolar y laboral (Decreto 277 de 2025), Jornada Única (Decreto 2105) y gratuidad (Decreto 4807 compilado). |

El simulacro 8 contiene **41 ítems de elaboración propia**, identificadores **981–1021**, con tres opciones, una clave y retroalimentación por ítem. Las referencias de trabajo proceden de las fichas y de las materias reglamentadas que estas señalan. El acceso a los portales oficiales de consulta estuvo bloqueado en el entorno. No se hizo una comprobación oficial exhaustiva de vigencia, modificaciones o reglamentación posterior. Para esa consulta se puede usar [SUIN-Juriscol](https://www.suin-juriscol.gov.co/) o el [Gestor Normativo de Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/).
