import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-database.js";

let currentPlayer = null;
let locked = false;
let ruiner = null;

function openPlayer(num) {
  if (locked && currentPlayer !== num) {
    alert("Вкладки заблокированы!");
    return;
  }
  currentPlayer = num;
  document.getElementById("player-title").innerText = "Игрок " + num;
  resetWheel();

  const controls = document.getElementById("controls");
  controls.innerHTML = "";

  if (num === 1) {
    const rollBtn = document.createElement("button");
    rollBtn.innerText = "КРУТЬ";
    rollBtn.onclick = rollRuiner;
    controls.appendChild(rollBtn);

    const lockBtn = document.createElement("button");
    lockBtn.innerText = locked ? "Разблокировать вкладки" : "Заблокировать вкладки";
    lockBtn.onclick = toggleLock;
    controls.appendChild(lockBtn);

    const resetBtn = document.createElement("button");
    resetBtn.innerText = "Новая игра";
    resetBtn.onclick = resetGame;
    controls.appendChild(resetBtn);
  }
}

function resetWheel() {
  const wheel = document.getElementById("wheel");
  wheel.style.transform = "rotate(0deg)";
  wheel.innerText = "Ожидание...";
  wheel.className = "";
}

// Игрок 1 запускает кручение
function rollRuiner() {
  ruiner = Math.floor(Math.random() * 6) + 1;
  set(ref(db, "game/spin"), {
    ruiner: ruiner,
    timestamp: Date.now()
  });
}

// Слушатель для всех игроков
onValue(ref(db, "game/spin"), snapshot => {
  const data = snapshot.val();
  if (data) {
    ruiner = data.ruiner;
    showResult();
  }
});

function showResult() {
  const wheel = document.getElementById("wheel");
  wheel.innerText = "";
  wheel.className = "";

  const spinSound = document.getElementById("spin-sound");
  spinSound.play();

  const spin = 360 + Math.floor(Math.random() * 360);
  wheel.style.transform = `rotate(${spin}deg)`;

  setTimeout(() => {
    spinSound.pause();
    spinSound.currentTime = 0;

    if (currentPlayer === ruiner) {
      wheel.innerText = "ТЫ РУИНИШЬ!";
      wheel.className = "ruiner";
      document.getElementById("lose-sound").play();
    } else {
      wheel.innerText = "ТЫ НОРМ!";
      wheel.className = "normal";
      document.getElementById("win-sound").play();
    }
    wheel.style.transform = "rotate(0deg)";
  }, 800);
}

// Блокировка вкладок
function toggleLock() {
  locked = !locked;
  set(ref(db, "game/locked"), locked);
}

// Слушатель блокировки
onValue(ref(db, "game/locked"), snapshot => {
  const value = snapshot.val();
  if (value !== null) {
    locked = value;
  }
});

// Сброс игры
function resetGame() {
  set(ref(db, "game/spin"), null);
  set(ref(db, "game/locked"), false);
  resetWheel();
}
