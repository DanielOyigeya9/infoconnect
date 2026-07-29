"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase/client";
import toast from "react-hot-toast";
import {
  Type,
  AlignLeft,
  Hash,
  Mail,
  CircleDot,
  CheckSquare,
  List,
  Star,
  Calendar,
} from "lucide-react";

interface EditingQuestion {
  id: string;
  question: string;
  type: string;
  required: boolean;
}

interface Props {
  surveyId: string;
  close: () => void;
  editingQuestion?: EditingQuestion;
}

const questionTypes = [
  {
    value: "text",
    label: "Short Text",
    icon: Type,
  },
  {
    value: "textarea",
    label: "Paragraph",
    icon: AlignLeft,
  },
  {
    value: "number",
    label: "Number",
    icon: Hash,
  },
  {
    value: "email",
    label: "Email",
    icon: Mail,
  },
  {
    value: "radio",
    label: "Multiple Choice",
    icon: CircleDot,
  },
  {
    value: "checkbox",
    label: "Checkbox",
    icon: CheckSquare,
  },
  {
    value: "select",
    label: "Dropdown",
    icon: List,
  },
  {
    value: "rating",
    label: "Rating",
    icon: Star,
  },
  {
    value: "date",
    label: "Date",
    icon: Calendar,
  },
];

export default function AddQuestionModal({
  surveyId,
  close,
  editingQuestion,
}: Props) {
  const [question, setQuestion] = useState(
    editingQuestion?.question ?? ""
  );

  const [type, setType] = useState(
    editingQuestion?.type ?? "text"
  );

  const [required, setRequired] = useState(
    editingQuestion?.required ?? true
  );

  async function saveQuestion() {
    if (!question.trim()) {
      toast.error("Please enter a question.");
      return;
    }

    let error;

    if (editingQuestion) {
      const response = await supabase
        .from("survey_questions")
        .update({
          question,
          type,
          required,
        })
        .eq("id", editingQuestion.id);

      error = response.error;
    } else {
      // Get the highest current position
      const { data: lastQuestion } = await supabase
        .from("survey_questions")
        .select("position")
        .eq("survey_id", surveyId)
        .order("position", { ascending: false })
        .limit(1)
        .maybeSingle();

      const nextPosition =
        (lastQuestion?.position ?? 0) + 1;

      const response = await supabase
        .from("survey_questions")
        .insert({
          survey_id: surveyId,
          question,
          type,
          required,
          position: nextPosition,
        });

      error = response.error;
    }

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success(
      editingQuestion
        ? "Question updated!"
        : "Question added!"
    );

    close();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm p-6">
      <div className="flex min-h-full items-center justify-center">
        <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl">

          {/* Header */}

          <div className="border-b p-8">
            <h2 className="text-3xl font-bold">
              {editingQuestion
                ? "Edit Question"
                : "Add Question"}
            </h2>

            <p className="mt-2 text-slate-500">
              Configure your survey question.
            </p>
          </div>

          {/* Body */}

          <div className="space-y-8 p-8">

            <div>
              <label className="mb-2 block font-semibold">
                Question
              </label>

              <input
                value={question}
                onChange={(e) =>
                  setQuestion(e.target.value)
                }
                placeholder="Enter your question..."
                className="w-full rounded-2xl border p-4 outline-none transition focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-4 block font-semibold">
                Question Type
              </label>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">

                {questionTypes.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        setType(item.value)
                      }
                      className={`rounded-2xl border p-5 transition ${
                        type === item.value
                          ? "border-blue-600 bg-blue-50 shadow"
                          : "hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <Icon
                        size={26}
                        className="mx-auto mb-3"
                      />

                      <p className="text-sm font-semibold">
                        {item.label}
                      </p>
                    </button>
                  );
                })}

              </div>
            </div>

            <div className="rounded-2xl border p-5">
              <label className="flex items-center gap-3">

                <input
                  type="checkbox"
                  checked={required}
                  onChange={(e) =>
                    setRequired(e.target.checked)
                  }
                />

                <span className="font-semibold">
                  Required Question
                </span>

              </label>
            </div>

          </div>

          {/* Footer */}

          <div className="sticky bottom-0 flex justify-end gap-4 border-t bg-white p-6">

            <button
              onClick={close}
              className="rounded-xl border px-6 py-3 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              onClick={saveQuestion}
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              {editingQuestion
                ? "Save Changes"
                : "Add Question"}
            </button>

          </div>

        </div>
      </div>
    </div>
  );
}