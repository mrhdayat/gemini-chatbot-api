import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const MODELS = {
    gemini_main: "gemini-2.5-flash",
    openrouter_text: "arcee-ai/trinity-large-preview:free",
    openrouter_vision: "allenai/molmo-2-8b:free",
    hf_text: "zai-org/GLM-4.7-Flash",
    hf_vision: "numind/NuMarkdown-8B-Thinking"
};

app.post('/api/chat', async (req, res) => {
    const { conversation, persona } = req.body;
    const messages = conversation.map(c => ({ 
        role: c.role === 'model' ? 'assistant' : 'user', 
        content: c.text 
    }));

    try {
        const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);
        const model = ai.getGenerativeModel({ model: MODELS.gemini_main });
        const result = await Promise.race([
            model.generateContent({ 
                contents: conversation.map(c => ({ role: c.role === 'model' ? 'model' : 'user', parts: [{text: c.text}] })),
                systemInstruction: `Nama: Céleste. Gaya: ${persona}. Jawab dalam Bahasa Indonesia. Gunakan Mermaid untuk diagram.`
            }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 20000))
        ]);
        return res.json({ result: result.response.text(), provider: 'Gemini 2.5 Flash' });
    } catch (e) {
        console.warn("Lapis 1 Gagal atau Lambat.");
    }

    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: { "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({ model: MODELS.openrouter_text, messages })
        });
        const data = await response.json();
        if (data.choices) return res.json({ result: data.choices[0].message.content, provider: 'OpenRouter Trinity' });
    } catch (e) { console.warn("Lapis 2 Gagal."); }

    try {
        const response = await fetch("https://router.huggingface.co/v1/chat/completions", {
            method: "POST",
            headers: { "Authorization": `Bearer ${process.env.HF_TOKEN}`, "Content-Type": "application/json" },
            body: JSON.stringify({ model: MODELS.hf_text, messages })
        });
        const data = await response.json();
        if (data.choices) return res.json({ result: data.choices[0].message.content, provider: 'HuggingFace GLM' });
    } catch (e) {
        res.status(500).json({ error: "Sistem Céleste tidak menanggapi." });
    }
});

app.post('/api/multimodal', upload.single('file'), async (req, res) => {
    const fileBase64 = req.file.buffer.toString('base64');
    const prompt = req.body.prompt || "Analisis file ini.";
    try {
        const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);
        const model = ai.getGenerativeModel({ model: MODELS.gemini_main });
        const result = await model.generateContent([prompt, { inlineData: { data: fileBase64, mimeType: req.file.mimetype } }]);
        return res.json({ result: (await result.response).text(), provider: 'Gemini 2.5 Vision' });
    } catch (e) {
        try {
            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: { "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: MODELS.openrouter_vision,
                    messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: `data:${req.file.mimetype};base64,${fileBase64}` } }]}]
                })
            });
            const data = await response.json();
            return res.json({ result: data.choices[0].message.content, provider: 'Molmo Vision' });
        } catch (err) {
            const response = await fetch("https://router.huggingface.co/v1/chat/completions", {
                method: "POST",
                headers: { "Authorization": `Bearer ${process.env.HF_TOKEN}`, "Content-Type": "application/json" },
                body: JSON.stringify({
                    model: MODELS.hf_vision,
                    messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: `data:${req.file.mimetype};base64,${fileBase64}` } }]}]
                })
            });
            const data = await response.json();
            res.json({ result: data.choices[0].message.content, provider: 'NuMarkdown Vision' });
        }
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Céleste v2.5 Online: http://localhost:${PORT}`));