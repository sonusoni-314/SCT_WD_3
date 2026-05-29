const cells = Array.from(document.querySelectorAll(".cell"));
const turnLabel = document.querySelector(".turn");
const boardEl = document.querySelector(".board");
const roundCount = document.getElementById("roundCount");
const timerLabel = document.getElementById("timer");
const streakLabel = document.getElementById("streak");
const fastestLabel = document.getElementById("fastest");
const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");
const scoreDraw = document.getElementById("scoreDraw");
const toast = document.getElementById("toast");
const confetti = document.getElementById("confetti");
const winLine = document.getElementById("winLine");
const modeButtons = Array.from(document.querySelectorAll(".pill"));
const firstMoveToggle = document.getElementById("firstMove");
const newRoundButton = document.getElementById("newRound");
const resetAllButton = document.getElementById("resetAll");

const winningCombos = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let board = Array(9).fill("");
let currentPlayer = "X";
let mode = "pvp";
let round = 1;
let running = true;
let timerId = null;
let secondsElapsed = 0;
let streakOwner = "";
let streakCount = 0;
let fastestWin = null;
let scores = { X: 0, O: 0, draw: 0 };

const startTimer = () => {
  clearInterval(timerId);
  secondsElapsed = 0;
  timerLabel.textContent = formatTime(secondsElapsed);
  timerId = setInterval(() => {
    secondsElapsed += 1;
    timerLabel.textContent = formatTime(secondsElapsed);
  }, 1000);
};

const stopTimer = () => {
  clearInterval(timerId);
};

const formatTime = (value) => {
  const minutes = String(Math.floor(value / 60)).padStart(2, "0");
  const seconds = String(value % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const updateStatus = (message) => {
  turnLabel.textContent = message;
};

const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
};

const clearConfetti = () => {
  confetti.innerHTML = "";
};

const hideWinLine = () => {
  winLine.classList.remove("show");
};

const showWinLine = (line) => {
  const key = line.join("-");
  const map = {
    "0-1-2": { x: 0, y: -33.333, r: 0, length: "78%" },
    "3-4-5": { x: 0, y: 0, r: 0, length: "78%" },
    "6-7-8": { x: 0, y: 33.333, r: 0, length: "78%" },
    "0-3-6": { x: -33.333, y: 0, r: 90, length: "78%" },
    "1-4-7": { x: 0, y: 0, r: 90, length: "78%" },
    "2-5-8": { x: 33.333, y: 0, r: 90, length: "78%" },
    "0-4-8": { x: 0, y: 0, r: 45, length: "92%" },
    "2-4-6": { x: 0, y: 0, r: -45, length: "92%" },
  };

  const config = map[key];
  if (!config) return;

  winLine.style.setProperty("--x", `${config.x}%`);
  winLine.style.setProperty("--y", `${config.y}%`);
  winLine.style.setProperty("--r", `${config.r}deg`);
  winLine.style.setProperty("--length", config.length);
  winLine.classList.add("show");
};

const launchConfetti = () => {
  clearConfetti();
  const colors = ["#45f0d4", "#ff6f91", "#ffe07a", "#9f8cff", "#7cf5a8"];
  const pieces = 60;
  for (let i = 0; i < pieces; i += 1) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const size = 8 + Math.random() * 8;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * 1.2}px`;
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.top = `${-20 - Math.random() * 40}px`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = `${1.4 + Math.random() * 1.2}s`;
    piece.style.animationDelay = `${Math.random() * 0.2}s`;
    confetti.appendChild(piece);
  }
  setTimeout(clearConfetti, 2200);
};

const animateBoardWin = () => {
  boardEl.classList.add("celebrate");
  setTimeout(() => boardEl.classList.remove("celebrate"), 900);
};

const updateScores = () => {
  scoreX.textContent = scores.X;
  scoreO.textContent = scores.O;
  scoreDraw.textContent = scores.draw;
  roundCount.textContent = `Round ${round}`;

  if (streakCount === 0) {
    streakLabel.textContent = "-";
  } else {
    streakLabel.textContent = `${streakOwner} x${streakCount}`;
  }

  fastestLabel.textContent = fastestWin ? formatTime(fastestWin) : "--:--";
};

const setCellMark = (index, player) => {
  board[index] = player;
  cells[index].textContent = player;
  cells[index].setAttribute("data-player", player);
  cells[index].disabled = true;
};

const checkWinner = () => {
  for (const combo of winningCombos) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: combo };
    }
  }
  if (board.every((cell) => cell)) {
    return { winner: "draw", line: [] };
  }
  return null;
};

const highlightWin = (line) => {
  line.forEach((index) => cells[index].classList.add("win"));
};

const clearHighlights = () => {
  cells.forEach((cell) => cell.classList.remove("win"));
};

const endRound = (result) => {
  running = false;
  stopTimer();

  if (result.winner === "draw") {
    scores.draw += 1;
    streakOwner = "";
    streakCount = 0;
    updateStatus("It's a draw. Try again.");
    showToast("Draw round! New round ready.");
  } else {
    scores[result.winner] += 1;
    if (streakOwner === result.winner) {
      streakCount += 1;
    } else {
      streakOwner = result.winner;
      streakCount = 1;
    }
    updateStatus(`${result.winner} wins the round!`);
    highlightWin(result.line);
    showToast(`${result.winner} takes the round!`);
    showWinLine(result.line);
    launchConfetti();
    animateBoardWin();
    if (fastestWin === null || secondsElapsed < fastestWin) {
      fastestWin = secondsElapsed;
    }
  }

  updateScores();
};

const nextPlayer = () => {
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  updateStatus(`${currentPlayer}'s turn. Make your move.`);
};

const handleMove = (index) => {
  if (!running || board[index]) return;

  setCellMark(index, currentPlayer);
  const outcome = checkWinner();
  if (outcome) {
    endRound(outcome);
    return;
  }

  nextPlayer();

  if (mode === "cpu" && currentPlayer === "O") {
    setTimeout(cpuMove, 400);
  }
};

const cpuMove = () => {
  if (!running) return;

  const bestIndex = getBestMove();
  if (bestIndex === null) return;
  setCellMark(bestIndex, "O");

  const outcome = checkWinner();
  if (outcome) {
    endRound(outcome);
    return;
  }

  currentPlayer = "X";
  updateStatus("Your turn. Make your move.");
};

const getBestMove = () => {
  const available = getAvailableMoves(board);
  if (!available.length) return null;

  let bestScore = -Infinity;
  let bestMove = available[0];
  for (const move of available) {
    board[move] = "O";
    const score = minimax(board, "X", 0);
    board[move] = "";
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
};

const getAvailableMoves = (state) =>
  state.map((value, idx) => (value ? null : idx)).filter((value) => value !== null);

const checkWinnerForState = (state) => {
  for (const combo of winningCombos) {
    const [a, b, c] = combo;
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return state[a];
    }
  }
  if (state.every((cell) => cell)) {
    return "draw";
  }
  return null;
};

const minimax = (state, player, depth) => {
  const outcome = checkWinnerForState(state);
  if (outcome) {
    if (outcome === "O") return 10 - depth;
    if (outcome === "X") return depth - 10;
    return 0;
  }

  const available = getAvailableMoves(state);

  if (player === "O") {
    let bestScore = -Infinity;
    for (const move of available) {
      state[move] = "O";
      bestScore = Math.max(bestScore, minimax(state, "X", depth + 1));
      state[move] = "";
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (const move of available) {
    state[move] = "X";
    bestScore = Math.min(bestScore, minimax(state, "O", depth + 1));
    state[move] = "";
  }
  return bestScore;
};

const resetBoard = () => {
  board = Array(9).fill("");
  currentPlayer = "X";
  running = true;
  clearHighlights();
  clearConfetti();
  hideWinLine();
  cells.forEach((cell) => {
    cell.textContent = "";
    cell.disabled = false;
    cell.removeAttribute("data-player");
  });
  updateStatus("X starts. Make your move.");
  startTimer();

  if (mode === "cpu" && firstMoveToggle.checked) {
    currentPlayer = "O";
    updateStatus("Computer starts. Get ready.");
    setTimeout(cpuMove, 500);
  }
};

const resetAll = () => {
  scores = { X: 0, O: 0, draw: 0 };
  streakOwner = "";
  streakCount = 0;
  fastestWin = null;
  round = 1;
  resetBoard();
  updateScores();
  showToast("Game reset.");
};

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    modeButtons.forEach((btn) => btn.classList.remove("is-active"));
    button.classList.add("is-active");
    mode = button.dataset.mode;
    firstMoveToggle.disabled = mode !== "cpu";
    if (mode !== "cpu") {
      firstMoveToggle.checked = false;
    }
    showToast(`Mode: ${mode === "cpu" ? "Player vs Computer" : "Player vs Player"}`);
    resetBoard();
  });
});

cells.forEach((cell) => {
  cell.addEventListener("click", () => {
    handleMove(Number(cell.dataset.index));
  });
});

newRoundButton.addEventListener("click", () => {
  round += 1;
  resetBoard();
  updateScores();
});

resetAllButton.addEventListener("click", resetAll);

firstMoveToggle.addEventListener("change", () => {
  if (mode === "cpu") {
    showToast(firstMoveToggle.checked ? "Computer will open." : "You open the round.");
    resetBoard();
  }
});

updateScores();
resetBoard();
