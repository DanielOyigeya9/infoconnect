"use client";

import { useEffect, useState } from "react";

import { Survey, SurveyOption, SurveyQuestion } from "@/types/survey";

import SurveyProgress from "./SurveyProgress";
import SurveyNavigation from "./SurveyNavigation";
import QuestionRenderer from "./QuestionRenderer";

import { useSurveyResponse } from "@/hooks/useSurveyResponse";
import { useSurveyAnswers } from "@/hooks/useSurveyAnswers";
import { toast } from "react-hot-toast/headless";

interface Props {
  survey: Survey;
  questions: SurveyQuestion[];
  options: SurveyOption[];
}

export default function SurveyPlayer({
  survey,
  questions,
  options,
}: Props) {
  const {
    responseId,
    loading: responseLoading,
  } = useSurveyResponse(
    survey.id,
    survey.reward,
    survey.provider
  );

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answer, setAnswer] = useState("");

  // Prevent double submission
  const [submitting, setSubmitting] = useState(false);

  const question = questions[currentQuestion];

  const questionOptions = options.filter(
    (option) => option.question_id === question?.id
  );

  const {
    loading,
    loadAnswer,
    saveAnswer,
    finishSurvey,
  } = useSurveyAnswers(responseId ?? "");

  useEffect(() => {
    async function loadCurrentAnswer() {
      if (!responseId || !question) return;

      const saved = await loadAnswer(question.id);

      setAnswer(saved);
    }

    loadCurrentAnswer();
  }, [responseId, question]);

  if (responseLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Preparing survey...
      </div>
    );
  }

  async function nextQuestion() {
    if (!question) return;

    if (question.required && !answer) {
      toast.error("Please answer this question.");
      return;
    }

    await saveAnswer(question.id, answer);

    setCurrentQuestion((prev) => prev + 1);
  }

  async function previousQuestion() {
    if (currentQuestion === 0) return;

    await saveAnswer(question.id, answer);

    setCurrentQuestion((prev) => prev - 1);
  }

  async function submitSurvey() {
    if (!question) return;

    // Already submitting
    if (submitting) return;

    setSubmitting(true);

    try {
      await saveAnswer(question.id, answer);

      await finishSurvey();

      toast.success("Survey Completed!");

      window.location.href = "/participant";
    } catch (error) {
      console.error(error);

      toast.error("Something went wrong while submitting your survey.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-8">

      <h1 className="text-4xl font-bold">
        {survey.title}
      </h1>

      <p className="mt-2 text-slate-500">
        {survey.description}
      </p>

      <SurveyProgress
        current={currentQuestion}
        total={questions.length}
      />

      <div className="mt-10 rounded-2xl bg-white p-8 shadow">

        <h2 className="text-2xl font-bold">
          {question.question}
        </h2>

        <div className="mt-8">

          <QuestionRenderer
            question={question}
            options={questionOptions}
            value={answer}
            onChange={setAnswer}
          />

        </div>

      </div>

      <SurveyNavigation
        isFirst={currentQuestion === 0}
        isLast={currentQuestion === questions.length - 1}
        loading={loading || submitting}
        onPrevious={previousQuestion}
        onNext={nextQuestion}
        onFinish={submitSurvey}
      />

    </div>
  );
}