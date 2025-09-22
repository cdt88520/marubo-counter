const video = document.getElementById('video');
const canvas = document.getElementById('photoCanvas');
const ctx = canvas.getContext('2d');
const captureBtn = document.getElementById('captureBtn');
const undoBtn = document.getElementById('undoBtn');
const resetBtn = document.getElementById('resetBtn');
const countLabel = document.getElementById('count');
const sizeSlider = document.getElementById('sizeSlider');

let marks = [];
let markerRadius = parseInt(sizeSlider.value);
let photoTaken = false;

// カメラ開始
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false
    });
    video.srcObject = stream;
  } catch (e) {
    alert('カメラにアクセスできません。設定を確認してください。');
    console.error(e);
  }
}
startCamera();

// キャンバスサイズをvideoに合わせる
function resizeCanvas() {
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  if (photoTaken) drawMarks();
}
window.addEventListener('resize', resizeCanvas);
video.addEventListener('loadedmetadata', resizeCanvas);

// 撮影ボタン
captureBtn.addEventListener('click', () => {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  stopVideo();
  photoTaken = true;
  drawMarks();
});

// 動画停止
function stopVideo() {
  const stream = video.srcObject;
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }
  video.style.display = "none";
}

// キャンバスにタップしてマーク
canvas.addEventListener('click', (e) => {
  if (!photoTaken) return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (canvas.width / rect.width);
  const y = (e.clientY - rect.top) * (canvas.height / rect.height);
  marks.push({x,y});
  drawMarks();
});

// 1つ戻る
undoBtn.addEventListener('click', () => {
  marks.pop();
  drawMarks();
});

// リセット
resetBtn.addEventListener('click', () => {
  marks = [];
  drawMarks();
});

// スライダーでサイズ調整
sizeSlider.addEventListener('input', () => {
  markerRadius = parseInt(sizeSlider.value);
  drawMarks();
});

// 描画
function drawMarks() {
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  ctx.putImageData(imageData, 0, 0);
  marks.forEach((m,i)=>{
    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "red";
    ctx.arc(m.x, m.y, markerRadius, 0, Math.PI*2);
    ctx.stroke();
    ctx.fillStyle = "red";
    ctx.font = '20px sans-serif';
    ctx.fillText(String(i+1), m.x-6, m.y-6);
  });
  countLabel.textContent = marks.length + ' 個';
  undoBtn.disabled = marks.length === 0;
  resetBtn.disabled = marks.length === 0;
}
