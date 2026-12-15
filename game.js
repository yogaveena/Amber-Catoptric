window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  const engine = new window.GameEngine(canvas);
  engine.start();
});
