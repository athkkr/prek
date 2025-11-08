# Prekindle Event Fetcher

This project fetches event data from Prekindle API endpoints and saves it as CSV files.

## Features

- Fetches event data from multiple Prekindle organizer endpoints
- Handles JSONP response format automatically
- Combines data from all endpoints
- Exports to CSV format
- Saves files with timestamps for easy tracking

## Requirements

- Node.js 18+ (uses native fetch API)

## Usage

### Running the script

```bash
npm run fetch
```

This will:
1. Fetch event data from all configured Prekindle endpoints
2. Parse and combine the data
3. Save to `data/events-YYYY-MM-DDTHH-MM-SS.csv`

### Output Location

All CSV files are saved in the `data/` directory with timestamped filenames:
- Format: `events-YYYY-MM-DDTHH-MM-SS.csv`
- Example: `events-2025-11-08T13-30-00.csv`

This allows you to track when each fetch was performed and maintain historical data.

### CSV Columns

The exported CSV includes the following columns:
- id
- promoId
- date
- time
- title
- ages
- lineup/0
- dayOfWeek
- month
- monthAbbrev
- dayOfMonth
- venue
- city
- state
- dtfNames/0
- dtfLinks/0
- imageUrl

## Configuration

To modify the endpoints or CSV columns, edit `fetch-prek-ok.js`:
- `JSONP_URLS`: Array of API endpoints to fetch from
- `CSV_COLUMNS`: Array of column names to include in the CSV output
