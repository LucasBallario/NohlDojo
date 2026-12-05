export type SttFinal = { text: string; startedAtMs: number; endedAtMs: number };

export type SttStream = {
  sendPcm16: (chunk: Buffer) => void;
  close: () => Promise<void>;
  flushForTest?: () => Promise<void>;
};

export type SttProvider = {
  startStream: (handlers: {
    onPartial: (text: string) => void;
    onFinal: (final: SttFinal) => void;
    onError: (err: Error) => void;
  }) => SttStream;
};
