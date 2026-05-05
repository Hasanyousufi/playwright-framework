type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

const COLOR: Record<LogLevel, string> = {
  INFO: '\x1b[36m',
  WARN: '\x1b[33m',
  ERROR: '\x1b[31m',
  DEBUG: '\x1b[35m',
};
const RESET = '\x1b[0m';

function timestamp(): string {
  return new Date().toISOString();
}

function format(level: LogLevel, tag: string, message: string): string {
  return `${COLOR[level]}[${timestamp()}] [${level}] [${tag}]${RESET} ${message}`;
}

export class Logger {
  constructor(private readonly tag: string = 'framework') {}

  info(message: string, meta?: Record<string, unknown>): void {
    console.log(format('INFO', this.tag, this.compose(message, meta)));
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    console.warn(format('WARN', this.tag, this.compose(message, meta)));
  }

  error(message: string, meta?: Record<string, unknown>): void {
    console.error(format('ERROR', this.tag, this.compose(message, meta)));
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    if (process.env.DEBUG) {
      console.log(format('DEBUG', this.tag, this.compose(message, meta)));
    }
  }

  child(subTag: string): Logger {
    return new Logger(`${this.tag}:${subTag}`);
  }

  private compose(message: string, meta?: Record<string, unknown>): string {
    if (!meta || Object.keys(meta).length === 0) return message;
    return `${message} ${JSON.stringify(meta)}`;
  }
}

export const logger = new Logger('framework');
