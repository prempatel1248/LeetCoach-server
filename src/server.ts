import express from "express";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Message } from "./types/messages.js";
import 'dotenv/config';


const GeminiApiKey = process.env.GEMINI_API_KEY;

if (!GeminiApiKey) {
    throw new Error('GEMINI_API_KEY is missing in .env');
}
const genAI = new GoogleGenerativeAI(GeminiApiKey);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.post("/api", async (req, res) => {

    if (!req || !req.body.history) {
        res.status(400).json({
            message: "bad request"
        })
    }

    let history: Message[] = req.body.history;
    const prompt = req.body.prompt;
    const userCode = req.body.userCode;
    history = [...history, { role: "user", parts: [{ text: `USER CODE: ${userCode}` }] }];

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    try {

        const chat = model.startChat({
            history,
        });

        const result = await chat.sendMessage(prompt);
        const text = result.response.text();

        const modelMessage = {
            role: "model",
            parts: [{ text }],
        };

        // const newhist = ([...newHistory, modelMessage]);
        // history = newhist;

        console.log(JSON.stringify(history, null, 2));
        history = history.filter((message) => {
            if (message.role === "user" && message.parts[0].text.startsWith("USER CODE: ")) {
                return false;
            }
            return true;
        })

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Internal server error"
        })
    }

    res.status(200).json({
        message: "Data received successfully",
        history
    });
});

app.get("/", (req, res) => {
    console.log("Server is running on 3000 port");
})

app.listen(PORT, () => {
    console.log(`Server is running on PORT ${PORT}`);
});