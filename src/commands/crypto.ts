import axios from 'axios';
import chalk from 'chalk';
import Table from 'cli-table3';
import { Command } from 'commander';
import ora from 'ora';
import { header, formatNumber, colorPercent, sparkline, errorMsg } from '../utils/format';

const COINGECKO_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=true&price_change_percentage=1h,24h,7d';

interface CoinData {
  market_cap_rank: number;
  name: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h_in_currency: number;
  price_change_percentage_7d_in_currency: number;
  market_cap: number;
  sparkline_in_7d: {
    price: number[];
  };
}

export function registerCryptoCommand(program: Command): void {
  program
    .command('crypto')
    .description('Show top cryptocurrencies from CoinGecko')
    .option('-l, --limit <number>', 'Number of coins to display', '10')
    .action(async (options: { limit: string }) => {
      const limit = parseInt(options.limit, 10);
      const spinner = ora('Fetching cryptocurrency data...').start();

      try {
        const url = COINGECKO_URL.replace('per_page=10', `per_page=${limit}`);
        const response = await axios.get<CoinData[]>(url);
        spinner.stop();

        console.log(header('Top Cryptocurrencies'));

        const table = new Table({
          head: [
            chalk.bold('Rank'),
            chalk.bold('Coin'),
            chalk.bold('Symbol'),
            chalk.bold('Price (USD)'),
            chalk.bold('24h %'),
            chalk.bold('7d %'),
            chalk.bold('Market Cap'),
            chalk.bold('Sparkline (7d)'),
          ],
          style: { head: [], border: [] },
        });

        for (const coin of response.data) {
          const priceFormatted = `$${coin.current_price.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: coin.current_price < 1 ? 6 : 2,
          })}`;

          const change24h = colorPercent(coin.price_change_percentage_24h_in_currency);
          const change7d = colorPercent(coin.price_change_percentage_7d_in_currency);
          const marketCap = formatNumber(coin.market_cap);
          const spark = sparkline(coin.sparkline_in_7d?.price ?? []);

          table.push([
            coin.market_cap_rank,
            chalk.cyan(coin.name),
            chalk.gray(coin.symbol.toUpperCase()),
            chalk.white(priceFormatted),
            change24h,
            change7d,
            chalk.white(marketCap),
            spark,
          ]);
        }

        console.log(table.toString());
      } catch (err: unknown) {
        spinner.stop();
        const message = err instanceof Error ? err.message : String(err);
        console.error(errorMsg(`Failed to fetch crypto data: ${message}`));
      }
    });
}
