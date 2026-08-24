import { AnalysisResponse, HealthStatus } from './types';
import Tesseract from 'tesseract.js';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://127.0.0.1:8000';

export async function checkHealth(): Promise<HealthStatus> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch {
    return {
      status: 'offline',
      product: 'SocialPulse AI',
      ai_available: false,
      tesseract_available: false,
    };
  }
}

export async function analyzeText(
  text: string,
  filename: string = 'Direct Post Draft',
  method: string = 'Direct Text Input'
): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE}/api/analyze-text`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, filename, method }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Failed to analyze text' }));
    throw new Error(err.detail || 'Analysis request failed');
  }

  return response.json();
}

export async function analyzeFile(
  file: File,
  onProgress?: (stageIndex: number) => void
): Promise<AnalysisResponse> {
  const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(file.name);

  // Progressive simulated stage feedback
  if (onProgress) {
    onProgress(0); // Uploading
    setTimeout(() => onProgress(1), 400); // Reading document
    setTimeout(() => onProgress(2), 1000); // Extracting / OCR
    setTimeout(() => onProgress(3), 1800); // Analyzing
    setTimeout(() => onProgress(4), 2600); // Recommendations
  }

  // Attempt server-side analysis
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${API_BASE}/api/analyze`, {
      method: 'POST',
      body: formData,
    });

    if (response.ok) {
      return await response.json();
    }

    // If server OCR failed because no local OCR binary is configured on the host machine,
    // seamlessly execute client-side WebAssembly OCR for images!
    if (isImage && (response.status === 422 || response.status === 500)) {
      if (onProgress) onProgress(2); // In OCR stage
      const workerRes = await Tesseract.recognize(file, 'eng');
      const ocrText = workerRes.data.text.trim();

      if (ocrText && ocrText.length > 5) {
        if (onProgress) onProgress(3);
        return await analyzeText(ocrText, file.name, 'Browser WebAssembly OCR');
      }
    }

    let errorMsg = 'Failed to analyze document';
    try {
      const errJson = await response.json();
      if (errJson.detail) errorMsg = errJson.detail;
    } catch {
      errorMsg = `Server error (${response.status}): Could not analyze document.`;
    }
    throw new Error(errorMsg);
  } catch (error: any) {
    // If network or server error on an image, try direct client-side OCR
    if (isImage) {
      try {
        if (onProgress) onProgress(2);
        const workerRes = await Tesseract.recognize(file, 'eng');
        const ocrText = workerRes.data.text.trim();
        if (ocrText && ocrText.length > 5) {
          if (onProgress) onProgress(3);
          return await analyzeText(ocrText, file.name, 'Browser WebAssembly OCR');
        }
      } catch (clientOcrErr) {
        console.error('Client OCR error:', clientOcrErr);
      }
    }
    throw error;
  }
}

export async function customImprove(
  text: string,
  tone: string = 'engaging',
  platform: string = 'general'
): Promise<{ improved_text: string; ai_enhanced: boolean }> {
  const response = await fetch(`${API_BASE}/api/improve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, tone, platform }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ detail: 'Failed to rewrite post' }));
    throw new Error(err.detail || 'Improvement request failed');
  }

  return response.json();
}
