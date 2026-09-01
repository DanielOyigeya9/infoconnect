"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";

export default function TestSignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function testSignup() {
    setLoading(true);
    setResult("Testing signup...");

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      console.log("SUPABASE SIGNUP RESULT:", {
        data,
        error,
      });

      if (error) {
        setResult(
          `ERROR: ${error.message}\n\nCode: ${error.code ?? "none"}`
        );
      } else {
        setResult(
          `SUCCESS!\n\nUser ID: ${
            data.user?.id ?? "No user returned"
          }\n\nEmail: ${
            data.user?.email ?? "No email returned"
          }\n\nCheck your email if confirmation is enabled.`
        );
      }
    } catch (err) {
      console.error("UNEXPECTED ERROR:", err);

      setResult(
        `UNEXPECTED ERROR:\n\n${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }

    setLoading(false);
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "500px",
          border: "1px solid #ddd",
          borderRadius: "12px",
          padding: "30px",
        }}
      >
        <h1>Supabase Signup Test</h1>

        <p>
          This is a completely separate test from the
          normal InfoConnect signup page.
        </p>

        <div style={{ marginBottom: "15px" }}>
          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="test@example.com"
            style={{
              display: "block",
              width: "100%",
              padding: "12px",
              marginTop: "5px",
              border: "1px solid #ccc",
              borderRadius: "8px",
            }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Password</label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Test password"
            style={{
              display: "block",
              width: "100%",
              padding: "12px",
              marginTop: "5px",
              border: "1px solid #ccc",
              borderRadius: "8px",
            }}
          />
        </div>

        <button
          onClick={testSignup}
          disabled={loading || !email || !password}
          style={{
            width: "100%",
            padding: "12px",
            border: "none",
            borderRadius: "8px",
            background: "#111",
            color: "white",
            cursor: "pointer",
          }}
        >
          {loading ? "Testing..." : "Test Signup"}
        </button>

        {result && (
          <pre
            style={{
              marginTop: "20px",
              padding: "15px",
              background: "#f5f5f5",
              borderRadius: "8px",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {result}
          </pre>
        )}
      </div>
    </main>
  );
}