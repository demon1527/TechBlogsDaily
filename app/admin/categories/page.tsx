"use client";

import { useEffect, useState } from "react";

import {
  subscribeToCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  migrateDefaultCategories,
  type Category,
} from "../../lib/firebase/categories";

export default function AdminSection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    migrateDefaultCategories().catch((err) => {
  console.error("Category migration failed:", err);
});
    const unsubscribe = subscribeToCategories(
      (data) => {
        setCategories(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Categories error:", err);
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  function resetForm() {
    setName("");
    setEditingId(null);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanName = name.trim();

    if (!cleanName) {
      setError("Please enter a category name.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === cleanName.toLowerCase() &&
        category.id !== editingId,
    );

    if (duplicate) {
      setError("This category already exists.");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess("");

    try {
      if (editingId) {
        await updateCategory(editingId, cleanName);
        setSuccess("Category updated successfully.");
      } else {
        await addCategory(cleanName);
        setSuccess("Category added successfully.");
      }

      resetForm();
    } catch (err) {
      console.error("Category save failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  }

  function startEditing(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setError(null);
    setSuccess("");
  }

  async function handleDelete(category: Category) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    );

    if (!confirmed) return;

    setDeletingId(category.id);
    setError(null);
    setSuccess("");

    try {
      await deleteCategory(category.id);

      if (editingId === category.id) {
        resetForm();
      }

      setSuccess("Category deleted successfully.");
    } catch (err) {
      console.error("Category deletion failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete category.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <header className="tp-admin-heading">
        <div>
          <p className="tp-admin-eyebrow">ADMIN STUDIO</p>
          <h1>Categories</h1>
          <p>Organize articles by topic.</p>
        </div>
      </header>

      <section className="tp-admin-card tp-admin-recent">
        <div style={{ marginBottom: "24px" }}>
          <h2>{editingId ? "Edit Category" : "Add New Category"}</h2>
          <p>
            {editingId
              ? "Update the name of your existing category."
              : "Create a category to organize your articles."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "24px",
          }}
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter category name..."
            maxLength={50}
            disabled={saving}
            style={{
              flex: "1",
              minWidth: "220px",
              padding: "13px 15px",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.04)",
              color: "inherit",
              fontSize: "14px",
            }}
          />

          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "12px 22px",
              borderRadius: "8px",
              border: "none",
              background: "#ffcc00",
              color: "#111",
              fontWeight: 700,
              cursor: saving ? "wait" : "pointer",
            }}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "+ Add Category"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              style={{
                padding: "12px 18px",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.2)",
                background: "transparent",
                color: "inherit",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          )}
        </form>

        {error && (
          <div
            style={{
              padding: "13px",
              marginBottom: "16px",
              borderRadius: "8px",
              background: "rgba(255,70,70,0.08)",
              color: "#ff7777",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              padding: "13px",
              marginBottom: "16px",
              borderRadius: "8px",
              background: "rgba(70,200,120,0.08)",
              color: "#65d995",
              fontSize: "13px",
            }}
          >
            {success}
          </div>
        )}
      </section>

      <section
        className="tp-admin-card tp-admin-recent"
        style={{ marginTop: "22px" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "22px",
          }}
        >
          <div>
            <h2>All Categories</h2>
            <p>Manage your website's article categories.</p>
          </div>

          <strong
            style={{
              padding: "10px 15px",
              borderRadius: "8px",
              background: "rgba(255,204,0,0.10)",
              color: "#ffcc00",
            }}
          >
            {categories.length} Total
          </strong>
        </div>

        {loading ? (
          <p>Loading categories...</p>
        ) : error && categories.length === 0 ? (
          <p>Unable to load categories.</p>
        ) : categories.length === 0 ? (
          <p>
            No categories yet. Add your first category above.
          </p>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {categories.map((category) => (
              <div
                key={category.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "15px",
                  flexWrap: "wrap",
                  padding: "17px",
                  borderRadius: "9px",
                  border: "1px solid rgba(255,255,255,0.09)",
                  background: "rgba(255,255,255,0.02)",
                }}
              >
                <div>
                  <h3
                    style={{
                      margin: "0 0 5px",
                      fontSize: "15px",
                    }}
                  >
                    {category.name}
                  </h3>

                  <span
                    style={{
                      fontSize: "12px",
                      opacity: 0.5,
                    }}
                  >
                    /category/{category.slug}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "9px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => startEditing(category)}
                    style={{
                      padding: "9px 14px",
                      borderRadius: "6px",
                      border: "1px solid rgba(255,204,0,0.5)",
                      background: "transparent",
                      color: "#ffcc00",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(category)}
                    disabled={deletingId === category.id}
                    style={{
                      padding: "9px 14px",
                      borderRadius: "6px",
                      border: "1px solid rgba(255,70,70,0.5)",
                      background: "rgba(255,70,70,0.07)",
                      color: "#ff7777",
                      fontWeight: 600,
                      cursor: "pointer",
                      opacity: deletingId === category.id ? 0.5 : 1,
                    }}
                  >
                    {deletingId === category.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}