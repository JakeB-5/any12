import axios from 'axios';
import chalk from 'chalk';
import Table from 'cli-table3';
import { Command } from 'commander';
import ora from 'ora';
import { header, label, formatNumber, errorMsg } from '../utils/format';

const BASE_URL = 'https://restcountries.com/v3.1';

interface Currency {
  name: string;
  symbol?: string;
}

interface Country {
  name: {
    common: string;
    official: string;
  };
  flags: {
    emoji?: string;
  };
  capital?: string[];
  region: string;
  subregion?: string;
  population: number;
  area?: number;
  languages?: Record<string, string>;
  currencies?: Record<string, Currency>;
  timezones?: string[];
  borders?: string[];
}

function displayCountry(country: Country): void {
  const flag = country.flags?.emoji ?? '';
  const title = `${flag}  ${country.name.official}`;
  console.log('\n' + header(title));

  console.log(label('Common Name', country.name.common));
  console.log(label('Capital', country.capital?.join(', ') ?? 'N/A'));
  console.log(label('Region', country.region));
  console.log(label('Subregion', country.subregion ?? 'N/A'));
  console.log(label('Population', formatNumber(country.population)));
  console.log(label('Area', country.area != null ? `${formatNumber(country.area)} km²` : 'N/A'));

  const languages = country.languages
    ? Object.values(country.languages).join(', ')
    : 'N/A';
  console.log(label('Languages', languages));

  const currencies = country.currencies
    ? Object.values(country.currencies)
        .map((c) => `${c.name}${c.symbol ? ` (${c.symbol})` : ''}`)
        .join(', ')
    : 'N/A';
  console.log(label('Currencies', currencies));

  console.log(label('Timezones', country.timezones?.join(', ') ?? 'N/A'));
  console.log(label('Borders', country.borders?.join(', ') || 'None'));
  console.log('');
}

function displayCountryList(countries: Country[]): void {
  const table = new Table({
    head: [
      chalk.cyan('Flag'),
      chalk.cyan('Name'),
      chalk.cyan('Capital'),
      chalk.cyan('Region'),
      chalk.cyan('Population'),
    ],
    style: { border: ['gray'] },
  });

  for (const country of countries) {
    table.push([
      country.flags?.emoji ?? '',
      chalk.white(country.name.common),
      chalk.gray(country.capital?.join(', ') ?? 'N/A'),
      chalk.gray(country.region),
      chalk.yellow(formatNumber(country.population)),
    ]);
  }

  console.log('\n' + table.toString() + '\n');
}

async function fetchByName(name: string): Promise<void> {
  const spinner = ora(`Fetching country info for "${name}"...`).start();

  try {
    const response = await axios.get<Country[]>(`${BASE_URL}/name/${encodeURIComponent(name)}`);
    spinner.stop();

    const countries = response.data;

    if (countries.length === 1) {
      displayCountry(countries[0]);
    } else {
      console.log(chalk.yellow(`\nFound ${countries.length} matches:\n`));
      displayCountryList(countries);
    }
  } catch (err: unknown) {
    spinner.stop();
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      console.error(errorMsg(`No country found matching "${name}"`));
    } else {
      const message = err instanceof Error ? err.message : String(err);
      console.error(errorMsg(`Failed to fetch country data: ${message}`));
    }
  }
}

async function fetchByRegion(region: string): Promise<void> {
  const spinner = ora(`Fetching countries in region "${region}"...`).start();

  try {
    const response = await axios.get<Country[]>(`${BASE_URL}/region/${encodeURIComponent(region)}`);
    spinner.stop();

    const countries = response.data.sort((a, b) =>
      a.name.common.localeCompare(b.name.common)
    );

    console.log('\n' + header(`Countries in ${region}`));
    displayCountryList(countries);
  } catch (err: unknown) {
    spinner.stop();
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      console.error(errorMsg(`No countries found for region "${region}"`));
    } else {
      const message = err instanceof Error ? err.message : String(err);
      console.error(errorMsg(`Failed to fetch region data: ${message}`));
    }
  }
}

export function registerCountriesCommand(program: Command): void {
  program
    .command('countries <name>')
    .description('Fetch country information from REST Countries API')
    .option('--region <region>', 'List countries by region (Africa, Americas, Asia, Europe, Oceania)')
    .action(async (name: string, options: { region?: string }) => {
      if (options.region) {
        await fetchByRegion(options.region);
      } else {
        await fetchByName(name);
      }
    });
}
