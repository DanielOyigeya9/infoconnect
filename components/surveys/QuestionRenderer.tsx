"use client";

import {
  SurveyOption,
  SurveyQuestion,
} from "@/types/survey";

interface Props {
  question: SurveyQuestion;
  options: SurveyOption[];
  value: string;
  onChange: (value: string) => void;
}

export default function QuestionRenderer({
  question,
  options,
  value,
  onChange,
}: Props) {
  switch (question.type) {
    case "text":
      return (
        <input
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          className="w-full rounded-xl border p-4"
          placeholder="Your answer..."
        />
      );

    case "textarea":
      return (
        <textarea
          rows={5}
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          className="w-full rounded-xl border p-4"
        />
      );

    case "number":
      return (
        <input
          type="number"
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          className="w-full rounded-xl border p-4"
        />
      );

    case "email":
      return (
        <input
          type="email"
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          className="w-full rounded-xl border p-4"
        />
      );

    case "date":
      return (
        <input
          type="date"
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          className="w-full rounded-xl border p-4"
        />
      );

    case "radio":
      return (
        <div className="space-y-3">
          {options.map((option) => (
            <label
              key={option.id}
              className="flex items-center gap-3"
            >
              <input
                type="radio"
                checked={value === option.id}
                onChange={() =>
                  onChange(option.id)
                }
              />

              {option.option_text}
            </label>
          ))}
        </div>
      );

    case "checkbox":
     let selected: string[] = [];

try {
  selected = value ? JSON.parse(value) : [];
} catch {
  selected = [];
}

      return (
        <div className="space-y-3">
          {options.map((option) => (
            <label
              key={option.id}
              className="flex items-center gap-3"
            >
              <input
                type="checkbox"
                checked={selected.includes(
                  option.id
                )}
                onChange={(e) => {
                  let values = [...selected];

                  if (e.target.checked) {
                    values.push(option.id);
                  } else {
                    values = values.filter(
                      (v) => v !== option.id
                    );
                  }

                  onChange(
                    JSON.stringify(values)
                  );
                }}
              />

              {option.option_text}
            </label>
          ))}
        </div>
      );

    case "select":
      return (
        <select
          value={value}
          onChange={(e) =>
            onChange(e.target.value)
          }
          className="w-full rounded-xl border p-4"
        >
          <option value="">
            Select...
          </option>

          {options.map((option) => (
            <option
              key={option.id}
              value={option.id}
            >
              {option.option_text}
            </option>
          ))}
        </select>
      );

    default:
      return null;
  }
}