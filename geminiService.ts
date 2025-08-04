
import { GoogleGenAI, Type } from "@google/genai";
import { Order, AIProjectPlan, AIProgressReport } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    phases: {
      type: Type.ARRAY,
      description: "Las fases principales del proyecto.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Nombre de la fase." },
          description: { type: Type.STRING, description: "Descripción de la fase." },
          duration: { type: Type.STRING, description: "Duración estimada de la fase (e.g., '5 días')." },
        },
        required: ["name", "description", "duration"]
      }
    },
    milestones: {
        type: Type.ARRAY,
        description: "Hitos clave o entregables importantes del proyecto.",
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Nombre del hito." },
            description: { type: Type.STRING, description: "Descripción del hito." },
          },
          required: ["name", "description"]
        }
      },
    risks: {
      type: Type.ARRAY,
      description: "Riesgos potenciales del proyecto y cómo mitigarlos.",
      items: {
        type: Type.OBJECT,
        properties: {
          risk: { type: Type.STRING, description: "El riesgo potencial." },
          mitigation: { type: Type.STRING, description: "La estrategia de mitigación." },
        },
        required: ["risk", "mitigation"]
      }
    },
    suggestions: {
      type: Type.ARRAY,
      description: "Sugerencias creativas, tecnológicas o estratégicas para mejorar el proyecto.",
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ['Creative', 'Technological', 'Strategic'], description: "El tipo de sugerencia." },
          suggestion: { type: Type.STRING, description: "La sugerencia específica." },
        },
        required: ["type", "suggestion"]
      }
    }
  },
  required: ["phases", "milestones", "risks", "suggestions"]
};

export const generateProjectPlan = async (projectName: string, projectDescription: string): Promise<AIProjectPlan> => {
  const systemInstruction = `Eres un Project Manager experto en una agencia digital de élite llamada 'BoxesMedia360'. Tu especialidad es analizar solicitudes de proyectos y desglosarlas en planes de acción claros, concisos y profesionales.
  
  Analiza el siguiente proyecto y genera un plan estructurado en formato JSON. El plan debe ser realista, accionable y agregar valor al cliente.
  
  El proyecto es para una agencia que se especializa en: diseño comercial, desarrollo de apps, servicios profesionales digitales, creación de anuncios, landing pages, y websites. Ajusta tus sugerencias a estos servicios.
  `;

  const prompt = `
    Nombre del Proyecto: "${projectName}"
    Descripción: "${projectDescription}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    const plan = JSON.parse(jsonText) as AIProjectPlan;
    return plan;
  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error("Failed to generate project plan from Gemini API.");
  }
};

const progressReportSchema = {
    type: Type.OBJECT,
    properties: {
        progressPercentage: {
            type: Type.INTEGER,
            description: "Un número entero entre 0 y 100 que representa el progreso del proyecto. DEBE ser la suma de los pesos ('weight') de los pasos completados ('completed: true')."
        },
        contextualObservation: {
            type: Type.STRING,
            description: "Una observación breve y útil basada en el estado actual del checklist. Si no se ha completado nada, anima a empezar. Si algo está completo, celébralo y menciona el siguiente paso. Si todo está completo, felicita."
        },
        motivationalQuote: {
            type: Type.STRING,
            description: "Una cita motivacional corta y poderosa de una persona de éxito reconocida (empresario, innovador, líder)."
        },
        quoteAuthor: {
            type: Type.STRING,
            description: "El autor de la cita motivacional."
        }
    },
    required: ["progressPercentage", "contextualObservation", "motivationalQuote", "quoteAuthor"]
};


export const generateProgressReport = async (order: Order): Promise<AIProgressReport> => {
    const systemInstruction = `Eres un Coach de Proyectos con IA, especializado en el framework ágil. Tu tono es inspirador, motivador y muy enfocado en la acción.
    Analiza los datos de un proyecto, especialmente el checklist de progreso, y proporciona un informe conciso en formato JSON.
    
    1.  **Cálculo de Progreso (progressPercentage)**: Tu tarea más importante. Calcula el porcentaje SUMANDO los pesos ('weight') de todos los pasos que están marcados como 'completed: true'. IGNORA el estado general del pedido (NUEVO, PENDIENTE, etc.) para este cálculo; confía únicamente en el checklist.
    2.  **Observación Contextual (contextualObservation)**: Basado en el checklist, genera un comentario inteligente.
        - Si ningún paso está completo: Anima al equipo a empezar con el primer paso.
        - Si algunos pasos están completos: Felicita por el último paso completado y menciona cuál es el siguiente paso en la lista.
        - Si todos los pasos están completos: ¡Felicita por la finalización del proyecto!
    3.  **Cita Motivacional (motivationalQuote)**: Elige una cita poderosa de una figura de éxito mundialmente famosa (ej. Steve Jobs, Elon Musk, Oprah Winfrey, etc.) que sea relevante para la fase actual del proyecto (ej. citas sobre creatividad para la fase de diseño, citas sobre perseverancia para fases difíciles).`;

    const prompt = `Analiza el siguiente proyecto y genera el informe de progreso según las instrucciones.
    - Proyecto: ${order.projectName}
    - Checklist de Progreso: ${JSON.stringify(order.progressSteps, null, 2)}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: progressReportSchema,
            },
        });

        const jsonText = response.text.trim();
        const report = JSON.parse(jsonText) as AIProgressReport;
        return report;
    } catch (error) {
        console.error("Gemini API call for progress report failed:", error);
        throw new Error("Failed to generate progress report from Gemini API.");
    }
};