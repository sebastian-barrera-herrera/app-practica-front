import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { Button } from './Button';
import { T } from './Text';
import { TextField } from './TextField';
import { colors, makeStyles, radius } from './theme';

interface Props {
  visible: boolean;
  email?: string;
  /** Debe lanzar un `Error` con un mensaje legible si algo falla (contraseña incorrecta, sin conexión…). */
  onDelete: (password: string) => Promise<void>;
  onCancel: () => void;
}

/** Confirmación para eliminar la cuenta: explica qué se borra y exige la contraseña. */
export function DeleteAccountModal({ visible, email, onDelete, onCancel }: Props) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setPassword('');
      setBusy(false);
      setError(null);
    }
  }, [visible]);

  const submit = async () => {
    if (!password || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onDelete(password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No pudimos eliminar la cuenta. Inténtalo de nuevo.');
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={busy ? undefined : onCancel}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={styles.backdrop} onPress={busy ? undefined : onCancel}>
          <Pressable style={styles.box} onPress={() => {}}>
            <T v="h2">¿Eliminar tu cuenta?</T>
            <T color={colors.dim}>
              Se borrarán para siempre{email ? ` la cuenta ${email},` : ' tu cuenta,'} tu nombre, tu correo y todo tu progreso: en la nube y en este dispositivo. No se puede deshacer.
            </T>
            <TextField
              label="Escribe tu contraseña para confirmar"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                setError(null);
              }}
              password
              autoCapitalize="none"
              autoCorrect={false}
              editable={!busy}
              error={error}
              returnKeyType="done"
              onSubmitEditing={submit}
            />
            <View style={{ gap: 10, marginTop: 8 }}>
              <Button label={busy ? 'Eliminando…' : 'Sí, eliminar mi cuenta'} kind="danger" onPress={submit} disabled={!password || busy} />
              <Button label="Cancelar" kind="ghost" onPress={onCancel} disabled={busy} />
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = makeStyles(() => ({
  backdrop: { flex: 1, backgroundColor: 'rgba(3,6,16,0.75)', justifyContent: 'center', padding: 24 },
  box: { backgroundColor: colors.card, borderRadius: radius.xl, padding: 22, gap: 12, borderWidth: 1, borderColor: colors.line },
}));
