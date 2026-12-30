(() => {
  const pitch = document.querySelector("#pitch");
  const ctx = pitch.getContext("2d");
  const marker = document.querySelector("#marker");
  const shootButton = document.querySelector("#shoot");
  const restartButton = document.querySelector("#restart");
  const message = document.querySelector("#message");
  const score = document.querySelector("#score");
  const kick = document.querySelector("#kick");
  const laneButtons = [...document.querySelectorAll(".target")];
  const results = document.querySelector("#attempts");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const lanes = [319, 480, 641];
  const maximum = 5;
  const attempts = [];
  let lane = 1;
  let start = performance.now();
  let shot = null;

  const isMaintenance = location.search.includes("maintenance");
  document.querySelector("#maintenance-notice").hidden = !isMaintenance;
  const returnLink = document.querySelector("#return-link");
  returnLink.href = "/";
  if (isMaintenance) {
    returnLink.target = "_top";
    document.title = "Maintenance break | Public University Student Association of Rangunia";
    returnLink.firstChild.textContent = "Check website ";
  }

  const turf = document.createElement("canvas");
  turf.width = pitch.width;
  turf.height = pitch.height;
  const bg = turf.getContext("2d");

  function line(c, points, color, width = 1) {
    c.beginPath();
    c.moveTo(...points[0]);
    points.slice(1).forEach(point => c.lineTo(...point));
    c.lineWidth = width;
    c.strokeStyle = color;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.stroke();
  }

  function polygon(c, points, color) {
    c.beginPath();
    c.moveTo(...points[0]);
    points.slice(1).forEach(point => c.lineTo(...point));
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }

  function disk(c, x, y, radius, color) {
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }

  function ellipse(c, x, y, rx, ry, color) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }

  function paintStadium() {
    const sky = bg.createLinearGradient(0, 0, 0, 244);
    sky.addColorStop(0, "#0a211d");
    sky.addColorStop(1, "#516c57");
    bg.fillStyle = sky;
    bg.fillRect(0, 0, 960, 470);
    for (const x of [103, 857]) {
      const flare = bg.createRadialGradient(x, 52, 0, x, 52, 208);
      flare.addColorStop(0, "#dff4c45c");
      flare.addColorStop(.42, "#b6e1b626");
      flare.addColorStop(1, "#b6e1b600");
      bg.fillStyle = flare;
      bg.fillRect(0, 0, 960, 232);
      line(bg, [[x, 53], [x, 137]], "#3b5044", 3);
      bg.fillStyle = "#32473e";
      bg.fillRect(x - 25, 37, 50, 15);
      for (let i = 0; i < 6; i++) {
        disk(bg, x - 20 + i * 8, 44, 2.5, "#f7f4d2");
      }
    }
    for (let row = 0; row < 5; row++) {
      const y = 109 + row * 15;
      polygon(bg, [[0, y - 11], [475, y + 10], [960, y - 11], [960, y + 10], [480, y + 23], [0, y + 10]], row % 2 ? "#1c3029" : "#253931");
      for (let i = 0; i < 160; i++) {
        const x = ((i * 97 + row * 31) % 960);
        const slope = (1 - Math.abs(480 - x) / 480) * 16;
        const colors = ["#718472", "#4d6959", "#afad85", "#375348", "#293e34"];
        disk(bg, x, y + slope + (i * 19 % 8), 1 + (i % 3) * .22, colors[(i * 7 + row) % colors.length]);
      }
    }
    bg.fillStyle = "#8fb099";
    bg.fillRect(0, 189, 960, 2);
    const grass = bg.createLinearGradient(0, 191, 0, 470);
    grass.addColorStop(0, "#3c8053");
    grass.addColorStop(1, "#184233");
    bg.fillStyle = grass;
    bg.fillRect(0, 191, 960, 279);
    for (let band = 0; band < 9; band++) {
      const y = 191 + band * band * 3.5;
      const h = (2 * band + 1) * 3.5;
      bg.fillStyle = band % 2 ? "#092a2728" : "#9fd38113";
      bg.fillRect(0, y, 960, h);
    }
    line(bg, [[0, 237], [960, 237]], "#e5efd6a0", 2);
    line(bg, [[275, 239], [152, 353], [810, 353], [686, 239]], "#e5efd6ba", 2.5);
    line(bg, [[354, 239], [303, 281], [659, 281], [605, 239]], "#e5efd68f", 2);
    bg.strokeStyle = "#def0d58a";
    bg.lineWidth = 2;
    bg.beginPath();
    bg.ellipse(480, 342, 145, 58, 0, .16, Math.PI - .16);
    bg.stroke();

    const far = [281, 93, 679, 221];
    polygon(bg, [[245, 76], [715, 76], [715, 241], [245, 241]], "#abcdb62c");
    polygon(bg, [[far[0], far[1]], [far[2], far[1]], [far[2], far[3]], [far[0], far[3]]], "#d7f8d316");
    for (let x = 281; x <= 679; x += 15) line(bg, [[x, 94], [x, 221]], "#d8f5dd64");
    for (let y = 94; y <= 221; y += 12) line(bg, [[281, y], [679, y]], "#d8f5dd64");
    for (let y = 76; y <= 241; y += 13) {
      const t = (y - 76) / 165;
      line(bg, [[245, y], [281, 93 + 128 * t]], "#e8fce560");
      line(bg, [[715, y], [679, 93 + 128 * t]], "#e8fce560");
    }
    line(bg, [[245, 242], [245, 77], [715, 77], [715, 242]], "#16382d", 9);
    line(bg, [[245, 241], [245, 75], [715, 75], [715, 241]], "#e9f7e5", 5);
  }

  function drawKeeper(x, lean) {
    ellipse(ctx, x, 227, 32, 5, "#0e2f2385");
    ctx.save();
    ctx.translate(x, 197);
    ctx.rotate(lean);
    line(ctx, [[-8, 9], [-16, 24], [-24, 28]], "#152927", 8);
    line(ctx, [[8, 9], [16, 24], [24, 28]], "#152927", 8);
    line(ctx, [[-21, 29], [-28, 29]], "#e7f7eb", 4);
    line(ctx, [[21, 29], [28, 29]], "#e7f7eb", 4);
    line(ctx, [[-11, -20], [-24, -17], [-31, -25]], "#e6a64f", 8);
    line(ctx, [[11, -20], [24, -17], [31, -25]], "#e6a64f", 8);
    disk(ctx, -32, -26, 5, "#ecf7df");
    disk(ctx, 32, -26, 5, "#ecf7df");
    polygon(ctx, [[-14, -24], [14, -24], [11, 8], [-11, 8]], "#edb45f");
    line(ctx, [[-10, -22], [-9, 4]], "#fff0aa76", 3);
    disk(ctx, 0, -34, 9, "#d99d74");
    ellipse(ctx, -1, -40, 7, 4, "#27352b");
    ctx.restore();
  }

  function ball(x, y, radius, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    disk(ctx, 0, 0, radius + 1.4, "#173b30");
    disk(ctx, 0, 0, radius, "#f7f2da");
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3);
      disk(ctx, Math.cos(a) * radius * .60, Math.sin(a) * radius * .60, radius * .19, "#27413a");
    }
    polygon(ctx, [[-.23*radius,-.18*radius],[.16*radius,-.24*radius],[.31*radius,.1*radius],[0,.32*radius],[-.29*radius,.09*radius]], "#27413a");
    ctx.restore();
  }

  function energy(at) {
    return (1 - Math.cos((at - start) * Math.PI * 2 / 1730)) / 2;
  }

  function keeperPosition(at) {
    return 480 + Math.sin((at - start) * Math.PI * 2 / 3030 + attempts.length * 1.7) * 110;
  }

  function syncControls() {
    const finished = attempts.length === maximum;
    laneButtons.forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === lane));
      button.disabled = Boolean(shot) || finished;
    });
    shootButton.disabled = Boolean(shot);
    shootButton.firstChild.textContent = finished ? "Play again " : "Shoot ";
    marker.style.opacity = finished ? ".45" : "1";
    score.firstChild.textContent = String(attempts.filter(a => a === "goal").length);
    kick.textContent = finished ? "Complete" : `${attempts.length + 1} of ${maximum}`;
    [...results.children].forEach((dot, index) => {
      const outcome = attempts[index];
      dot.className = outcome ? (outcome === "goal" ? "goal" : "blocked") : index === attempts.length ? "current" : "";
      dot.textContent = outcome ? (outcome === "goal" ? "✓" : "×") : "·";
      dot.setAttribute("aria-label", `Kick ${index + 1}: ${outcome || "pending"}`);
    });
  }

  function aim(index) {
    if (shot || attempts.length === maximum) return;
    lane = (index + lanes.length) % lanes.length;
    syncControls();
  }

  function restart() {
    attempts.length = 0;
    lane = 1;
    shot = null;
    start = performance.now();
    message.textContent = "Pick a target and take your first shot.";
    syncControls();
  }

  function shoot() {
    if (shot) return;
    if (attempts.length === maximum) { restart(); return; }
    const at = performance.now();
    const power = energy(at);
    const x = lanes[lane];
    const from = keeperPosition(at);
    const clean = power >= .59 && power <= .79;
    const miss = power > .90;
    const save = !miss && (power < .20 || Math.abs(x - from) < (clean ? 54 : 103));
    shot = {
      start: at, from, power, x,
      result: miss ? "miss" : save ? "saved" : "goal",
      y: miss ? 49 : save ? 166 : 127,
      to: save ? x : from + Math.max(-95, Math.min(95, x - from)) * (miss ? .3 : 1),
      duration: reducedMotion.matches ? 170 : 665,
    };
    message.textContent = "Shot taken.";
    syncControls();
  }

  function finishShot() {
    const result = shot.result;
    attempts.push(result);
    shot = null;
    const phrase = result === "goal" ? "Goal!" : result === "saved" ? "Saved by the keeper." : "Over the bar.";
    const goals = attempts.filter(a => a === "goal").length;
    message.textContent = attempts.length === maximum ? `${phrase} Full time: ${goals} of ${maximum} goals.` : phrase;
    syncControls();
  }

  function display(at) {
    if (shot && at - shot.start >= shot.duration + 230) finishShot();
    const power = shot ? shot.power : energy(at);
    if (attempts.length < maximum) marker.style.left = `${Math.round(power * 1000) / 10}%`;
    ctx.drawImage(turf, 0, 0);
    let progress = shot ? Math.max(0, Math.min(1, (at-shot.start) / shot.duration)) : 0;
    if (reducedMotion.matches && shot) progress = 1;
    const fly = 1 - (1 - progress) ** 2;
    const keeperX = shot ? shot.from + (shot.to - shot.from) * fly : keeperPosition(at);
    const lean = shot && !reducedMotion.matches ? Math.sign(shot.to-shot.from) * .63 * Math.sin(progress * Math.PI * .74) : 0;
    if (!shot && attempts.length < maximum) {
      lanes.forEach((x, index) => {
        ctx.beginPath();
        ctx.arc(x, 141, index === lane ? 23 : 15, 0, Math.PI * 2);
        ctx.lineWidth = index === lane ? 3 : 2;
        ctx.strokeStyle = index === lane ? "#ffe29d" : "#e0f9d457";
        ctx.stroke();
        if (index === lane) {
          line(ctx, [[x - 7, 141], [x + 7, 141]], "#ffe29d", 1.6);
          line(ctx, [[x, 134], [x, 148]], "#ffe29d", 1.6);
        }
      });
    }
    drawKeeper(keeperX, lean);
    if (attempts.length < maximum || shot) {
      const x = shot ? 480 + (shot.x - 480) * fly : 480;
      const y = shot ? 381 + (shot.y - 381) * fly - 48 * Math.sin(progress * Math.PI) : 381;
      ellipse(ctx, x, 402 - 160 * fly, 19 - 9 * fly, 5 - 2 * fly, "#112d2580");
      ball(x, y, 17 - 9 * fly, progress * 8);
    }
    requestAnimationFrame(display);
  }

  for (let i = 0; i < maximum; i++) results.append(document.createElement("li"));
  laneButtons.forEach(button => button.addEventListener("click", () => aim(Number(button.dataset.lane))));
  shootButton.addEventListener("click", shoot);
  restartButton.addEventListener("click", restart);
  pitch.addEventListener("pointerup", event => {
    const rect = pitch.getBoundingClientRect();
    const x = (event.clientX - rect.left) * pitch.width / rect.width;
    const y = (event.clientY - rect.top) * pitch.height / rect.height;
    if (x >= 245 && x <= 715 && y >= 70 && y <= 245) aim(x < 400 ? 0 : x > 560 ? 2 : 1);
  });
  document.addEventListener("keydown", event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.("a, #restart")) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      aim(lane + (event.key === "ArrowRight" ? 1 : -1));
    } else if (event.code === "Space") {
      event.preventDefault();
      shoot();
    }
  });
  paintStadium();
  restart();
  requestAnimationFrame(display);
})();
