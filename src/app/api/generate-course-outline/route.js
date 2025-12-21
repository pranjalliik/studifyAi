import { NextResponse } from "next/server";
import { courseOutline } from "@/configs/aiModel";
import { createCourse } from "@/configs/db";
import { inngest } from "../../../inngest/client"; // Import our client


export async function POST(req) {
  try {
    const { courseId, content, purpose, difficulty, createdBy } = await req.json();
    
    // Validate input
    if (!courseId || !content || !purpose || !difficulty || !createdBy) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const PROMPT = `
Generate a study material for ${content} for ${purpose}.
The level of difficulty must be ${difficulty}.
              
STRICT OUTPUT RULES:
Output MUST be valid JSON only
The output must be directly JSON.parse()-able
STRUCTURE (FOLLOW EXACTLY):
{
"courseSummary": "string",
"chapters": [
{
"chapterTitle": "string",
"chapterSummary": "string",
"topics": ["string"]
}
]
}
CONTENT REQUIREMENTS (VERY IMPORTANT):
courseSummary:
Clearly describe what the course covers
chapters:
Each chapter must represent a logical learning step
Chapter titles must be clear and syllabus-like
chapterSummary:
Describe what the learner will study in that chapter
topics:
Each topic must be a concrete concept (not generic)
Example Topics should look like:
"What is X?"
"History and Applications of X"
"Installing X"
"Setting up Development Environment"
"Compiling and Running a Program"
"Basic Syntax Rules"
Now generate the response strictly in the JSON format above.
    `;
    

    // const aiResp = await courseOutline.sendMessage(PROMPT);
           
     //console.log("AI Response:", aiResp);

     //const aiResult = JSON.parse(aiResp.response.text());
    const dbRes = await createCourse(courseId, content, purpose, difficulty, {msg : 'course is currently generating'}, createdBy);

    //console.log("Database Insert Result:", dbRes);

    inngest.send({
      name : 'courseandch.generate' ,
      data : {
        courseinfo : dbRes.data[0] ,
        PROMPT : PROMPT
      }
    })
 


/*
  const result = await inngest.send({
    name : 'notes.generate' ,
    data : {
        course : dbRes.data[0]
    }
   })
*/

    return NextResponse.json({ result: dbRes });
  } catch (error) {
    console.error("Error in POST handler:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
