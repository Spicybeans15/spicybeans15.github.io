// Passes microphone samples to the page in small frames.
registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.frame = new Float32Array(512); this.n = 0; }
  process([input]) {
    if (input[0]) for (const v of input[0]) {
      this.frame[this.n++] = v;
      if (this.n === 512) { this.port.postMessage(this.frame.slice()); this.n = 0; }
    }
    return true;
  }
});
