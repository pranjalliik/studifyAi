import { GoogleGenAI } from "@google/genai";

export const gemini = new GoogleGenAI({
  apiKey:  process.env.NEXT_PUBLIC_GEMINI_API_KEY,
});

export  const courseOutline = async (prompt)=>{
  const courseOutlineResponse = await gemini.models.generateContent({
    model: "gemini-3-flash-preview",
    config: {
      temperature: 0.7,
      responseMimeType: "application/json",
      maxOutputTokens: 4000,
    },
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
  });
  
  return courseOutlineResponse;
}

export const createChapterModel = async (prompt)=>{
  const createChapterModelResponse = await gemini.models.generateContent({
    model: "gemini-3-flash-preview",
    config: {
      temperature: 0.7,
      responseMimeType: "application/json",
      maxOutputTokens: 4000,
    },
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
  });
  
  return createChapterModelResponse;
}


export const flashCardModel = async (prompt)=>{
  const flashCardModelResponse = await gemini.models.generateContent({
    model: "gemini-3-flash-preview",
    config: {
      temperature: 0.7,
      responseMimeType: "application/json",
      maxOutputTokens: 4000,
    },
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
  });
  
  return flashCardModelResponse;
}


export const quizModel = async (prompt)=>{
  const quizModelResponse = await gemini.models.generateContent({
    model: "gemini-3-flash-preview",
    config: {
      temperature: 0.7,
      responseMimeType: "application/json",
      maxOutputTokens: 4000,
    },
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
  })

  return quizModelResponse;
}

