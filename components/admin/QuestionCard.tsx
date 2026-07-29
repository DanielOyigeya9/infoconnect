"use client";

import {
  Trash2,
  Pencil,
  GripVertical,
  Type,
  CheckSquare,
  List,
  Star,
  Hash,
} from "lucide-react";

import QuestionOptions from "./QuestionOptions";

interface Props {
  question: any;
}

export default function QuestionCard({
  question,
}: Props) {
  function renderPreview() {
    switch (question.type) {
      case "text":
        return (
          <input
            disabled
            placeholder="Text answer..."
            className="mt-3 w-full rounded-lg border p-3 bg-slate-50"
          />
        );

      case "number":
        return (
          <input
            disabled
            type="number"
            placeholder="Number..."
            className="mt-3 w-full rounded-lg border p-3 bg-slate-50"
          />
        );

      case "textarea":
        return (
          <textarea
            disabled
            placeholder="Long answer..."
            className="mt-3 w-full rounded-lg border p-3 bg-slate-50"
          />
        );

      case "rating":
        return (
          <div className="mt-4 flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={22}
                className="text-yellow-500"
              />
            ))}
          </div>
        );

      default:
        return null;
    }
  }

  function badge() {
    switch (question.type) {
      case "text":
        return (
          <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700 text-sm">
            Text
          </span>
        );

      case "textarea":
        return (
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-indigo-700 text-sm">
            Paragraph
          </span>
        );

      case "number":
        return (
          <span className="rounded-full bg-green-100 px-3 py-1 text-green-700 text-sm">
            Number
          </span>
        );

      case "radio":
        return (
          <span className="rounded-full bg-purple-100 px-3 py-1 text-purple-700 text-sm">
            Radio
          </span>
        );

      case "checkbox":
        return (
          <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-700 text-sm">
            Checkbox
          </span>
        );

      case "select":
        return (
          <span className="rounded-full bg-cyan-100 px-3 py-1 text-cyan-700 text-sm">
            Dropdown
          </span>
        );

      case "rating":
        return (
          <span className="rounded-full bg-yellow-100 px-3 py-1 text-yellow-700 text-sm">
            Rating
          </span>
        );

      default:
        return (
          <span className="rounded-full bg-slate-100 px-3 py-1">
            {question.type}
          </span>
        );
    }
  }

  return (
    <div className="rounded-2xl border bg-white shadow-sm hover:shadow-md transition">

      <div className="flex items-center justify-between border-b p-6">

        <div>

          <h3 className="text-xl font-bold">
            {question.question}
          </h3>

          <div className="mt-3 flex items-center gap-3">

            {badge()}

            {question.required && (
              <span className="rounded-full bg-red-100 px-3 py-1 text-red-600 text-sm">
                Required
              </span>
            )}

          </div>

        </div>

        <div className="flex items-center gap-2">

          <button className="rounded-xl p-3 hover:bg-slate-100">
            <Pencil size={18} />
          </button>

          <button className="rounded-xl p-3 hover:bg-red-100 text-red-600">
            <Trash2 size={18} />
          </button>

          <button className="rounded-xl p-3 hover:bg-slate-100 cursor-grab">
            <GripVertical size={18} />
          </button>

        </div>

      </div>

      <div className="p-6">

        {renderPreview()}

        {["radio", "checkbox", "select"].includes(
          question.type
        ) && (
          <QuestionOptions
            questionId={question.id}
          />
        )}

      </div>

    </div>
  );
}