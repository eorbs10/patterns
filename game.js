// game.js
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const timerDisplay = document.getElementById('timerDisplay');
const penaltyDisplay = document.getElementById('penaltyDisplay');
const uiOverlay = document.getElementById('uiOverlay');
const uiTitle = document.getElementById('uiTitle');
const uiDesc = document.getElementById('uiDesc');
const startBtn = document.getElementById('startBtn');

// 게임 상수
const INNER_RADIUS = 45; 
const INNER_SPAWN_TIME = 1000; 
const INITIAL_MOVE_SPEED = 1.5;
const BULLET_SPEED = 7.0;

// 패턴 쿨타임 관련 설정
const INITIAL_PATTERN_INTERVAL = 2500;
const MIN_PATTERN_INTERVAL = 800; // 최소 0.8초 쿨타임 방어선

// 상태 변수
let isPlaying = false;
let startTime = 0;
let elapsedTime = 0;

// 마우스 속도 계산을 위해 vx, vy 추가
let mouse = { x: canvas.width / 2, y: canvas.height / 2, vx: 0, vy: 0 };
let lastMouse = { x: canvas.width / 2, y: canvas.height / 2 };

let circle = { x: 300, y: 300, outerRadius: 800, angle: 0, speed: INITIAL_MOVE_SPEED };
let bullets = [];
let warnings = []; 
let nextPatternTime = 0;
let currentPatternInterval = INITIAL_PATTERN_INTERVAL; 

// 마우스 이벤트
window.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

startBtn.addEventListener('click', startGame);

function startGame() {
  isPlaying = true;
  startTime = performance.now();
  elapsedTime = 0;

  circle.x = mouse.x;
  circle.y = mouse.y;
  circle.outerRadius = Math.max(canvas.width, canvas.height); 
  circle.angle = Math.random() * Math.PI * 2;
  circle.speed = INITIAL_MOVE_SPEED;

  bullets = [];
  warnings = [];
  currentPatternInterval = INITIAL_PATTERN_INTERVAL; 
  nextPatternTime = startTime + 2000; 
  penaltyDisplay.textContent = "";

  uiOverlay.classList.add('hidden');
  requestAnimationFrame(gameLoop);
}

function gameOver(reason) {
  isPlaying = false;
  uiTitle.textContent = "게임 오버!";
  const score = (elapsedTime / 1000).toFixed(2);
  let message = `기록: ${score}초 버팀.`;
  if (reason === 'bullet') message += " (총알 피격!)";
  if (reason === 'out') message += " (외부 원 이탈!)";
  
  uiDesc.textContent = message;
  startBtn.textContent = "다시 도전";
  uiOverlay.classList.remove('hidden');
}

function addWarning(sx, sy, tx, ty, duration, isTargeted = true) {
  warnings.push({ sx, sy, tx, ty, startTime: performance.now(), duration, isTargeted });
}

function gameLoop(now) {
  if (!isPlaying) return;
  elapsedTime = now - startTime;
  timerDisplay.textContent = (elapsedTime / 1000).toFixed(2) + 's';

  // ==========================================
  // 1. 상태 업데이트
  // ==========================================
  
  // 마우스의 이동 속도(프레임당 이동 거리) 계산
  mouse.vx = mouse.x - lastMouse.x;
  mouse.vy = mouse.y - lastMouse.y;
  lastMouse.x = mouse.x;
  lastMouse.y = mouse.y;

  const turnScale = Math.max(0.05, Math.min(0.2, circle.speed / 20));
  circle.angle += (Math.random() - 0.5) * turnScale;
  circle.x += Math.cos(circle.angle) * circle.speed;
  circle.y += Math.sin(circle.angle) * circle.speed;

  const margin = 50;
  if (circle.x < margin || circle.x > canvas.width - margin) circle.angle = Math.PI - circle.angle;
  if (circle.y < margin || circle.y > canvas.height - margin) circle.angle = -circle.angle;
  circle.x = Math.max(margin, Math.min(canvas.width - margin, circle.x));
  circle.y = Math.max(margin, Math.min(canvas.height - margin, circle.y));

  const distToCenter = Math.sqrt(Math.pow(mouse.x - circle.x, 2) + Math.pow(mouse.y - circle.y, 2));
  let isPenalized = false;

  if (elapsedTime > INNER_SPAWN_TIME) {
    if (distToCenter > INNER_RADIUS) {
      isPenalized = true;
      circle.outerRadius = Math.max(INNER_RADIUS + 10, circle.outerRadius - 1.2); 
      circle.speed += 0.002;
      currentPatternInterval = Math.max(MIN_PATTERN_INTERVAL, currentPatternInterval - 2);

      const cooldownSec = (currentPatternInterval / 1000).toFixed(2);
      penaltyDisplay.textContent = `⚠️ 페널티 누적: 패턴 가속 중! (쿨타임: ${cooldownSec}초) ⚠️`;
    } else {
      penaltyDisplay.textContent = "";
    }
  }

  // 패턴 매니저 호출 (9개 패턴 지원)
  if (now >= nextPatternTime) {
    PatternManager.triggerRandomPattern(canvas, mouse, addWarning);
    nextPatternTime = now + currentPatternInterval;
  }

  for (let i = warnings.length - 1; i >= 0; i--) {
    let w = warnings[i];
    if (now - w.startTime >= w.duration) {
      const dx = w.tx - w.sx;
      const dy = w.ty - w.sy;
      const angle = Math.atan2(dy, dx);
      bullets.push({
        x: w.sx, y: w.sy,
        vx: Math.cos(angle) * BULLET_SPEED,
        vy: Math.sin(angle) * BULLET_SPEED
      });
      warnings.splice(i, 1);
    }
  }

  bullets.forEach(b => { b.x += b.vx; b.y += b.vy; });
  bullets = bullets.filter(b => b.x > -200 && b.x < canvas.width + 200 && b.y > -200 && b.y < canvas.height + 200);

  // ==========================================
  // 2. 화면 그리기
  // ==========================================
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.beginPath();
  ctx.arc(circle.x, circle.y, circle.outerRadius, 0, Math.PI * 2);
  ctx.fillStyle = isPenalized ? 'rgba(239, 68, 68, 0.05)' : 'rgba(56, 189, 248, 0.05)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isPenalized ? '#ef4444' : '#38bdf8';
  ctx.stroke();

  if (elapsedTime > INNER_SPAWN_TIME) {
    ctx.beginPath();
    ctx.arc(circle.x, circle.y, INNER_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.3)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0ea5e9';
    ctx.setLineDash([5, 5]); 
    ctx.stroke();
    ctx.setLineDash([]); 
  }

  ctx.beginPath();
  ctx.arc(circle.x, circle.y, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();

  warnings.forEach(w => {
    const warnProgress = (now - w.startTime) / w.duration;
    const dx = w.tx - w.sx;
    const dy = w.ty - w.sy;
    const angle = Math.atan2(dy, dx);
    const length = 1500; 
    const endX = w.sx + Math.cos(angle) * length;
    const endY = w.sy + Math.sin(angle) * length;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w.sx, w.sy);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.1 + 0.7 * warnProgress})`;
    ctx.lineWidth = 1 + (warnProgress * 2);
    ctx.setLineDash([15, 10]);
    ctx.stroke();
    ctx.restore();

    if (w.isTargeted) {
      ctx.beginPath();
      ctx.arc(w.tx, w.ty, 20 * (1 - warnProgress), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.5 + 0.5 * warnProgress})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#ef4444';
  bullets.forEach(bullet => {
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // ==========================================
  // 3. 충돌 및 게임 오버 판정
  // ==========================================
  if (distToCenter > circle.outerRadius) {
    gameOver('out');
    return;
  }

  for (let bullet of bullets) {
    const distToBullet = Math.sqrt(Math.pow(mouse.x - bullet.x, 2) + Math.pow(mouse.y - bullet.y, 2));
    if (distToBullet < 8) { 
      gameOver('bullet');
      return; 
    }
  }

  requestAnimationFrame(gameLoop);
}