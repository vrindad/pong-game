
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const paddleWidth = 12, paddleHeight = 90;
const ballSize = 16;

let leftPaddle = {
  x: 18,
  y: canvas.height / 2 - paddleHeight / 2,
  width: paddleWidth,
  height: paddleHeight,
  speed: 0
};

let rightPaddle = {
  x: canvas.width - paddleWidth - 18,
  y: canvas.height / 2 - paddleHeight / 2,
  width: paddleWidth,
  height: paddleHeight,
  speed: 6 // AI paddle speed
};

let ball = {
  x: canvas.width / 2 - ballSize / 2,
  y: canvas.height / 2 - ballSize / 2,
  size: ballSize,
  speedX: 6 * (Math.random() > 0.5 ? 1 : -1),
  speedY: 4 * (Math.random() > 0.5 ? 1 : -1)
};

let leftScore = 0, rightScore = 0;

// Mouse control for left paddle
canvas.addEventListener('mousemove', function(evt) {
  const rect = canvas.getBoundingClientRect();
  const mouseY = evt.clientY - rect.top;
  leftPaddle.y = mouseY - paddleHeight / 2;
  // Clamp paddle within canvas
  leftPaddle.y = Math.max(0, Math.min(canvas.height - paddleHeight, leftPaddle.y));
});

// Draw everything
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw center line
  ctx.setLineDash([10, 18]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.strokeStyle = '#888';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.setLineDash([]);

  // Draw paddles
  ctx.fillStyle = '#fff';
  ctx.fillRect(leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height);
  ctx.fillRect(rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height);

  // Draw ball
  ctx.beginPath();
  ctx.arc(ball.x + ball.size/2, ball.y + ball.size/2, ball.size/2, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();

  // Draw scores
  ctx.font = '32px Arial';
  ctx.fillText(leftScore, canvas.width / 2 - 60, 50);
  ctx.fillText(rightScore, canvas.width / 2 + 40, 50);
}

// Ball and paddle collision detection
function update() {
  // Move ball
  ball.x += ball.speedX;
  ball.y += ball.speedY;

  // Ball collision with top/bottom
  if (ball.y <= 0 || ball.y + ball.size >= canvas.height) {
    ball.speedY = -ball.speedY;
    ball.y = Math.max(0, Math.min(canvas.height - ball.size, ball.y));
  }

  // Ball collision with left paddle
  if (
    ball.x <= leftPaddle.x + leftPaddle.width &&
    ball.y + ball.size >= leftPaddle.y &&
    ball.y <= leftPaddle.y + leftPaddle.height
  ) {
    ball.speedX = -ball.speedX;
    // Add some "spin" based on where the ball hits the paddle
    const collidePoint = (ball.y + ball.size/2) - (leftPaddle.y + paddleHeight/2);
    ball.speedY = collidePoint * 0.20;
    ball.x = leftPaddle.x + leftPaddle.width;
  }

  // Ball collision with right paddle
  if (
    ball.x + ball.size >= rightPaddle.x &&
    ball.y + ball.size >= rightPaddle.y &&
    ball.y <= rightPaddle.y + rightPaddle.height
  ) {
    ball.speedX = -ball.speedX;
    // Add some "spin"
    const collidePoint = (ball.y + ball.size/2) - (rightPaddle.y + paddleHeight/2);
    ball.speedY = collidePoint * 0.20;
    ball.x = rightPaddle.x - ball.size;
  }

  // Ball out of bounds - left or right
  if (ball.x < 0) {
    rightScore++;
    resetBall();
  } else if (ball.x + ball.size > canvas.width) {
    leftScore++;
    resetBall();
  }

  // AI movement for right paddle
  let paddleCenter = rightPaddle.y + paddleHeight / 2;
  if (ball.y + ball.size/2 < paddleCenter - 12) {
    rightPaddle.y -= rightPaddle.speed;
  } else if (ball.y + ball.size/2 > paddleCenter + 12) {
    rightPaddle.y += rightPaddle.speed;
  }
  // Clamp right paddle
  rightPaddle.y = Math.max(0, Math.min(canvas.height - paddleHeight, rightPaddle.y));
}

function resetBall() {
  ball.x = canvas.width / 2 - ballSize / 2;
  ball.y = canvas.height / 2 - ballSize / 2;
  ball.speedX = 6 * (Math.random() > 0.5 ? 1 : -1);
  ball.speedY = 4 * (Math.random() > 0.5 ? 1 : -1);
}

// Main game loop
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
