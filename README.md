# Cronograma de contenido — app del equipo Neorigen

Calendario (mes, carta Gantt y línea), piezas, entregas y panel de seguimiento. Se instala en la pantalla de inicio como una app, con el ícono y los colores de Neorigen, y avisa con notificaciones del celular cuando te etiquetan o mencionan.

Funciona sin servicios externos ni cuentas aparte: los datos y los archivos viven junto a la página y quedan enlazados para siempre.

## Lo que ya viene cargado

Las entregas de agosto a octubre de 2026: diagnóstico y resumen de marca, cotizador y sus cambios, el sitio web (maqueta, Wix, textos, portada y formulario), los carruseles de Instagram, el render de la Casa Lingue, las fotos de obra y la carpeta institucional completa hasta las 50 impresas. Cada una con su fecha, su proyecto, quién participó, el feedback que les dieron y los enlaces.

## Qué ve cada uno

- **Flavio y Maca** entran a **Entregas** y ven cada pieza terminada como resultado: el carrusel se desliza con el dedo, con su descripción, el guión si lo tiene y los enlaces. Pueden comentar y descargar la versión final. No ven archivos sueltos, ni versiones, ni carpetas.
- **Javi** ve en esa misma pestaña la carpeta completa: proyectos, piezas, todos los archivos, las versiones anteriores y las descargas en zip.

### Dentro de la pieza, los tres ven lo mismo

Abriendo una pieza, Flavio y Maca ven **los mismos dos bloques que ve Javi**:

- **Lo que se publica**: el carrusel y, debajo, las láminas **numeradas en el orden en que salen** (1, 2, 3…). Es lo que de verdad se va a subir.
- **Material de apoyo**: las referencias, capturas y renders que **no** van en el carrusel, aparte y marcadas como tales.

La diferencia sigue siendo quién manda: ellos **miran y comentan**; mover el orden, sacar del carrusel, subir y borrar sigue siendo solo de Javi.

## Comentar foto por foto

Cada archivo —lámina o material de apoyo— lleva su propio globo 💬 con **cuántos comentarios hablan de él**. Al tocarlo:

- la lista de abajo muestra **solo lo que se dijo de ese archivo**, con su miniatura arriba y un botón **Ver todos** para volver a la conversación entera;
- lo que se escriba sale **pegado a esa foto**, así que nadie tiene que explicar «la tercera, la del living»;
- al mandarlo, el globo de esa foto sube su número y la siguiente línea sigue siendo sobre ella.

También está mirando una foto **a pantalla completa**: abajo aparece **Comentar esta foto** (o «3 comentarios»), que abre la pieza con esa foto ya elegida. Es el camino desde el Feed.

Por dentro no hay tabla nueva: un comentario ya guardaba **qué archivos nombra**, y eso es lo que se usa para juntarlos por foto.

## Con hartos comentarios, los viejos se pliegan

En una pieza muy conversada había que bajar por toda la historia para llegar a lo último. Ahora, **pasando los 8 comentarios**, quedan a la vista **los 5 más nuevos** —que son los que están justo encima de donde se escribe— y arriba aparece **«Ver los N comentarios más antiguos»**.

- Se despliegan con un toque, y con otro vuelven a plegarse («Dejar a la vista solo los últimos 5»).
- No se borra ni se archiva nada: es solo lo que se muestra.
- Lo mismo vale cuando se está mirando **una sola foto**: si esa foto junta muchos comentarios, también se pliegan.

## Feed: revisar rápido, como en Instagram

La pestaña **Feed** muestra cada pieza como una publicación: la foto o el video en grande (se desliza entre archivos) y, al lado en el computador o debajo en el celular, el copy, los comentarios y un campo para comentar. Lo más nuevo (archivo, edición o comentario) aparece primero. Filtros: Todo, Por revisar, Aprobado y Publicado.

Desde ahí mismo se puede **Aprobar** o **Pedir cambios** (se escribe qué cambiar y, al enviarlo, la pieza pasa a *Cambios*).

**Tipo de vista:** arriba a la derecha se cambia entre **Tarjetas** (la de trabajo), **Como en Instagram** (se ve igual que la publicación: la cuenta arriba, la imagen en 4:5 sobre negro y el copy debajo; en computador, la imagen a la izquierda y los comentarios a la derecha) y **Cuadrícula** (como el perfil de Instagram). La elección queda guardada en ese dispositivo.

## Interactivos (los sube Javi)

Además de fotos y videos, una pieza puede llevar una **página interactiva**: por ejemplo, el reel de Casa Huingán con sus cinco pistas de música para que el cliente las compare sin salir de la app.

**Para subirla:** el interactivo viene en un **.zip con un `index.html` adentro** (y al lado sus videos, audios e imágenes). Dentro de la pieza, bajo el título *Interactivo*, está el botón **Subir un interactivo (.zip)** —también funciona el botón de archivos de siempre, o soltar el .zip encima en el computador—. La app descomprime su contenido en el repositorio y lo deja como interactivo en vez de guardar el .zip tal cual; el nombre lo toma del `<title>` de la página. Después hay que tocar **Guardar cambios**, como con cualquier archivo.

**Si la subida se corta** (se cae la señal, se bloquea el teléfono, se cierra la app), no queda nada a medias: el `index.html` se sube **al final**, así que el interactivo que ya estaba sigue funcionando igual. En la pieza aparece el aviso rojo diciendo en qué archivo se cortó, y **Reintentar** retoma desde ahí: lo que ya había llegado no se vuelve a subir. Mientras sube, la app pide que el teléfono no se duerma y muestra cuántos MB van.

Antes de empezar una subida grande (más de 60 MB) la app avisa cuánto pesa y cuántos archivos son, para que sepas que va a tardar. Cada archivo suelto tiene que pesar menos de 95 MB: si uno se pasa, no se sube nada y la app dice cuál es.

**Para actualizarla:** se toca **Actualizar** en la tarjeta del interactivo y se elige el **.zip completo nuevo**. No se duplica: se reemplaza lo que cambió, se borra lo que el zip nuevo ya no trae, y la versión sube a 2, 3… Los archivos que siguen iguales (el video, por ejemplo) no se vuelven a subir, así que actualizar solo los textos es cuestión de segundos.

**Cómo se ve:** la pieza queda marcada como **Interactivo** (en las tarjetas, en el feed y en la vista de resultado) y cualquiera del equipo puede tocar **Abrir** para usarla a pantalla completa dentro de la app.

**El enlace del original (solo lo ve quien administra):** en la tarjeta se puede guardar el enlace de donde salió el interactivo (por ejemplo el artefacto en Claude). Flavio y Maca no lo ven —a ellos les queda el botón *Abrir* y nada más—, y cualquier enlace a Claude que se pegue en *Enlaces* también queda oculto para ellos, porque sin la cuenta de Javi no les serviría. Sirve para volver a él cuando haya que exportar una versión nueva, pero **no se actualiza solo**: Claude no deja que sus artefactos se muestren dentro de otra página ni que se descarguen sin la sesión de uno, así que el contenido vive siempre en el repositorio. El camino corto para actualizar es: en Claude, descargar el .zip → soltarlo sobre la pieza (o *Actualizar*) → *Guardar cambios*.

Un par de cuidados: la página se abre **aislada**, sin acceso a los datos ni a la clave de la app (si guarda algo “recordado”, como la última pista elegida, no lo va a recordar). Cada archivo puede pesar hasta 95 MB, y como todo queda en el repositorio, conviene no dejar interactivos que ya no se usan: **Quitar** borra también sus archivos.

## Cualquier tipo de archivo en una pieza

En **Archivos**, dentro de la pieza, entra **cualquier cosa**: fotos, videos, **audios** (una locución, la música del reel, una nota de voz), PDF, documentos, hojas de cálculo, .psd, .ai, .fig, .zip… No hay lista de tipos permitidos. Lo mismo vale para soltar archivos encima de la pieza en el computador: antes solo se tomaban las fotos y los .zip, ahora se sube todo lo que sueltes.

Cómo se ve cada cosa:

- **Audios:** en el feed y en la vista de resultado salen con su **reproductor ahí mismo**, con la nota musical y el nombre de la pista; al tocarlos se abren a pantalla completa, igual que en Marca. En las fichas de *Archivos* y en *Entregas* se reconocen por la nota musical.
- **Lo que no se puede ver** (una planilla, un .psd): muestra su extensión y el nombre, y al tocarlo se descarga.
- Los **PDF** se siguen viendo dentro de la app.

Un audio pasa tal cual (no se recomprime); el tope de 95 MB por archivo sigue siendo el mismo para todos. Un .zip con un `index.html` adentro sigue quedando como **interactivo**, no como archivo suelto.

## Ver cualquier documento sin bajarlo

Una planilla, un documento o una presentación **se abren dentro de la app**, igual que una foto. No hay que descargarlos, ni salir a Excel, ni pelear con el celular.

| Qué | Cómo se ve |
|---|---|
| **Planillas** `.xlsx` | la tabla completa, **con las imágenes pegadas en sus celdas**, y las pestañas de abajo para cambiar de hoja |
| **Documentos** `.docx` | el texto con sus títulos, sus listas, sus tablas y sus imágenes |
| **Presentaciones** `.pptx` | una tarjeta por diapositiva, con su texto y sus imágenes |
| **Texto** `.csv`, `.txt`, `.md`, `.json`, `.srt`… | el csv como tabla (respetando comillas y comas); el resto, tal cual |
| **PDF, fotos, videos, audios** | como siempre |
| Cualquier otro `.zip` | la lista de lo que trae adentro |

Las imágenes del documento se abren en grande con un toque. Todo pasa **dentro del teléfono**: el archivo se lee por dentro con el mismo lector de `.zip` que ya tenía la app (un `.xlsx` es un `.zip` con XML adentro), no se manda a ningún servicio y no hace falta instalar nada.

### De la planilla a la Estructura, en un toque

Cuando lo que se abre es una planilla aparece el botón **“A la Estructura”**. Lo que hace:

1. toma la hoja que estás viendo y la deja como **Estructura de la pieza** (las columnas con su nombre, una fila por fila);
2. **sube las imágenes que estaban pegadas** en las celdas y las deja en la casilla que les corresponde, como material de apoyo;
3. salta las filas y columnas vacías de la planilla, y arma solo el **guión de voz en off** con la columna que corresponda;
4. si la planilla trae esa columna vacía, **no se pisa el guión que ya estaba**: se vuelve a repartir en la tabla nueva.

Si la pieza ya tenía una estructura, pregunta antes de reemplazarla. Es exactamente lo que antes había que rehacer a mano, celda por celda.

## El comentario escrito no se pierde al guardar

Si escribiste un comentario y aprietas **“Guardar cambios”** sin haber tocado *Comentar*, **el comentario se manda igual** (con sus archivos nombrados, si marcaste alguno) y llega su aviso como siempre. Mientras hay algo escrito, el botón pasa a decir **“Guardar cambios y comentar”**, así se ve antes de apretarlo.

Era la forma más fácil de perder una respuesta: escribirla, guardar la pieza y que se borrara sin que nadie se diera cuenta.

## Nada se pierde al guardar: cómo se escribe en GitHub

El 19 de noviembre pasó algo que no se podía dejar así: llegaba el aviso al celular de un comentario de Flavio o de Maca, se entraba a la pieza y el comentario no estaba. Se perdieron **cinco comentarios** y **una edición** (el copy y la plataforma de *Casa Roble*) en cinco episodios distintos, todos el mismo día.

**Por qué pasaba.** Los datos viven en un archivo, `datos/contenido.json`. Ese día el archivo pasó de **1 MB**, y GitHub, con los archivos de más de 1 MB, deja de mandar el contenido junto con la ficha: manda la ficha —con el número de versión al día— y un enlace a la copia publicada. La app leía esa copia, que pasa por una caché que puede ir **minutos atrasada**. Resultado: el teléfono se quedaba con datos viejos pero con el número de versión nuevo, así que al guardar GitHub no tenía motivo para rechazarlo y **el archivo entero volvía atrás**, borrando en silencio lo que otra persona acababa de escribir. El aviso ya había salido al celular, por eso llegaba la notificación de un comentario que ya no existía.

**Qué se hizo.**

- El contenido se pide ahora **por su número de versión** (`git/blobs`), que es el contenido mismo: de un número de versión no existe una copia atrasada.
- Si por lo que sea hubo que leer la copia publicada, se **comprueba** que el texto corresponda a esa versión. Si no corresponde, la app lo muestra pero **no deja guardar encima**: vuelve a leer, y si sigue atrasada deja los cambios pendientes y se suben solos.
- **Lo pendiente nunca se queda fuera.** Al releer el archivo —cada 45 segundos, al volver a la app, o al reintentar— lo que todavía no se ha subido se vuelve a poner encima de lo que llegó. Antes, si entremedio se releía, el comentario recién escrito desaparecía de la copia que se iba a subir.
- Si al subir GitHub no contesta, los cambios **quedan pendientes y se reintentan solos** a los 20 segundos, sin que haya que tocar nada.
- Un comentario escrito mientras se está subiendo otra cosa ya no se da por subido antes de tiempo: solo se marca como guardado lo que de verdad iba en ese envío.

**Lo que se perdió, se repuso**: los cinco comentarios (de Maca y de Flavio), sus avisos, el historial y la edición de *Casa Roble* se recuperaron del historial del repositorio y están de vuelta en la pieza, con su hora original.

Hay una prueba automática que reproduce exactamente lo que pasó —archivo de más de 1 MB, copia publicada atrasada, dos personas escribiendo— y comprueba que ya no se pierde nada.

### Dos personas en la misma pieza

El segundo caso, el mismo día: Javi subía seis videos a las 17:56 y Maca, que tenía esa misma pieza abierta **desde antes**, comentaba a las 17:57. Su copia de la pieza todavía traía la lista de archivos vieja y, al guardarse entera, se llevaba por delante los seis videos. No era la lectura atrasada de antes: era que **cada quien guarda la pieza completa**, y el último en guardar manda.

Ahora las listas de una pieza **se juntan en vez de reemplazarse**: los archivos, los interactivos, los comentarios de la estructura, el historial de textos y lo de Marca. Lo que está guardado y no está en mi copia **se conserva**. Para que borrar siga funcionando, lo que alguien quita a propósito queda anotado en la pieza y no vuelve nunca.

Hay una prueba que hace exactamente eso —Maca abre la pieza, Javi sube dos archivos y guarda, Maca comenta y guarda— y comprueba que los dos archivos siguen ahí, que el comentario también, y que un archivo quitado a propósito no reaparece.

**Los textos, igual.** Juntar listas arregló los archivos, pero el copy y la estructura se seguían guardando enteros, así que una pestaña abierta desde antes los pisaba. El 28 de diciembre “Un año en Neorigen” perdió el copy y la estructura **dos veces en tres minutos**: se escribían, un guardado con copia vieja los borraba, se reponían, y el guardado siguiente los borraba de nuevo. La señal que lo delata es el historial diciendo *“movió de Idea a En revisión”* tres veces: una pieza no sale de Idea tres veces.

Ahora, al guardar, se comparan **tres copias** de la pieza: la que abriste, la tuya y la que hay guardada en ese momento. **Solo se escriben los campos que tú tocaste**; el resto queda como está guardado. Si alguien cambió algo mientras la tenías abierta, sale un aviso que dice qué se respetó y de quién era: *“Maca cambió copy, la estructura mientras la tenías abierta: se respetó lo suyo”*. Y lo recién guardado pasa a ser la base, por si guardas otra vez sin cerrar.

**Y una red de seguridad, por si acaso.** Mientras alguien siga con la versión anterior de la app abierta en su teléfono, su copia vieja todavía puede pisar algo. Así que después de **cada guardado**, en GitHub, se compara con la versión anterior y se repone solo lo que se cayó sin querer:

- un **archivo** que desapareció de una pieza, que nadie anotó como quitado y **cuya copia sigue guardada en el repositorio**. Ese es el detalle que distingue un accidente de un borrado a propósito: cuando se quita un archivo a propósito, la app borra también su copia; si la copia está, no fue a propósito.
- un **comentario**, un **movimiento** o un **aviso** que desapareció sin que se haya borrado su pieza.
- un **texto** de la pieza —el copy, la estructura, el guión, las notas, el título— que **tenía algo y quedó vacío** sin que nadie anotara en el historial que lo editó. Borrar un texto a propósito sigue funcionando, porque eso sí queda anotado.

Nunca borra nada: solo repone. Una pieza eliminada se queda eliminada, y un archivo quitado a mano no vuelve.

**Y la red no se salta guardados.** Esto revisaba cada guardado contra el anterior, y tenía un hueco: cuando llegan guardados seguidos —y llegan, la app guarda a cada rato— GitHub deja **una sola** revisión en espera y cancela las demás. Una revisión cancelada no mira nada, y como la siguiente compara solo su propio guardado contra el anterior, **lo que se cayó en los guardados del medio no lo revisaba nadie nunca**. El 28 de diciembre se cancelaron nueve seguidas; de 65 revisiones, 29 canceladas.

Ahora cada revisión compara con **el último guardado que sí se alcanzó a revisar**, no con el anterior, así que los del medio quedan cubiertos igual. Con dos topes, porque una ventana muy larga se vuelve peligrosa —los movimientos del historial se guardan aparte a los 10 días, y el rescate de textos se apoya en ellos para saber si alguien borró algo a propósito—: no mira más atrás de 24 horas ni de 150 guardados, y si se pasa de ahí vuelve a comparar con el anterior de siempre.

Y la revisión **no puede quedarse colgada**. Se turna consigo misma, así que una corrida trabada bloquea todas las siguientes y la red se apaga sin que nadie se entere: el 28 de diciembre un `checkout` se quedó 40 minutos clavado y en ese rato se cancelaron nueve revisiones seguidas. Ahora tiene tope de 10 minutos, y además **no se baja los archivos**: el repositorio pesa 916 MB y 616 son `archivos/`, que para esto no hacen falta —para saber si la copia de un archivo sigue guardada basta mirar el árbol de Git—, así que la revisión baja 1,1 MB en un segundo en vez de 580 MB en un minuto.

Hay además una **revisión por horario**, pero como último recurso y no como garantía: en este repositorio GitHub entrega lo programado con muchísimo retraso. El respaldo nocturno del historial pide las 05:17 de Chile y lleva una semana disparando entre las 11:55 y las 16:09, o sea de 6 a 11 horas tarde. Así que no se puede contar con ella para nada urgente; está para el caso de que el disparo por guardado deje de funcionar del todo.

Lo que de verdad cubre es la revisión **de cada guardado**, que desde que no se baja los archivos tarda menos de un minuto y sale bien 7 de cada 8 veces (antes, con el `checkout` lento, salía bien 1 de cada 2). Y cuando alguna se cancela, la siguiente compara con lo último revisado y la cubre igual: se puede ver en sus registros, *“quedaron 2 guardados sin revisar: se compara con 2da2cfc”*.

**No repone en silencio.** Cada vez que repone algo queda anotado en el historial de la pieza (*“repuso copy y la estructura: se había caído al guardar”*) y le llega un aviso a Javi, en la campana y al celular. Si eso empieza a saltar seguido quiere decir que algún teléfono está guardando con una copia vieja y conviene cerrar la app ahí y volver a abrirla. Antes reponía sin decir nada, así que había que ir a mirar los cambios del repositorio a mano para enterarse.

### Y para que el archivo no vuelva a crecer sin fin

Todo vive en un solo archivo que se sube entero cada vez que alguien guarda, así que mientras más grande, más lento en el celular. Ahora hay una tarea que corre **sola todas las madrugadas** (5:17 de la mañana, cuando no hay nadie escribiendo) y guarda aparte lo que ya nadie mira:

| Qué | Se queda a mano | Se guarda aparte |
|---|---|---|
| Avisos | los últimos 10 días (y los que no has abierto, hasta 45 días) | el resto |
| Movimientos (el historial de cambios) | los últimos 10 días | el resto |
| Comentarios | los últimos **2 meses** | los más viejos |
| Piezas, archivos, recursos, Marca, ajustes | **todo, siempre** | nunca |

**No se borra nada.** Cada fila queda en `datos/historial/<año-mes>.json`, un archivo por mes que solo crece. En la app, donde haya algo guardado aparte aparece **“Ver los 5 comentarios anteriores”** (o los movimientos, o los avisos): se tocan y vuelven a estar todos a la vista, con su hora y su autor. El número de comentarios de cada pieza sigue contando los guardados, así que nunca parece que falte algo.

Lo que se trae del historial es **de solo mirar**: no se vuelve a escribir en el archivo de datos, para que no vuelva a engordar.

Con esto el archivo pasó de **1,05 MB a 694 KB** de una, y de ahí en adelante se mantiene solo.

## Nombrar un archivo en un comentario (también lo de Marca)

Debajo del cuadro de comentario, en cada pieza, están las miniaturas de **todo lo que se puede nombrar**: primero los archivos de la pieza —fotos, videos, audios y documentos— y después **todo lo que hay en Marca** (los logos, la música, las tipografías, el manual…), que se reconocen por la **estrella** en la esquina. Al tocar uno (o varios) el comentario queda enganchado a ese archivo, y las miniaturas aparecen dentro del comentario para que no haya dudas de cuál es.

Es la forma de decir “en esta saquemos la camioneta”, “el minuto 0:12 de esta locución” o “ponle esta música de Marca” sin tener que explicarlo ni volver a subir nada: lo de Marca **no se copia a la pieza**, el comentario solo lo apunta. Al tocar la miniatura dentro del comentario se abre a pantalla completa, con su reproductor si es audio o video; la descarga de lo de Marca sigue la misma regla de siempre (solo lo que Javi dejó libre).

En el **Feed** está el mismo elegidor: el botón de la foto, a la derecha del clip, abre y cierra la tira de miniaturas. Si solo marcas archivos y no escribes nada, igual se puede enviar.

## Mandar un archivo nuevo en el comentario

La primera miniatura es un **clip**: abre la galería, la cámara o los archivos del teléfono para sumar lo que todavía no está en la pieza —una foto, un video, **un audio**, un PDF, lo que sea—. En el **Feed** está el mismo botón, a la izquierda del casillero de escribir.

- El archivo **se sube de inmediato a los archivos de la pieza**, en la misma carpeta de proyecto que el resto, y aparece en **Entregas** como cualquier otro. No es un adjunto suelto del comentario.
- Queda **marcado solo** para el comentario que estás escribiendo. Si al final no mandas el comentario, no se pierde: sigue guardado en la pieza.
- Se le pone el nombre de la pieza si venía con uno inservible (`IMG_4821`, un número largo…), se numera como versión y las fotos grandes se achican solas, igual que cuando subes desde *Archivos*.
- Si mandas **el mismo archivo dos veces**, no se vuelve a subir: se usa el que ya estaba.
- En el Feed, antes de mandar, lo elegido se ve arriba del casillero con una **✕** para sacarlo del comentario (del archivo de la pieza no se borra).

Lo pueden usar los tres, no solo Javi: es la forma de que Flavio o Maca manden una referencia, una captura o una nota de voz sin salirse de la conversación. En modo solo lectura el botón no aparece.

## Quién vio la pieza

Hay dos lugares, los dos en letra chica:

**Arriba de la pieza**, una sola línea: la última vez que cada uno la abrió (`Flavio: aún no · Maca: 00:30`). Si alguien la vio **antes de tu último cambio**, su nombre queda en ámbar.

**Abajo a la derecha de cada comentario**, quién lo alcanzó a ver: `VISTO  Flavio: aún no · Maca: 00:30`. Se cuenta como visto si abrió la pieza después de que escribiste ese comentario. No sale quien lo escribió ni tú.

**Lo de los avisos va escondido** detrás del botón *Avisos* de esa línea de arriba, para que no ocupe espacio: ahí se ve, por persona, si **leyó** tu aviso o zumbido (con la hora) o sigue **sin abrir**, y si vio una versión anterior.

Se anota al **abrir la pieza**, al **comentar** y al **abrir los comentarios en el Feed**. No se guarda cada vez que alguien entra: solo si pasó media hora, si la pieza cambió, o **si hay comentarios que esa persona todavía no alcanzaba a ver** —de eso depende que el “Visto” de cada comentario diga la verdad—, para no llenar el historial de guardados. La ve todo el equipo, no es un registro escondido: a los tres les sirve igual para saber si lo que mandaron ya lo miraron.

En modo solo lectura (sin la clave) no se anota nada.

## Pulgar arriba o abajo

Cada comentario tiene **👍** y **👎**: sirven para decir “lo leí / de acuerdo” sin escribir. Se toca una vez para ponerlo y otra para sacarlo, y al pasar el dedo (o el mouse) sobre el número se ve quién lo puso. Están tanto en la pieza como en el feed.

A quien escribió el comentario le llega el aviso **dentro de la app** (en la campana), sin sonar el teléfono. Se puede apagar en Ajustes, en *“Pulgar en mis comentarios”*.

## La franja de arriba: una sola línea, y pegada

El título *“Cronograma de contenido”* y el *“Hola, Javi”* ocupaban una franja entera sin decir nada que no se supiera. Salieron, y en su lugar quedó el **buscador**, con los filtros (**Mías**, **Archivo**, el botón de filtros) y los botones de siempre (WhatsApp, avisos, tu foto) **en la misma línea**. Una franja menos en todas las pantallas.

- En el computador entra todo en una sola línea. En el teléfono se parte en dos: el buscador arriba y, debajo, los filtros a la izquierda y los botones a la derecha. En pantallas muy angostas el logo se esconde y el chip del archivo deja solo su número.
- En **Marca** y **Panel**, donde no hay nada que buscar, el buscador deja su lugar al **nombre de la sección**.
- La franja **queda pegada arriba al bajar** por cualquier pantalla, con una línea fina que la despega del contenido. Antes se iba con el resto de la página: lo impedía un `overflow-x:hidden` heredado en la página entera, que ahora es `overflow-x:clip` y corta igual sin romper el pegado.
- En la vista **Línea**, el mes también queda pegado, justo debajo de la franja. De paso se arregló un error viejo: esa regla del mes le caía por descuido **a los títulos de las tarjetas**, que salían con un recuadro gris detrás y con Cada Palabra En Mayúscula. Ahora los títulos se ven como los escribiste.

## Piezas: agenda y tablero en la misma pestaña

**Agenda** y **Tablero** dejaron de ser dos pestañas: ahora son una sola, **Piezas**, con un conmutador arriba para pasar de una a otra. *Agenda* ordena por fecha (atrasadas, hoy, mañana, esta semana, más adelante, sin fecha); *Tablero* ordena por estado, con las columnas que se arrastran. El buscador y los filtros sirven igual en las dos, y la app recuerda con cuál estabas.

Así la barra de abajo quedó en seis pestañas: Feed, Calendario, Piezas, Entregas, Marca y Panel.

## Calendario: mes, carta Gantt y línea

El **Calendario** también tiene su conmutador arriba, con tres maneras de mirar lo mismo. Las flechas y el botón **Hoy** mueven las tres, y la app recuerda cuál estabas usando.

| Vista | Qué muestra |
|---|---|
| **Mes** | La cuadrícula de siempre, con los puntitos de cada día y las piezas del día elegido abajo. |
| **Gantt** | Doce semanas seguidas, de corrido hacia el lado. Se arrastra con el dedo; la columna de la izquierda queda fija y una línea marca el día de hoy (se abre ahí puesta). Los fines de semana van sombreados. Arriba se elige **qué va en esa columna**. |
| **Línea** | El cronograma que baja: mes a mes, **semana a semana** y día a día, con las tarjetas completas al lado de cada fecha y cuánto falta (“hoy”, “en 8 días”, “ya pasó”). Entre una semana y la siguiente hay una **división**, que corta la línea del tiempo y dice de qué día a qué día va esa semana y cuántas piezas caen en ella; la semana en curso va marcada. Cada tarjeta lleva además el **distintivo de su campaña**, con color y nombre. Arreglada para el teléfono: el nombre de la pieza ya no se parte letra por letra cuando el estado es largo (“Estructura por aprobar”); manda el título y, si no caben los dos, el estado baja a su propia línea, y en pantallas angostas la columna de la fecha ocupa menos para que la tarjeta respire. |
| **Detalle** | La misma información de la carta Gantt pero **escrita, como una planilla**: una fila por pieza y una columna por dato. Es la que se imprime y la que se baja para Excel. |

En todas, tocar una pieza la abre. Las piezas **sin fecha** aparecen al final de Gantt y de Línea, como chips, para que no se pierdan.

### De qué campaña es cada pieza, con un color

En la vista **Línea**, debajo del título de cada pieza va un distintivo con el **color y el nombre de su campaña**, así se ve de una pasada qué bloques del cronograma son de lo mismo. Las piezas sin campaña no llevan ninguno.

El color no se guarda en ninguna parte: se reparten doce tonos bien separados entre las campañas que existen, por orden alfabético, así que **no se repiten mientras no pasen de doce** y se ven iguales en todos los teléfonos. Solo se decide el tono; la claridad la pone el tema, para que el mismo color se lea bien en claro y en oscuro. Si se crea o se renombra una campaña los colores se pueden correr, y por eso el distintivo lleva **también el nombre escrito**: el color es para reconocer de un vistazo, el nombre es el que manda.

### Pasar el cursor por un día y ver qué hay

En el computador, al dejar el cursor sobre un **día** —tanto en la cuadrícula del **Mes** como en la fila de días de la **carta Gantt**— se asoma un cuadrito con **cuántas piezas hay ese día y cuáles son**, en dos grupos:

- **Se publica**: las que salen ese mismo día, con su estado.
- **Se trabaja**: las que ya están en marcha ese día porque su barra lo cruza, con el día en que les toca salir.

Son las piezas que estén pasando los filtros del buscador, así que filtrando se mira solo lo que importa. Un día sin nada no muestra nada, y de siete piezas en adelante se resume con un *“y N más”*. En el Mes es información que los puntitos no dan: ellos solo marcan lo que se publica, el cuadrito además cuenta lo que se está trabajando, así que el total puede ser mayor que la cantidad de puntos.

**En el teléfono**, donde no hay cursor que pasar, lo mismo se consigue de dos maneras:

- En la carta Gantt, **tocando un día** se abre el mismo cuadrito; se cierra tocándolo de nuevo o tocando en cualquier otra parte.
- En el Mes, al elegir un día aparece debajo, además de las piezas que se publican, una lista **“Se trabaja”** con las que están en marcha ese día y el día en que salen. Tocando cualquiera se abre. Si ese día no se publica nada pero sí hay trabajo en curso, lo dice en vez del *“día libre”*.

## El orden del carrusel se pone a mano

En un carrusel el orden **es** el contenido: la lámina 1 va primero. Dentro de la pieza, cada archivo muestra ahora **su número** y dos flechas para moverlo.

- Ese número es **el orden en que se ve en todas partes**: el carrusel del Feed, la pieza, Entregas y el zip que se descarga. Se acabó tener que subirlas al revés.
- Mientras nadie los mueva, siguen como siempre (lo último que se subió, primero). **Al mover uno, se fija el orden de todos** y aparecen todos los archivos, no solo los ocho últimos.
- **“Ordenar por nombre”** las acomoda de una: si los archivos vienen numerados (`01-portada`, `02-…`, `10-cierre`), se usa ese número; si no, el nombre. **“Orden de subida”** deshace el orden manual.

**Al subir, se acomodan solas.** Si los nombres vienen numerados, el orden sale de ahí, no de la hora: da lo mismo que el teléfono las entregue al revés. Y lo nuevo entra **detrás** de lo que ya había, nunca de portada.

### Material de apoyo: lo que no va en el carrusel

A veces a una pieza se le suman archivos que **no son láminas**: una foto de referencia, una captura, el render que mandó el cliente. Antes se metían al carrusel como una lámina más —y como entraban en una tanda nueva, se ponían de **portada**—.

Ahora cada archivo tiene un botón **👁** para sacarlo del carrusel. Lo que se saca:

- baja al bloque **Material de apoyo**, dentro de la misma pieza;
- **no sale** en el carrusel del Feed, ni en la entrega, ni en la cuadrícula;
- sigue estando para bajarlo, nombrarlo en un comentario y en **Entregas**;
- y las láminas se vuelven a numerar solas, 1 a N.

Las fotos que se mandan **dentro de un comentario** entran directo como material de apoyo: nunca se cuelan en el carrusel.


### Detalle: la planilla para imprimir y para Excel

Las mismas doce semanas de la carta Gantt, escritas en una tabla: **fecha, se trabaja desde, campaña, pieza, estado, plataforma, formato, responsables, copy, estructura y guión de voz**. Tocando el nombre de una pieza se abre.

- **Bajar para Excel** deja un archivo `.csv` que se abre directo en **Excel, Numbers o Google Sheets**, con los acentos bien y una fila por pieza. El nombre lleva las fechas: `cronograma-2026-10-26-a-2027-01-17.csv`.
- **Imprimir / PDF** no imprime la pantalla: arma **una hoja aparte, hecha para el papel**, así que sale **exactamente igual desde el computador y desde el teléfono**, y da lo mismo si la mandas con el botón de la app o con *Compartir → Imprimir* del navegador. Tiene dos partes:
  1. **La planilla**, con los datos cortos (fecha, se trabaja desde, campaña, pieza, estado, red, formato, quién). Filas de una o dos líneas, muchas piezas por hoja.
  2. **El detalle de cada pieza**, en dos columnas corridas: copy, estructura, guión, comentarios. Así una casilla larga ya no estira toda la fila dejando media hoja en blanco — el mismo contenido pasó de 15 hojas a 7.
- **El rango de fechas y el tipo de contenido se eligen**: *Desde*, *Hasta* y un menú con todos los formatos y plataformas. También se puede sacar las piezas sin fecha. Vale para lo que se ve, para lo que se imprime y para lo que se baja. **“Volver a las 12 semanas”** deja todo como estaba, y lo elegido se recuerda en cada dispositivo.
- **Qué columnas se ven** deja prender y apagar columnas: hay dieciséis en total (prioridad, enlaces, archivos, checklist y los comentarios de la estructura, además de las de siempre). Se recuerda en cada dispositivo.
- Respeta la búsqueda y los filtros de arriba, así que se puede bajar solo una campaña, solo lo de una persona o solo lo que está en revisión.

También se llega directo desde el **Panel**, con el botón *Detalle del cronograma*.

### Qué va en el eje de la izquierda

Arriba de la carta hay un menú, **“Cada línea es”**, con cuatro maneras de leer lo mismo:

| Cada línea es | Qué se ve |
|---|---|
| **Campaña** | Una sola línea por campaña, con todas sus publicaciones puestas encima. Es la que viene puesta: se ve de un vistazo cómo avanza cada campaña en el tiempo. |
| **Estado** | Una línea por estado (Idea, Estructura por aprobar, En diseño…), para ver dónde está atascado el trabajo. |
| **Persona** | Una línea por persona, con lo que tiene encima cada una. Una pieza con dos responsables sale en las dos líneas. |
| **Pieza** | Como antes: una línea por publicación, agrupadas por campaña. |

Cuando dos piezas de la misma línea se pisan en el tiempo, se ponen **una debajo de la otra** dentro de esa línea, así que nunca se tapan. Cada barra mantiene el color de su estado, y tocarla abre la pieza. La app recuerda cuál elegiste.

### Campañas: renombrar y mover

Cuando las piezas tienen **campaña**, la carta Gantt las agrupa y cada grupo se maneja entero:

- Tocar el **nombre del grupo** abre su menú: cuántas piezas tiene, desde cuándo hasta cuándo, la lista para saltar a cualquiera, y el **nombre**. Cambiarlo ahí se lo cambia **a todas sus piezas de una vez**, sin ir una por una. También está **“quitársela a todas”**, que las deja sin campaña sin borrar nada.
- Cada pieza se **arrastra** hasta el grupo donde va y el grupo se ilumina al pasar por encima: bajando o subiendo **la barra** hasta otra línea (tiene que ser un movimiento claramente vertical, para no confundirlo con mover las fechas), y en el computador también desde **el nombre** de la pieza cuando el eje está en *Pieza*.
- En el teléfono, cada fila tiene un botón de **carpeta**: abre la lista de campañas, con *Sin campaña* y un casillero para crear una nueva ahí mismo.

Flavio y Maca ven los grupos, pero no pueden renombrarlos ni mover piezas.

### De cuándo a cuándo va una barra

Cada barra va desde que se empieza a trabajar la pieza hasta el día en que se publica.

- Dentro de la pieza hay un campo nuevo, **“se trabaja desde”**, para fijar ese comienzo.
- Si está vacío, la barra se calcula sola: una semana antes de publicar, o desde el día en que creaste la pieza si es más cerca. Esas barras salen **rayadas**, para que se note que son un cálculo y no algo que dijiste tú.

### Arrastrar la barra para cambiar las fechas

Javi puede mover las fechas en la carta misma, sin abrir la pieza, con el mouse o con el dedo:

- **Tomarla del medio y correrla** mueve las dos fechas juntas, así que el trabajo sigue durando lo mismo.
- **Tomarla del borde izquierdo** cambia solo desde cuándo se trabaja; **del borde derecho**, solo el día en que se publica. Los bordes se marcan con dos rayitas al pasar por encima, y ninguno puede pasarse del otro: lo más corto que queda una barra es un día.
- Mientras se arrastra, un cartelito va diciendo en qué fechas quedaría y cuántos días duraría. Si la sueltas donde estaba, no se guarda nada.
- Al soltarla, las dos fechas quedan **escritas**: una barra que era un cálculo deja de estar rayada, porque ahora el comienzo lo dijiste tú. El cambio de fecha se anota en el historial de la pieza y le avisa a sus responsables, igual que si lo hubieras escrito dentro.
- Soltar la barra no abre la pieza; para abrirla, tócala sin arrastrar.

Flavio y Maca ven las barras, pero no pueden arrastrarlas.


## Entregas ahora está dentro del Panel

**Entregas** salió de la barra de abajo: quedan cinco pestañas (Feed, Calendario, Piezas, Marca, Panel). Se entra desde el **Panel**, con el primer botón de arriba, que además dice cuántos proyectos, cuántos archivos y cuánto pesan. Adentro hay un **← Panel** para volver, y mientras la miras la pestaña que queda marcada abajo es *Panel*.

Es la misma vista de siempre: para Javi, los archivos agrupados por proyecto; para Flavio y Maca, las piezas terminadas como se ven publicadas.


## Las publicadas se archivan solas

Cuando una pieza está en **Publicado**, el trabajo se terminó: la app la **archiva sola**, para que lo que ya está hecho no siga estorbando en las listas de lo que falta. Vale para las que publiques de ahora en adelante y también para **las que ya tenías publicadas**.

- **Desaparece de Piezas y del Calendario** (agenda, tablero, mes, Gantt y línea). Eso es todo lo que cambia.
- **No se borra nada** ni se pierde nada: sigue entera en el **Feed** (y en su pestaña *Publicadas*), en **Entregas** con todos sus archivos, en el **Panel** y en las búsquedas del archivo.
- En **Piezas** y en **Calendario** aparece arriba un botón **Archivo** con el número de piezas archivadas: tocarlo las trae de vuelta a la vista, y tocarlo otra vez las esconde. También está como casilla dentro de **Filtros**.
- Si una pieza publicada hay que volver a tocarla, se abre y se toca **“Sacar del archivo”**: vuelve a las listas aunque siga marcada como Publicado, y se queda ahí. Si después la mueves a otro estado y la vuelves a publicar, se archiva de nuevo.

Es automático: no hay que archivar nada a mano.


## Cuando la llave de GitHub deja de servir

Las llaves de GitHub (`github_pat_…`) **vencen**, y también se pueden revocar o cambiar. Cuando pasa, GitHub contesta *“Bad credentials”* y **no se guarda ni se sube nada**, aunque la app se vea normal.

Ahora la app lo dice en claro:

- Lo detecta tanto al **subir archivos** como al guardar datos (antes solo al guardar), y lo traduce: *“tu llave de GitHub ya no sirve (venció, la revocaron o la cambiaste)”*.
- Aparece un cartel arriba. A Javi le dice qué pasó y le pone el botón **Cambiar la llave**, que abre Ajustes con el casillero listo; a Flavio y Maca les dice que le pidan una nueva a Javi.
- El archivo que no se subió queda con su botón **Reintentar** en la pieza: al pegar la llave nueva, se reintenta y se sube.
- Mientras tanto la app queda en solo lectura, para no hacer creer que algo se guardó.

**Cómo renovarla (Javi):**

1. En GitHub: *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*. Repositorio: `javimolin-rgb/cronograma`. Permisos: **Contents: Read and write** (y *Metadata: Read*, que viene solo). Vencimiento: el más largo que ofrezca, y anotar la fecha.
2. En la app: **Ajustes → tu clave larga**, pegarla y *Guardar*.
3. En el mismo Ajustes, en la entrada del equipo, volver a poner la clave simple y tocar **Cambiar**: eso vuelve a guardar la llave nueva para Flavio y Maca.
4. Ellos, la próxima vez que abran, escriben esa clave simple una vez y siguen como siempre.

## Un aparato, un aviso

Si el mismo teléfono tiene dos suscripciones vivas, el mismo aviso llega dos veces. Pasa solo: al reinstalar la app, o cuando Apple cambia el endpoint por su cuenta, el navegador entrega uno nuevo y el viejo **sigue funcionando**. A Javi le llegaba todo duplicado al iPhone por eso: tenía una del 3 de noviembre y otra del 22 de diciembre.

Está resuelto en dos lugares a propósito:

- **En la app**, cada aparato borra sus propias suscripciones viejas cuando se registra. Rápido, pero solo corre cuando *ese mismo* aparato abre la app. Si Javi trabaja en el computador, su iPhone nunca se limpia.
- **En el envío**, que es el único punto por el que pasan todos los avisos. Si dos suscripciones de la misma persona dicen ser el mismo aparato, se manda a la más nueva nomás. Esta no depende de que nadie abra nada.

Dos cuidados que no se pueden perder al tocar esto: el descarte va **después** de sacar las vencidas, para que si la más nueva se murió quede la vieja que todavía entrega; y las suscripciones **sin aparato anotado se dejan todas**, porque sin ese dato no hay forma de saber si repiten, y perder un aviso es peor que mandarlo dos veces.

**Un aparato puede estar registrado a nombre de dos personas** —pasa al probar la vista de otro en el propio teléfono— y eso no se toca solo, porque puede ser a propósito. Conviene revisarlo de vez en cuando en *Ajustes → Dispositivos*: los avisos de esa otra persona llegan a ese teléfono también.

## Trabajar de noche sin despertar a nadie

Javi trabaja tarde y no quiere molestar en horario no hábil, pero tampoco se levanta temprano para avisar a primera hora. Así que **lo que manda Javi no suena de noche**: lo que sube fuera de horario queda guardado y a la vista al tiro, y el aviso al teléfono espera hasta la mañana.

Lo que **no** cambia: el comentario y los archivos se guardan en el mismo momento, igual que siempre. No se esconde nada, no queda nada en borrador y no hay nada que se pueda perder esperando. Quien abra la app a cualquier hora lo ve. Lo único que espera es el zumbido del teléfono, que es lo que molesta a las once de la noche.

Al comentar fuera de horario la app lo dice en pantalla: *“Comentario guardado y a la vista · el aviso al celular suena mañana a las 8:00”*.

### El interruptor “Programar avisos”

A veces es solo un comentario y no importa que suene fuera de horario. Para eso Javi tiene el interruptor **Programar avisos**, al pie de donde se comenta (en la pieza y en el Feed), en *Avisar para revisar*, en *Avisar al equipo* y en *Ajustes*:

- **prendido** (como viene): lo que mande fuera de horario suena a la mañana siguiente;
- **apagado**: suena al tiro, a la hora que sea.

Queda como se deje hasta que se vuelva a tocar, y vale para el teléfono y el computador a la vez. Debajo dice siempre qué va a pasar con lo que se mande en ese momento.

Cada aviso se lleva anotado cómo estaba el interruptor **al mandarlo** (`espera`). Por eso apagarlo a las once de la noche para un comentario no suelta de golpe lo que ya estaba programado para la mañana.

**Es solo para Javi.** Lo que suben, escriben o editan **Flavio y Maca se avisa de inmediato, a cualquier hora**, y ellos no ven el interruptor. De quiénes son los avisos que esperan lo dice `DE`, en `config.js`. Los avisos automáticos (una pieza que no salió, el espacio del repositorio) no son de nadie y siguen respetando el horario.

**De lo de Javi, tres cosas suenan igual a cualquier hora aunque esté prendido:**

- el **zumbido** (el rayo ⚡), que para eso existe: es el “esto no puede esperar”;
- lo que uno se manda **a sí mismo**, como la prueba de notificaciones;
- cualquier aviso que lleve **más de 36 horas** esperando. Es la válvula de seguridad: más vale que llegue tarde a que no llegue nunca.

La franja se cambia en `config.js`, en `AVISOS`:

```js
  AVISOS: {
    DE: ["javi"],        // de quiénes son los avisos que esperan; los demás, al tiro
    DESDE: 8,            // antes de esta hora no suena
    HASTA: "19:30",      // desde esta hora ya no suena
    FINDE: true          // en false, el sábado y el domingo tampoco suenan
  },
```

Se puede poner la hora entera (`8`) o con minutos (`"19:30"`). A las 19:29 suena; a las 19:30 ya no.

La hora se mira **en Chile**, no en la del servidor, y con el huso horario de verdad: Chile cambia de hora dos veces al año y restar tres horas fijas haría que en invierno el silencio terminara a las 7. Si se pone `{ DESDE: 0, HASTA: 24 }` suena todo a toda hora. Y si el bloque se borra o queda mal escrito, **suena**: callarse por no saber la hora sería el mismo modo de falla que el aviso de Navidad que llegó 16 horas tarde.

### Quién lo suelta en la mañana

Dos cosas, y conviene saber cuál es cuál.

**La que funciona siempre: el primer guardado de la mañana.** Cada guardado de la app dispara el flujo de avisos, así que en cuanto el primero del equipo abre y toca algo, salen todos los avisos de la noche de una vez.

**La de respaldo: el flujo “Avisos de anoche, a primera hora”** (`manana.yml`), para los días en que nadie guarda nada temprano. Es el mismo flujo de avisos llamado de nuevo, así que no hay dos copias del código que se puedan desincronizar, y comparte su fila: nunca manda a la vez que un guardado, que es lo que haría llegar la notificación dos veces.

Ese respaldo pide **varios horarios al día** y además **sabe esperar**, y las dos cosas son por lo mismo: el programador de GitHub en este repositorio no entrega a la hora, y falla de dos maneras distintas.

- Los cron **diarios** salen todos los días sin fallar, pero **tarde**: entre 6 y 11 horas (medido sobre dos semanas del respaldo nocturno, que pide las 08:17 UTC).
- Los cron **por hora** casi nunca salen, pero cuando salen son **puntuales**: de unas once ranuras seguidas del rescate salió una sola, y llegó tres minutos tarde.

O sea que pedir una sola pasada a las 8 no sirve: o no llega, o llega a mediodía.

**Primera parte: se pide de las dos maneras.**

| Se pide a las (UTC) | Para qué |
|---|---|
| 10:07 a 14:07, una por hora | De 7 a 11 de la mañana en Chile. Son las que corresponden si anda puntual. Cinco intentos en vez de uno, porque la mayoría se pierde. |
| 02:07 y 04:07 | Pedidas de madrugada a propósito, para que el retraso de 6 a 11 horas las deje cayendo entre las 5 y el mediodía de Chile. |

**Segunda parte: la pasada que cae antes de las 8 ya no se pierde.** Antes no hacía nada y había que rezar por la siguiente, que podía no llegar nunca. Ahora se queda esperando y manda **en el minuto exacto**: si cae a las 6:07, espera una hora y 53 minutos y manda a las 8:00. Espera hasta tres horas; más que eso se va, porque dejar una máquina dormida medio día no corresponde.

Entre las dos cosas, **cualquier pasada que caiga entre las 5 de la mañana y las 7 y media de la tarde hace el trabajo**, y las que caen entre las 5 y las 8 lo hacen a las 8 en punto.

Correr de más no cuesta: una pasada sin nada que mandar dura unos diez segundos y el repositorio es público, así que los minutos de Actions son gratis.

**Y un flujo programado recién creado tarda en quedar registrado:** este se subió el 29 de diciembre a las 02:23 UTC y ese día no disparó ninguna de sus ranuras.

**Lo que esto todavía no puede prometer:** que GitHub dispare. Si algún día no dispara ninguna ranura y nadie del equipo guarda nada, los avisos siguen esperando. Para que sea exacto al minuto y sin depender de GitHub haría falta un despertador de afuera —un servicio de cron gratis llamando a la API— y eso pide crear una cuenta y guardar una llave ahí.

Lo que **sí** está garantizado, pase lo que pase con los horarios, es que lo programado no suena de noche.

### Las cuatro capas, de la más rápida a la más segura

Ningún disparador de GitHub es confiable por sí solo en este repositorio, así que hay cuatro, y basta con que funcione uno:

| | Quién lo suelta | Cuándo | Qué tan seguro |
|---|---|---|---|
| 1 | El primer guardado de la mañana | Apenas alguien del equipo toca algo | Siempre que alguien trabaje |
| 2 | `manana.yml`, apuntando a las 8 | A las 8:00 en punto, esperando si hace falta | Depende de que GitHub dispare |
| 3 | `historial.yml`, el respaldo nocturno | A media mañana o al mediodía | **Dispara todos los días sin fallar** |
| 4 | El despertador de afuera | A las 8:00 clavadas | Seguro, pero hay que montarlo (abajo) |

La tercera es la que convierte esto en «nunca se pierde». Es el único cron del repositorio que lleva más de dos semanas sin saltarse un día. Llega tarde —entre 6 y 11 horas, o sea a media mañana— pero llega. Que un aviso salga al mediodía es peor que a las 8; que no salga nunca, como el 29 de diciembre, es inaceptable. Esa capa cierra ese agujero.

**Un detalle que costó caro descubrir:** GitHub **no deja que un flujo dispare a otro** con un commit suyo. El rescate guardaba su aviso a propósito sin `[skip ci]`, creyendo que eso despertaría al envío; no lo despertaba, y el aviso se quedaba esperando a que alguien del equipo guardara algo. Se comprobó el 29 de diciembre: el commit `cd5dc7b` del bot no disparó ningún flujo, y el guardado humano siguiente sí. Por eso ahora todos los flujos **llaman al de avisos derechamente**, como un trabajo más, en vez de confiar en el guardado.

### El despertador de afuera (si GitHub sigue sin disparar)

Todo lo de arriba depende de que GitHub dispare, y eso no está en nuestras manos. Si sigue fallando, la salida es un **despertador externo**: un servicio de cron gratis que a las 8 de la mañana le dice a GitHub «corre esto». Es exacto al minuto y no depende del programador de ellos.

**Lo que hay en el repositorio ya está listo.** El flujo `manana.yml` acepta que lo llamen de afuera (`workflow_dispatch`), así que no hay nada más que programar acá. Faltan dos cosas que solo puede hacer Javi, porque son cuentas suyas.

**Paso 1 — crear la llave.** En GitHub: *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*.

- **Repository access:** *Only select repositories* → `javimolin-rgb/cronograma`. Solo este.
- **Permissions → Repository permissions → Actions:** *Read and write*. **Nada más.** Con eso la llave puede correr flujos y nada más: no puede cambiar el código ni los datos ni leer los secretos. Si algún día se filtra, lo peor que alguien podría hacer es mandar los avisos antes de tiempo.
- **Expiration:** la que quieras, pero anótala: cuando venza hay que repetir el paso 1 y pegarla de nuevo.

**Paso 2 — poner la alarma.** En [cron-job.org](https://cron-job.org) (gratis, no pide tarjeta), *Create cronjob*:

| Campo | Valor |
|---|---|
| URL | `https://api.github.com/repos/javimolin-rgb/cronograma/actions/workflows/manana.yml/dispatches` |
| Method | `POST` |
| Schedule | Todos los días a las **08:00**, con la zona horaria en **Santiago** |
| Request body | `{"ref":"main"}` |

Y en *Headers*, estas cuatro:

```
Accept: application/vnd.github+json
Authorization: Bearer AQUÍ_VA_LA_LLAVE
X-GitHub-Api-Version: 2022-11-28
Content-Type: application/json
```

Si el servicio deja elegir zona horaria, poner Santiago y olvidarse del cambio de hora. Si solo acepta UTC, poner **11:00** y listo igual: en invierno eso cae a las 7 de la mañana en Chile y el flujo se queda esperando hasta las 8 solo.

**Para probarla antes de confiar en ella**, desde el Mac:

```bash
curl -i -X POST -H "Accept: application/vnd.github+json" -H "Authorization: Bearer AQUÍ_VA_LA_LLAVE" -H "X-GitHub-Api-Version: 2022-11-28" https://api.github.com/repos/javimolin-rgb/cronograma/actions/workflows/manana.yml/dispatches -d '{"ref":"main"}'
```

Tiene que contestar `HTTP/2 204` y nada más: el 204 es la respuesta buena, quiere decir «recibido». A los pocos segundos aparece la corrida en la pestaña *Actions* del repositorio. Si contesta `401` la llave está mala, y si contesta `403` le falta el permiso de Actions.

**Cómo saber que sigue funcionando:** en *Actions → Avisos de anoche, a primera hora* tiene que haber una corrida `workflow_dispatch` cada mañana. Si un día no está, venció la llave.

Llamar de más no rompe nada: si el despertador suena a deshora, el flujo mira el reloj y no manda, y dos llamadas seguidas no mandan el aviso dos veces porque comparten fila y queda anotado lo que ya salió.

**Sin crear ninguna cuenta**, la otra opción es una automatización del iPhone: *Atajos → Automatización → Hora del día, 8:00, todos los días → Obtener contenido de URL*, con la misma dirección, `POST`, los mismos encabezados y el mismo cuerpo. Funciona igual de bien, pero solo si ese teléfono está encendido y con señal.



## Zumbido: el aviso urgente de una pieza

Para cuando hace falta de verdad y no se puede esperar. Dentro de una pieza, arriba a la derecha, está el **rayo ⚡**.

- Se elige **a quién** (Flavio, Maca o los dos) y **qué decir**: hay cinco frases listas —*“está esperando tu respuesta”*, *“está esperando tu aprobación para poder publicar”*, *“necesita que revises esto hoy”*, *“te está esperando para poder seguir”*, *“necesita esto con urgencia”*— o se escribe cualquier otra cosa.
- Abajo se ve **tal cual le va a llegar** al celular antes de mandarlo.
- Llega como una notificación **aparte de las demás**: no se junta con los otros avisos de esa pieza, vibra distinto y **se queda en la pantalla** hasta que la tocan. Llega aunque tengan apagados los avisos de esa pieza.
- En la campana de la app queda marcada con un **⚡** y una raya al costado.
- **No cambia ni guarda nada** de la pieza: solo manda el aviso y lo anota en el historial.

Lo puede mandar cualquiera que tenga la clave de escritura, no solo Javi. Como suena por encima de todo, conviene dejarlo para cuando de verdad hace falta.


## Avisar al equipo sin subir ni cambiar nada

Para decir cosas como *“las publicaciones de noviembre ya están todas subidas”*, Javi tiene **Avisar al equipo**: en **+ → Avisar al equipo**, y también en el botón **Avisar** de la campana.

- Se elige **a quién** (Flavio, Maca o los dos) y se escribe el mensaje. Debajo de los nombres dice si a cada uno le va a llegar **al celular** o solo a la campana de la app.
- Opcionalmente se puede colgar de **una pieza**: entonces, al tocar el aviso, se abre esa pieza. Si no, es un aviso general y no abre nada.
- El aviso **llega igual aunque tengan apagados los avisos de las piezas**, como las menciones.
- No toca ninguna pieza: no cambia estados, ni fechas, ni archivos.

## Estado “Estructura por aprobar”

Entre **Idea** y **En diseño** hay un paso más: **Estructura por aprobar**. Es para las piezas donde ya está la estructura o la base, pero no vale la pena ponerse a diseñar hasta que la aprueben.

- En el feed, el botón de aprobar cambia a **“Aprobar la estructura”**, y al tocarlo la pieza pasa a **En diseño** (no a *Aprobado*: lo que se aprobó fue la estructura, el diseño viene después).
- Si lleva tres días o más esperando, se marca como **estancada**, igual que las demás etapas de trabajo.

## Los colores de los estados

Los nueve estados tienen ahora **un color por familia de tono**, elegidos para que se distingan de verdad —el morado y el gris de antes se parecían demasiado—:

| Estado | Color |
|---|---|
| Idea | gris pizarra |
| Estructura por aprobar | morado |
| En diseño | azul |
| En revisión | ámbar |
| Cambios | rojo |
| Esperando aprobación | magenta |
| Aprobado | verde |
| Programado | celeste |
| Publicado | verde oscuro |

**Esperando aprobación** es el estado que va entre *Cambios* y *Aprobado*: ya hiciste lo que te pidieron y la pieza queda esperando el visto bueno. Cuenta como “Por revisar” en el Feed, suma en *Esperando respuesta* del Panel y, si pasan tres días sin moverse, aparece en *Estancadas*. Cuando mandas el aviso de “Avisar para revisar” desde una pieza que estaba en *Cambios*, la casilla ya ofrece pasarla a *Esperando aprobación* en vez de a *En revisión*.

No es a ojo: la paleta está medida con el validador de color (distancia ΔE de OKLab). Entre **todos** los pares hay ≥ 15 de diferencia a vista normal —antes el peor par, morado contra azul, tenía 5,5— y ≥ 7 simulando daltonismo, con todos los tonos dentro de la claridad que se ve bien tanto en modo claro como en oscuro. Donde el color va solo (los puntitos del calendario) siempre está además el nombre del estado al abrir el día.

## Importar un documento de publicaciones

En **+ → Importar un documento** entra un `.md` o `.txt` con varias publicaciones adentro —de los que traen guion, idea, copy y voz en off— y la app **separa sola las publicaciones del contexto**.

- Cuenta como publicación la sección que trae **copy**, o una **tabla con voz en off**, o un título numerado con su línea de formato (*“Reel · POV · 18 s”*).
- Todo lo demás —lo que ya está en el feed, las tendencias, la tabla “de un vistazo”, los datos por confirmar, las fuentes— queda marcado como **contexto** y no se importa, aunque puedes marcarlo si en algún caso sí lo quieres.
- La tabla de resumen del documento (la de fechas) le pone a cada pieza su **fecha** y su **formato**; el resto sale de su propia sección.

Antes de crear nada aparece la pantalla de **revisar**: cada publicación con su fecha, su formato y qué se encontró (guión de N filas, copy, enlaces), con su casilla para dejarla fuera. Abajo se elige la **campaña** —así quedan agrupadas en la carta Gantt— y con qué **estado** entran.

De cada publicación se guarda:

| En el documento | Dónde queda |
|---|---|
| Caption + hashtags | El **copy** de la pieza |
| Tabla de tiempo · imagen · texto en pantalla · voz en off | El **guión**, como tabla |
| Idea, imagen, láminas, fuente | Las **notas internas** |
| Enlaces de la fuente | Los **enlaces** de la pieza |
| Fecha sugerida y formato | La **fecha** y el **formato** |

Si vuelves a importar el mismo documento, las que ya existen aparecen marcadas como repetidas y desmarcadas, así que no se duplican.

## Estructura y guión de voz en off

Lo que antes era “el guión con una tabla adentro” ahora son **dos bloques que son la misma cosa vista de dos maneras**:

- **Estructura**: la tabla. Cada fila es un momento del contenido (tiempo, imagen, texto en pantalla, voz…). Se pega desde Word, Google Docs, Sheets, Notion o Claude y se guarda como tabla de verdad.
- **Guión / voz en off**: solo el texto que se dice, seguido y limpio, **listo para copiar y pegar en el generador de voz con IA**. Tiene su botón *Copiar para la voz IA* (también en el Feed, sin abrir la pieza).

**Se actualizan solos, en los dos sentidos.** Una columna de la tabla es la de la voz —la app la reconoce por su nombre (*Voz*, *Voz en off*, *locución*…) y queda marcada en celeste—, y esa columna es la que arma el guión: **una fila, un párrafo, siempre**. Si escribes en el guión, el texto vuelve a la tabla fila por fila. Si la app eligió mal la columna, se cambia en **“Columna de la voz en off”**, debajo de la tabla.

**La raya.** Una fila sin voz (la portada, el cierre con el logo) aparece en el guión como una **raya `—`**. Está para que las filas no se corran de lugar al volver a la tabla: si la borras, el párrafo siguiente se sube de fila. Al tocar **Copiar para la voz IA** las rayas **no se copian**: al generador de voz llega solo lo que se dice.

Todas las piezas que ya existían quedaron puestas al día: su tabla con identificador por fila (para poder comentarla), su columna de voz elegida y su guión armado.

### Imágenes dentro de las casillas

Como en la planilla de Excel que manda Flavio: **cada casilla de la Estructura puede llevar imágenes**, no solo texto. Al tocar una casilla aparece abajo a la derecha un botón de imagen; se abre el elegidor y desde ahí se puede:

- **elegir una imagen o un video que ya está en la pieza** (las láminas del carrusel, un render, una referencia que mandaron por comentario), o
- **subir una nueva**, que queda guardada como **material de apoyo** del proyecto: se ve en la tabla, pero no entra en el carrusel ni en lo que se publica.
- Con la casilla elegida también se puede **pegar** una imagen del portapapeles (⌘V / Ctrl+V).

Las miniaturas se ven dentro de la casilla —también en el **Feed**, para Flavio y Maca— y al tocarlas se abren en grande, pasando de una a otra. La imagen **vive una sola vez**, en los archivos de la pieza: la casilla solo apunta a ella, así que no se duplica el peso ni se pierde si se mueve la fila.

### Comentar una fila sin editarla

Cada fila de la Estructura tiene un botón de **globito 💬**: deja un comentario *sobre* esa fila **sin tocar lo que dice**. Sirve para “acá iría un plano más cerrado” sin tener que reescribir la celda.

- Los comentarios se ven **debajo de la tabla**, cada uno con su fila (“Fila 1 · 0–3 s”), quién lo escribió y cuándo.
- Se guardan con la pieza, salen en el **Feed** junto a la estructura y en la columna *Comentarios de la estructura* del Detalle.
- Los borra quien los escribió (y Javi). Si se quita la fila, se van con ella.


## Editar una pieza: lo justo a la vista

La ventana de **editar pieza** está ordenada para que se vea poco y se encuentre todo.

- Arriba, en una línea: **Estado** (menú) y a quién **etiquetar** (los avatares).
- Debajo, la fecha; el botón **“se trabaja desde…”** solo abre su casilla cuando lo necesitas.
- En una sola fila y como menús: **Plataforma · Formato · Prioridad**. Si una pieza va a más de una plataforma, se elige **Varias…** y recién ahí aparecen los chips.
- Después el **copy** y los **archivos**, que es lo que de verdad se usa todos los días.
- Lo demás —**guión / voz en off, interactivo, de Marca, enlaces, checklist, campaña y notas internas**— vive plegado en una línea cada uno. Si tienen algo adentro se abren solos y llevan un punto verde; si no, son una línea delgada con un **+**. Tocarlos los abre y los cierra.

### Guión / voz en off

Donde antes estaban los *hashtags* ahora está el **guión / voz en off**, porque los hashtags van dentro del copy. Se guarda con sus versiones anteriores (*“cómo decía antes”*), avisa al equipo cuando cambia —igual que el copy— y el buscador lo encuentra. Flavio y Maca lo ven en el feed y en Entregas, plegado bajo *“Guión / voz en off”*.

**El guión puede ser una tabla.** Si lo escribes en una tabla —momento · en pantalla · voz— cópiala y **pégala dentro del guión**: llega entera, con sus columnas, y se sigue viendo como tabla. Funciona pegando desde Word, Google Docs, Sheets, Notion o Claude (tabla de verdad), desde una planilla (columnas separadas por tabulaciones) y desde texto en Markdown (`| … | … |`). Si lo que pegas no es una tabla, se pega como texto normal, como siempre.

- Cada casilla se corrige ahí mismo y crece sola con lo que escribes.
- **+ Fila** y **+ Columna** para agregar; la **×** de cada fila la quita (pregunta antes si tenía algo).
- **Copiar la tabla** la deja lista para pegar de vuelta en Word, Docs o Sheets.
- **Quitar la tabla** la saca sin tocar el texto de abajo, que sirve para notas sueltas (“música: algo tranquilo, piano”).
- Flavio y Maca la ven, pero no la editan. En el teléfono se desliza hacia el lado para ver todas las columnas.

## Ajustes del equipo: encender y apagar funciones desde la app

Dentro de **Ajustes → Equipo** hay un panel, **Ajustes del equipo**, que solo ve Javi. Sirve para decidir **quién puede hacer qué**, sin tener que pedir un cambio de código.

Los **permisos** se reparten en tres: *Todo el equipo*, *Solo yo* (quien administre el cronograma; hoy, Javi) y *Nadie*, que lo apaga incluso para él.

| Permiso | De qué se trata |
|---|---|
| **Compartir con enlace** | Sacar el enlace de una pieza, un archivo o una carpeta de Marca y mandarlo por fuera. |
| **Zumbido** | Mandar el aviso urgente desde una pieza. |
| **Importar mensajes de WhatsApp** | Volcar conversaciones al cronograma. |

Y aparte está **Archivar sola una pieza publicada**, que no es un permiso sino una manera de comportarse la app, así que va encendida o apagada para todos: con ella encendida, al pasar a Publicado la pieza sale de las listas y queda en el archivo; apagada, se queda a la vista.

No es un ajuste del teléfono: **viaja en los datos compartidos**, así que lo que Javi elija le llega a Flavio y a Maca en cuanto abran la app. Debajo de cada uno se lee en una línea qué significa el nivel elegido, y el panel muestra quién hizo el último cambio y cuándo. En solo lectura se ve pero no se puede tocar.

Cada permiso arranca **como estaba antes de que existiera el panel**: compartir e importar en *Solo yo*, zumbido en *Todo el equipo*. Ahora mismo **Compartir con enlace está en *Nadie***: la idea es que lo que se sube se revise dentro del cronograma y no de a enlaces sueltos por fuera. Se cambia desde el mismo panel, en un toque.

## Compartir con enlace directo (solo Javi)

En cada pieza —desde el botón de compartir del editor, del feed o de la vista de resultado— se abre la lista de lo que se puede mandar:

| Qué | Para qué sirve |
|---|---|
| **La pieza** | Abre el cronograma en esa pieza. Para Flavio y Maca. |
| **El texto** | Copia el copy completo, listo para pegar. |
| **Cada archivo** | Enlace directo al archivo: lo abre cualquiera, sin entrar al cronograma ni tener la clave. |
| **El interactivo** | El enlace de la página interactiva, que se abre sola. |
| **Lo que usa de Marca** | El logo o la pista que la pieza tiene mencionados. |

Al tocar compartir —una pieza, un archivo, una carpeta de Marca— se abre un cartel con el enlace a la vista y tres opciones: **Copiar enlace** (para pegarlo donde quieras), **Compartir…** (el menú del teléfono: WhatsApp, correo, mensajes, notas) y **Abrir**, para ver qué va a ver quien lo reciba. Los archivos sueltos y los de Marca también se comparten desde su propia ficha.

También se comparte **una carpeta entera de Marca**: su enlace abre el cronograma justo en esa carpeta, con todo lo que tenga dentro.

Para alguien de fuera del equipo conviene mandar el **enlace del archivo**, no el de la pieza: va directo a lo que quieres mostrar.

## Para publicar: la pieza lista en una pantalla (solo Javi)

Cuando llega el día de publicar, no hace falta andar juntando cosas: dentro de la pieza, debajo de los archivos, está el botón **“Para publicar: bajar los archivos y copiar el texto”**. También está en el **Feed** (el ícono de bajar, al lado del de compartir) y en **Entregas**, en cada pieza.

Se abre una pantalla con todo lo que se necesita para ir a Instagram y publicar:

- **El texto listo para pegar**: el copy con los hashtags debajo, con su cuenta de caracteres y de hashtags. **Copiar todo**, **Solo el copy** o **Solo los hashtags**, según cómo prefieras pegarlo.
- **Las láminas finales, en su orden**, numeradas `01`, `02`, `03`… Son las últimas versiones de cada archivo y respetan el orden que les pusiste a mano. Tocando la miniatura se ven en grande.
- **Las fotos salen en PNG.** Al subirlas, el cronograma las guarda en WebP porque pesa la mitad, pero **Instagram no acepta WebP**: al exportar se vuelven a escribir en PNG (el mismo contenido en otro formato, sin volver a comprimir, así que no pierden nada más). Lo que ya es JPG o PNG sale tal cual, y los videos no se tocan.
- **En el celular, el botón principal es Guardar en la galería**: deja las fotos o el video en **Fotos**, que es de donde sube Instagram. Cada lámina tiene además su propio botón **Galería**, para guardarlas de a una.
- **En el computador, el botón principal es Descargar todo**, una descarga normal: el `.zip` con todas numeradas y, adentro, el texto en **texto.txt** (si es un archivo solo, baja el archivo tal cual). Cada lámina tiene su **Bajar**. Compartir queda al lado, en chico: el ícono de la esquina abajo a la izquierda y, en cada lámina, el iconito de compartir. Eso abre el menú del computador —AirDrop, Mensajes, Agregar a Fotos—, que sirve para pasarlas al teléfono, no para dejarlas en el disco.

### Por qué “Guardar en la galería” y no “Descargar”

En el iPhone, lo que se baja desde Safari cae en **Archivos**, e Instagram sube desde **Fotos**: por eso no basta con descargar. El botón abre el menú de compartir del teléfono, donde eliges **Guardar imagen** (o *Guardar 3 imágenes*, *Guardar video*…) y quedan en el carrete. En ese mismo menú aparece Instagram, así que también se puede mandar directo sin pasar por la galería.

Los archivos se van preparando apenas se abre la pantalla —mientras tanto el botón dice *Preparando la galería…*—, porque si se piden después de tocarlo, iOS no deja abrir el menú.

En el **computador** no hay carrete, así que ahí manda la descarga: el botón grande es **Descargar todo** y compartir queda como ícono al lado. El Mac también sabe abrir ese menú (AirDrop, Mensajes, Agregar a Fotos), pero ninguna de esas opciones deja el archivo en el computador, que es lo que se quiere cuando se baja desde ahí. Si el navegador no sabe compartir (Chrome en Windows o Linux), simplemente no aparece el ícono.
- **Avisa si algo no cuadra**: el texto pasado de 2.200 caracteres, más de 30 hashtags o más de 20 láminas, que es lo que acepta Instagram.

Lo que **no** se lleva: el **material de apoyo** (referencias, capturas) y los archivos que no son foto ni video (un PDF, un .psd). Los nombra para que sepas que quedaron fuera, pero no se cuelan en lo que se publica.

Si entras desde la pieza, arriba a la izquierda queda la flecha **volver**: regresas a la pieza con lo que estabas escribiendo intacto, aunque no lo hayas guardado.

## Copiar el copy de una pieza

Junto a *Copy / texto* hay dos atajos: **Copiar**, que se lleva el copy entero listo para pegar en Instagram (te dice cuántos caracteres), y **Seleccionar todo**, para reemplazarlo de una sin pelear con el dedo.

En la vista de resultado, cada entrega tiene **Copiar texto**: así Flavio o Maca se llevan el texto sin tener que abrir la pieza ni seleccionar a mano.

## Avisar de un cambio de copy

Igual que al subir archivos: apenas cambias el **copy**, el **título** o el **guión** de una pieza ya guardada, aparece la barra *“Cambiaste el texto de la pieza. ¿Les avisas para que lo revisen?”* con el botón **Avisar**.

Ese aviso guarda la pieza, puede pasarla a *En revisión* (o a *Esperando aprobación*, si venía de *Cambios*) y manda una notificación directa —al celular y a la campana— que dice qué cambió: “cambió el copy en «Pilotes» para revisar”, o “subió 2 archivos y cambió el copy…” si hiciste las dos cosas. Llega aunque tengan apagados los avisos de “editan contenido”. Las notas internas no cuentan: son tuyas.

## Versiones del copy y los textos

Cada vez que se guarda una pieza, lo que decían antes el **título**, el **copy**, el **guión** y las **notas internas** queda guardado. Debajo de cada uno aparece **“Cómo decía antes (N)”**: al tocarlo se despliegan las versiones anteriores, con la fecha hasta la que estuvieron y quién las cambió, y cada una trae **“Volver a este”** para recuperarla en el editor (después hay que guardar la pieza, como siempre).

Se guardan las últimas 40 versiones de la pieza y solo ocupan texto, así que no pesan nada. Sirve para cuando el cliente pide volver al copy de antes, o para comparar dos redacciones sin tener que acordarse.

## Corregir un comentario

Debajo de cada comentario propio está **Editar**: se corrige el texto y se guarda. En el feed, el mismo *Editar* abre la pieza con ese comentario listo para arreglar.

El comentario corregido queda marcado como **corregido**, y con **“Cómo decía antes”** cualquiera del equipo puede ver las versiones anteriores, con la fecha y quién las cambió (se guardan las últimas 20). Nada se pierde ni se reescribe a escondidas.

Cada uno corrige **solo lo suyo**: los comentarios de Flavio los edita Flavio, los de Maca los edita Maca. Nadie puede reescribir lo que escribió otro, ni siquiera quien administra.

## Tareas sin fecha límite

En cada pieza, debajo de *Cuándo se publica*, está el botón **Sin fecha límite**: al tocarlo se borra la fecha y la hora, y la pieza queda como pendiente sin vencimiento. Sirve para lo que hay que hacer pero no tiene día: pendientes, ideas, encargos.

Las piezas sin fecha aparecen en **Agenda**, agrupadas al final bajo *Sin fecha*, y en el **Tablero** según su estado (en el calendario no, porque no tienen día). No generan avisos de vencimiento. Para ponerle fecha después, se toca el mismo botón y vuelve a aparecer el día de hoy.

## Archivos pesados

Las fotos se achican solas antes de subirse (y si siguen pesando mucho, se achican otro poco). Los audios y los documentos se suben tal cual, sin tocarlos.

**El tope de un archivo son 95 MB**, que es lo que aguanta GitHub (bloquea sobre 100 MiB). Lo que pasa de 20 MB no se manda por la vía de siempre, sino por la **vía de git** —el archivo, el árbol, el commit—, que es la que GitHub documenta hasta 100 MB. Además el archivo se convierte **por trozos**: un video de 86 MB nunca queda entero en la memoria del teléfono convertido a texto, que es lo que lo hacía fallar.

**Todos los videos se achican, y la copia se revisa antes de usarla.** Si al achicarlo se gana espacio de verdad (más de un 20%), se **vuelve a grabar más liviano en el mismo teléfono**, sin que se escuche y conservando el audio. Tarda lo que dura el video y se ve el avance. Solo se deja tal cual lo que ya viene liviano (bajo 4 MB, o bien exportado).

**Si el aparato no da el ancho, se baja de escalón en vez de rendirse.** Son tres:

| | Tamaño | Cuadros por segundo | Bits |
|---|---|---|---|
| 1 | 1080 de lado corto | 20 | 3,5 Mbps |
| 2 | 720 | 20 | 2,2 Mbps |
| 3 | 540 | 15 | 1,4 Mbps |

**Antes de grabar se hace una pasada en vacío.** El primer segundo salía a tirones porque al empezar a grabar el aparato recién estaba despertando el decodificador: en el reel de Casa Manío quedaron **0,7 s congelados entre el 0,33 y el 1,04**. Ahora el video corre **tres segundos sin grabar**, se vuelve al principio, **espera otro poco quieto** —volver atrás vacía lo que el aparato tenía listo— y recién ahí empieza la grabación, ya en caliente. Con la primera versión (un segundo de calentamiento) el tirón del arranque bajó de 0,7 s a 0,22 s; con esta no debería quedar nada.

Y solo se dibujan los fotogramas que corresponden al escalón, con un turno de reloj fijo: de un original de 30 por segundo a un escalón de 20 salen 20 justos, no 15 por saltarse uno sí y uno no.

Se parte por el primero. Si la copia sale mal, se prueba el siguiente: menos cuadros y menos tamaño es muchísimo menos trabajo, y suele ser la diferencia entre una copia entera y una pegada. Además **solo se dibujan los fotogramas que se van a grabar** —dibujar un 4K sesenta veces por segundo para grabarlo a veinte es justamente lo que hace que el teléfono se quede atrás—. Vale más una copia de 540 que un original de 86 MB ocupando el repositorio para siempre; el original entero queda como último recurso, y la app avisa cuánto va a ocupar.

### La copia se revisa siempre: o quedó fiel, o no se usa

Esa regrabación se hace **en vivo** (se reproduce el video y se captura lo que se alcanza a ver), así que lo que al aparato le cueste dibujar simplemente no queda. Por eso, antes de subir nada, la app compara la copia con el original y mira tres cosas:

- **que dure lo mismo** (se acepta hasta medio segundo de diferencia);
- **que no se haya congelado** en ninguna parte: se anota a qué momento del video corresponde cada fotograma y un salto de varios cuadros seguidos es imagen que no quedó;
- **que no se corte al empezar**: se reproducen los dos primeros segundos de la copia ya terminada y se mira a qué momento corresponde cada fotograma que sale. Es la única revisión que mira **lo que quedó grabado** y no lo que se alcanzó a dibujar, que no siempre es lo mismo. Un salto de más de 0,25 s ahí y la copia se descarta;
- **que no se haya ido quedando atrás**: si el aparato no alcanza a ir al ritmo del video, la grabación (que corre con el reloj de la pared) se atrasa y la copia sale **más larga** que el original — eso es lo que se ve “pegado”. Se mide mientras graba y, apenas se nota, **se corta ahí mismo** en vez de hacer esperar todo el video para nada.

**Perder fotogramas no tumba la copia.** Un video con menos cuadros se ve menos fluido, pero se ve entero y en su tiempo, y eso sirve; lo que no sirve es que quede cortado o pegado. Cuando queda por debajo de 22 cuadros por segundo, la app lo dice al terminar.

Si la copia no pasa la revisión **no se sube**: se prueba el escalón siguiente y, si ninguno sirve, se sube el original entero (cabe, con el tope en 95 MB) diciendo cuánto ocupa, o se avisa en rojo con el motivo exacto. Nunca queda guardado un video cortado.

### De 24 a 40 y de 40 a 95 MB: por qué

El 19 de noviembre, Maca avisó que un reel “entre el segundo 1 y 3 se corta”. No era el video de Javi: era la app. Con el tope anterior, ese reel se pasaba y se volvía a grabar aquí dentro — y esa regrabación **se hace en vivo**, reproduciendo el video y capturando lo que se alcanza a ver. Todo lo que al navegador le cueste queda grabado tal cual.

Midiendo el archivo que había quedado guardado: **1,77 segundos congelados a partir del segundo 0,87**, 559 fotogramas donde debían ir 944 (17,8 por segundo en vez de 30) y **608×1080 en vez de 1080×1920** —porque la medida se tomaba del lado largo en vez del corto—. Los otros reels de esa semana tenían lo mismo en menor grado.

Lo que cambió:

- el tope subió a **40 MB**, y ahora solo se comprime lo que de verdad no entra (antes bastaba con pasar de 6 MB y ~4,5 Mbps, que es un 1080p normal);
- cuando hay que comprimir, la grabación **empieza recién con el primer fotograma dibujado**, y si el video se atasca **se pausa la grabación** y sigue cuando vuelve: el atasco ya no queda congelado dentro del archivo;
- el tamaño se calcula por el **lado corto**, así un vertical de 1080×1920 ya no queda en la mitad;
- al terminar, **la copia se revisa entera** y, si no quedó fiel, no se usa (ver arriba).

El 20 de noviembre volvió a activarse el achicado automático —subir reels grandes a mano era un lío—, pero ya con esa revisión de por medio: el caso de Maca hoy se detecta solo (la prueba con un 4K a 60 fps da “no alcanzó a dibujar el 52% de los fotogramas” y esa copia se descarta).

Los videos que ya estaban subidos antes de este arreglo son esas copias degradadas: para tenerlos bien hay que **volver a subir el original**.

Cuando el computador no deja leer el archivo (pasa si se eligió mientras todavía se descargaba, o si está en iCloud/Drive sin bajar), la app lo intenta una segunda vez sola y, si tampoco, lo dice con esas palabras en vez de un error técnico.

Cada archivo muestra su **barra de avance** mientras sube, y si dos personas (o tú desde dos aparatos) guardan al mismo tiempo, la app reintenta sola en vez de fallar con un error de GitHub.

En **Espacio** (dentro del Panel) se ve cuánto lleva ocupado el sitio y **qué porcentaje del tope de 1 GB** es; pasado el 75% aparece un aviso, porque GitHub no publica sitios más grandes que eso.

**Si un archivo no se sube, queda a la vista.** Dentro de la pieza aparece un aviso rojo con el nombre y **el motivo de verdad** (“pesa 120 MB y el tope son 95 MB; no se pudo achicar aquí: este aparato va 20% más lento que el video”), con un botón **Reintentar**. Cuando el problema es el peso, el mismo aviso dice qué hacer: mandárselo por WhatsApp y subir la copia que llega, exportarlo bajo 95 MB, o dejarlo en Drive y pegar el enlace. Y si se intenta guardar la pieza con algo pendiente, la app pregunta antes, nombrando los archivos que no van a quedar. Así no se da por subido algo que en realidad no está.

Un truco que funciona siempre cuando un video no entra: mandárselo por WhatsApp y subir esa copia, que viene comprimida.

## La canción de una pieza (Spotify)

Dentro de la pieza hay un bloque **Canción**: se pega ahí el enlace de Spotify —en Spotify: **⋯ → Compartir → Copiar enlace**— y queda el **reproductor adentro de la pieza**, para que todos escuchen de cuál se trata sin salir de la app ni preguntar “¿cuál era?”.

- Sirve para **canciones, álbumes, playlists, artistas, episodios y podcasts**, y acepta tanto el enlace normal como el corto, el que trae `intl-es` y el formato `spotify:track:…`.
- Si lo que pegas no es de Spotify, te lo dice en vez de quedarse en blanco.
- No se sube ni se copia nada: es el reproductor de Spotify, con su botón **Abrir en Spotify** al lado.
- El reproductor también sale en el **Feed** y en **Entregas**, y el enlace va en la columna *Canción* del **Detalle** y en el archivo que se baja para Excel.
- **Quitar** la deja sin canción y te deja el casillero listo para pegar otra.


## Lo de Marca, en su propio menú

Antes, lo de **Marca** aparecía mezclado con los archivos de la pieza —las mismas miniaturas, distinguidas solo por una estrellita— y se confundía. Ahora va siempre **aparte, en un menú desplegable**, agrupado por carpeta y con el ícono de Marca al lado. En tres lugares:

- **Al comentar una pieza**: la tira de miniaturas es solo de *esta* pieza; lo de Marca se elige en el menú de abajo y queda como chip, con su nombre a la vista. Igual en el **Feed**.
- **En el bloque “De Marca”** de la pieza: el mismo menú, en vez de la lista larga de antes.

El texto de ayuda aclara qué son: los archivos de la pestaña *Marca* —logos, tipografías, músicas, el manual—, que **se apuntan, no se copian**, y que no son los archivos de la pieza.


## Marca: la nube de recursos

La pestaña **Marca** guarda lo que la marca usa todo el tiempo y no pertenece a ninguna pieza: el **manual**, los **logos**, las **tipografías**, la **música**, **plantillas** y lo que haga falta.

- **Sube Javi**, ven y escuchan todos. Flavio y Maca no pueden subir ni quitar.
- **Carpetas de verdad.** Marca se abre como una nube: primero las carpetas, después los archivos. Están las de siempre (Logos, Manual, Tipografías, Música, Fotos, Plantillas y Otros) y las que cree Javi con **Nueva carpeta**, que pueden ir unas dentro de otras, sin límite de niveles. Arriba quedan las migas de pan (`Marca › Música › Reels de verano`) para volver, y tocar la pestaña **Marca** devuelve a la primera pantalla.
- Cada archivo cae solo en la carpeta que le corresponde según lo que sea (un .ttf a Tipografías, un .mp3 a Música, un PDF al Manual…). Si Javi entra primero a una carpeta y sube ahí, queda en esa.
- **Ver todo junto** muestra, de una, los archivos de la carpeta y de todas las que tiene adentro.
- **El enlace de una carpeta se comparte.** El botón de compartir de cada carpeta copia un enlace que abre el cronograma justo ahí, con todo lo que tenga dentro. Solo Javi los crea.
- El botón de ajustes de una carpeta deja cambiarle el nombre, moverla a otra, crear una adentro o quitarla. Al quitarla **no se borra nada**: lo que tenía pasa a la carpeta de arriba. Las siete de siempre no se quitan ni se renombran.
- **El mismo material en varios formatos es una sola ficha.** `neorigen_pino_completa.wav` y `.mp3` se muestran juntos, con el peso de cada uno; al descargar, Javi elige en qué formato.
- **Reproductor para todo:** al tocar un archivo se abre a pantalla completa y se pasa de uno a otro deslizando — fotos, videos y también **audios**, con su reproductor y el nombre de la pista.
- **Renombrar y mover:** el botón de ajustes de cada ficha deja cambiar el nombre (se lo cambia a todos sus formatos), moverla a cualquier carpeta (incluidas las nuevas), copiar su enlace o quitarla.
- **Ver y escuchar sí, descargar solo con permiso.** Flavio y Maca pueden abrir y escuchar todo, pero el botón de descargar aparece únicamente en lo que Javi marcó como libre; en el resto les sale un botón para **pedírselo**, que le llega como aviso. (El repositorio es público, así que es un acuerdo del equipo, no un candado.)
- Mientras sube, cada archivo muestra su **barra de avance** con el porcentaje.
- Se guardan en `archivos/marca-<carpeta>/` y cuentan como archivos en uso, así que la limpieza de *Espacio* nunca los toca.

### Usar un recurso de marca en una pieza

Dentro de una pieza, en **De Marca**, se eligen los recursos que esa publicación usa: la pista de música, el logo, la tipografía. No se copian —quedan apuntados al archivo de Marca—, así que no ocupan espacio de nuevo y se ven como fichas en la pieza, en el feed y en la vista de resultado. Al tocarlas se abren en el reproductor.

## Que el repositorio no se llene

Todo vive en el repositorio, así que la app cuida el espacio sola:

- **Las fotos se guardan en el formato más liviano** que el navegador sepa escribir (normalmente **WebP**, que pesa como la mitad de un JPEG igual de bueno) y achicadas a 1800 px. En las pruebas, una foto de 180 KB quedó en 106 KB sin que se note. Funciona igual desde el teléfono: si la foto viene sin tipo (pasa en iPhone) se reconoce por el nombre, y si es tan grande que Safari no la puede abrir de una, se abre de la otra forma en vez de rendirse.
- **No se guarda dos veces lo mismo.** Antes de subir, la app compara el contenido con lo que ya está: si ese archivo exacto ya existe —en esta pieza o en otra— no lo vuelve a subir, lo enlaza. Al quitar un archivo que otra pieza también usa, solo se saca de la pieza, no se borra.
- **Los videos se achican solos** cuando vienen pesados para lo que son (4K o más de ~5 Mbps), y la copia se revisa antes de usarla: si quedó cortada o pegada, se sube el original entero. El tope por archivo son 95 MB (ver *De 24 a 40 y de 40 a 95 MB*).
- **Los nombres del teléfono se arreglan solos.** iOS entrega los archivos como `0232b0d2-556c-…mov`; la app los guarda con el nombre de la pieza (`video-3d-huingan-1`) para poder reconocerlos después.
- **Si subes un video que parece el mismo** que ya está en la pieza (igual duración y tamaño), la app pregunta antes de repetirlo.

### Espacio (solo Javi)

En **Entregas → Espacio** se ve cuánto ocupa todo y qué se puede soltar, en tres grupos:

| Grupo | Qué es |
|---|---|
| Versiones anteriores | Lo que quedó atrás al subir una versión nueva. Se conserva siempre la última de cada archivo. **No hace falta soltarlas:** se mudan solas al archivo cada madrugada (ver *Mudar lo viejo a otro repositorio*). |
| Archivos sueltos | Están en el repositorio pero ninguna pieza los usa: sobras de subidas que no terminaron. Si prefieres guardarlos en vez de borrarlos, se pueden mudar al archivo. |
| Repetidos | El mismo contenido guardado dos veces. Se deja una copia y las piezas apuntan a ella. |

Cada grupo se suelta por separado, con su confirmación y el peso que libera. Ojo: eso libera el sitio publicado, pero el historial de GitHub sigue guardando lo que hubo (es así por diseño).

Arriba del todo aparece además **“Guardado en el archivo (no pesa aquí)”**: lo que ya se mudó al repositorio de archivo (ver abajo). Está guardado, se sigue viendo en la app, y no ocupa sitio publicado.

### Mudar lo viejo a otro repositorio

El sitio publicado de GitHub Pages tiene un tope **duro de 1 GB**. En noviembre de 2026 íbamos en 649 MB y subiendo ~19 MB al día: a ese ritmo el tope llegaba en tres semanas. Así que lo viejo se muda a un repositorio aparte y deja de pesar aquí.

**Por qué no un fork.** Los forks comparten un mismo montón de objetos con el repositorio original, así que mudar a un fork no libera nada. Tiene que ser un repositorio normal.

**Nada se borra.** El orden es siempre el mismo y no se salta: se copia al repositorio de archivo → **se comprueba** que la copia es idéntica → recién entonces se cambia la dirección en los datos y se saca de aquí. La comprobación compara el *sha de git*, que no es un parecido: el sha **es** el contenido, así que si cuadra la copia es idéntica byte a byte. Si algo falla a mitad de camino, lo peor que pasa es que el archivo quede en los dos lados; nunca en ninguno.

En la app no cambia nada: las fotos y videos mudados se siguen viendo igual, porque cada archivo guarda su dirección completa y esa dirección se actualiza en la misma operación. Los **enlaces que se comparten** de un archivo mudado también salen por el Pages del archivo, no por la vía directa, para que un `.mp4` compartido se reproduzca en vez de descargarse.

**Qué se muda, cada madrugada a las 05:43 de Chile:**

- Las **versiones anteriores** de un archivo, cuando ya hay una más nueva y pasaron 2 días. Antes eran 7, pero un reel se corrige cinco o seis veces en una tarde: a fines de diciembre se juntaron 206 MB de versiones viejas en tres días y el sitio llegó al 86%. Son las que la pieza muestra en *“Ver más · N archivos anteriores”*, y se siguen viendo ahí.

**Qué se muda solo si alguien lo pide** (Actions → *Mudar lo viejo al archivo* → modo `todo`):

- Los **archivos sueltos**: están en el repositorio y ninguna pieza, ni Marca, ni ninguna página interactiva los usa. Van aparte porque conviene mirar la lista antes, y para eso el modo trae una casilla de **simulacro** que enseña qué haría sin tocar nada.
- Los **formatos pesados de Marca**: cuando el mismo material está guardado en varios formatos (`neorigen_pino.mp3` y `neorigen_pino.wav`), el que la app reproduce se queda aquí y el pesado se muda. Marca sigue sonando igual, porque lo que suena es el `.mp3`; el `.wav` se descarga desde el archivo, como cualquier otro archivo mudado. Los seis masters de música eran 72 MB de los que el teléfono no usaba ni uno.

**Qué no se muda nunca:** la última versión de cada archivo, las páginas interactivas, el formato de Marca que la app reproduce o muestra (de cada material se queda el mejor, y si está en uno solo, ese), y cualquier archivo cuyo nombre aparezca escrito dentro de un html, js o css del repositorio (puede que una página lo cargue sola).

**Si alguien tenía la pieza abierta justo cuando se mudó**, al guardar puede volver a escribir la dirección de antes, y ese archivo dejaría de cargar aunque su copia esté a salvo. La red que corre después de cada guardado (`rescatar.mjs`) lo nota y lo vuelve a apuntar al archivo.

El registro de todo lo mudado queda en `datos/mudanzas.json`: qué archivo, su sha, su peso y de qué pieza venía. De ahí sale el recuadro de Espacio.

#### El aviso cuando se está llenando

La limpieza de cada madrugada se lleva las versiones anteriores, que es lo que más se acumula, así que el sitio se mantiene solo sin que nadie haga nada. Pero puede llenarse igual por otro lado: alguien sube masters pesados, la tarea se cae varios días seguidos, o aparece un tipo de archivo que ninguna regla muda. Y el repositorio de archivo tiene **su propio tope de 1 GB**: cuando se acerque hay que crear el del año siguiente, o las mudanzas empiezan a fallar.

Para que eso no pase en silencio, la misma tarea **mide las dos cosas todos los días**, haya mudado algo o no:

| Nivel | Cuándo | Qué hace |
|---|---|---|
| **Holgado** | menos del 70% | nada |
| **Ojo** | 70% o más | avisa al celular, con qué hacer |
| **Urgente** | 85% o más | avisa, y **insiste cada 7 días** hasta que baje |

El aviso llega al teléfono por el mismo camino que los demás (la tarea de *Avisos al celular*, que ya corre con cada cambio de datos) y queda también en la campanita. Dice en qué porcentaje va, cuántos MB quedan y qué hay que hacer: mudar en modo `todo` si es el sitio, crear el archivo del año siguiente si es el archivo.

Avisa **solo al cruzar** un nivel, no todas las madrugadas, y si no hay nada que decir **no escribe nada**: un registro reescrito a diario sería un commit de adorno, y cada commit dispara una publicación de Pages que cancela la anterior. Cuando el nivel baja, se anota y se deja de avisar, listo para volver a avisar si sube otra vez.

Los topes se pueden cambiar con `TOPE_SITIO_MB` y `TOPE_ARCHIVO_MB`, que es además la forma de probarlo sin esperar a que se llene de verdad.

#### Dejarlo andando (una vez)

La tarea no hace nada hasta que existan estas dos cosas; mientras tanto sale en el registro diciendo qué falta.

1. **Crear el repositorio** `cronograma-archivo-2026`, **público** y vacío. Público porque, si no, el navegador no podría mostrar las fotos. Y conviene **activarle GitHub Pages** (*Settings* → *Pages* → rama `main`): por la vía `raw`, GitHub entrega los `.mp4` como `application/octet-stream` y Safari no reproduce un video con ese tipo, así que los videos mudados se verían en negro en el iPhone (ver *Por qué los videos se cargan desde esta misma página*). Con Pages activado salen bien; sin Pages, la app se da cuenta sola y usa `raw`, que sirve para las fotos y para descargar cualquier cosa. El sitio del archivo tiene su propio tope de 1 GB: no consume el de la app.
2. **Dar permiso para escribir ahí.** En GitHub → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens*, crear uno que alcance solo a ese repositorio, con permiso **Contents: Read and write**. Copiarlo y guardarlo en este repositorio como secreto llamado **`ARCHIVO_TOKEN`** (*Settings* → *Secrets and variables* → *Actions* → *New repository secret*).

Si alguna vez el repositorio de archivo se llena, se crea el del año siguiente y se cambia `ARCHIVO_REPO` en `.github/workflows/mudanza.yml`. Lo ya mudado se queda donde está y se sigue viendo: cada archivo recuerda su propia dirección.

## Archivos por tandas

Los archivos de una pieza se ordenan por **tandas**: lo que se subió de una vez queda junto, con su fecha y hora (“23 oct, 21:04 · 2 archivos”), y la tanda más nueva va arriba. Así lo último entregado —la versión final— es lo primero que se ve, tanto en Entregas como en el carrusel de la pieza.

Cuando un archivo se sube varias veces con el mismo nombre, la app lo guarda como **versiones** del mismo archivo: se muestra la última y las anteriores quedan detrás de *Ver más*.

## Ver fotos y videos

Tocar cualquier foto o video (en el feed, en una pieza, en un comentario) abre la galería a pantalla completa: se desliza con el dedo entre todos los archivos, los videos se reproducen ahí mismo, y tiene contador, X para cerrar y botón para descargar. En el computador, también con las flechas del teclado. Los videos muestran su primer cuadro con ▶ en vez de un ícono.

**Con sonido:** los videos nunca van silenciados. Al abrir uno en grande empieza a reproducirse solo, con audio; en el feed y en los carruseles tienen sus controles y suenan al darles play. Si un archivo no trae pista de audio (pasa con los renders), sale el aviso **“sin sonido”** encima, para que quede claro que es el archivo y no la app.

En iPhone, ojo con el **interruptor de silencio** del costado: con el teléfono en silencio, Safari no deja que suene el video dentro de la app aunque esté todo bien.

### Por qué los videos se cargan desde esta misma página

Cada archivo tiene dos direcciones y **para verlo no sirve cualquiera**:

- La del repositorio (`raw.githubusercontent.com`), que es la que queda guardada en la pieza. Aparece apenas se sube, pero GitHub entrega ahí los `.mp4` como `application/octet-stream`. **Safari no reproduce un video con ese tipo**: deja el recuadro en negro con el ▶ tachado, igual que si no hubiera internet. Chrome sí lo reproduce porque adivina el formato, y por eso el problema solo se ve en iPhone y iPad.
- La de esta misma página (GitHub Pages), que entrega `video/mp4` y admite pedir el video por tramos, que es lo que el iPhone necesita.

Así que para **mostrar** se usa la de esta página, y si todavía no está publicada —Pages tarda unos minutos después de subir un archivo— la app reintenta sola con la del repositorio. Para **descargar** da lo mismo cuál sea: las dos sirven.

**Y si las dos fallan, el video se arregla solo.** Esta es la red de seguridad: cuando ninguna de las dos direcciones se puede reproducir, la app **se baja el archivo y se lo entrega al reproductor con el tipo puesto a mano**, deducido de su extensión. Desde ese momento el tipo que mande el servidor deja de importar, así que el recuadro en negro no puede volver: ni porque Pages tarde, ni porque la vía directa mande el tipo equivocado, ni con una dirección nueva que todavía no existe.

Hacía falta porque la demora de Pages no siempre son unos minutos: **cada cambio que guarda la app dispara una publicación, y GitHub cancela la que estuviera a medias**. Con muchos cambios seguidos —y aquí son más de cien al día— la publicación se posterga, y en ese rato un video recién subido solo existe en la vía directa, la que Safari no reproduce.

Mientras se baja, el recuadro dice *“Preparando…”*, porque un archivo pesado tarda y un recuadro quieto parece roto otra vez. Si tampoco así se puede, entonces sí dice *“No se pudo cargar”*, que a esas alturas significa que el archivo de verdad no está.

Se baja completo, así que **solo se hace como último recurso**: en el caso normal no se baja nada de más. Medido sobre una pieza con 27 videos: cuando todos cargan bien, cero descargas extra; cuando ninguno se puede reproducir, 27 descargas para 31 reproductores, o sea una por archivo y no una por recuadro.

Se hace en la app y no en el service worker —que sería más barato, porque podría corregir la cabecera al pasar— porque en el iPhone un service worker metido en medio de un video rompe el pedir por tramos; está explicado en `sw.js`.

**Lo que se guarda en memoria.** Un archivo arreglado se reaprovecha, porque el mismo video puede estar a la vez en la tira, en la galería y en la ficha. Soltar esa memoria hay que hacerlo con cuidado: soltar un blob que un reproductor tiene puesto deja el recuadro en negro otra vez, y mirando la página no se distingue el que ya nadie usa del que acaba de bajarse y todavía no tomó nadie. Con 27 videos fallando a la vez, soltar por cuenta dejaba 16 de 31 andando; sin soltar nada, 31 de 31. Así que se suelta solo lo que es basura segura, con tres condiciones a la vez: que ya lo haya tomado un reproductor, que no quede ninguno usándolo, y que tenga más de medio minuto. Si nada cumple las tres, el cupo se pasa a propósito, porque esa memoria la está ocupando algo que se está viendo. Y si aun así un reproductor se queda sin su blob, se arregla una segunda vez en vez de quedarse roto.

Lo mudado al repositorio de archivo funciona igual: la app arma la dirección del sitio publicado de ese repositorio a partir de su nombre, y si ese repositorio no tiene Pages, se queda con la del repositorio.

Un detalle del teléfono: solo puede tener unos pocos videos abiertos a la vez. En una tira larga se preparan los tres primeros y el resto espera dormido, despertando al deslizar; si no, el teléfono deja de abrirlos y varios se quedan en negro.

## Botones parejos

Las filas de botones ahora van en **grilla**: si en una fila hay dos botones, los dos miden exactamente lo mismo; si hay tres, los tres. Vale para las acciones de la Estructura (*Fila · Columna · Copiar · Quitar*), para los dos botones del Detalle (*Bajar para Excel · Imprimir*), para el selector de columnas y para los menús de la pieza (estado, plataforma, formato, prioridad), que quedan alineados por abajo aunque sus títulos ocupen distinto. En pantalla angosta se reacomodan, pero siempre parejos.


## Apariencia (cada uno en su teléfono)

En **Ajustes → Apariencia**: colores (según el sistema, claro u oscuro), tamaño de la letra (cuatro tamaños) y qué secciones mostrar en la barra de abajo. Se guarda en ese dispositivo y no le cambia nada a los demás.

## Prompts para la IA (solo Javi)

En cada pieza, el botón **Prompt IA** arma el texto para pedirle los cambios a Gemini, ChatGPT o Claude, usando los pendientes de la pieza y los comentarios del equipo. Detecta solo de qué se trata —editar fotos, generar una imagen, código, copy o diseño de láminas— y se puede cambiar a mano. Desde ahí:

- **Copiar prompt**: el texto al portapapeles.
- **Foto + prompt**: copia la foto *y* el texto juntos, para pegar una sola vez en la IA.
- **ZIP**: la entrega con un `PROMPT.txt` adentro.
- En la cabecera de Entregas, el interruptor **Con prompt para IA** agrega ese `PROMPT.txt` a los zips de proyectos completos.

El contexto de marca que se incluye en los prompts se edita en `MARCA`, en `config.js`.

## Quién entra y cómo

| | Qué tiene que hacer |
|---|---|
| **Flavio y Maca** | Abrir el link, elegir quién son y escribir **una vez** la clave que les manda Javi. Nada más. |
| **Javi** | Guarda su propia clave larga en Ajustes y desde ahí prepara la clave del equipo. |

Sin clave, la app igual abre: se ve y se descarga todo, solo que no deja escribir.

## Puesta en marcha

### 1. Publicar la página
**Settings → Pages** → *Deploy from a branch* → rama `main` → carpeta `/ (root)`.
Queda en `https://javimolin-rgb.github.io/cronograma/`.

### 2. La clave larga de la administradora
Una sola, la crea Javi:

1. Foto de perfil → **Settings** → abajo **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Nombre `cronograma`, vencimiento el más largo posible.
3. **Repository access** → *Only select repositories* → `cronograma`.
4. **Permissions** → *Repository permissions* → **Contents: Read and write**. Nada más.
5. Copiar el `github_pat_…` y pegarlo en la app: avatar → **Ajustes** → **Acceso**.

### 3. La clave del equipo
En **Ajustes → Entrada del equipo**: escribe una clave simple y toca **Preparar**. Esa es la que les mandas a Flavio y a Maca. La clave larga queda guardada cifrada con ella: sin la clave simple no sirve de nada.

Para cortarle el acceso a alguien: **Cambiar** la clave del equipo y avisarle solo a quien corresponde.

### 4. Notificaciones al celular
En **Settings → Secrets and variables → Actions**, tres secretos: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` y `VAPID_SUBJECT`. Después, en cada celular: **Ajustes → Activar en este celular → Enviarme una de prueba**.

### 5. Instalar en el teléfono
- **iPhone (iOS 16.4+):** abrir en **Safari** → Compartir → **Agregar a pantalla de inicio**. Las notificaciones solo funcionan abriéndola desde ese ícono.
- **Android:** abrir en Chrome → **Instalar** en el aviso de arriba.

## Qué se ve en la notificación del celular

La notificación es poco espacio —sobre todo en un reloj—, así que no se gasta en repetir el nombre de la app:

- **Arriba va el nombre de la publicación** de la que se trata (“Casa Peumo”), no “Cronograma”. El logo y el nombre de la app ya los pone el teléfono encima.
- **Abajo va quién fue y qué hizo**, sin repetir el título: *“Maca comentó: me gusta el encuadre”*, *“Javi la movió a En revisión”*, *“Flavio te etiquetó como responsable”*, *“Javi cambió la fecha a 12 nov”*.
- En los avisos generales (los que no son de ninguna pieza) arriba dice **“Aviso de Javi”** y abajo el mensaje tal cual.

Dentro de la app, en la campana, los avisos siguen diciendo de qué pieza son, porque ahí se ven todos juntos.


## El aviso llega al tiro, no cuando al teléfono le acomode

Un aviso puede salir con prioridad **normal** o **alta**. Con la normal, iOS lo guarda y lo entrega cuando le parece, para ahorrar batería: puede ser en minutos o varias horas. El 23 de diciembre eso hizo que el aviso de la pieza de Navidad le llegara a Maca **a la mañana siguiente**, 16 horas después de que se subió y a poco de la hora de publicar. Ella dijo que no lo había visto, y era verdad.

Acá los avisos son de trabajo con fecha y son pocos (del orden de diez al día), así que **todos van en alta** y se entregan al tiro. Lo que cambia según el tipo es cuánto esperan si el teléfono está apagado: un zumbido se descarta después de una hora, porque no sirve un aviso urgente que llega tarde; los demás esperan los mismos tres días que el envío reintenta.

## Si una fecha se cambia sin pasar por la app

Los avisos los crea la app al guardar. Si alguien toca el archivo de datos directamente —una corrección a mano, un script— la fecha cambia y **no se crea ningún aviso**: nadie se entera. Eso fue lo otro que pasó el 23 de diciembre; la reprogramación al 24 se escribió directo en el archivo, así que a Maca y a Flavio no les llegó aviso de reprogramación.

Ahora, después de cada guardado, se compara con la versión anterior y, si una fecha cambió **sin que nadie se haya enterado**, se crean los mismos avisos que habría creado la app, con las mismas reglas: le llega a quien está etiquetado y a quien sigue la pieza, no a quien la silenció, y quien supervisa recibe su resumen. Si no se puede saber quién la cambió, el aviso no se lo atribuye a nadie: dice *“Se cambió la fecha a 24 dic”*.

Lo que se mira es si **salió algún aviso**, no si quedó anotado en el historial, porque son cosas distintas: el 28 de diciembre un agente cambió dos fechas y sí escribió el movimiento, pero no creó ningún aviso, así que igual no se enteró nadie. Y si no hay a quién avisarle —nadie etiquetado, o todos la silenciaron— no se escribe nada.

## Si no te llegan las notificaciones al celular

El aviso se guarda siempre (la campana dentro de la app), pero para que suene el teléfono ese aparato tiene que estar **suscrito**. Lo primero: abrir la app desde el ícono de la pantalla de inicio y mirar **Ajustes**; ahí dice si este celular las tiene activas, y con *Enviarme una de prueba* se comprueba en el momento.

Lo que más pasa: **se borró y se volvió a instalar la app**. iOS borra con ella el permiso y la suscripción, así que hay que volver a tocar *Activar en este celular* aunque antes funcionara. Para que no pase inadvertido, cuando la app está instalada y este aparato no está recibiendo nada, aparece un aviso arriba con el botón **Activar** (se puede ocultar y vuelve a la semana).

Si el permiso sigue dado pero la suscripción se perdió, la app la rehace sola al abrirla. Y cuando el envío descubre que un celular ya no existe (el servidor responde que la suscripción venció), queda anotado y se borra solo de la lista, para que *Dispositivos* no muestre celulares que en realidad no reciben nada.

**Un aparato, una suscripción.** Al reinstalar la app —o cuando Apple cambia la suscripción por su cuenta— el navegador entrega una nueva, y antes la vieja quedaba igual en la lista: **el mismo aviso salía dos veces al mismo teléfono**. El de Maca tenía dos (del 2 y del 17 de diciembre) y el de Javi también. Ahora cada aparato borra las suyas viejas la próxima vez que se abre la app; las de los demás no se tocan nunca.

Si en el teléfono están bloqueadas: **Ajustes del iPhone → Cronograma → Notificaciones → Permitir**.

## Deslizar para actualizar

En el celular, estando arriba del todo, se **tira la pantalla hacia abajo** y aparece el círculo con la flecha: al soltarlo la app sube lo que estuviera pendiente, trae lo último del equipo y de paso mira si hay una versión nueva. Cuando termina dice *“Al día”*.

Si la página está desplazada, el gesto sigue siendo un scroll normal; tampoco se activa dentro de una hoja abierta, del visor de fotos ni de un carrusel.

## Cómo se mantiene al día

La app se actualiza sola: cada vez que se abre revisa si hay una versión nueva y, si la hay, se recarga con los cambios. En **Ajustes** aparece el número de versión y un botón **Buscar actualización** para forzarla al instante.

Al publicar cambios, sube el número de `VERSION` en `sw.js` para que todos los teléfonos la tomen.

En iPhone, el **ícono** de la pantalla de inicio es lo único que no se renueva solo: si cambia el diseño del ícono, hay que borrar el acceso directo y volver a agregarlo. El contenido sí se actualiza siempre.

## Sumar mensajes de WhatsApp (solo Javi)

**Lo más rápido: reenviar.** En WhatsApp, mantén apretado un mensaje (texto, foto o audio; también varios a la vez) → **Compartir** → **Cronograma**. La app se abre con lo reenviado listo para revisar, sin exportar el chat. Si reenvías varias cosas seguidas, se juntan y aparece un aviso *“N reenvíos esperando revisión”*.

- **Audios:** se transcriben en el mismo teléfono (no se mandan a ningún servicio). La primera vez descarga el modelo de voz (unos 80 MB) y después queda guardado. Si no se puede, aparece un espacio para escribir lo importante.
- **Quién lo dijo:** al reenviar, WhatsApp no manda el nombre; se elige con un toque (y la app recuerda la última elección).
- *Compartir → Cronograma* funciona con la app instalada en **Android**. En **iPhone**, Apple no deja que las apps web aparezcan en *Compartir*, así que ahí es:
  1. En WhatsApp, mantén apretado el mensaje (o elige varios) → **Copiar**.
  2. En la app, el botón de **mensaje** de arriba (al lado de la campana) → **Pegar lo copiado**. Sirve para texto y para una foto copiada.
  3. Para un audio: **Reenviar → Compartir → Guardar en Archivos**, y en la app **Fotos o audios**.
  - Opcional: un **Atajo** de iPhone que reciba texto y abra `https://javimolin-rgb.github.io/cronograma/?texto=` seguido del texto también funciona: aparece en *Compartir* y lo manda directo a revisión.

**Importar el zip de una conversación.** En el **+** de abajo → **Importar zip de conversación**, y eliges el `.zip` que exporta WhatsApp (con fotos y audios; sirve también el fragmento recortado que sale de otra app, mientras sea un zip de exportación de WhatsApp). La app:

- Lee el chat y deja cada foto junto a su mensaje (y la sube a la pieza). Las fotos seguidas sin texto quedan juntas en un solo comentario.
- Abre el zip por partes y muestra miniaturas livianas, así no se cae en el iPhone aunque traiga muchas fotos o videos. Mientras abre e importa, se ve una pantalla de carga con el avance.
- Los audios se transcriben **solo si tocas Transcribir** (la primera vez descarga unos 80 MB); se puede importar sin transcribirlos.
- Separa la conversación por temas y reconoce de qué pieza habla cada uno; si es algo nuevo (*“el reel nuevo de…”*), propone **crear la pieza**, con el formato que nombraron.
- **Actualiza el estado** según lo último que se dijo: si pidieron cambios → *Cambios*; si lo aprobaron → *Aprobado*; si dijeron que quedó publicado → *Publicado*; si mandaste una versión → *En revisión*. Una conversación más vieja que el último cambio de estado no lo hace retroceder, y una pieza publicada no vuelve atrás sola. Antes de importar se ve el estado propuesto y por qué, y se puede cambiar.
- Los videos de más de 20 MB quedan desmarcados (mejor al Drive).
- Cada tema tiene **Quitar tema** por si no es una tarea (se puede restaurar). Los temas sin nada técnico (*“estoy afuera”*, saludos) aparecen ya quitados.

Solo lo ve Javi: para Flavio y Maca, el **+** sigue creando una pieza nueva.

**También se puede pegar** el chat exportado (*Exportar chat → Sin archivos*) en el mismo lugar (o en **Ajustes → Importar mensajes**).

Al importar, siempre:

- **Filtra la conversación:** los saludos, felicitaciones, agradecimientos, risas y emojis quedan fuera. Lo técnico se guarda escrito de forma objetiva (*“Guaaau te pasaste!!! en la foto 2 porfa saca la camioneta jaja”* → *“En la foto 2 saca la camioneta.”*). Un “¡Está todo ok!” queda como *“Aprobado.”*. Se puede ver el original antes de importar.
- **Cuenta los cambios** que pidieron y los muestra en una lista numerada por pieza.
- **Reconoce de qué pieza se habla** (y si son varias, separa la conversación por temas). Se puede cambiar a mano.
- **Detecta lo repetido:** si un mensaje ya estaba en la pieza, o si un cambio ya estaba en pendientes o ya se hizo, lo marca y no lo duplica.
- Los cambios pedidos pasan a **pendientes** de la pieza, las fotos quedan dentro del comentario que las pidió, y los enlaces se suman a la pieza. En la pieza no queda ninguna marca de que vino de WhatsApp.

Lo que Flavio y Maca escriben directo en la app no se filtra ni se toca.

## Perfil de Javi con contraseña

Al elegir **Javi** en *¿Quién eres?* la app pide la contraseña. Queda recordada en ese teléfono hasta que se toque **Cambiar de persona**. Para cambiarla, se reemplaza la huella en `PERFIL_CLAVE`, dentro de `config.js` (la instrucción está ahí mismo).

## Avisar para revisar (solo Javi)

Al subir archivos a una pieza aparece *“Subiste N archivos. ¿Les avisas para que lo revisen?”* → **Avisar** (también está el botón de avión de papel abajo, en cualquier pieza). Eliges a quién (por defecto Flavio y Maca), escribes un mensaje si quieres y, si corresponde, la pieza pasa a **En revisión** —o a **Esperando aprobación**, si venía de *Cambios*: ahí el aviso es “ya lo arreglé”—. Al enviar se guarda la pieza y les llega una notificación directa *“Para revisar”* al celular y a la campana, aunque tengan apagados los avisos de “editan contenido”. La pantalla muestra a quién le llega al celular y a quién solo en la app (si no activó las notificaciones).

## Dispositivos (solo Javi)

**Ajustes → Equipo → Dispositivos** muestra qué teléfonos y computadores tienen la app, con qué persona, si está instalada en la pantalla de inicio o abierta en el navegador, si recibe notificaciones, cuándo se abrió por última vez y en qué versión. Cada dispositivo se anota solo al abrir la app (solo los que entraron con la clave). **Olvidar** saca uno de la lista y deja de mandarle notificaciones.

## El número rojo de la campana

El número de la campana cuenta los avisos sin leer y los vencimientos cercanos. **Se apaga al abrir el aviso que lo gatilló**: al abrir la campana o al entrar a la pieza avisada. Los vencimientos no vuelven a contar hasta que esa pieza cambie de verdad (otra fecha, otro estado o una edición nueva); ahí sí vuelve a avisar.

## Avisos de cada pieza

Dentro de cada pieza, la **campana** de arriba activa o silencia los avisos de *esa* pieza: silenciada, no llegan sus comentarios ni sus cambios; activada, llegan aunque no estés etiquetado.

**Una excepción, siempre:** si te **mencionan** (@tu-nombre) o te **etiquetan** en una pieza, el aviso llega igual, esté silenciada o no, y aunque además recibas el resumen de todo lo que hace el equipo. Nombrarte a ti es directo y no se pierde. Para no avisar dos veces de lo mismo, a quien ya recibió el aviso directo no le llega después el resumen.

## Javi se entera de todo (solo Javi)

Cada **comentario, pieza nueva o cambio** que hagan Flavio o Maca le llega a Javi, esté o no etiquetada. Llega **un aviso por acción**, con el resumen de lo que pasó (“en «X»: la movió a Aprobado; cambió la fecha a 5 nov”), y también al celular. Se apaga desde Ajustes, en el interruptor **“Todo lo que haga el equipo”**, que solo ella ve. Las piezas silenciadas desde su campana quedan fuera igual.

Quién lo recibe se define en `SUPERVISA`, dentro de `config.js`.

## Ver la publicación ya publicada

Si en una pieza guardas el **enlace de la publicación de Instagram** (en *Enlaces*), aparece el bloque **Publicado**: al tocar *Ver la publicación* se abre ahí mismo, dentro de la app, tal como quedó en Instagram —con su carrusel, su copy y su cuenta de me gusta—. También lo ven Flavio y Maca en la vista de resultado.

No hace falta conectar ninguna cuenta ni crear claves: Instagram deja mostrar así cualquier publicación pública. Si el navegador bloquea el contenido de Instagram (pasa con algunos bloqueadores), el bloque queda en blanco y al lado está el enlace para abrirla en Instagram.

## ¿Salió lo que estaba programado?

Cinco minutos después de la hora a la que una pieza quedó programada, el
cronograma revisa si de verdad se publicó. Si salió, la marca como publicada
sola. Si no, le llega un aviso al celular **solo a Javi**.

Funciona en dos mitades, y la de abajo anda sola desde ya:

**Sin Instagram (no necesita nada).** Si llegó la hora y la pieza sigue en
“programado”, avisa. Es la mitad que protege de lo importante: que algo no
salga y nadie se dé cuenta hasta días después. Como no puede saber si salió,
también suena cuando la pieza sí se publicó pero nadie la marcó acá. Eso es a
propósito: más vale una revisada de más que una publicación perdida.

**Con Instagram (hay que conectarlo una vez).** Le pregunta a la cuenta si
apareció una publicación en la ventana de esa hora. Si apareció, la pieza se
marca sola, se guarda su enlace y no se molesta a nadie. Si no apareció, el
aviso sale igual, pero ya no diciendo “quedó sin confirmar” sino “no aparece
en Instagram”, que es otra cosa.

Para emparejar una publicación con su pieza se usan dos señales: que la hora
calce (desde 45 minutos antes de lo programado hasta ahora) y que el texto se
parezca, comparándolo sin tildes, emojis ni mayúsculas. Si en esa ventana hay
varias publicaciones y ninguna calza por texto, **no adivina**: prefiere avisar
antes que marcar la pieza equivocada.

Solo mira piezas en estado “programado”. Una en “idea” o “en revisión” con
fecha puesta es un plan, no un compromiso, y avisar por esas sería ruido.

### Conectar Instagram

Hace falta una sola vez, y lo tiene que hacer Javi porque pide entrar con la
cuenta. El requisito duro: **la cuenta de Instagram tiene que ser Business o
Creator y estar vinculada a una página de Facebook**. Con una cuenta personal
no hay forma; la API oficial sencillamente no la deja consultar.

1. En la app de Instagram, Configuración → Tipo de cuenta: que sea
   profesional, y vincularla a la página de Facebook de Neorigen.
2. En <https://developers.facebook.com>, crear una app de tipo Business.
3. En el explorador de la API, pedir los permisos `instagram_basic`,
   `pages_show_list` y `pages_read_engagement`, y generar un token.
4. Con ese token, buscar el identificador de la cuenta:
   `/me/accounts` da la página, y `/{id-de-la-página}?fields=instagram_business_account`
   da el número que hay que guardar.
5. Cambiar el token por uno de larga duración (dura 60 días).
6. En GitHub → Settings → Secrets and variables → Actions, guardar dos
   secretos: `IG_TOKEN` con el token y `IG_USER_ID` con ese número.

La documentación de Meta está en
<https://developers.facebook.com/documentation/instagram-platform/>.

Para comprobar que quedó bien sin esperar a que haya una pieza vencida: en
GitHub → Actions → “Revisar si se publicó” → **Run workflow**, marcando la
casilla *Solo probar la conexión con Instagram*. No toca nada; solo intenta
leer la cuenta y dice si funcionó, listando las últimas publicaciones. Si
falla, la corrida sale en rojo y el error dice qué revisar: el token vencido
o mal copiado, o el identificador equivocado (es el número de la cuenta de
Instagram, no el de la página de Facebook, que es el error más común).

**El token vence a los 60 días.** Cuando eso pase no se rompe nada: la
revisión sigue corriendo sin Instagram y el aviso llega igual, solo que
diciendo “no se pudo consultar Instagram para confirmarlo”. O sea que el
cronograma mismo avisa de que hay que renovarlo. Para renovarlo se repiten los
pasos 3, 5 y 6.

Mientras no estén los secretos, todo funciona en la mitad de abajo. No hay que
hacer nada para que eso ocurra.

### Cuándo revisa

El reloj de GitHub en este repositorio llega tarde —entre 6 y 11 horas en las
corridas diarias, medido durante diciembre—, así que pedirle que despierte a
las 20:05 no sirve de nada. Lo que se hace es al revés, igual que con los
avisos de la mañana: la corrida arranca cuando sea, mira cuál es la próxima
pieza y **se queda dormida hasta su hora exacta**. Probado: duerme los minutos
que tenga que dormir y despierta en punto.

La red de seguridad de verdad no son los horarios sino el disparo por
guardado: cada vez que alguien del equipo guarda algo, se deja una corrida
montando guardia hasta la próxima pieza. Como cada nueva cancela a la
anterior, nunca hay dos esperando lo mismo.

El límite: un trabajo de GitHub no puede durar más de seis horas, así que la
espera se corta en cinco. Una pieza programada para dentro de ocho horas no se
queda esperando desde ya; la toma una pasada posterior.

## Dónde queda cada cosa

| Qué | Dónde |
|---|---|
| Piezas, comentarios, historial, avisos | `datos/contenido.json` |
| Lo viejo del historial (avisos, movimientos, comentarios de más de 2 meses) | `datos/historial/<año-mes>.json` |
| Archivos subidos | `archivos/<proyecto>/<archivo>-v1.jpg` |
| Clave del equipo (cifrada) | `datos/acceso.json` |
| Envío de notificaciones | `.github/workflows/avisos.yml` |
| Equipo, estados, plataformas, formatos | `config.js` |

## Cuidados

- Esto es público: todo lo que se suba lo puede ver cualquiera con el link. Nada de datos de clientes, precios reservados ni capturas con nombres o correos. Para eso, el archivo al Drive y aquí solo el enlace.
- Lo mismo al importar mensajes: desmarca lo que no quieras que quede a la vista.
- Hasta 95 MB por archivo, que es el tope de GitHub. Las fotos grandes se achican solas al subirlas; los videos pesados también, y si la copia no queda fiel se sube el original.
- Si abajo dice **“Guardando…”**, espera un segundo antes de cerrar.
