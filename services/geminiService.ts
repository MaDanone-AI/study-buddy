
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiInput, QuizData, SourcedContent, Source, DocumentOverviewData } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });
const generativeModel = "gemini-2.5-flash";
const embeddingModel = "text-embedding-004";

const generateContent = async (contents: string | { parts: any[] }, config?: any): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: generativeModel,
      contents: contents,
      ...(config && { config }),
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    if (error instanceof Error) {
      return `Error generating content: ${error.message}`;
    }
    return "An unknown error occurred while generating content.";
  }
};

export const embedContent = async (text: string): Promise<number[]> => {
    const response = await ai.models.embedContent({
        model: embeddingModel,
        contents: { parts: [{ text }] },
    });
    return response.embeddings[0].values;
};

export const getAnswerFromContext = async (question: string, context: string, config?: any): Promise<string> => {
  const prompt = `Your persona is defined by the system instructions. Your primary task is to answer the user's question based strictly on the provided context. Adhere to your persona's style, but ensure your answer is grounded in the text below. Do not use any external knowledge. If the answer is not in the context, state that you cannot answer based on the provided document.

Context:
---
${context}
---

Question: ${question}

Answer:`;
  return generateContent(prompt, config);
};

export const getAnswer = async ({ text }: GeminiInput, config?: any): Promise<SourcedContent> => {
  if (!text) throw new Error("Question text is required.");
  
  const fullConfig = {
    ...(config || {}),
    tools: [{ googleSearch: {} }],
  };

  try {
    const response = await ai.models.generateContent({
      model: generativeModel,
      contents: text, // The user's question is passed directly.
      config: fullConfig,
    });

    const answer = response.text;
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;

    const sources: Source[] = [];
    if (groundingMetadata?.groundingChunks) {
      const uniqueUris = new Set<string>();
      for (const chunk of groundingMetadata.groundingChunks) {
        if (chunk.web && chunk.web.uri && !uniqueUris.has(chunk.web.uri)) {
          sources.push({
            content: chunk.web.uri,
            title: chunk.web.title || chunk.web.uri,
            type: 'web_link',
          });
          uniqueUris.add(chunk.web.uri);
        }
      }
    }
    
    // If the model provides sources but no text answer, create a default response.
    const finalAnswer = (answer && answer.trim()) ? answer : "I found some relevant information. Please see the sources below for details.";

    return { answer: finalAnswer, sources };

  } catch (error) {
    console.error("Gemini API Error in getAnswer:", error);
    if (error instanceof Error) {
      throw new Error(`Error generating content: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating content.");
  }
};


export const getSummary = async ({ text }: GeminiInput, config?: any): Promise<string> => {
  if (!text) throw new Error("Text to summarize is required.");
  const prompt = `Distill the following text into its key points. Present the summary as a list of bullet points for easy reading.\n\nText:\n"""\n${text}\n"""\n\nSummary:`;
  return generateContent(prompt, config);
};

export const analyzeImage = async ({ text, image }: GeminiInput): Promise<string> => {
  if (!image) {
    throw new Error("Image data is required for analysis.");
  }
  
  const imagePart = {
    inlineData: {
      mimeType: image.mimeType,
      data: image.data,
    },
  };
  
  const promptText = text || 'Describe this image in detail. If there is text, transcribe it accurately.';

  const textPart = {
    text: `You are an expert at analyzing images containing text from documents, slides, or notes. Your task is to carefully analyze the image and respond to the user's request.\n\nUser Request: "${promptText}"\n\nAnalysis:`
  };

  const responseText = await generateContent({ parts: [imagePart, textPart] });
  return typeof responseText === 'string' ? responseText : JSON.stringify(responseText);
};

export const transcribeImage = async (image: GeminiInput['image']): Promise<string> => {
  if (!image) {
    throw new Error("Image data is required for transcription.");
  }
  const imagePart = {
    inlineData: { mimeType: image.mimeType, data: image.data },
  };
  const textPart = {
    text: "You are an Optical Character Recognition (OCR) service. Transcribe all the text from the provided image accurately. Do not add any commentary or formatting, just the raw text."
  };
  const responseText = await generateContent({ parts: [imagePart, textPart] });
  return typeof responseText === 'string' ? responseText : '';
};


export const generateQuiz = async ({ text }: GeminiInput): Promise<QuizData> => {
  if (!text) throw new Error("Text for quiz is required.");
  
  const responseText = await generateContent(
    `You are an expert educator. Based on the following text, generate a comprehensive quiz to test understanding. Include a mix of the following where appropriate:
1.  **Multiple Choice:** 3-5 multiple-choice questions. For each, provide 4 options, identify the correct answer, and give a brief explanation.
2.  **Matching:** A set of 3-5 matching pairs, where each pair has a term and its corresponding definition.

Return the result in a single JSON object. If the text is too short or simple for a certain question type, you can omit it. Ensure at least one type of question is generated.

Text:
"""
${text}
"""

Quiz:`,
    {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            description: "An array of multiple-choice questions.",
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: "The question text." },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "An array of 4 possible answers."
                },
                correctAnswer: { type: Type.STRING, description: "The correct answer string, which must be one of the options." },
                explanation: { type: Type.STRING, description: "A brief explanation for why the answer is correct." }
              },
              required: ['question', 'options', 'correctAnswer', 'explanation']
            }
          },
          matching: {
            type: Type.ARRAY,
            description: "An array of pairs for a matching game.",
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING, description: "A term for the matching game (Column A)." },
                definition: { type: Type.STRING, description: "The corresponding definition (Column B)." }
              },
              required: ['term', 'definition']
            }
          }
        },
      }
    }
  );

  try {
    const quizData = JSON.parse(responseText);
    // Validate that at least one question type is present
    if (!quizData.questions && !quizData.matching) {
      throw new Error("Invalid quiz data format from API: No questions or matching pairs found.");
    }
    return quizData;
  } catch (e) {
    console.error("Failed to parse quiz JSON:", e);
    throw new Error("The AI returned an invalid quiz format. Please try again.");
  }
};

export const generateDocumentOverview = async (context: string): Promise<Omit<DocumentOverviewData, 'fileName'>> => {
  const prompt = `You are an expert at analyzing and summarizing documents. Based on the following excerpt from a document, generate a concise overview.

Document Excerpt:
---
${context}
---

Generate a JSON object containing:
1.  A short, descriptive title for the document.
2.  A one-paragraph summary.
3.  An array of 3-5 key topics as strings.
4.  An array of 3 suggested questions a user might ask about the document.`;

  const responseText = await generateContent(
    prompt,
    {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "A concise, descriptive title for the document." },
          summary: { type: Type.STRING, description: "A one-paragraph summary of the document's main points." },
          keyTopics: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 3-5 main topics or keywords found in the document."
          },
          suggestedQuestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 3 relevant questions a user could ask about this document's content."
          }
        },
        required: ['title', 'summary', 'keyTopics', 'suggestedQuestions']
      }
    }
  );

  try {
    const overviewData = JSON.parse(responseText);
    return overviewData;
  } catch (e) {
    console.error("Failed to parse document overview JSON:", e);
    throw new Error("The AI returned an invalid format for the document overview.");
  }
};
