/**
 * Eliminación de cuenta (requisito de Google Play): el orden de los pasos importa, así que se comprueba aquí con el
 * servidor simulado: contraseña → borrar progreso → borrar cuenta → limpiar la sesión local.
 */
import { deleteAccount, useAuth } from '../auth';
import { CloudError, request } from '../http';

jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../secure', () => ({ saveSession: (s: unknown) => mockSaveSession(s), loadSession: async () => null }));
jest.mock('../http', () => ({ ...jest.requireActual('../http'), request: jest.fn() }));

const calls: string[] = [];
const mockSaveSession = jest.fn(async (s: unknown) => void s);
const mockDeleteCloudProgress = jest.fn(async () => {
  calls.push('progress');
});

const mockRequest = request as jest.Mock;

const reply = (status: number, body: unknown) => ({ ok: status >= 200 && status < 300, status, headers: { get: () => null }, text: async () => JSON.stringify(body) });

/** Servidor simulado: responde según la ruta y apunta el orden de las llamadas. */
function server(routes: { signIn?: ReturnType<typeof reply>; del?: ReturnType<typeof reply> }) {
  const bodies: Record<string, any> = {};
  mockRequest.mockImplementation(async (url: string, init: { body?: string }) => {
    const path = url.slice(url.indexOf('/auth') + 5);
    calls.push(path);
    bodies[path] = init.body ? JSON.parse(init.body) : undefined;
    if (path === '/sign-in/email') return routes.signIn ?? reply(200, { user: { id: 'u1', email: 'ana@correo.com', name: 'Ana' } });
    if (path === '/delete-user') return routes.del ?? reply(200, { success: true, message: 'User deleted' });
    return reply(404, null);
  });
  return bodies;
}

const logIn = () => useAuth.setState({ status: 'in', user: { id: 'u1', name: 'Ana', email: 'ana@correo.com' }, lastCloud: 'x', lastPush: 5, lastSyncAt: 9 });

beforeEach(() => {
  calls.length = 0;
  mockRequest.mockReset();
  mockSaveSession.mockClear();
  mockDeleteCloudProgress.mockClear();
  mockDeleteCloudProgress.mockImplementation(async () => {
    calls.push('progress');
  });
  logIn();
});

describe('deleteAccount', () => {
  test('con la contraseña correcta: comprueba, borra el progreso, borra la cuenta y limpia la sesión', async () => {
    const bodies = server({});
    await deleteAccount('secreta123', mockDeleteCloudProgress);
    expect(calls).toEqual(['/sign-in/email', 'progress', '/delete-user']);
    expect(bodies['/sign-in/email']).toEqual({ email: 'ana@correo.com', password: 'secreta123' });
    expect(bodies['/delete-user']).toEqual({ password: 'secreta123' });
    const a = useAuth.getState();
    expect(a.status).toBe('out');
    expect(a.user).toBeNull();
    expect(a.lastCloud).toBe('');
    expect(mockSaveSession).toHaveBeenLastCalledWith(null);
  });

  test('contraseña incorrecta: no se toca nada (ni el progreso ni la cuenta)', async () => {
    server({ signIn: reply(401, { code: 'INVALID_EMAIL_OR_PASSWORD', message: 'x' }) });
    await expect(deleteAccount('mala', mockDeleteCloudProgress)).rejects.toMatchObject({ code: 'INVALID_PASSWORD', message: 'La contraseña no es correcta.' });
    expect(calls).toEqual(['/sign-in/email']);
    expect(mockDeleteCloudProgress).not.toHaveBeenCalled();
    expect(useAuth.getState().user?.id).toBe('u1');
  });

  test('si no se puede borrar el progreso, la cuenta se conserva', async () => {
    server({});
    mockDeleteCloudProgress.mockRejectedValueOnce(new CloudError('ERROR', 'No pudimos borrar tu progreso de la nube.', 500));
    await expect(deleteAccount('secreta123', mockDeleteCloudProgress)).rejects.toThrow('No pudimos borrar tu progreso de la nube.');
    expect(calls).toEqual(['/sign-in/email']);
    expect(useAuth.getState().status).toBe('in');
  });

  test('si el servidor rechaza borrar la cuenta, sigue la sesión y se avisa', async () => {
    server({ del: reply(500, { code: 'ERROR' }) });
    await expect(deleteAccount('secreta123', mockDeleteCloudProgress)).rejects.toMatchObject({ message: 'No pudimos eliminar la cuenta. Inténtalo de nuevo.', status: 500 });
    expect(calls).toEqual(['/sign-in/email', 'progress', '/delete-user']);
    expect(useAuth.getState().user?.id).toBe('u1');
    expect(mockSaveSession).not.toHaveBeenCalled();
  });

  test('sin sesión o sin contraseña no llama al servidor', async () => {
    server({});
    await expect(deleteAccount('', mockDeleteCloudProgress)).rejects.toMatchObject({ code: 'INVALID_PASSWORD' });
    useAuth.setState({ status: 'out', user: null });
    await expect(deleteAccount('secreta123', mockDeleteCloudProgress)).rejects.toMatchObject({ code: 'SESSION_EXPIRED' });
    expect(mockRequest).not.toHaveBeenCalled();
  });
});
