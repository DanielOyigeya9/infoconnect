export interface Survey {
  id: string;
  title: string;
  description: string;
  reward: number;
  provider: string;
  estimated_minutes: number;
  status: string;
}

export interface SurveyQuestion {
  id: string;
  survey_id: string;
  question: string;
  type:
    | "text"
    | "textarea"
    | "number"
    | "email"
    | "date"
    | "radio"
    | "checkbox"
    | "select";
  required: boolean;
  position: number;
}

export interface SurveyOption {
  id: string;
  question_id: string;
  option_text: string;
  position: number;
}

export interface SurveyResponse {
  id: string;
  survey_id: string;
  user_id: string;
  provider: string;
  reward: number;
  status: "in_progress" | "completed";
  completed_at: string | null;
}

export interface SurveyAnswer {
  id: string;
  response_id: string;
  question_id: string;
  answer: string;
}