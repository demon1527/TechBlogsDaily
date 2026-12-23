import type { User } from "firebase/auth";

// These checks only decide what the UI shows. Permissions are enforced by
// firestore.rules, which must list the same UIDs.
export const ADMIN_UIDS = [
  "cZtB7jUCLoMRyTx47qRxOzi4Xhf2",
  "U5pOqTAD83VFxzU3KWgqGnbsFyW2",
];

export async function isAdminUser(user: User): Promise<boolean> {
  if (ADMIN_UIDS.includes(user.uid)) return true;

  const { claims } = await user.getIdTokenResult();
  return claims.admin === true;
}
