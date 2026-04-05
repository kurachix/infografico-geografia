const timelineEvents = [
  {
    event: "Formação da Terra",
    date: "1 de janeiro",
    monthIndex: 0,
    description:
      "O planeta se forma há cerca de 4,54 bilhões de anos, iniciando a longa história geológica.",
  },
  {
    event: "Primeiras formas de vida",
    date: "Março",
    monthIndex: 2,
    description:
      "Surgem organismos unicelulares nos oceanos primitivos, marco essencial para a evolução biológica.",
  },
  {
    event: "Grande oxigenação",
    date: "Junho",
    monthIndex: 5,
    description:
      "A fotossíntese microbiana eleva o oxigênio atmosférico e transforma profundamente o sistema terrestre.",
  },
  {
    event: "Diversificação de vida complexa",
    date: "Novembro",
    monthIndex: 10,
    description:
      "Aparecem organismos multicelulares mais complexos, abrindo caminho para ecossistemas diversos.",
  },
  {
    event: "Aparecimento dos dinossauros",
    date: "13 de dezembro",
    monthIndex: 11,
    dayInMonth: 13,
    description:
      "Dinossauros tornam-se dominantes em ecossistemas terrestres durante longo intervalo da Era Mesozoica.",
  },
  {
    event: "Desaparecimento dos dinossauros",
    date: "26 de dezembro",
    monthIndex: 11,
    dayInMonth: 26,
    description:
      "Extinção em massa no fim do Cretáceo muda a biosfera e favorece a expansão dos mamíferos.",
  },
  {
    event: "Surgimento dos humanos (gênero Homo)",
    date: "31 de dezembro, 23h37",
    monthIndex: 11,
    dayInMonth: 31,
    minuteHint: 37,
    description:
      "O gênero Homo surge muito tarde no 'ano da Terra', evidenciando a brevidade do tempo humano.",
  },
  {
    event: "Tempo histórico e civilizações",
    date: "31 de dezembro, 23h59m46s",
    monthIndex: 11,
    dayInMonth: 31,
    secondHint: 46,
    description:
      "Agricultura, escrita e civilizações ocupam apenas os últimos segundos da cronologia simbólica.",
  },
  {
    event: "Industrialização",
    date: "31 de dezembro, 23h59m58s",
    monthIndex: 11,
    dayInMonth: 31,
    secondHint: 58,
    description:
      "A Revolução Industrial acelera consumo de energia fóssil, urbanização e impactos ambientais globais.",
  },
  {
    event: "Impacto humano recente",
    date: "31 de dezembro, 23h59m59s",
    monthIndex: 11,
    dayInMonth: 31,
    secondHint: 59,
    description:
      "Mudanças em clima, biodiversidade, química oceânica e sedimentos sustentam a discussão sobre o Antropoceno.",
  },
];

const timelineRail = document.getElementById("timelineRail");
const detailDate = document.querySelector(".timeline__date");
const detailEvent = document.querySelector(".timeline__event");
const detailDesc = document.querySelector(".timeline__desc");
const timelineDetail = document.getElementById("timelineDetail");
const timelineCounter = document.getElementById("timelineCounter");
const timelinePrev = document.getElementById("timelinePrev");
const timelineNext = document.getElementById("timelineNext");

let markerButtons = [];
let activeIndex = 0;

function positionForEvent(item) {
  const monthProgress = item.monthIndex / 11;

  if (item.monthIndex === 11 && item.dayInMonth) {
    const dayProgress = (item.dayInMonth - 1) / 31;
    const microOffset = dayProgress * (1 / 11);

    if (typeof item.secondHint === "number") {
      const tinyOffset = (item.secondHint / 60) * (1 / 11 / 31 / 24 / 60);
      return Math.min(monthProgress + microOffset + tinyOffset, 1);
    }

    if (typeof item.minuteHint === "number") {
      const minuteOffset = (item.minuteHint / 60) * (1 / 11 / 31 / 24);
      return Math.min(monthProgress + microOffset + minuteOffset, 1);
    }

    return Math.min(monthProgress + microOffset, 1);
  }

  return monthProgress;
}

function updateDetail(item) {
  timelineDetail.classList.add("is-swapping");

  detailDate.textContent = item.date;
  detailEvent.textContent = item.event;
  detailDesc.textContent = item.description;

  window.setTimeout(() => {
    timelineDetail.classList.remove("is-swapping");
  }, 140);
}

function setActiveMarker(index) {
  activeIndex = index;
  const allMarkers = timelineRail.querySelectorAll(".timeline__marker");

  markerButtons.forEach((btn, i) => {
    btn.classList.toggle("is-active", i === index);
    btn.setAttribute("aria-current", i === index ? "true" : "false");
  });

  allMarkers.forEach((marker, i) => {
    marker.classList.toggle("is-active", i === index);
  });

  const item = timelineEvents[index];
  const progress = positionForEvent(item) * 100;
  timelineRail.style.setProperty("--progress", `${progress}%`);

  if (timelineCounter) {
    timelineCounter.textContent = `${index + 1}/${timelineEvents.length}`;
  }

  updateDetail(item);
}

function createTimelineMarker(item, index, lane) {
  const marker = document.createElement("div");
  marker.className = "timeline__marker";

  const position = item._adjustedPosition;
  marker.style.setProperty("--x", `${position}%`);
  marker.style.setProperty("--y", `${position}%`);
  marker.style.setProperty("--lane", lane);

  if (position >= 96.5) {
    marker.classList.add("timeline__marker--right");
  }

  if (position <= 1.5) {
    marker.classList.add("timeline__marker--left");
  }

  const button = document.createElement("button");
  button.className = "timeline__button";
  button.type = "button";
  button.setAttribute("aria-label", `${item.event} - ${item.date}`);
  button.setAttribute("aria-controls", "timelineDetail");

  const label = document.createElement("p");
  label.className = "timeline__label";
  label.textContent = item.event;

  function activate() {
    setActiveMarker(index);
  }

  button.addEventListener("mouseenter", activate);
  button.addEventListener("focus", activate);
  button.addEventListener("click", activate);
  marker.addEventListener("mouseenter", activate);

  marker.append(button, label);
  return { marker, button };
}

function buildTimeline() {
  const lanePattern = [0, -1, 1, -2, 2, -1, 1, -2, 2, 0];
  const rawPositions = timelineEvents.map((item) => positionForEvent(item) * 100);
  const adjustedPositions = rawPositions.slice();
  const minGap = 1.25;
  const minEdge = 0.8;
  const maxEdge = 99.2;

  for (let i = 1; i < adjustedPositions.length; i += 1) {
    adjustedPositions[i] = Math.max(adjustedPositions[i], adjustedPositions[i - 1] + minGap);
  }

  if (adjustedPositions[adjustedPositions.length - 1] > maxEdge) {
    adjustedPositions[adjustedPositions.length - 1] = maxEdge;
    for (let i = adjustedPositions.length - 2; i >= 0; i -= 1) {
      adjustedPositions[i] = Math.min(adjustedPositions[i], adjustedPositions[i + 1] - minGap);
    }
  }

  if (adjustedPositions[0] < minEdge) {
    adjustedPositions[0] = minEdge;
    for (let i = 1; i < adjustedPositions.length; i += 1) {
      adjustedPositions[i] = Math.max(adjustedPositions[i], adjustedPositions[i - 1] + minGap);
    }
  }

  timelineEvents.forEach((item, index) => {
    item._adjustedPosition = adjustedPositions[index];
    const lane = lanePattern[index % lanePattern.length];
    const { marker, button } = createTimelineMarker(item, index, lane);
    markerButtons.push(button);
    timelineRail.appendChild(marker);
  });

  setActiveMarker(0);
}

function setupTimelineControls() {
  if (timelinePrev) {
    timelinePrev.addEventListener("click", () => {
      const nextIndex = (activeIndex - 1 + timelineEvents.length) % timelineEvents.length;
      setActiveMarker(nextIndex);
      markerButtons[nextIndex].focus();
    });
  }

  if (timelineNext) {
    timelineNext.addEventListener("click", () => {
      const nextIndex = (activeIndex + 1) % timelineEvents.length;
      setActiveMarker(nextIndex);
      markerButtons[nextIndex].focus();
    });
  }

  timelineRail.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      setActiveMarker((activeIndex + 1) % timelineEvents.length);
      markerButtons[activeIndex].focus();
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      setActiveMarker((activeIndex - 1 + timelineEvents.length) % timelineEvents.length);
      markerButtons[activeIndex].focus();
    }

    if (event.key === "Home") {
      event.preventDefault();
      setActiveMarker(0);
      markerButtons[0].focus();
    }

    if (event.key === "End") {
      event.preventDefault();
      setActiveMarker(timelineEvents.length - 1);
      markerButtons[timelineEvents.length - 1].focus();
    }
  });
}

function setupRevealAnimation() {
  const sections = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -30px 0px",
    }
  );

  sections.forEach((section, index) => {
    section.style.transitionDelay = `${Math.min(index * 80, 280)}ms`;
    observer.observe(section);
  });
}

buildTimeline();
setupTimelineControls();
setupRevealAnimation();
