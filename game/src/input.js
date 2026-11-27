// Turkey Run — keyboard and mouse input with press-edge detection.
// One clear job: turn raw DOM events into "pressed this frame" answers.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.muted = false;

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) this.pressed.add(e.code);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.clicks.push({
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      });
    });
    // Keep focus so keys keep working after a click.
    canvas.addEventListener('pointerdown', () => canvas.focus());
  }

  down(code) {
    return this.keys.has(code);
  }

  // True once, on the frame the key went down.
  hit(...codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  // True when the player wants to jump: Space, Up, W, or a canvas click.
  jumpPressed() {
    if (this.hit('Space', 'ArrowUp', 'KeyW')) return true;
    if (this.clicks.length > 0) {
      this.clicks.length = 0;
      return true;
    }
    return false;
  }

  duckHeld() {
    return this.down('ArrowDown') || this.down('KeyS');
  }

  slowHeld() {
    return this.down('ArrowLeft') || this.down('KeyA');
  }

  fastHeld() {
    return this.down('ArrowRight') || this.down('KeyD');
  }

  restartPressed() {
    return this.hit('KeyR', 'Enter', 'Space') || this.clicks.length > 0;
  }

  // Call once per frame, after the game has read the edges.
  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
  }
}
