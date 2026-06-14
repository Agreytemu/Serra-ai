/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum LogSeverity {
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
  AUDIT = "AUDIT",
}

export class Logger {
  private formatMessage(severity: LogSeverity, module: string, text: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${severity}] [MODULE:${module}] ${text}`;
  }

  public info(module: string, message: string): void {
    console.log(this.formatMessage(LogSeverity.INFO, module, message));
  }

  public warn(module: string, message: string): void {
    console.warn(this.formatMessage(LogSeverity.WARN, module, message));
  }

  public error(module: string, message: string, trace?: any): void {
    console.error(this.formatMessage(LogSeverity.ERROR, module, message));
    if (trace) {
      console.error(trace);
    }
  }

  public audit(module: string, userId: string, action: string, status: number): void {
    console.log(
      this.formatMessage(
        LogSeverity.AUDIT,
        module,
        `USER:${userId} | ACTION:${action} | OUTCOME_STATUS:${status}`
      )
    );
  }
}

export const logger = new Logger();
