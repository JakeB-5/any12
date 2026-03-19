import axios from 'axios';
import chalk from 'chalk';
import { Command } from 'commander';
import ora from 'ora';
import { header, label, errorMsg } from '../utils/format';

interface WeatherData {
  name: string;
  sys: { country: string };
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  wind: { speed: number; deg: number };
  weather: Array<{ id: number; description: string; main: string }>;
  visibility: number;
}

function getWeatherEmoji(weatherId: number): string {
  if (weatherId >= 200 && weatherId < 300) return '⛈️';
  if (weatherId >= 300 && weatherId < 400) return '🌦️';
  if (weatherId >= 500 && weatherId < 600) return '🌧️';
  if (weatherId >= 600 && weatherId < 700) return '❄️';
  if (weatherId >= 700 && weatherId < 800) return '🌫️';
  if (weatherId === 800) return '☀️';
  if (weatherId === 801) return '🌤️';
  if (weatherId === 802) return '⛅';
  if (weatherId >= 803) return '☁️';
  return '🌡️';
}

function getWindDirection(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

function capitalizeDescription(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

async function fetchWeather(city: string): Promise<void> {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    console.log(errorMsg('No API key found.'));
    console.log(
      chalk.yellow(
        '  Set OPENWEATHER_API_KEY environment variable to use the weather command.\n' +
          '  Get a free key at: https://openweathermap.org/api'
      )
    );
    return;
  }

  const spinner = ora(`Fetching weather for ${chalk.cyan(city)}...`).start();

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    const response = await axios.get<WeatherData>(url);
    const data = response.data;

    spinner.stop();

    const condition = data.weather[0];
    const emoji = getWeatherEmoji(condition.id);
    const title = `${emoji}  ${data.name}, ${data.sys.country}`;

    console.log('\n' + header(title));
    console.log('');
    console.log(chalk.bold.white('  Weather'));
    console.log(label('Condition', capitalizeDescription(condition.description)));
    console.log('');
    console.log(chalk.bold.white('  Temperature'));
    console.log(label('Current', `${data.main.temp.toFixed(1)}°C`));
    console.log(label('Feels like', `${data.main.feels_like.toFixed(1)}°C`));
    console.log(label('Min', `${data.main.temp_min.toFixed(1)}°C`));
    console.log(label('Max', `${data.main.temp_max.toFixed(1)}°C`));
    console.log('');
    console.log(chalk.bold.white('  Atmosphere'));
    console.log(label('Humidity', `${data.main.humidity}%`));
    console.log(label('Visibility', `${(data.visibility / 1000).toFixed(1)} km`));
    console.log('');
    console.log(chalk.bold.white('  Wind'));
    console.log(label('Speed', `${data.wind.speed.toFixed(1)} m/s`));
    console.log(label('Direction', `${getWindDirection(data.wind.deg)} (${data.wind.deg}°)`));
    console.log('');
  } catch (err: unknown) {
    spinner.stop();

    if (axios.isAxiosError(err)) {
      if (err.response?.status === 404) {
        console.log(errorMsg(`City not found: "${city}"`));
        console.log(chalk.gray('  Check the city name and try again.'));
      } else if (err.response?.status === 401) {
        console.log(errorMsg('Invalid API key.'));
        console.log(chalk.gray('  Verify your OPENWEATHER_API_KEY is correct.'));
      } else if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') {
        console.log(errorMsg('Network error: could not reach OpenWeatherMap API.'));
        console.log(chalk.gray('  Check your internet connection and try again.'));
      } else {
        console.log(errorMsg(`API error: ${err.response?.data?.message ?? err.message}`));
      }
    } else {
      console.log(errorMsg(`Unexpected error: ${String(err)}`));
    }
  }
}

export function registerWeatherCommand(program: Command): void {
  program
    .command('weather <city>')
    .description('Fetch and display current weather for a city')
    .action(async (city: string) => {
      await fetchWeather(city);
    });
}
