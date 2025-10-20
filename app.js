// Gaming Quiz
const prompt = require("prompt-sync")();
const fs = require("fs");

// --- Highscore Handling ---
function loadHighscore() {
  try {
    const data = fs.readFileSync("highscore.json", "utf8");
    return JSON.parse(data);
  } catch (e) {
    return { name: "", score: 0 };
  }
}

function saveHighscore(name, score) {
  const newHighscore = { name, score };
  fs.writeFileSync("highscore.json", JSON.stringify(newHighscore, null, 2));
}

// --- Questions Handling ---
function loadQuestions() {
  try {
    const data = fs.readFileSync("questions.json", "utf8");
    const questions = JSON.parse(data).questions;

    if (!questions || questions.length === 0) {
      console.log("No questions found. Check 'questions.json'.");
      process.exit(1);
    }

    // Validate questions
    questions.forEach((q, idx) => {
      if (!q.question || !q.options || !q.answer) {
        console.warn(`Question ${idx + 1} is missing fields!`);
      }
    });

    return questions;
  } catch (e) {
    console.log("Error occurred loading questions:", e.message);
    process.exit(1);
  }
}

// --- Shuffle Function ---
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function getRandomQuestions(questions, num) {
  const shuffled = shuffleArray([...questions]);
  return shuffled.slice(0, Math.min(num, questions.length));
}

// --- Ask Question ---
function askQuestion(question) {
  console.log("\n" + question.question);
  question.options.forEach((opt, i) => console.log(`${i + 1}. ${opt}`));

  const choice = parseInt(prompt("Enter the number: "));
  if (isNaN(choice) || choice < 1 || choice > question.options.length) {
    console.log("Invalid choice! Counting as incorrect.");
    return false;
  }

  const selected = question.options[choice - 1];
  if (selected === question.answer) {
    console.log("✅ Correct!");
    return true;
  } else {
    console.log(`❌ Wrong! The correct answer was: ${question.answer}`);
    prompt("Press Enter to continue...");
    return false;
  }
}

// --- Score Calculation ---
function calculateScore(correct, totalQuestions, totalTime) {
  const baseScore = correct; // 1 point per correct
  const timeFactor = Math.max(0.5, 1 - totalTime / (totalQuestions * 10000)); // Faster = better
  const questionFactor = totalQuestions / 10;
  return Math.round(baseScore * timeFactor * questionFactor * 100);
}

// --- Main Quiz Flow ---
console.log("Welcome to the Gaming Quiz!");
const numQuestions = parseInt(
  prompt("Enter the number of questions you want to answer: ")
);
if (isNaN(numQuestions) || numQuestions <= 0) {
  console.log("Invalid number of questions.");
  process.exit(1);
}

const questions = loadQuestions();
const selectedQuestions = getRandomQuestions(questions, numQuestions);

let correct = 0;
const startTime = Date.now();

selectedQuestions.forEach((q) => {
  if (askQuestion(q)) correct++;
});

const totalTime = Date.now() - startTime;
const finalScore = calculateScore(correct, numQuestions, totalTime);

// --- Results ---
console.log("\nQuiz Finished!");
console.log(`Correct Answers: ${correct}/${numQuestions}`);
console.log(`Time Taken: ${Math.round(totalTime / 1000)} seconds`);
console.log(`Final Score: ${finalScore} Pts`);

const highscore = loadHighscore();
console.log(
  `Current Highscore: ${highscore.name || "None"} - ${highscore.score} Pts`
);

if (finalScore > highscore.score) {
  console.log("🎉 New Highscore!");
  let playerName = "";
  while (!playerName.trim()) {
    playerName = prompt("Enter your name for the highscore: ");
  }
  saveHighscore(playerName, finalScore);
} else {
  console.log("Thank you for playing!");
}
