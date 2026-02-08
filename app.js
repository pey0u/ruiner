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
  }
}

function resetWheel() {
  const wheel = document.getElementById("wheel");
  wheel.style.transform = "rotate(0deg)";
  wheel.innerText = "Ожидание...";
  wheel.className = "";
}

function rollRuiner() {
  ruiner = Math.floor(Math.random() * 6) + 1;
  // записываем результат в Firebase
  db.ref("game/currentRuiner").set(ruiner);
}

// слушатель для всех игроков
db.ref("game/currentRuiner").on("value", snapshot => {
  const value = snapshot.val();
  if (value !== null) {
    ruiner = value;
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

function toggleLock() {
  locked = !locked;
  openPlayer(1);
}
