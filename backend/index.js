require("dotenv").config();

const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");

const app = express();

/* 🔑 Prisma 7 + Neon adapter setup */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

/* middleware */
app.use(express.json());
app.use(cors());


tokenVerify = async (req, res, next) => {
  const token = req.headers.authorization;
  console.log(token)
  if (!token)
    return res.send({ message: "Unauthorized" });

  try {
    const userId = jwt.verify(token, "123random");
    req.userId = userId.id;
    const user = await prisma.user.findUnique(
      {
        where:
          { id: userId.id }
      });
    req.user = user;
    next();
  } catch (err) {
    return res.send({ message: "Invalid token" });
  }
};


app.post("/signup", async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const newuser = await prisma.user.findUnique({
      where: { email }
    });

    if (newuser) {
      return res.status(400).send({ message: "Email already registered" });
    }

    const createdUser = await prisma.user.create({
      data: {
        name,
        email,
        password,
        role: role || "USER"
      }
    });

    res.status(200).send({
      message: "Signup successful",
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role
      }
    });

  } catch (err) {
    console.error("Error during signup:", err);
    res.status(500).send({ message: "Internal Server Error" });
  }
});

app.post("/signin", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique(
    {
      where:
        { email: email }
    });

  if (!user || user.password !== password) {
    res.send({ message: "Invalid credentials" });
  }
  else {
    const token = jwt.sign({ id: user.id }, "123random");
    console.log(user.role)
    res.send({ "token": token, "message": "Signin successful" });
  }
});

app.post("/newquiz", tokenVerify, async function (req, res) {
  const { title, description } = req.body
  const newquiz = await prisma.quiz.create({
    data: {
      title: title,
      description: description,
      author: req.user.id
    }
  })
  console.log(newquiz.id)
  res.json({ message: "new quiz created", quizId: newquiz.id });
})

app.post("/createquestion", async function (req, res) {
  const { question, option1, option2, option3, option4, answer } = req.body
  const quizid = req.headers.id
  const newquestion = await prisma.question.create({
    data: {
      title: question,
      quizId: quizid,
      option1: option1,
      option2: option2,
      option3: option3,
      option4: option4,
      answer: answer
    }
  })
  console.log("new question created")
})



const http = require('http');
const WebSocket = require('ws');

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const quizRooms = {};

wss.on('connection', (ws) => {
  console.log("new connection established");
  ws.on('message', async function incoming(message) {
    const data = JSON.parse(message);

    //admin joining
    if (data.type === "admin_join") {
      const { quizId, adminId } = data;

      if (!quizRooms[quizId]) {
        quizRooms[quizId] = {
          users: [],
          admin: null,
          currentQuestionIndex: 0,
          started: false,
          questions: []
        };
      }

      quizRooms[quizId].admin = ws;
      ws.quizId = quizId;
      ws.adminId = adminId;

      console.log(`Admin ${adminId} joined quiz ${quizId}`);
    }

    //student joining
    else if (data.type === "join_quiz") {
      const { quizId, userId } = data;

      if (!quizRooms[quizId]) {
        quizRooms[quizId] = {
          users: [],
          admin: null,
          currentQuestionIndex: 0,
          started: false,
          questions: []
        };
      }

      const userAlreadyJoined = quizRooms[quizId].users.some(u => u.userId === userId);

      if (userAlreadyJoined) {
        console.log(`User ${userId} already joined quiz ${quizId}`);

        // Optionally send message back to user
        // if (ws.readyState === WebSocket.OPEN) {
        // ws.send(JSON.stringify({
        //     type: "already_joined",
        //     message: "You have already joined this quiz."
        // }));
        // }

        return; // Exit early to avoid re-adding
      }

      quizRooms[quizId].users.push({ ws, userId });
      ws.quizId = quizId;
      ws.userId = userId;

      console.log("Current users in quiz room:", quizRooms[quizId].users.map(u => u.userId));
      console.log(`Student ${userId} joined quiz ${quizId}`);

      //   // Optional: Notify admin about new user
      //   const adminWS = quizRooms[quizId].admin;
      //   if (adminWS && adminWS.readyState === WebSocket.OPEN) {
      //     adminWS.send(JSON.stringify({
      //       type: "user_joined",
      //       userId: userId
      //     }));
      //   }
    }

    //admin starting quiz
    else if (data.type === "start_quiz") {
      const { quizId } = data;
      const room = quizRooms[quizId];
      if (room) {
        const questions = await prisma.question.findMany({
          where: { quizId },
        });

        room.started = true;
        room.currentQuestionIndex = 0;
        room.questions = questions; // store in memory
        console.log(questions)
        console.log(`Quiz ${quizId} started with ${questions.length} questions`);
      }
    }


    //send question
    else if (data.type === "send_question") {
      const { quizId } = data;
      const room = quizRooms[quizId];
      if (!room || !room.questions) return;

      const index = room.currentQuestionIndex;
      const question = room.questions[index];

      if (!question) {
        return;
      }
      room.users.forEach(({ ws }) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: "new_question",
            question: {
              id: question.id,
              title: question.title,
              options: [
                question.option1,
                question.option2,
                question.option3,
                question.option4
              ]
            }
          }));
        }
      });

      room.currentQuestionIndex += 1;
    }

    //submitting answer
    else if (data.type === "submit_answer") {
      const { quizId, userId, questionId, selectedOption } = data;

      let attempt = await prisma.attempt.findFirst({
        where: { userId, quizId },
      });

      if (!attempt) {
        attempt = await prisma.attempt.create({
          data: {
            userId,
            quizId,
            score: 0,
            total: 0,
          },
        });
      }

      const question = await prisma.question.findUnique({
        where: { id: questionId },
      });

      if (!question) return;

      const isCorrect = question.answer === selectedOption;

      await prisma.answer.create({
        data: {
          questionId,
          attemptId: attempt.id,
          selectedOption,
        },
      });

      await prisma.attempt.update({
        where: { id: attempt.id },
        data: {
          score: attempt.score + (isCorrect ? 1 : 0),
          total: attempt.total + 1,
        },
      });

      console.log(
        `User ${userId} answered question ${questionId}. Correct: ${isCorrect}`
      );
    }



  });

  ws.on('close', () => {
    // Optional cleanup logic
    // const { quizId } = ws;
    // if (quizId && quizRooms[quizId]) {
    //   quizRooms[quizId] = quizRooms[quizId].filter(client => client !== ws);
    // }
  });
});


server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
