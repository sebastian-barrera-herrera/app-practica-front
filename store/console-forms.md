# Respuestas para los formularios de Play Console

Listas para copiar. Los nombres de los apartados siguen la consola en español (entre paréntesis, el nombre en inglés).
Todo está basado en lo que la app hace de verdad hoy (revisado en el código el 12/12/2026). **Si cambias la app, revisa este documento.**

URLs que se usan abajo (requieren activar GitHub Pages, ver `CHECKLIST.md`):

- Política de privacidad: `https://sebastian-barrera-herrera.github.io/app-practica-front/privacy.html`
- Eliminar cuenta: `https://sebastian-barrera-herrera.github.io/app-practica-front/delete-account.html`

---

## 1. Acceso a la aplicación (App access)

**La app exige iniciar sesión** (no hay modo invitado), así que Google necesita una cuenta de prueba.

- Opción: **«Todas o algunas funciones están restringidas»** → añade instrucciones:

| Campo | Valor |
| --- | --- |
| Nombre de las instrucciones | Cuenta de prueba |
| Usuario | `[CORREO DE LA CUENTA DE PRUEBA]` |
| Contraseña | `[CONTRASEÑA DE LA CUENTA DE PRUEBA]` |
| Otra información | Inicia sesión con el correo y la contraseña. Si es la primera vez, completa la bienvenida (elige uno o más cursos). No hay códigos de verificación ni autenticación en dos pasos. También se puede crear una cuenta nueva con cualquier correo desde «Crear cuenta»; no se verifica. |

Prepara la cuenta **antes** de enviar: créala en la app, termina la bienvenida y haz un par de lecciones para que se vea progreso. Usa una contraseña que no reutilices en ningún sitio. Esa cuenta puede borrarse después con «Eliminar mi cuenta».

## 2. Anuncios (Ads)

**No**, la app no contiene anuncios.

## 3. Clasificación de contenido (Content rating · cuestionario IARC)

- **Correo de contacto**: `[TU CORREO DE CONTACTO]`
- **Categoría**: *Referencia, noticias o educación* (Reference, News, or Educational)
- Responde **No** a todo lo siguiente: violencia, sangre, contenido sexual o desnudez, lenguaje soez, sustancias controladas, juegos de azar o de apuestas (incluidas las monedas simuladas: se ganan estudiando y no se compran), contenido generado por usuarios, compartir la ubicación y compras digitales con dinero real.
- **¿Los usuarios pueden interactuar entre sí?** No (no hay chat, comentarios, ranking público ni mensajes).
- **¿Se comparte información personal con otros usuarios?** No.
- **¿Acceso sin restricciones a internet / navegador web?** No.

Resultado esperado: clasificación para todos los públicos (PEGI 3 / ESRB Everyone / USK 0). La calcula IARC, no nosotros.

## 4. Público objetivo y contenido (Target audience)

- **Grupos de edad**: 13–15, 16–17 y 18 o más. **No marques «menores de 13»**: se activarían los requisitos de la política de Familias, que la app no cumple (por ejemplo, el registro con correo).
- **¿Atrae a niños?** No. (La interfaz es neutra y no usa reclamos infantiles.)

## 5. Seguridad de los datos (Data safety)

**¿La app recopila o comparte alguno de los tipos de datos de usuario requeridos?** Sí, recopila.

**¿Todos los datos se cifran en tránsito?** Sí (HTTPS).

**¿Ofreces a los usuarios una forma de solicitar que se borren sus datos?** Sí. URL: la de «Eliminar cuenta» de arriba. Además existe la opción dentro de la app (Ajustes ▸ Zona de peligro ▸ Eliminar mi cuenta).

| Categoría | Tipo | ¿Recopilado? | ¿Compartido? | ¿Obligatorio? | Finalidad |
| --- | --- | --- | --- | --- | --- |
| Información personal | Nombre | Sí | No | Obligatorio | Funcionalidad de la app · Gestión de cuentas |
| Información personal | Dirección de correo | Sí | No | Obligatorio | Funcionalidad de la app · Gestión de cuentas |
| Información personal | ID de usuario | Sí | No | Obligatorio | Funcionalidad de la app · Gestión de cuentas |
| Actividad en la app | Interacciones con la app (lecciones, retos, XP, logros, racha) | Sí | No | Obligatorio | Funcionalidad de la app |
| Dispositivo u otros ID | Dirección IP y tipo de dispositivo guardados con cada sesión | Sí | No | Obligatorio | Funcionalidad de la app · Seguridad y prevención de fraudes |

Notas para rellenar bien:

- **«Compartido: No»**. Neon (base de datos y autenticación) y Expo (actualizaciones) actúan como proveedores de servicio por cuenta del desarrollador; según la definición de Google, transferir datos a un proveedor de servicio **no** cuenta como «compartir».
- **La IP** no la usamos para ubicar al usuario; la guarda el servicio de autenticación con la sesión. Declararla es la opción prudente (Google puede considerarla un identificador).
- **No recopila**: ubicación, información financiera o de pago, salud y bienestar, mensajes, fotos y vídeos, audio, archivos, calendario, contactos, historial de navegación o búsqueda, informes de fallos ni diagnósticos.
- La contraseña se guarda solo como hash; Google no la pide como tipo de dato aparte.
- **Prácticas de seguridad**: cifrado en tránsito = Sí · borrado de datos = Sí · revisión de seguridad independiente = No · cumple la política de Familias = No.

## 6. Otras declaraciones de «Contenido de la aplicación»

| Apartado | Respuesta |
| --- | --- |
| Política de privacidad | URL de arriba |
| ID de publicidad (Advertising ID) | **No** usa ID de publicidad |
| Aplicaciones del gobierno | No |
| Funciones financieras | La app no tiene funciones financieras |
| Salud | La app no tiene funciones de salud |
| Aplicación de noticias | No |
| COVID-19 (seguimiento de contactos / estado) | No |
| Seguridad de datos de ubicación en segundo plano, SMS/Llamadas, VPN, etc. | No aplican |
| App gratuita o de pago | **Gratuita** (no se puede cambiar a de pago más adelante) |

> Comprueba el manifiesto final: si Play avisa de `com.google.android.gms.permission.AD_ID`, añade `"com.google.android.gms.permission.AD_ID"` a `android.blockedPermissions` en `app.json` y vuelve a compilar.

## 7. Permisos (Permissions)

| Permiso | Tipo | ¿Hay que declararlo? |
| --- | --- | --- |
| `POST_NOTIFICATIONS` | Se pide al activar los recordatorios (Android 13+) | No |
| `VIBRATE` | Normal | No |
| `SCHEDULE_EXACT_ALARM` | Alarmas exactas | **Sí, y es el riesgo principal.** Ver más abajo |
| `USE_EXACT_ALARM` | Alarmas exactas (concedido al instalar) | **Sí, y es el riesgo principal.** Ver más abajo |

### Alarmas exactas: decide antes de compilar

Android y Google Play limitan estos dos permisos a apps cuya función principal es un **despertador, un temporizador o un calendario**. `USE_EXACT_ALARM` se concede al instalar y Google lo revisa de forma estricta; una app de estudio que quiere avisar «a la hora exacta» puede ser rechazada, o pedir un formulario de permisos restringidos con un vídeo de demostración.

**Opción A · Recomendada: quitarlos.** Los recordatorios siguen funcionando con notificaciones normales; pueden retrasarse unos minutos con el ahorro de batería. En `app.json` borra `SCHEDULE_EXACT_ALARM` y `USE_EXACT_ALARM` de `android.permissions`, y en Ajustes oculta el interruptor «Entrega garantizada» y el botón «Permitir alarmas y recordatorios» (`src/app/settings.tsx`). Evita retrasos en la revisión.

**Opción B · Conservarlos.** Hay que completar la declaración de permisos restringidos. Texto sugerido (en inglés, es lo que mejor se revisa):

```
Dev Dojo is a study app. Users choose the exact times of day at which they want a practice reminder (e.g. 20:00), and an optional "guaranteed delivery" mode delivers that user-scheduled reminder at the chosen time even when the phone is idle. The feature is optional (users can turn it off in Settings) and the app works fully without the permission. Exact alarms are used only to show a local notification the user configured; no other background work is performed.
```

Adjunta un vídeo corto (30–60 s) que muestre: Ajustes ▸ recordatorios ▸ elegir hora ▸ activar «Entrega garantizada» ▸ la notificación llegando a la hora elegida. Si te piden que justifiques que es una función central, puede que lo rechacen igualmente; en ese caso pasa a la opción A.

Si eliges la opción A, actualiza también la sección 6 de `docs/privacy.html` (quita la fila de alarmas exactas) y vuelve a publicar.
