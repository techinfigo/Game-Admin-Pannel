import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { toast } from "../lib/toast";

/** Read a single document by id (returns null if it does not exist). */
export async function getSingle<T>(collectionName: string, id: string): Promise<T | null> {
  try {
    const snap = await getDoc(doc(db, collectionName, id));
    return snap.exists() ? (snap.data() as T) : null;
  } catch (error) {
    console.error(`Failed to fetch document ${id} from ${collectionName}`, error);
    throw error;
  }
}

/** Create or overwrite a single document by id (merges with any existing fields). */
export async function setSingle<T extends object>(collectionName: string, id: string, data: T): Promise<void> {
  try {
    await setDoc(doc(db, collectionName, id), data as Record<string, unknown>, { merge: true });
    toast('Saved');
  } catch (error) {
    console.error(`Failed to save document ${id} in ${collectionName}`, error);
    toast('Could not save. Please try again.', 'error');
    throw error;
  }
}

export async function getAll<T>(collectionName: string): Promise<(T & { id: string })[]> {
  try {
    const snapshot = await getDocs(collection(db, collectionName));
    return snapshot.docs.map(d => ({ id: d.id, ...(d.data() as T) }));
  } catch (error) {
    console.error(`Failed to fetch documents from ${collectionName}`, error);
    throw error;
  }
}

export async function addItem<T extends object>(collectionName: string, data: T): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, collectionName), data as Record<string, unknown>);
    toast('Saved');
    return docRef.id;
  } catch (error) {
    console.error(`Failed to add document to ${collectionName}`, error);
    toast('Could not save. Please try again.', 'error');
    throw error;
  }
}

export async function updateItem<T extends object>(collectionName: string, id: string, data: Partial<T>): Promise<void> {
  try {
    await updateDoc(doc(db, collectionName, id), data as Record<string, unknown>);
    toast('Saved');
  } catch (error) {
    console.error(`Failed to update document ${id} in ${collectionName}`, error);
    toast('Could not save. Please try again.', 'error');
    throw error;
  }
}

export async function deleteItem(collectionName: string, id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, id));
    toast('Deleted');
  } catch (error) {
    console.error(`Failed to delete document ${id} from ${collectionName}`, error);
    toast('Could not delete. Please try again.', 'error');
    throw error;
  }
}
