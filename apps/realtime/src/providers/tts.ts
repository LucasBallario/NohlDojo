export type TtsProvider = {
  synthesizeStream: (input: {
    text: string;
    onPcm16: (chunk: Buffer) => void;
    signal?: AbortSignal;
  }) => Promise<void>;
};
