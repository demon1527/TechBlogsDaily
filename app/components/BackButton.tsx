"use client";

import { useRouter } from "next/navigation";

export default function BackButton({
  label = "Back",
}: {
  label?: string;
}) {
  const router = useRouter();

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="back-button"
    >
      ← {label}
    </button>
  );
}