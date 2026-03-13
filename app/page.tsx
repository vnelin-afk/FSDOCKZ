"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Select = dynamic(() => import("react-select"), { ssr: false });

type Client = { id: string; [key: string]: string };
type Template = { id: string; name: string };

const selectStyles = {
  control: (base: any) => ({
    ...base,
    background: "#ffffff",
    borderColor: "#d1d5db",
    boxShadow: "none",
  }),
  menu: (base: any) => ({
    ...base,
    background: "#ffffff",
    color: "#111827",
  }),
  option: (base: any, state: any) => ({
    ...base,
    background: state.isFocused ? "#eef2ff" : "#ffffff",
    color: "#111827",
  }),
  multiValue: (base: any) => ({
    ...base,
    background: "#e0e7ff",
  }),
};

export default function Home() {
  const [clients, setClients] = useState<Client[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedClientIds, setSelectedClientIds] = useState<string[]>([]);
  const [selectedTemplateIds, setSelectedTemplateIds] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedDocUrl, setGeneratedDocUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchClients() {
      const res = await fetch("/api/clients");
      const data = await res.json();
      setClients(data);
    }
    async function fetchTemplates() {
      const res = await fetch("/api/templates");
      const data = await res.json();
      setTemplates(data);
    }
    fetchClients();
    fetchTemplates();
  }, []);

  async function handleGenerate() {
    if (selectedClientIds.length === 0 || selectedTemplateIds.length === 0) {
      setError("Оберіть клієнтів та шаблони");
      return;
    }
    setLoading(true);
    setError(null);
    setGeneratedDocUrl(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientIds: selectedClientIds,
          templateIds: selectedTemplateIds,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Помилка генерації");
      setGeneratedDocUrl(data.docUrl);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f1f3f5",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui",
      }}
    >
      <div
        style={{
          width: 500,
          background: "#ffffff",
          padding: 40,
          borderRadius: 12,
          border: "1px solid #e5e7eb",
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
        }}
      >
        <h1
          style={{
            marginBottom: 30,
            fontWeight: 700,
            fontSize: 28,
            color: "#1f2937",
            letterSpacing: "-0.02em",
            lineHeight: 1.2,
          }}
        >
          Генератор документів
        </h1>

        <label
          style={{ fontSize: 14, fontWeight: 500, color: "#374151" }}
          htmlFor="client-select"
        >
          Клієнти
        </label>
        <Select
          isMulti
          options={clients.map((c) => ({ value: c.id, label: c["Назва компанії"] || c.id }))}
          onChange={(selected: any) =>
            setSelectedClientIds(Array.isArray(selected) ? selected.map((s: any) => s.value) : [])
          }
          placeholder="Оберіть клієнтів"
          styles={selectStyles}
          inputId="client-select"
        />

        <label
          style={{ fontSize: 14, fontWeight: 500, color: "#374151", marginTop: 20, display: "block" }}
          htmlFor="template-select"
        >
          Шаблони
        </label>
        <Select
          isMulti
          options={templates.map((t) => ({ value: t.id, label: t.name }))}
          onChange={(selected: any) =>
            setSelectedTemplateIds(Array.isArray(selected) ? selected.map((s: any) => s.value) : [])
          }
          placeholder="Оберіть шаблони"
          styles={selectStyles}
          inputId="template-select"
        />

        <label
          style={{ fontSize: 14, fontWeight: 500, color: "#374151", marginTop: 20, display: "block" }}
          htmlFor="notes"
        >
          Нотатки для ШІ
        </label>
        <textarea
          id="notes"
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Наприклад: поставити дату сьогодні"
          style={{
            width: "100%",
            padding: 12,
            marginTop: 6,
            marginBottom: 20,
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: 6,
            fontSize: 16,
            fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
            color: "#374151",
            resize: "vertical",
          }}
        />

        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{
            marginTop: 20,
            width: "100%",
            padding: 12,
            background: "#4f46e5",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 500,
            cursor: "pointer",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "#4338ca")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#4f46e5")}
        >
          {loading ? "Генеруємо..." : "Згенерувати документ"}
        </button>

        {error && <p style={{ color: "red", marginTop: 15 }}>{error}</p>}

        {generatedDocUrl && (
          <div style={{ marginTop: 20 }}>
            <p>Документ створено</p>
            <a href={generatedDocUrl} target="_blank" rel="noopener noreferrer">
              Відкрити документ
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
