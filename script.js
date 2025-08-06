let stars = [];

function addStar() {
  const mood = document.getElementById('mood').value;
  const journal = document.getElementById('journal').value;

  if (!mood || !journal) {
    alert('Please fill in both fields!');
    return;
  }

  stars.push({ label: mood, journal });
  alert('Star added! Click "View Galaxy" to see it.');

  document.getElementById('mood').value = '';
  document.getElementById('journal').value = '';
}

function viewGalaxy() {
  document.getElementById('galaxyPage').style.display = 'block';
  const canvas = document.getElementById('galaxyCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const positions = stars.map(() => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // draw connections
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dx = positions[i].x - positions[j].x;
        const dy = positions[i].y - positions[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200) {
          ctx.beginPath();
          ctx.moveTo(positions[i].x, positions[i].y);
          ctx.lineTo(positions[j].x, positions[j].y);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.stroke();
        }
      }
    }

    // draw stars
    for (let i = 0; i < positions.length; i++) {
      const { x, y } = positions[i];
      const { label } = stars[i];
      ctx.beginPath();
      ctx.arc(x, y, 3.5 + Math.random() * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = '12px Roboto';
      ctx.fillText(label, x + 6, y - 6);
    }
  }

  draw();
}

window.addEventListener('resize', () => {
  const canvas = document.getElementById('galaxyCanvas');
  if (canvas) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
});