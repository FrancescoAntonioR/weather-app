import {useState} from "react";

const getWeatherDetails = (code) => {
  switch (code) {
    case 0:
      return { icon: '☀️', text: 'Cielo Sereno' };
    case 1:
    case 2:
    case 3:
      return { icon: '⛅', text: 'Parzialmente Nuvoloso' };
    case 45:
    case 48:
      return { icon: '🌫️', text: 'Nebbia' };
    case 51:
    case 53:
    case 55:
    case 61:
    case 63:
    case 65:
      return { icon: '🌧️', text: 'Pioggia' };
    case 71:
    case 73:
    case 75:
      return { icon: '❄️', text: 'Neve' };
    case 95:
    case 96:
    case 99:
      return { icon: '🌩️', text: 'Temporale' };
    default:
      return { icon: '🌡️', text: 'Condizioni Variabili' };
  }
};


import './App.css';

export default function App() {

  const [citta, setCitta] = useState("");
  const [meteo, setMeteo] = useState(null);
  const [caricamento, setCaricamento] = useState(false);
  const [errore, setErrore] = useState("");

  const gestisciRicerca = async (e) => {
    e.preventDefault(); // Blocca il ricaricamento della pagina

    if (!citta.trim()) return;

    setCaricamento(true);
    setErrore(null);
    setMeteo(null);

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(citta)}&count=1&language=it&format=json`
      );

      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('Città non trovata. Verifica il nome inserito.');
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`
      );
      const weatherData = await weatherRes.json();

      if (!weatherData.current) {
        throw new Error('Impossibile recuperare i dati meteo.');
      }

      setMeteo({
        nomeCitta: name,
        nazione: country,
        temp: Math.round(weatherData.current.temperature_2m),
        code: weatherData.current.weather_code,
      });
    } catch (err) {
      setErrore(err.message || 'Si è verificato un errore durante la ricerca.');
    } finally {
      setCaricamento(false);
    }
  };


  return (
    <div className="main-container">
      <div className="card">
        <h1 className="title">Meteo App 🌤️</h1>

        <form onSubmit={gestisciRicerca} className="search-form">
          <input
            type="text"
            placeholder="Inserisci una città (es. Roma)"
            value={citta}
            onChange={(e) => {setCitta(e.target.value)}}
            className="input"
          />
          <button
            type="submit"
            className="button"
            disabled={caricamento}
          >
            {caricamento ? "Cerca..." : "Cerca"}
          </button>
        </form>

        {errore && <div className="error">{errore}</div>}

        {meteo && (
        <div className="weather-info">
          <div className="weather-icon">{getWeatherDetails(meteo.code).icon}</div>
          <h2 className="weather-city">{`${meteo.nomeCitta}: ${meteo.nazione}`}</h2>
          <div className="weather-temp">{meteo.temp}°C</div>
          <p className="weather-desc">{getWeatherDetails(meteo.code).text}</p>
        </div>
        )}
      </div>
    </div>
  );
}