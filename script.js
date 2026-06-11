const prizes = [
  { name: '一等奖', probability: 0.10, color: '#FF4757' },
  { name: '二等奖', probability: 0.20, color: '#FFA502' },
  { name: '三等奖', probability: 0.30, color: '#2ED573' },
  { name: '谢谢参与', probability: 0.40, color: '#747D8C' }
];

const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const clearBtn = document.getElementById('clearBtn');
const recordsBody = document.getElementById('recordsBody');
const marqueeTrack = document.getElementById('marqueeTrack');

const CENTER_X = canvas.width / 2;
const CENTER_Y = canvas.height / 2;
const RADIUS = canvas.width / 2 - 8;

let currentRotation = 0;
let isSpinning = false;
let records = [];
let recordCounter = 0;

function drawWheel() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const sliceAngle = (2 * Math.PI) / prizes.length;

  for (let i = 0; i < prizes.length; i++) {
    const startAngle = currentRotation + i * sliceAngle - Math.PI / 2;
    const endAngle = startAngle + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(CENTER_X, CENTER_Y);
    ctx.arc(CENTER_X, CENTER_Y, RADIUS, startAngle, endAngle);
    ctx.closePath();

    const gradient = ctx.createRadialGradient(
      CENTER_X, CENTER_Y, RADIUS * 0.3,
      CENTER_X, CENTER_Y, RADIUS
    );
    gradient.addColorStop(0, lightenColor(prizes[i].color, 30));
    gradient.addColorStop(1, prizes[i].color);
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(CENTER_X, CENTER_Y);
    let textAngle = startAngle + sliceAngle / 2;
    textAngle = ((textAngle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const isUpsideDown = textAngle > Math.PI / 2 && textAngle < 3 * Math.PI / 2;
    ctx.rotate(textAngle + (isUpsideDown ? Math.PI : 0));
    ctx.textAlign = isUpsideDown ? 'left' : 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px "ZCOOL KuaiLe", "Noto Sans SC", sans-serif';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 4;
    ctx.fillText(prizes[i].name, isUpsideDown ? -(RADIUS - 28) : (RADIUS - 28), 0);
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, 50, 0, 2 * Math.PI);
  const centerGradient = ctx.createRadialGradient(
    CENTER_X, CENTER_Y, 10,
    CENTER_X, CENTER_Y, 50
  );
  centerGradient.addColorStop(0, '#FFFFFF');
  centerGradient.addColorStop(0.7, '#FFD700');
  centerGradient.addColorStop(1, '#FFA502');
  ctx.fillStyle = centerGradient;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, 50, 0, 2 * Math.PI);
  ctx.strokeStyle = 'rgba(255, 107, 53, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function lightenColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, (num >> 16) + amt);
  const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
  const B = Math.min(255, (num & 0x0000FF) + amt);
  return '#' + ((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1);
}

function selectPrize() {
  const random = Math.random();
  let cumulative = 0;
  for (let i = 0; i < prizes.length; i++) {
    cumulative += prizes[i].probability;
    if (random <= cumulative) {
      return i;
    }
  }
  return prizes.length - 1;
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 4);
}

function spinWheel() {
  if (isSpinning) return;

  isSpinning = true;
  spinBtn.disabled = true;
  spinBtn.querySelector('.btn-text').textContent = '抽奖中...';

  const prizeIndex = selectPrize();
  const sliceAngle = (2 * Math.PI) / prizes.length;
  const targetAngle = -prizeIndex * sliceAngle - sliceAngle / 2;

  const spins = 6 + Math.random() * 3;
  const finalRotation = targetAngle - spins * 2 * Math.PI;
  const startRotation = currentRotation;
  const totalDelta = finalRotation - startRotation;

  const duration = 4500 + Math.random() * 1000;
  const startTime = performance.now();

  function animate(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOut(progress);

    currentRotation = startRotation + totalDelta * easedProgress;
    drawWheel();

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      isSpinning = false;
      spinBtn.disabled = false;
      spinBtn.querySelector('.btn-text').textContent = '开始抽奖';
      handleWin(prizeIndex);
    }
  }

  requestAnimationFrame(animate);
}

function handleWin(prizeIndex) {
  const prize = prizes[prizeIndex];
  const now = new Date();
  const timeStr = formatTime(now);

  alert(`🎉 恭喜您获得：${prize.name}！`);

  recordCounter++;
  const record = {
    id: recordCounter,
    prize: prize.name,
    time: timeStr
  };
  records.unshift(record);
  renderRecords();
  addMarqueeItem(prize.name, timeStr);
}

function formatTime(date) {
  const pad = (n) => n.toString().padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const min = pad(date.getMinutes());
  const s = pad(date.getSeconds());
  return `${y}-${m}-${d} ${h}:${min}:${s}`;
}

function renderRecords() {
  if (records.length === 0) {
    recordsBody.innerHTML = `
      <tr class="empty-row">
        <td colspan="3" class="empty-text">暂无抽奖记录，快来试试手气吧！</td>
      </tr>
    `;
    clearBtn.disabled = true;
    return;
  }

  clearBtn.disabled = false;
  recordsBody.innerHTML = records.map(r => `
    <tr>
      <td>${r.id}</td>
      <td>${r.prize}</td>
      <td>${r.time}</td>
    </tr>
  `).join('');
}

function addMarqueeItem(prizeName, timeStr) {
  const item = document.createElement('span');
  item.className = 'marquee-item';
  item.textContent = `🎊 恭喜用户获得【${prizeName}】 - ${timeStr}`;
  marqueeTrack.appendChild(item);
}

function clearRecords() {
  if (records.length === 0) return;
  if (confirm('确定要清空所有抽奖记录吗？')) {
    records = [];
    recordCounter = 0;
    renderRecords();
  }
}

function handleResize() {
  const wrapper = canvas.parentElement;
  const size = wrapper.clientWidth;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  ctx.scale(dpr, dpr);
}

function init() {
  drawWheel();
  renderRecords();

  spinBtn.addEventListener('click', spinWheel);
  clearBtn.addEventListener('click', clearRecords);
  window.addEventListener('resize', () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    handleResize();
    drawWheel();
  });
}

init();
