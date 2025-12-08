export interface TimerConfig {
  durationSeconds: number;
  totalRounds: number;
  startRound: number;
}

export enum TimerStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  FINISHED = 'FINISHED',
}

export interface TimerState {
  timeLeft: number;
  currentRound: number;
  status: TimerStatus;
}