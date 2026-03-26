const stations = Array.isArray(window.STATIONS) ? window.STATIONS : [];

const stationCount = document.querySelector("#station-count");
const resultCard = document.querySelector("#result-card");
const resultTag = document.querySelector("#result-tag");
const stationName = document.querySelector("#station-name");
const stationDistrict = document.querySelector("#station-district");
const drawButton = document.querySelector("#draw-button");
const rerollButton = document.querySelector("#reroll-button");
const historyList = document.querySelector("#history-list");

const history = [];
let activePick = null;
let rolling = false;

const randomStation = () => stations[Math.floor(Math.random() * stations.length)];

const renderHistory = () => {
  if (!history.length) {
    historyList.innerHTML = '<span class="history-empty">还没有抽签记录</span>';
    return;
  }

  historyList.innerHTML = history
    .map(
      (item) => `
        <article class="history-chip">
          <strong>${item.name}</strong>
          <span>${item.district}</span>
        </article>
      `,
    )
    .join("");
};

const renderPick = (pick, tagText) => {
  resultTag.textContent = tagText;
  stationName.textContent = pick.name;
  stationDistrict.textContent = `所在区域：${pick.district}`;
};

const commitPick = (pick) => {
  activePick = pick;
  history.unshift(pick);
  history.splice(5);
  renderPick(pick, "抽签结果");
  renderHistory();
};

const startRoll = () => {
  if (!stations.length || rolling) {
    return;
  }

  rolling = true;
  drawButton.disabled = true;
  rerollButton.disabled = true;
  resultCard.classList.add("is-rolling");
  resultTag.textContent = "抽签进行中";

  const duration = 1850;
  const intervalMs = 75;
  const startedAt = performance.now();

  const tick = (now) => {
    renderPick(randomStation(), "抽签进行中");

    if (now - startedAt < duration) {
      window.setTimeout(() => window.requestAnimationFrame(tick), intervalMs);
      return;
    }

    let finalPick = randomStation();
    if (stations.length > 1 && activePick && finalPick.name === activePick.name) {
      finalPick = randomStation();
    }

    commitPick(finalPick);
    resultCard.classList.remove("is-rolling");
    drawButton.disabled = false;
    rerollButton.disabled = false;
    rolling = false;
  };

  window.requestAnimationFrame(tick);
};

stationCount.textContent = String(stations.length);
renderHistory();

drawButton.addEventListener("click", startRoll);
rerollButton.addEventListener("click", startRoll);

window.addEventListener("keydown", (event) => {
  if ((event.code === "Space" || event.code === "Enter") && !rolling) {
    event.preventDefault();
    startRoll();
  }
});
