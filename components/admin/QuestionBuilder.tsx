"use client";

import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { supabase } from "@/lib/supabase/client";
import AddQuestionModal from "./AddQuestionModal";
import QuestionOptions from "./QuestionOptions";
import {
  Plus,
  Pencil,
  Trash2,
  GripVertical,
  CheckCircle2,
} from "lucide-react";

interface Survey {
  id: string;
}

interface Question {
  id: string;
  question: string;
  type: string;
  required: boolean;
  position: number;
}

export default function QuestionBuilder({
  survey,
}: {
  survey: Survey;
}) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [open, setOpen] = useState(false);

  // ✅ FIXED - Hook belongs inside the component
  const [editingQuestion, setEditingQuestion] =
    useState<Question | null>(null);

  async function loadQuestions() {
    const { data } = await supabase
      .from("survey_questions")
      .select("*")
      .eq("survey_id", survey.id)
      .order("position");

    setQuestions(data || []);
  }

  useEffect(() => {
    loadQuestions();
  }, []);

  function getTypeColor(type: string) {
    switch (type) {
      case "text":
        return "bg-blue-100 text-blue-700";

      case "textarea":
        return "bg-indigo-100 text-indigo-700";

      case "number":
        return "bg-green-100 text-green-700";

      case "radio":
        return "bg-purple-100 text-purple-700";

      case "checkbox":
        return "bg-orange-100 text-orange-700";

      case "select":
        return "bg-cyan-100 text-cyan-700";

      case "rating":
        return "bg-yellow-100 text-yellow-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  }

  return (
    <div className="mt-12">

      {/* Header */}

      <div className="mb-8 flex items-center justify-between">

        <div>

          <h2 className="text-3xl font-bold">
            Survey Questions
          </h2>

          <p className="mt-1 text-slate-500">
            Build your survey by adding questions below.
          </p>

        </div>

        <button
          onClick={() => {
            setEditingQuestion(null);
            setOpen(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-white shadow hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Question
        </button>

      </div>

      {questions.length === 0 && (

        <div className="rounded-2xl border border-dashed bg-white p-20 text-center">

          <h3 className="text-2xl font-bold">
            No Questions Yet
          </h3>

          <p className="mt-3 text-slate-500">
            Start building your survey by creating your first question.
          </p>

          <button
            onClick={() => {
              setEditingQuestion(null);
              setOpen(true);
            }}
            className="mt-8 rounded-xl bg-blue-600 px-6 py-3 text-white"
          >
            Create First Question
          </button>

        </div>

      )}

      <div className="space-y-6">

        {questions.map((question, index) => (

          <div
            key={question.id}
            className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-lg"
          >

            {/* Top */}

            <div className="flex items-center justify-between border-b bg-slate-50 px-6 py-5">

              <div>

                <div className="flex items-center gap-3">

                  <span className="text-xl font-bold">
                    {index + 1}.
                  </span>

                  <h3 className="text-xl font-bold">
                    {question.question}
                  </h3>

                </div>

                <div className="mt-3 flex gap-3">

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-medium ${getTypeColor(
                      question.type
                    )}`}
                  >
                    {question.type}
                  </span>

                  {question.required && (

                    <span className="flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-sm text-red-600">

                      <CheckCircle2 size={14} />

                      Required

                    </span>

                  )}

                </div>

              </div>

              <div className="flex items-center gap-2">

                {/* Edit */}

                <button
                  onClick={() => {
                    setEditingQuestion(question);
                    setOpen(true);
                  }}
                  className="rounded-lg p-3 hover:bg-yellow-100"
                >
                  <Pencil size={18} />
                </button>

                {/* Delete */}

                <button
                  onClick={async () => {
                    const confirmed = confirm(
                      "Delete this question?"
                    );

                    if (!confirmed) return;

                    const { error } = await supabase
                      .from("survey_questions")
                      .delete()
                      .eq("id", question.id);

                    if (error) {
                      toast.error(error.message);
                      return;
                    }

                    loadQuestions();
                  }}
                  className="rounded-lg p-3 text-red-600 hover:bg-red-100"
                >
                  <Trash2 size={18} />
                </button>

                {/* Drag */}

                <button
                  className="cursor-grab rounded-lg p-3 hover:bg-slate-100"
                >
                  <GripVertical size={18} />
                </button>

              </div>

            </div>

            {/* Preview */}

            <div className="p-6">

              {question.type === "text" && (

                <input
                  disabled
                  placeholder="Short answer"
                  className="w-full rounded-lg border bg-slate-50 p-3"
                />

              )}

              {question.type === "textarea" && (

                <textarea
                  disabled
                  placeholder="Long answer"
                  className="w-full rounded-lg border bg-slate-50 p-3"
                />

              )}

              {question.type === "number" && (

                <input
                  disabled
                  type="number"
                  placeholder="Number"
                  className="w-full rounded-lg border bg-slate-50 p-3"
                />

              )}

              {["radio", "checkbox", "select"].includes(question.type) && (

                <QuestionOptions
                  questionId={question.id}
                />

              )}

            </div>

          </div>

        ))}

      </div>

      {open && (
        <AddQuestionModal
          surveyId={survey.id}
          editingQuestion={editingQuestion ?? undefined}
          close={() => {
            setOpen(false);
            setEditingQuestion(null);
            loadQuestions();
          }}
        />
      )}

    </div>
  );
}