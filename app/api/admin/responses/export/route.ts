import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {

    const surveyId =
        req.nextUrl.searchParams.get("surveyId");

    if (!surveyId) {

        return NextResponse.json(
            {
                error: "Survey ID required",
            },
            {
                status: 400,
            }
        );

    }

    const supabase = await createClient();

    //--------------------------------------------------
    // Survey
    //--------------------------------------------------

    const { data: survey } =
        await supabase
            .from("surveys")
            .select("title")
            .eq("id", surveyId)
            .single();

    if (!survey) {

        return NextResponse.json(
            {
                error: "Survey not found",
            },
            {
                status: 404,
            }
        );

    }

    //--------------------------------------------------
    // Questions
    //--------------------------------------------------

    const { data: questions } =
        await supabase
            .from("survey_questions")
            .select("*")
            .eq("survey_id", surveyId)
            .order("position");

    //--------------------------------------------------
    // Options
    //--------------------------------------------------

    const questionIds =
        questions?.map((q) => q.id) ?? [];

    const { data: options } =
        await supabase
            .from("survey_options")
            .select("*")
            .in("question_id", questionIds);

    //--------------------------------------------------
    // Responses
    //--------------------------------------------------

    const { data: responses } =
        await supabase
            .from("survey_responses")
            .select("*")
            .eq("survey_id", surveyId)
            .order("completed_at");

    if (!responses?.length) {

        return NextResponse.json(
            {
                error: "No responses found",
            },
            {
                status: 404,
            }
        );

    }

    //--------------------------------------------------
    // Profiles
    //--------------------------------------------------

    const userIds =
        responses.map((r) => r.user_id);

    const { data: profiles } =
        await supabase
            .from("profiles")
            .select("id,full_name,country")
            .in("id", userIds);

    //--------------------------------------------------
    // Answers
    //--------------------------------------------------

    const responseIds =
        responses.map((r) => r.id);

    const { data: answers } =
        await supabase
            .from("survey_answers")
            .select("*")
            .in("response_id", responseIds);

    //--------------------------------------------------
    // Build lookup maps
    //--------------------------------------------------

    const profileMap = new Map();

    profiles?.forEach((profile) => {

        profileMap.set(profile.id, profile);

    });

    const optionMap = new Map();

    options?.forEach((option) => {

        optionMap.set(
            option.id,
            option.option_text
        );

    });

    const answerMap = new Map();

    answers?.forEach((answer) => {

        answerMap.set(
            `${answer.response_id}_${answer.question_id}`,
            answer.answer
        );

    });
        //--------------------------------------------------
    // CSV Header
    //--------------------------------------------------

    const headers = [

        "Respondent",

        "Country",

        "Submitted",

        ...questions!.map(
            (q) => q.question
        ),

    ];

    //--------------------------------------------------
    // CSV Rows
    //--------------------------------------------------

    const rows = responses.map((response) => {

        const profile =
            profileMap.get(response.user_id);

        const row: string[] = [

            profile?.full_name ?? "",

            profile?.country ?? "",

            response.completed_at
                ? new Date(
                      response.completed_at
                  ).toLocaleString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                  })
                : "",

        ];

        //--------------------------------------------------
        // Answers
        //--------------------------------------------------

        questions!.forEach((question) => {

            const key =
                `${response.id}_${question.id}`;

            const rawAnswer =
                answerMap.get(key);

            //--------------------------------------------------
            // Empty answer
            //--------------------------------------------------

            if (
                rawAnswer === null ||
                rawAnswer === undefined ||
                rawAnswer === ""
            ) {

                row.push("");

                return;

            }

            //--------------------------------------------------
            // Checkbox (JSON Array)
            //--------------------------------------------------

            if (
                question.type === "checkbox"
            ) {

                try {

                    const ids =
                        JSON.parse(rawAnswer);

                    if (
                        Array.isArray(ids)
                    ) {

                        const labels =
                            ids.map(
                                (
                                    id: string
                                ) =>
                                    optionMap.get(
                                        id
                                    ) ?? id
                            );

                        row.push(
                            labels.join(", ")
                        );

                        return;

                    }

                } catch {

                    row.push(rawAnswer);

                    return;

                }

            }

            //--------------------------------------------------
            // Radio / Select
            //--------------------------------------------------

            if (

                question.type === "radio" ||

                question.type === "select"

            ) {

                row.push(

                    optionMap.get(rawAnswer) ??

                        rawAnswer

                );

                return;

            }

            //--------------------------------------------------
            // Everything else
            //--------------------------------------------------

            row.push(rawAnswer);

        });

        return row;

    });
        //--------------------------------------------------
    // Escape CSV values
    //--------------------------------------------------

    const escapeCSV = (value: any) => {

        if (value === null || value === undefined) {

            return "";

        }

        const stringValue = String(value);

        return `"${stringValue.replace(/"/g, '""')}"`;

    };

    //--------------------------------------------------
    // Build CSV
    //--------------------------------------------------

    const csvRows = [

        headers,

        ...rows,

    ].map((row) =>

        row.map(escapeCSV).join(",")

    );

    const csvContent = csvRows.join("\n");

    //--------------------------------------------------
    // Download
    //--------------------------------------------------

    const filename = `${survey.title
        .replace(/[^a-zA-Z0-9]/g, "_")
        .toLowerCase()}_responses.csv`;

    return new NextResponse(csvContent, {

        headers: {

            "Content-Type":
                "text/csv; charset=utf-8",

            "Content-Disposition":
                `attachment; filename="${filename}"`,

            "Cache-Control":
                "no-cache",

        },

    });

}