"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function SurveyForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reward, setReward] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [status, setStatus] = useState("draft");

  const [loading, setLoading] = useState(false);

  async function createSurvey(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("surveys")
      .insert({
        title,
        description,
        reward,
        estimated_minutes: minutes,
        status,
        created_by: user?.id,
        provider: "infoconnect",
      });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Survey created!");

    router.push("/admin/surveys");
  }

  return (
    <form
      onSubmit={createSurvey}
      className="space-y-6 rounded-2xl bg-white p-8 shadow"
    >
      <div>
        <label className="font-medium">
          Survey Title
        </label>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-2 w-full rounded-xl border p-3"
          required
        />
      </div>

      <div>
        <label className="font-medium">
          Description
        </label>

        <textarea
          value={description}
          onChange={(e) =>
            setDescription(e.target.value)
          }
          rows={5}
          className="mt-2 w-full rounded-xl border p-3"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">

        <div>

          <label className="font-medium">
            Reward ($)
          </label>

          <input
            type="number"
            step="0.01"
            value={reward}
            onChange={(e) =>
              setReward(Number(e.target.value))
            }
            className="mt-2 w-full rounded-xl border p-3"
          />

        </div>

        <div>

          <label className="font-medium">
            Estimated Minutes
          </label>

          <input
            type="number"
            value={minutes}
            onChange={(e) =>
              setMinutes(Number(e.target.value))
            }
            className="mt-2 w-full rounded-xl border p-3"
          />

        </div>

      </div>

      <div>

        <label className="font-medium">
          Status
        </label>

        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value)
          }
          className="mt-2 w-full rounded-xl border p-3"
        >
          <option value="draft">
            Draft
          </option>

          <option value="published">
            Published
          </option>
        </select>

      </div>

      <button
        disabled={loading}
        className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
      >
        {loading ? "Saving..." : "Create Survey"}
      </button>

    </form>
  );
}