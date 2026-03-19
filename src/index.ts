#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { registerWeatherCommand } from './commands/weather';
import { registerCryptoCommand } from './commands/crypto';
import { registerCountriesCommand } from './commands/countries';

const program = new Command();

program
  .name('anyview')
  .description(
    chalk.cyan('🌍 anyview') +
    chalk.gray(' — A terminal dashboard for real-time global data')
  )
  .version('1.0.0');

// Register subcommands
registerWeatherCommand(program);
registerCryptoCommand(program);
registerCountriesCommand(program);

// Dashboard command - shows a combined overview
program
  .command('dashboard')
  .description('Show a combined dashboard with crypto and country highlights')
  .action(async () => {
    const axios = (await import('axios')).default;
    const ora = (await import('ora')).default;
    const Table = (await import('cli-table3')).default;

    console.log();
    console.log(chalk.cyan.bold('╔══════════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('║') + chalk.white.bold('    🌍  ANYVIEW GLOBAL DASHBOARD              ') + chalk.cyan.bold('║'));
    console.log(chalk.cyan.bold('╚══════════════════════════════════════════════╝'));
    console.log();

    // Crypto section
    const cryptoSpinner = ora('Fetching crypto data...').start();
    try {
      const { data } = await axios.get(
        'https://api.coingecko.com/api/v3/coins/markets',
        { params: { vs_currency: 'usd', order: 'market_cap_desc', per_page: 5, page: 1, price_change_percentage: '24h' } }
      );

      cryptoSpinner.succeed('Crypto market loaded');

      const table = new Table({
        head: [
          chalk.cyan('#'),
          chalk.cyan('Coin'),
          chalk.cyan('Price'),
          chalk.cyan('24h'),
        ],
        style: { head: [], border: ['gray'] },
      });

      for (const coin of data) {
        const change = coin.price_change_percentage_24h || 0;
        const changeStr = (change >= 0 ? '+' : '') + change.toFixed(2) + '%';
        table.push([
          chalk.gray(String(coin.market_cap_rank)),
          chalk.white(coin.symbol.toUpperCase()),
          chalk.yellow('$' + coin.current_price.toLocaleString()),
          change >= 0 ? chalk.green(changeStr) : chalk.red(changeStr),
        ]);
      }

      console.log(chalk.bold('\n📊 Top Cryptocurrencies'));
      console.log(table.toString());
    } catch {
      cryptoSpinner.fail('Could not load crypto data');
    }

    // Random country spotlight
    const countrySpinner = ora('Fetching country spotlight...').start();
    try {
      const regions = ['europe', 'asia', 'americas', 'africa', 'oceania'];
      const region = regions[Math.floor(Math.random() * regions.length)];
      const { data } = await axios.get(`https://restcountries.com/v3.1/region/${region}`);
      const country = data[Math.floor(Math.random() * data.length)];

      countrySpinner.succeed('Country spotlight loaded');

      console.log(chalk.bold('\n🌐 Country Spotlight'));
      console.log(`  ${country.flag || ''} ${chalk.white.bold(country.name.common)} (${country.cca2})`);
      console.log(`  ${chalk.gray('Capital:')} ${chalk.white(country.capital?.[0] || 'N/A')}`);
      console.log(`  ${chalk.gray('Region:')} ${chalk.white(country.region)} / ${chalk.white(country.subregion || 'N/A')}`);
      console.log(`  ${chalk.gray('Population:')} ${chalk.white(country.population?.toLocaleString() || 'N/A')}`);
      const langs = country.languages ? Object.values(country.languages).join(', ') : 'N/A';
      console.log(`  ${chalk.gray('Languages:')} ${chalk.white(langs)}`);
    } catch {
      countrySpinner.fail('Could not load country data');
    }

    console.log(chalk.gray('\n─────────────────────────────────────────────'));
    console.log(chalk.gray('Use ') + chalk.cyan('anyview <command> --help') + chalk.gray(' for more details'));
    console.log();
  });

program.parse(process.argv);
