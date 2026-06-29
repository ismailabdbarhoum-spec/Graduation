const WEATHERAPI_CURRENT = 'https://api.weatherapi.com/v1/current.json';

class WeatherService {
  constructor({ weatherApiKey }) {
    this.weatherApiKey = weatherApiKey;
  }
  async fetchCurrent(city) {
    const params = new URLSearchParams({
      key: this.weatherApiKey,
      q: city,
    });
    const response = await fetch(`${WEATHERAPI_CURRENT}?${params}`);
    if (!response.ok) {
      const err = new Error(`Weather API responded with ${response.status}`);
      err.statusCode = response.status;
      try {
        err.details = await response.json();
      } catch {
        err.details = await response.text();
      }
      throw err;
    }
    return response.json();
  }

  async getWeather(req, res, next) {
    try {
      if (!this.weatherApiKey) {
        return res.status(503).json({
          success: false,
          message: 'Weather service is not configured (missing WEATHER_API_KEY).',
        });
      }
      const city = req.query.q || req.query.city || 'gaza';
      const data = await this.fetchCurrent(city);
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = WeatherService;
