import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface DiagnosedFirestoreError {
  info: FirestoreErrorInfo;
  serialized: string;
  isPermissionDenied: boolean;
  userMessage: string;
}

export function diagnoseFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): DiagnosedFirestoreError {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const info: FirestoreErrorInfo = {
    error: rawMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  const serialized = JSON.stringify(info);
  console.error('Firestore Error: ', serialized);

  const lower = rawMessage.toLowerCase();
  const isPermissionDenied =
    lower.includes('permission-denied') || lower.includes('insufficient permissions');

  const userMessage = isPermissionDenied
    ? 'Permisos insuficientes en Firestore para esta operación. Verifica tu sesión Google verificada y las reglas vigentes.'
    : lower.includes('failed-precondition') || lower.includes('requires an index')
      ? 'La consulta requiere un índice de Firestore aún no materializado.'
      : lower.includes('unavailable') || lower.includes('offline')
        ? 'Firestore no está disponible temporalmente. Reintenta en unos instantes.'
        : 'No se pudo completar la operación en Firestore.';

  return { info, serialized, isPermissionDenied, userMessage };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const diagnosed = diagnoseFirestoreError(error, operationType, path);
  throw new Error(diagnosed.serialized);
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
