import { cancelAllNotifications } from '@/lib/notify';
import { initialRoot } from '@/game/root';
import { useGame } from '@/game/store';
import { deleteAccount, logout } from './auth';
import { deleteCloudProgress, syncNow } from './sync';

/**
 * Cierra la sesión y deja el dispositivo limpio (el progreso queda en la nube). Antes sincroniza para no perder nada;
 * si no hay conexión devuelve 'unsynced' para que la interfaz pregunte (con `force` se cierra igualmente).
 */
export async function signOutAndWipe(opts: { force?: boolean } = {}): Promise<'ok' | 'unsynced'> {
  const r = await syncNow();
  if (r !== 'ok' && !opts.force) return 'unsynced';
  await cancelAllNotifications();
  await logout();
  // dispositivo limpio y SIN fecha de modificación (updatedAt 0): al volver a entrar manda la copia de la nube entera
  // (ajustes, onboarding hecho…) en vez de que unos ajustes por defecto «recientes» la pisen
  useGame.getState().resetAll();
  useGame.getState().replaceRoot(initialRoot());
  return 'ok';
}

/**
 * Elimina la cuenta (y todos sus datos en la nube) y deja el dispositivo limpio. Lanza si la contraseña no es correcta
 * o el servidor falla; en ese caso no se toca nada del dispositivo. Antes de empezar deja terminar cualquier
 * sincronización en curso para que no vuelva a subir el progreso mientras se borra.
 */
export async function deleteAccountAndWipe(password: string): Promise<void> {
  await syncNow();
  await deleteAccount(password, deleteCloudProgress);
  await cancelAllNotifications();
  useGame.getState().resetAll();
  useGame.getState().replaceRoot(initialRoot());
}
