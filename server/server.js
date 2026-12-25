import express from "express";
import cors from "cors";
import "dotenv/config";
import morgan from "morgan";
import { fileURLToPath } from "node:url";
import { rateLimit, HOUR } from 'express-rate-limit'
import { generateQuiz,getBase64Text,generateQuizFromSection,checkShortAnswer } from "./generateQuiz.js";

import { verifyToken } from './middleware/auth.js';







const app = express();
app.set("trust proxy", 1);
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Private-Network", "true");
  next();
});


// Use express-session middleware to manage sessions
import session from 'express-session';

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: true }
}));

//Increse payload of json transfer
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use(cors());
app.use(express.json());

//use auth
import authRoutes from './auth.js';
app.use('/auth', authRoutes);



app.use(morgan("dev")); // see request in terminal

const publicDirectory = fileURLToPath(new URL("./public/", import.meta.url));
app.use(express.static(publicDirectory));


app.post("/api/generate-quiz", async (req, res) => {
  // connect to hugging face model and geneare ques
  try {
    const { firstText, secondText, numQuestions, imageOCR } = req.body;

    if (!firstText) {
      return res.status(400).json({ error: "firstText >is required" });
    }
    // console.log(firstText, secondText, numQuestions)

    const quiz = await generateQuiz(numQuestions, firstText, secondText,imageOCR);
    console.log(quiz)
    res.json({ quiz });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});


app.post("/api/generate-section-quiz", async (req, res) => {
  // connect to hugging face model and geneare ques
  try {
    const { inkAnalysisList, OCRResults, numQuestions} = req.body;



    const quiz = await generateQuizFromSection(numQuestions,inkAnalysisList,OCRResults);
  
    res.json({ quiz });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to generate quiz" });
  }
});

app.post("/api/check-answer", async (req, res) => {
  try {
    const { question, correctAnswer, userAnswer } = req.body;
    if (
      typeof question !== "string" ||
      typeof correctAnswer !== "string" ||
      typeof userAnswer !== "string" ||
      !question.trim() ||
      !correctAnswer.trim() ||
      !userAnswer.trim()
    ) {
      return res.status(400).json({ error: "Question and answers are required" });
    }

    const result = await checkShortAnswer(question, correctAnswer, userAnswer);
    res.json(result);
  } catch (error) {
    console.error("Failed to check short answer:", error);
    res.status(502).json({ error: "Failed to check answer" });
  }
});




app.post("/api/base64-OCR",async (req,res) =>{

  try{
    const base64Strings = req.body;
    const strings = base64Strings.base64Strings
    let textPerImage =[];
    for (var i=0; i<strings.length;i++){
      let image_text = await getBase64Text(strings[i])
      console.log(image_text);
      textPerImage.push(image_text);
    }

    console.log(textPerImage[0])
    res.json({textPerImage})

  }
  catch(e){
    console.error(e)
    res.status(500).json({ error: "Failed to extract data from base64" });

  }

})

app.use(express.static(path.join(__dirname, "public")));
const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Server running on port ${port}`));