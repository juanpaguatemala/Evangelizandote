# Revisión editorial pendiente: Tomo I, enero 2027

Lista de puntos encontrados al pasar la revista a la aplicación. **No se inventó contenido.** Lo que falta en la revista se muestra en la app como «se publicará próximamente».

## 1. Aprobación y revisión doctrinal

- La revista no declara aprobación eclesiástica. Sus créditos lo dicen así: «Calendario particular y revisión doctrinal pendientes». La app no presenta ninguna aprobación.

## 2. Textos bíblicos

- Las lecturas vienen en la traducción atribuida a **Félix Torres Amat**, con su ortografía histórica (*á*, *fué*, *Christo*…) y la **numeración de la Vulgata** en salmos y en algunos pasajes. La app lo dice en cada día y aclara que **no es el leccionario oficial de Guatemala**.
- Los **salmos** vienen completos, no como salmo responsorial con antífona.
- **30 de enero (Mc 4,35-41):** la cita sigue la numeración moderna. En Torres Amat el pasaje termina en el v. 40, que ya contiene el texto del v. 41, así que el texto está completo. Conviene unificar la cita.
- Las citas se normalizaron a la nomenclatura católica: coma entre capítulo y versículo, punto entre tramos y punto y coma entre capítulos. Ejemplos: `Eclo 24,1-4.8-12` y `Heb 7,25-28; 8,1-6`.
- El texto completo de Proverbios del reto no viene en la revista, que remite a «tu Biblia». Se tomó de Torres Amat, edición de 1884, que es de dominio público (CC0).

## 3. Calendario litúrgico

| Fecha | Situación |
|---|---|
| Domingo 3 de enero | La revista lo titula «Santísimo Nombre de Jesús». Las lecturas (Eclo 24, Ef 1, Jn 1) corresponden al **II Domingo después de Navidad**. |
| 3 y 6 de enero | Confirmar si en Guatemala la **Epifanía** se celebra el miércoles 6 o se traslada al domingo 3. |
| Domingo 17 de enero | La revista lo titula «San Antonio Abad». Las lecturas son las del **II Domingo del Tiempo Ordinario (B)**. |
| Domingo 24 de enero | La revista lo titula «San Francisco de Sales». Las lecturas son las del **III Domingo del T. O. (B)**. |
| Domingo 31 de enero | La revista lo titula «San Juan Bosco». Las lecturas son las del **IV Domingo del T. O. (B)**. |

- El **color litúrgico** y el **rango** (solemnidad, fiesta, memoria…) de cada día de enero se asignaron según las normas generales, porque la revista no los indica. Hay que revisarlos.
- Para febrero a diciembre se generó un calendario general (`content/2027/calendario.json`). Hay que cotejarlo con la Conferencia Episcopal de Guatemala, sobre todo en estas fechas:
  - Ascensión: 6 de mayo, jueves, o traslado al domingo.
  - Corpus Christi.
  - Nuestra Señora de Guadalupe: el 12 de diciembre cae en el III Domingo de Adviento.
  - Santiago Apóstol: el 25 de julio cae en domingo.
  - Patronos propios.

## 4. Santoral

- La revista solo da el **nombre** del santo o de la celebración. No trae **biografía, imagen, enseñanzas ni virtud para imitar**, y faltan en los 31 días.

## 5. Meditación diaria

- Cada meditación tiene título y reflexión.
- La revista no trae por separado la **«aplicación a la vida cotidiana»** ni la **«frase destacada»**. En la pantalla principal se destaca el título de la meditación.
- En el PDF el título va pegado al primer párrafo, sin otro tipo de letra. La app lo separó automáticamente, así que hay que verificar los 31 títulos en `content/2027/01-enero.json` (campo `meditacion.titulo`).

## 6. Conociendo nuestra fe

- **22 de enero (El don de ciencia):** el texto es muy breve y parece cortado («Nos hace ver esta belleza…»).
- **27 de enero (La Sagrada Escritura):** solo trae la pregunta «¿Qué es la Sagrada Escritura?», sin desarrollo.
- **1 de enero:** el texto empieza «María. Virgen María es Madre de Dios…». Parece una entrada de glosario pegada al texto.
- **31 de enero:** el tema «La vida cotidiana después del retiro» no encaja con la serie de formación. Confirmar si es el texto previsto.
- Cada día se asignó automáticamente a uno de los temas pedidos (Jesucristo, Virgen María, Sacramentos…), según el título. Ejemplo: «La gracia de Dios» quedó en *Sacramentos*. Revisar el campo `formacion.tema`.

## 7. Mi encuentro con Dios

- La **oración final** («Señor Jesús, ayúdame a vivir tu Palabra…») y la **pregunta para reflexionar** son las mismas los 31 días. Confirmar si es así a propósito.
- El **propósito del día** lo escribe el usuario, porque la revista no lo trae.

## 8. Proverbios Challenge

- Cada día tiene título, versículos clave, un párrafo de análisis y el desafío práctico.
- La revista no trae por separado el **contexto**, la **enseñanza principal** ni la **aplicación práctica**. Esos campos existen en el JSON (`null`) y aparecerán cuando se completen.

## 9. «Peregrinos de la fe» (Año Jacobeo)

- La revista no trae textos para esta sección. Los de `content/jacobeo.json` son un **borrador informativo** preparado para la app: qué es el Año Santo, Santiago, el Camino, la espiritualidad y los símbolos. La app los marca como provisionales y requieren revisión.
- Falta la **oración del peregrino**.
- Faltan las **etapas espirituales** de febrero a diciembre. Enero usa el editorial de la revista.
- El pasaporte digital aclara que **no es la Compostela oficial ni otorga indulgencias**.

## 10. Imágenes

- La revista no trae imágenes interiores por día ni por santo. Se usaron la portada del Tomo I y una ilustración de dos peregrinos incluida en el PDF.
- El PDF contiene un logotipo con el texto **«EvagelizAndo»** (falta la *n*). **No se usó.** Conviene corregirlo en la fuente original.
