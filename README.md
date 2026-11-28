# Urban Air Quality Assistant

A mobile-friendly air-quality dashboard built with HTML, CSS and JavaScript.

## Features
- Search cities worldwide using Open-Meteo Geocoding API
- Current European AQI and pollutant concentrations
- 24-hour hourly AQI forecast chart
- Health guidance based on the reported European AQI
- Responsive layout and dark mode
- Loading and error states

## Run locally
Open `index.html` in a modern browser. An internet connection is required for API data and Chart.js.

## Deploy
This is a static website. Upload the project files to a public GitHub repository, then import that repository into Vercel or Netlify.

## Data sources
- Open-Meteo Geocoding API: https://geocoding-api.open-meteo.com/
- Open-Meteo Air Quality API: https://open-meteo.com/en/docs/air-quality-api
- Chart.js CDN: https://www.chartjs.org/

## Important note
The dashboard displays the European AQI (EAQI), not India's CPCB National AQI. Air-quality data availability and update times vary by location. Health guidance is general information, not medical advice.
