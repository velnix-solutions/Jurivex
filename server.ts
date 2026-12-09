import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_ID = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const { title, documentType, content, options } = req.body as {
        title?: string;
        documentType?: string;
        content?: string;
        options?: string[];
      };

      if (!content || !content.trim()) {
        res.status(400).json({ error: 'Document text content is required for AI analysis.' });
        return;
      }

      const ai = getAiClient();
      const focusList = Array.isArray(options) && options.length > 0
        ? options.join(', ')
        : 'Clause Extraction, Risk Identification, Key Terms & Obligations, Important Dates & Deadlines, Document Summary';

      const prompt = [
        `Document Title: ${title || 'Untitled Legal Document'}`,
        `Document Type: ${documentType || 'Contract'}`,
        `Analysis Focus Areas: ${focusList}`,
        '',
        'Analyze the following legal document text carefully. Anchor every finding and clause extraction to exact excerpts from the provided text. Remember that AI findings are decision support only and require qualified legal review.',
        '',
        '--- BEGIN DOCUMENT TEXT ---',
        content.slice(0, 45000),
        '--- END DOCUMENT TEXT ---',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: prompt,
        config: {
          systemInstruction:
            'You are Jurivex AI, an enterprise legal document intelligence engine. Extract structured clauses, risk findings, key contract metadata, terms, and obligations strictly grounded in the provided document text. Never fabricate citations; quote verbatim excerpts.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: { type: Type.STRING },
              overallRisk: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
              keyContractInfo: {
                type: Type.OBJECT,
                properties: {
                  effectiveDate: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  renewalTerms: { type: Type.STRING },
                  paymentTerms: { type: Type.STRING },
                  governingLaw: { type: Type.STRING },
                  termination: { type: Type.STRING },
                  confidentiality: { type: Type.STRING },
                },
                required: [
                  'effectiveDate',
                  'duration',
                  'renewalTerms',
                  'paymentTerms',
                  'governingLaw',
                  'termination',
                  'confidentiality',
                ],
              },
              clauses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    clauseNumber: { type: Type.STRING },
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    riskLevel: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                    aiFinding: { type: Type.STRING },
                    sourcePage: { type: Type.STRING },
                    passage: { type: Type.STRING },
                  },
                  required: [
                    'clauseNumber',
                    'title',
                    'category',
                    'riskLevel',
                    'aiFinding',
                    'sourcePage',
                    'passage',
                  ],
                },
              },
              findings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    clauseNumber: { type: Type.STRING },
                    sourcePage: { type: Type.STRING },
                    riskLevel: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                    aiExplanation: { type: Type.STRING },
                    whyItMatters: { type: Type.STRING },
                    reviewConsideration: { type: Type.STRING },
                    excerpt: { type: Type.STRING },
                  },
                  required: [
                    'id',
                    'title',
                    'clauseNumber',
                    'sourcePage',
                    'riskLevel',
                    'aiExplanation',
                    'whyItMatters',
                    'reviewConsideration',
                    'excerpt',
                  ],
                },
              },
              keyTerms: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    clauseRef: { type: Type.STRING },
                  },
                  required: ['term', 'summary', 'clauseRef'],
                },
              },
              obligations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    party: { type: Type.STRING },
                    obligation: { type: Type.STRING },
                    deadlineOrTrigger: { type: Type.STRING },
                    clauseRef: { type: Type.STRING },
                  },
                  required: ['party', 'obligation', 'deadlineOrTrigger', 'clauseRef'],
                },
              },
            },
            required: [
              'executiveSummary',
              'overallRisk',
              'keyContractInfo',
              'clauses',
              'findings',
              'keyTerms',
              'obligations',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to analyze document with AI.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/assistant', async (req, res) => {
    try {
      const { documentTitle, documentContent, question, history } = req.body as {
        documentTitle?: string;
        documentContent?: string;
        question?: string;
        history?: Array<{ role: string; text: string }>;
      };

      if (!question || !question.trim()) {
        res.status(400).json({ error: 'A question is required.' });
        return;
      }

      if (!documentContent || !documentContent.trim()) {
        res.status(400).json({ error: 'Select a document context before asking a question.' });
        return;
      }

      const ai = getAiClient();
      const conversationContext = Array.isArray(history) && history.length > 0
        ? history.slice(-6).map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`).join('\n')
        : 'None';

      const prompt = [
        `Active Document: ${documentTitle || 'Contract Document'}`,
        '',
        'Document Text:',
        documentContent.slice(0, 45000),
        '',
        `Recent Conversation:\n${conversationContext}`,
        '',
        `User Question: ${question}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_ID,
        contents: prompt,
        config: {
          systemInstruction:
            'You are Jurivex Assistant, a document-grounded legal intelligence assistant. Answer strictly from the provided document text. If the document does not contain enough information to answer the question, set hasSourceEvidence to false and clearly explain what is missing without inventing clauses. Cite exact section numbers, pages, and verbatim excerpts whenever evidence exists.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hasSourceEvidence: { type: Type.BOOLEAN },
              answerSummary: { type: Type.STRING },
              keyPoints: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    citationRef: { type: Type.STRING },
                  },
                  required: ['text', 'citationRef'],
                },
              },
              citations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    refId: { type: Type.STRING },
                    clauseRef: { type: Type.STRING },
                    pageRef: { type: Type.STRING },
                    excerpt: { type: Type.STRING },
                  },
                  required: ['refId', 'clauseRef', 'pageRef', 'excerpt'],
                },
              },
            },
            required: ['hasSourceEvidence', 'answerSummary', 'keyPoints', 'citations'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Assistant request failed.';
      res.status(500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Jurivex AI server listening at http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Jurivex AI server:', err);
  process.exit(1);
});
