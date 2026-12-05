/** Plays raw PCM16 mono chunks through Web Audio. */
export class PcmPlayer {
  private ctx: AudioContext;
  private nextTime = 0;

  constructor(sampleRate = 24000) {
    this.ctx = new AudioContext({ sampleRate });
  }

  async resume() {
    if (this.ctx.state === "suspended") await this.ctx.resume();
  }

  enqueueBase64(dataBase64: string) {
    const binary = atob(dataBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const pcm = new Int16Array(bytes.buffer);
    if (pcm.length === 0) return;

    const buffer = this.ctx.createBuffer(1, pcm.length, this.ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) channel[i] = (pcm[i] ?? 0) / 0x8000;

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.ctx.destination);
    const startAt = Math.max(this.ctx.currentTime + 0.02, this.nextTime);
    source.start(startAt);
    this.nextTime = startAt + buffer.duration;
  }

  async close() {
    await this.ctx.close();
  }
}
