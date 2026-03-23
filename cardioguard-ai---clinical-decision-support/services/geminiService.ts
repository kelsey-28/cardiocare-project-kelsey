
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a clinical report. 
 * Switched to gemini-3-flash-preview for better rate limit handling.
 * Includes a realistic deterministic fallback for project stability.
 */
export const generateClinicalReport = async (patient: any, telemetry: any) => {
  const prompt = `
    You are an AI Clinical Assistant. Provide a consultant-level clinical summary for:
    PATIENT: ${patient.name}, ${patient.age}y ${patient.gender}. 
    RISK: ${telemetry.riskScore}% (${telemetry.riskLevel}). 
    VITALS: HR ${telemetry.metrics.hr}, SpO2 ${telemetry.metrics.spo2}, BP ${telemetry.metrics.bp}.
    Include: Clinical Impression, Recommended Actions, and Differential Diagnosis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    if (response.text) return response.text;
    throw new Error("Empty AI Response");
  } catch (error: any) {
    console.warn("Gemini API unavailable or quota exceeded. Engaging Clinical Simulator Fallback.");
    
    // Deterministic Clinical Fallback based on real patient parameters
    const isCritical = telemetry.riskScore > 70;
    const impression = isCritical 
      ? `Patient presents with acute hemodynamic instability. Current Risk Index of ${telemetry.riskScore}% suggests a high probability of acute decompensated heart failure (ADHF).`
      : `Patient is currently hemodynamically compensated. Risk Index of ${telemetry.riskScore}% indicates maintenance of cardiac output is stable at present.`;
      
    const recommendations = isCritical
      ? "• Initiate IV Diuretics (Furosemide 40mg)\n• Continuous SpO2 and ECG monitoring\n• STAT Echocardiogram to assess LVEF\n• Consult Heart Failure specialist"
      : "• Continue daily weights\n• Monitor electrolyte balance\n• Standard 4-hour vitals checks\n• Fluid restriction (1.5L/day)";

    const differential = isCritical
      ? "1. Pulmonary Edema\n2. Acute Myocardial Infarction\n3. Rapid Atrial Fibrillation"
      : "1. Controlled Chronic HF\n2. Mild Fluid Overload\n3. Medication Compliance Issue";

    return `[SIMULATED CLINICAL ANALYSIS - API OFFLINE]\n\n1. CLINICAL IMPRESSION\n${impression}\n\n2. RECOMMENDATIONS\n${recommendations}\n\n3. DIFFERENTIAL DIAGNOSIS\n${differential}\n\nNote: This analysis was generated via local Clinical Logic Engine due to API quota limitations.`;
  }
};
