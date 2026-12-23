import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "./firestore";
import { logAdminActivity } from "./activity";

export type AdFormat = "auto" | "horizontal" | "rectangle" | "vertical";

export type AdPlacement = {
  id: string;
  label: string;
  enabled: boolean;
  clientId: string;
  slotId: string;
  format: AdFormat;
  updatedAt: Date | null;
};

export type AdPlacementInput = Omit<AdPlacement, "id" | "updatedAt">;

const placementsRef = collection(db, "adPlacements");

function validatePlacementId(value: string) {
  const id = value.trim().toLowerCase();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 64) {
    throw new Error("Placement ID must use lowercase letters, numbers and hyphens.");
  }

  return id;
}

function validatePlacement(input: AdPlacementInput) {
  const label = input.label.trim();
  const clientId = input.clientId.trim();
  const slotId = input.slotId.trim();

  if (!label || label.length > 100) {
    throw new Error("Placement label must be between 1 and 100 characters.");
  }

  if (input.enabled && !/^ca-pub-\d{16}$/.test(clientId)) {
    throw new Error("Enter a valid AdSense publisher ID (ca-pub- followed by 16 digits).");
  }

  if (input.enabled && !/^\d{1,30}$/.test(slotId)) {
    throw new Error("Enter a valid numeric AdSense ad slot ID.");
  }

  return {
    label,
    enabled: input.enabled,
    clientId,
    slotId,
    format: input.format,
  };
}

function mapPlacement(id: string, data: Record<string, any>): AdPlacement {
  const format: AdFormat =
    data.format === "horizontal" ||
    data.format === "rectangle" ||
    data.format === "vertical"
      ? data.format
      : "auto";

  return {
    id,
    label: data.label ?? id,
    enabled: data.enabled === true,
    clientId: data.clientId ?? "",
    slotId: data.slotId ?? "",
    format,
    updatedAt: data.updatedAt?.toDate?.() ?? null,
  };
}

export function subscribeToAdPlacements(
  onData: (placements: AdPlacement[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(placementsRef, orderBy("label", "asc")),
    (snapshot) => {
      onData(snapshot.docs.map((item) => mapPlacement(item.id, item.data())));
    },
    onError,
  );
}

export function subscribeToAdPlacement(
  id: string,
  onData: (placement: AdPlacement | null) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    doc(db, "adPlacements", id),
    (snapshot) => {
      onData(snapshot.exists() ? mapPlacement(snapshot.id, snapshot.data()) : null);
    },
    onError,
  );
}

export async function saveAdPlacement(
  rawId: string,
  input: AdPlacementInput,
) {
  const id = validatePlacementId(rawId);
  const placement = validatePlacement(input);
  const reference = doc(db, "adPlacements", id);
  const existing = await getDoc(reference);

  if (existing.exists()) {
    await updateDoc(reference, {
      ...placement,
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(reference, {
      ...placement,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  await logAdminActivity("Updated advertisement placement: " + id);
}

export async function deleteAdPlacement(id: string) {
  await deleteDoc(doc(db, "adPlacements", id));
  await logAdminActivity("Deleted advertisement placement: " + id);
}
