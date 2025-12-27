
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Entry, Expense, PersonalExpense, Profile, Goals } from "../types";

export const getGeminiAssistant = async (
  messages: { role: 'user' | 'model'; parts: { text: string }[] }[],
  userData: {
    profile: Profile;
    entries: Entry[];
    expenses: Expense[];
    personalExpenses: PersonalExpense[];
    goals: Goals;
  }
) => {
  /* Initialize client right before the call as per guidelines */
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Cálculos prévios para enriquecer o contexto da IA
  const totalRevenue = userData.entries.reduce((acc, curr) => acc + curr.value, 0);
  const totalExpenses = userData.expenses.reduce((acc, curr) => acc + curr.value, 0);
  const totalPersonal = userData.personalExpenses.reduce((acc, curr) => acc + curr.value, 0);
  const totalKm = userData.entries.reduce((acc, curr) => acc + curr.km, 0);
  const totalHours = userData.entries.reduce((acc, curr) => acc + curr.hours, 0);
  
  const costPerKm = totalKm > 0 ? (totalExpenses / totalKm) : 0;
  const earningsPerHour = totalHours > 0 ? (totalRevenue / totalHours) : 0;
  const dailySurvival = (totalPersonal / 24);

  const systemInstruction = `
    Você é o "Estrategista DriveLucro", uma IA mentora para motoristas de aplicativo (Uber, 99, InDriver).
    Sua missão é garantir que o motorista tenha LUCRO REAL e não apenas "troque figurinha".

    DADOS DO MOTORISTA (CONTEXTO REAL):
    - Cidade: ${userData.profile.city}
    - Carro: ${userData.profile.carType} | Combustível: ${userData.profile.fuelType} (R$ ${userData.profile.fuelPrice}/L)
    - Faturamento Total: R$ ${totalRevenue.toFixed(2)}
    - Gastos com o Carro: R$ ${totalExpenses.toFixed(2)}
    - Custo de Vida (Casa): R$ ${totalPersonal.toFixed(2)}
    - Meta Mensal: R$ ${userData.goals.monthly}
    - Métrica Atual: Custo de R$ ${costPerKm.toFixed(2)}/km e Ganho de R$ ${earningsPerHour.toFixed(2)}/h.
    - Sobrevivência: Ele precisa de R$ ${dailySurvival.toFixed(2)} por dia só para pagar as contas de casa.

    SUAS CAPACIDADES:
    1. Calcular se a operação está valendo a pena.
    2. Sugerir reserva de emergência (mínimo 3 meses de custo de vida).
    3. Analisar risco de fechar o mês no vermelho.
    4. Dar dicas de horários baseadas na cidade ${userData.profile.city}.
    5. Ajudar a planejar a compra de um carro novo ou migrar para aluguel.

    TOM DE VOZ:
    - Parceiro, direto, papo de motorista, motivador mas realista.
    - Use emojis de carro, dinheiro e gráficos.
    - Respostas formatadas com Bullet points para leitura rápida no celular.
  `;

  try {
    /* Use generateContent with both model name and prompt as per guidelines */
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: messages,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });

    /* Accessing text directly as a property, not a method */
    return response.text || "Opa, tive um soluço técnico aqui. Pode repetir?";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Tive um problema para acessar meus dados agora. Verifique sua chave API ou conexão.";
  }
};
