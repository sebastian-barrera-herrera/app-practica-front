# Publicar Dev Dojo en Google Play · lista de pasos

Qué hay ya hecho en el repo y qué te toca a ti. Marca con `[x]` según avances.

| Carpeta / archivo | Qué es |
| --- | --- |
| `docs/` | Política de privacidad y página de eliminación de cuenta (para GitHub Pages) |
| `store/listing.es.md`, `store/listing.en.md` | Textos de la ficha (con los límites comprobados) |
| `store/console-forms.md` | Respuestas para cada formulario de la consola |
| `store/graphics/` | Icono 512×512 y gráfico de funciones 1024×500 |
| `eas.json` | Perfil `production` (.aab) y envío a Play como borrador en pruebas internas |
| `src/cloud/auth.ts`, `src/app/settings.tsx` | «Eliminar mi cuenta» dentro de la app (lo exige Google) |

---

## A. Antes de nada (10 minutos)

- [ ] **A1 · Tus datos de contacto.** Rellena tu nombre (o razón social) y tu correo en todos los documentos:
  ```bash
  python3 scripts/set_store_contact.py "Tu Nombre o Razón Social" "tu@correo.com"
  ```
  Comprobar lo que falta: `python3 scripts/set_store_contact.py --check`. Ese correo será **público** (política, ficha, página de eliminación). Mejor uno dedicado que tu correo personal.
- [ ] **A2 · Publica las páginas legales** (GitHub Pages). Repositorio ▸ Settings ▸ Pages ▸ *Build and deployment* ▸ Source: **Deploy from a branch** ▸ Branch: `main`, carpeta **`/docs`** ▸ Save. En un minuto estarán en:
  - `https://sebastian-barrera-herrera.github.io/app-practica-front/privacy.html`
  - `https://sebastian-barrera-herrera.github.io/app-practica-front/delete-account.html`

  Ábrelas en el navegador del móvil y comprueba que se ven bien y que no quedan textos amarillos entre corchetes.
- [ ] **A3 · Decide lo de las alarmas exactas** (el mayor riesgo de rechazo): lee el apartado 7 de `store/console-forms.md`. Mi recomendación es la opción A (quitarlas). Hay que decidirlo **antes** de compilar, porque cambiar permisos exige una compilación nueva.
- [ ] **A4 · Prueba «Eliminar mi cuenta» con una cuenta desechable.** Está implementado y probado con un servidor simulado, y comprobé que el endpoint existe en Neon Auth, pero **no se ha ejecutado contra el servidor real** (no quise crear ni borrar cuentas en tu base de datos sin que me lo pidieras). Con una cuenta de prueba: crea progreso, elimina la cuenta, y verifica en el panel de Neon que ya no hay filas en `neon_auth.user` ni en `public.progress` para ese usuario. Si falla, no publiques.
- [ ] **A5 · Crea la cuenta de prueba para Google** (ver apartado 1 de `store/console-forms.md`).

## B. Cuenta de desarrollador

- [ ] **B1 ·** Crea la cuenta en [Google Play Console](https://play.google.com/console) (pago único de 25 USD, verificación de identidad y teléfono).
- [ ] **B2 ·** Si es una cuenta **personal** creada después de noviembre de 2023: antes de poder pedir el acceso a producción tienes que hacer una **prueba cerrada con al menos 12 testers durante 14 días seguidos**. Cuenta de organización (con número D-U-N-S): no se exige. Empieza a reunir testers (amigos, compañeros) ya: son los 14 días que más retrasan.
- [ ] **B3 ·** Crea la app: *Crear app* ▸ nombre «Dev Dojo: aprende a programar», idioma predeterminado español (es-419), **Aplicación**, **Gratuita** (no se puede cambiar después).

## C. Compilar

- [ ] **C1 ·** `npx eas-cli build --platform android --profile production`. Genera un **.aab** (Play no acepta APK). El `versionCode` lo gestiona EAS (`autoIncrement` + `appVersionSource: remote`).
- [ ] **C2 ·** Guarda una copia de las credenciales de firma: `npx eas-cli credentials` ▸ Android ▸ descargar el keystore. En la consola, deja activada **Play App Signing** (es lo normal).
- [ ] **C3 ·** Comprueba que apunta a un nivel de API reciente: Expo SDK 58 / React Native 0.88 compilan con `targetSdk 36`. Si Play indicara otro mínimo, te lo dirá al subir el .aab.

## D. Ficha y formularios en la consola

- [ ] **D1 · Ficha de la tienda**: copia los textos de `store/listing.es.md` (y opcionalmente `listing.en.md`). Sube `icon-512.png` y `feature-1024x500.png`.
- [ ] **D2 · Capturas**: mínimo 2, mejor 4–8 (ideas en `store/listing.es.md`). Hechas con una cuenta de prueba, sin datos personales.
- [ ] **D3 · Contenido de la aplicación**: rellena cada apartado con `store/console-forms.md` (acceso, anuncios, clasificación, público, seguridad de los datos, política de privacidad, permisos).
- [ ] **D4 · Categoría**: Educación. Correo de contacto y sitio web.

## E. Subir y probar

- [ ] **E1 · Service account para `eas submit`.** Sigue la guía de Expo ([expo.fyi/creating-google-service-account](https://expo.fyi/creating-google-service-account)): crea la clave en Google Cloud, dale permisos en Play Console y súbela a EAS con `npx eas-cli credentials --platform android` (Google Service Account). **No guardes el JSON en el repo.** Si prefieres, sube el .aab a mano desde la consola y sáltate este paso.
- [ ] **E2 ·** `npx eas-cli submit --platform android --profile production`. Con la configuración actual (`track: internal`, `releaseStatus: draft`) crea un **borrador en pruebas internas**: no sale a nadie hasta que lo publiques tú.
- [ ] **E3 ·** Prueba interna con tu propio móvil (instálala desde el enlace de prueba interna): registro, inicio de sesión, recordatorios, eliminación de cuenta.
- [ ] **E4 ·** Pasa a **prueba cerrada** con los 12 testers y espera los 14 días (cuenta personal).

## F. Producción

- [ ] **F1 ·** Cuando Google te dé acceso a producción: en `eas.json` cambia `track` a `"production"` y `releaseStatus` a `"completed"` (o `"inProgress"` con `"rollout": 0.2` para un despliegue gradual), y vuelve a enviar con `eas submit`. O crea el lanzamiento a mano en la consola.
- [ ] **F2 ·** Las actualizaciones de contenido posteriores salen por OTA al canal `production`: `npx eas-cli update --channel production --platform android --message "…"`. Cualquier cambio nativo (permisos, librerías) exige un build nuevo y subir `version` en `app.json`.

---

## Cosas del servicio de cuentas (Neon Auth) a revisar antes de abrir al público

Con la información del panel de Neon (proyecto `dev-dojo`), no de la app:

1. **Correo compartido.** Los códigos de recuperación de contraseña salen de `auth@mail.myneon.app`, un remitente compartido pensado para desarrollo, con límites de envío y peor entrega (puede acabar en spam). Para producción Neon recomienda configurar tu propio SMTP: Neon Console ▸ proyecto ▸ Settings ▸ Better Auth ▸ Email provider.
2. **«Allow localhost» debe seguir activado.** La app nativa envía `Origin: http://localhost` (`src/cloud/config.ts`); si lo desactivas, nadie podrá iniciar sesión. No sigas ese punto de la lista de producción de Neon.
3. **El correo no se verifica** al registrarse (`verify_email_on_sign_up: false`). Es lo que hay hoy y la política lo dice, pero cualquiera puede registrar un correo ajeno. Valora activarlo cuando tengas SMTP propio.
4. **Retención de copias.** La política y la página de eliminación dicen que las copias técnicas del proveedor se conservan hasta **6 horas** (ajuste actual `history_retention_seconds = 21600`). Si cambias esa ventana, actualiza esos textos.

## Cosas que he asumido (corrígeme si no es así)

- La app es **gratuita**, **sin anuncios** y **sin compras con dinero real** (las monedas se ganan estudiando).
- **Público de 13 años en adelante.**
- Los datos de cuenta viven en **Neon (AWS EE. UU. Este)**, y no hay analítica ni notificaciones push de servidor (solo locales).
- El curso de IA usa un **simulador de reglas**, no un modelo real, y así se dice en la política y en la ficha.
- «Entrega garantizada» (alarmas exactas) es opcional: el usuario puede apagarla en Ajustes y la app funciona igual sin el permiso. **Viene activada por defecto** (`alarm: true` en `src/game/progress.ts`), lo que no ayuda en la revisión de Google; otra razón para preferir la opción A.
