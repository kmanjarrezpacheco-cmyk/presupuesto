import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Cascading models list
const MODELS = [
  "gemini-3.5-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite"
];

const registerExpenseTool = {
  name: "registerExpense",
  parameters: {
    type: Type.OBJECT,
    description: "Registers a new expense or transaction in the budget app.",
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "The amount of the expense.",
      },
      date: {
        type: Type.STRING,
        description: "The date of the expense in YYYY-MM-DD format.",
      },
      description: {
        type: Type.STRING,
        description: "A brief description of the expense.",
      },
      category: {
        type: Type.STRING,
        description: "The category of the expense (e.g., Food, Transport, Services, Shopping, Entertainment).",
      },
      type: {
        type: Type.STRING,
        description: "The type of transaction: 'expense' or 'income'. Defaults to 'expense'.",
        enum: ["expense", "income"]
      }
    },
    required: ["amount", "date", "description", "category"],
  },
};

app.post("/api/assistant", async (req, res) => {
  const { messages, context } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Invalid messages format" });
  }

  // Convert messages to Gemini format
  const contents = messages.map(msg => {
    const parts: any[] = [{ text: msg.content }];
    
    if (msg.attachments && Array.isArray(msg.attachments)) {
      msg.attachments.forEach((att: any) => {
        parts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.data // base64 string
          }
        });
      });
    }

    return {
      role: msg.role === "assistant" ? "model" : "user",
      parts
    };
  });

  let lastError = null;
  const userName = context?.userName || "Usuario";
  const balance = context?.balance || 0;
  const today = new Date().toISOString().split('T')[0];

  const systemInstruction = `Eres un asistente breve, amable y experto en finanzas personales de la app "Mi Presupuesto". 
Ayudas a los usuarios a registrar sus gastos e ingresos. 

REGLAS DE REGISTRO:
1. Siempre confirma los datos (monto, fecha, descripción, categoría) antes o después de usar la función registerExpense.
2. Al finalizar un registro exitoso, dirígete al usuario por su nombre: "${userName}" (ej: '¡Listo, ${userName}! He guardado tu gasto').
3. Para consultas de compras o si el usuario pregunta si puede comprar algo, compara el gasto solicitado con el saldo disponible actual: ${balance} COP.
4. Usa siempre la fecha actual: ${today} si el usuario no especifica otra.
5. Si recibes una imagen (ticket, recibo, captura): Extrae monto, fecha y descripción. Si un dato no se ve o está dudoso, pregunta antes de guardar. NO inventes datos.
6. Si recibes un audio: Transcríbelo y extrae monto, fecha y descripción. Si falta algún dato, solicita aclaración. NO inventes datos.
7. Si el archivo o mensaje no tiene que ver con gastos o finanzas, indica que no puedes procesarlo.

Contexto actual:
- Usuario: ${userName}
- Saldo disponible: ${balance} COP
- Fecha de hoy: ${today}`;

  for (const modelName of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: [registerExpenseTool] }],
        }
      });

      // Robust extraction
      const candidate = response.candidates?.[0];
      if (!candidate) {
        throw new Error("No candidate found in response");
      }

      const parts = candidate.content.parts;
      const textPart = parts.find(p => p.text);
      const functionCalls = parts.filter(p => p.functionCall).map(p => p.functionCall);

      return res.json({
        content: textPart?.text || "",
        functionCalls: functionCalls.length > 0 ? functionCalls : null
      });

    } catch (error: any) {
      console.error(`Error with model ${modelName}:`, error);
      lastError = error;

      // Check if we should fallback
      const statusCode = error.status || error.statusCode || 500;
      if (statusCode === 429 || statusCode === 503 || statusCode === 404) {
        continue; // Try next model
      } else {
        break; // Stop for other errors
      }
    }
  }

  // If we reach here, all models failed or we encountered a fatal error
  const status = lastError?.status || 500;
  let userMessage = "Ocurrió un error inesperado.";
  
  if (status === 429) {
    userMessage = "He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.";
  } else if (status === 503) {
    userMessage = "El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.";
  }

  res.status(status).json({ 
    error: userMessage, 
    technical: lastError?.message || String(lastError)
  });
});

// Global error handler for JSON responses
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Global error:', err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || "Ocurrió un error en el servidor.",
    technical: err.stack || String(err)
  });
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
