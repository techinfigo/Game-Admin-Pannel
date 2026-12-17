import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { SiteSettings } from "../types";
import { toast } from "../lib/toast";

const SETTINGS_DOC_REF = doc(db, "settings", "site");

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const snapshot = await getDoc(SETTINGS_DOC_REF);
  if (!snapshot.exists()) {
    return null;
  }
  return snapshot.data() as SiteSettings;
}

export async function saveSiteSettings(data: SiteSettings): Promise<void> {
  try {
    await setDoc(SETTINGS_DOC_REF, data, { merge: true });
    toast('Settings saved');
  } catch (error) {
    toast('Could not save settings. Please try again.', 'error');
    throw error;
  }
}
