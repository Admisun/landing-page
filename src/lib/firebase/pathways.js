import { db } from '@/lib/firebase/config';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { normalizeRecord } from '@/lib/mbaPathways';

const PATHWAYS_COLLECTION = 'mba_pathways';

/**
 * Reads the published MBA pathway records from Firestore in the browser.
 *
 * The query filters on `published == true`; the Firestore rule only allows
 * reading published records, so a query without that filter is rejected.
 *
 * @returns {Promise<Object[]>} Normalized records (not yet ordered or de-duplicated).
 * @throws {Error} "Pathway data could not be loaded" when the read fails.
 */
export async function fetchPublishedPathways() {
  try {
    const pathwaysQuery = query(
      collection(db, PATHWAYS_COLLECTION),
      where('published', '==', true)
    );
    const snapshot = await getDocs(pathwaysQuery);

    return snapshot.docs
      .map((document) => normalizeRecord(document.data(), document.id))
      .filter(Boolean);
  } catch (error) {
    throw new Error('Pathway data could not be loaded', { cause: error });
  }
}

export { PATHWAYS_COLLECTION };
