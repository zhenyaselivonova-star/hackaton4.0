// components/Geocoding.js
const geocodeCoordinates = async (lat, lng) => {
  const API_KEY = "ваш_реальный_api_ключ";
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${API_KEY}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.status === 'OK') {
      return data.results[0].formatted_address;
    } else {
      throw new Error(`Geocoding error: ${data.status}`);
    }
  } catch (error) {
    console.error('Geocoding failed:', error);
    return "Адрес не определен";
  }
};

// Использование
geocodeCoordinates(40.714, 74.006).then(address => {
  console.log('Адрес:', address);
});