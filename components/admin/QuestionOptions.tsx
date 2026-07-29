"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

interface Option {
  id: string;
  option_text: string;
  position: number;
}

export default function QuestionOptions({
  questionId,
}: {
  questionId: string;
}) {
  const [options, setOptions] = useState<Option[]>([]);
  const [text, setText] = useState("");

  async function loadOptions() {
    const { data } = await supabase
      .from("survey_options")
      .select("*")
      .eq("question_id", questionId)
      .order("position");

    setOptions(data || []);
  }

  useEffect(() => {
    loadOptions();
  }, []);

  async function addOption() {
    if (!text.trim()) return;

    await supabase.from("survey_options").insert({
      question_id: questionId,
      option_text: text,
      position: options.length + 1,
    });

    setText("");

    loadOptions();
  }

  async function deleteOption(id: string) {
    await supabase
      .from("survey_options")
      .delete()
      .eq("id", id);

    loadOptions();
  }

  return (
    <div className="mt-5">

      <h4 className="font-semibold">
        Options
      </h4>

      <div className="mt-3 space-y-3">

        {options.map((option) => (

          <div
            key={option.id}
            className="flex items-center justify-between rounded-lg border p-3"
          >

            <span>{option.option_text}</span>

            <button
              onClick={() => deleteOption(option.id)}
              className="text-red-600"
            >
              Delete
            </button>

          </div>

        ))}

      </div>

      <div className="mt-5 flex gap-3">

        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Option..."
          className="flex-1 rounded-lg border p-3"
        />

        <button
          onClick={addOption}
          className="rounded-lg bg-blue-600 px-5 text-white"
        >
          Add
        </button>

      </div>

    </div>
  );
}