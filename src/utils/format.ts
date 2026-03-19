import chalk from 'chalk';

export function header(text: string): string {
  const line = '─'.repeat(text.length + 4);
  return `${chalk.cyan(line)}\n${chalk.cyan('│')} ${chalk.bold.white(text)} ${chalk.cyan('│')}\n${chalk.cyan(line)}`;
}

export function label(key: string, value: string | number): string {
  return `  ${chalk.gray(key + ':')} ${chalk.white(String(value))}`;
}

export function formatNumber(n: number): string {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(2) + 'K';
  return n.toFixed(2);
}

export function colorPercent(value: number): string {
  const formatted = (value >= 0 ? '+' : '') + value.toFixed(2) + '%';
  return value >= 0 ? chalk.green(formatted) : chalk.red(formatted);
}

export function sparkline(data: number[]): string {
  if (data.length === 0) return '';
  const chars = '▁▂▃▄▅▆▇█';
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  return data.map(v => chars[Math.round(((v - min) / range) * (chars.length - 1))]).join('');
}

export function errorMsg(msg: string): string {
  return chalk.red(`✗ ${msg}`);
}
