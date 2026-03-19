# anyview

A terminal dashboard CLI that visualizes real-time global data — weather, cryptocurrency prices, and country information — right in your terminal.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Features

- **Crypto Tracker** — Top cryptocurrencies with price, 24h/7d changes, market cap, and 7-day sparkline charts
- **Country Explorer** — Search any country for flag, capital, population, languages, currencies, timezones
- **Weather Report** — Current weather conditions for any city (requires free API key)
- **Dashboard** — Combined view with crypto top 5 and random country spotlight
- Beautiful terminal output with colors, tables, and Unicode sparklines

## Installation

```bash
git clone https://github.com/anylabs/any12.git
cd any12
npm install
npm run build
```

Or run directly with ts-node:

```bash
npm run dev -- crypto
```

## Usage

### Crypto

Show top 10 cryptocurrencies:

```bash
anyview crypto
```

Limit results:

```bash
anyview crypto --limit 5
```

### Countries

Search for a country:

```bash
anyview countries Japan
anyview countries "United States"
```

List countries by region:

```bash
anyview countries --region europe all
```

### Weather

Requires a free [OpenWeatherMap API key](https://openweathermap.org/api):

```bash
export OPENWEATHER_API_KEY=your_key_here
anyview weather Seoul
anyview weather "New York"
```

### Dashboard

Show a combined overview:

```bash
anyview dashboard
```

## APIs Used

| API | Auth | Description |
|-----|------|-------------|
| [CoinGecko](https://www.coingecko.com/en/api) | None | Cryptocurrency market data |
| [REST Countries](https://restcountries.com/) | None | Country information |
| [OpenWeatherMap](https://openweathermap.org/api) | Free API Key | Weather data |

## Tech Stack

- **TypeScript** — Type-safe development
- **Commander** — CLI framework
- **Axios** — HTTP client
- **Chalk** — Terminal colors
- **cli-table3** — Terminal tables
- **Ora** — Terminal spinners

## Project Structure

```
src/
├── index.ts              # CLI entry point & dashboard command
├── commands/
│   ├── weather.ts        # Weather command (OpenWeatherMap)
│   ├── crypto.ts         # Crypto command (CoinGecko)
│   └── countries.ts      # Countries command (REST Countries)
└── utils/
    └── format.ts         # Shared formatting utilities
```

## License

MIT
