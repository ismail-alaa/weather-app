const logoutBtn = document.getElementById('logout-btn');
if(logoutBtn){
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('loggedIn');
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });
}

const cityInput = document.querySelector('.city-input');
const searchBtn = document.querySelector('.search-btn');
const suggestionsBox = document.querySelector('.suggestions');

const weatherInfoSection = document.querySelector('.weather-info');
const notFoundSection = document.querySelector('.not-found');
const searchCitySection = document.querySelector('.search-city');

const countryTxt = document.querySelector('.country-txt');
const tempTxt = document.querySelector('.temp-txt');
const conditionTxt = document.querySelector('.condition-txt');
const humidityValueTxt = document.querySelector('.humidity-value-txt');
const windValueTxt = document.querySelector('.wind-value-txt');
const weatherSummaryImg = document.querySelector('.weather-summary-img');
const currentDateTxt = document.querySelector('.current-date-txt');
const forecastItemsContainer = document.querySelector('.forecast-items-container');

const apikey = 'f8f1aaf1510fa62d55087d8563489fb2';
const unsplashAccessKey = 'zZojW7x9QT-B5DIpXa6DcuDL-Gw3JVXUrk9acgriLcU';

const weatherCache = {};
const backgroundCache = {};

const popularCities = [
  "Cairo","Casablanca","Chicago","Chennai",
  "London","Lisbon","Los Angeles","Lagos",
  "Paris","Prague","New York","Tokyo",
  "Dubai","Delhi","Barcelona","Berlin",
  "Moscow","Beijing","Shanghai","Mumbai",
  "Bangkok","Istanbul","Seoul","Singapore",
  "Mexico City","Rio de Janeiro","Buenos Aires",
  "Sydney","Melbourne","Toronto","San Francisco",
  "Jakarta","Kuala Lumpur","Rome","Madrid",
  "Athens","Copenhagen","Stockholm","Helsinki",
  "Oslo","Warsaw","Budapest","Vienna",
  "Zurich","Dublin","Brussels","Amsterdam",
  "Montreal","Vancouver","Lisbon","Lisbon",
  "Lima","Bogota","Santiago","Caracas",
  "Manila","Hanoi","Ho Chi Minh City","Bangkok",
  "Kuwait City","Doha","Riyadh","Jeddah",
  "Istanbul","Jerusalem","Baghdad","Tehran",
  "Karachi","Lahore","Islamabad","Kathmandu",
  "Helsinki","Reykjavik","Tallinn","Riga",
  "Vilnius","Minsk","Kiev","Odessa",
  "Milan","Venice","Florence","Naples",
  "Valencia","Seville","Granada","Porto",
  "Edinburgh","Glasgow","Belfast","Cardiff",
  "Melbourne","Brisbane","Perth","Adelaide",
  "Honolulu","Miami","Boston","Seattle",
  "Chicago","Houston","Dallas","Atlanta","Maka","Madina"
];


// =================== Autocomplete ===================
cityInput.addEventListener('input', () => {
    const inputVal = cityInput.value.trim().toLowerCase();
    suggestionsBox.innerHTML = '';

    if(inputVal.length > 0) {
        const filteredCities = popularCities
            .filter(city => city.toLowerCase().includes(inputVal))
            .slice(0, 4);

        filteredCities.forEach(city => {
            const div = document.createElement('div');
            div.textContent = city;
            div.addEventListener('click', () => {
                cityInput.value = city;
                suggestionsBox.innerHTML = '';
                updateWeatherInfo(city);
            });
            suggestionsBox.appendChild(div);
        });
    }
});

// =================== البحث ===================
cityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    const city = cityInput.value.trim();
    if (city !== '') {
      updateWeatherInfo(city);
      cityInput.value = '';
      suggestionsBox.innerHTML = '';
      cityInput.blur();
    }
  }
});

searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (city !== '') {
    updateWeatherInfo(city);
    cityInput.value = '';
    suggestionsBox.innerHTML = '';
  }
});

// =================== Fetch Data ===================
async function getFetchData(endpoint, city) {
  const cityKey = city.toLowerCase();
  if (weatherCache[`${endpoint}_${cityKey}`]) {
    return weatherCache[`${endpoint}_${cityKey}`];
  }

  const apiUrl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${apikey}&units=metric`;
  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error('City not found');
    const data = await response.json();
    weatherCache[`${endpoint}_${cityKey}`] = data;
    return data;
  } catch (error) {
    console.error('Error fetching data:', error);
    return null;
  }
}

// =================== Weather Icon ===================
function getWeatherIcon(id) {
  if (id >= 200 && id <= 232) return 'thunderstorm.png';
  if (id >= 300 && id <= 321) return 'drizzle.png';
  if (id >= 500 && id <= 531) return 'rain.png';
  if (id >= 600 && id <= 622) return 'snow.png';
  if (id >= 701 && id <= 781) return 'atmosphere.png';
  if (id === 800) return 'clear.png';
  if (id >= 801 && id <= 804) return 'clouds.png';
  return 'clouds.png';
}

// =================== Current Date ===================
function getCurrentDate() {
  const currentDate = new Date();
  const options = { weekday: 'short', day: '2-digit', month: 'short' };
  return currentDate.toLocaleDateString('en-GB', options);
}

// =================== Change Background ===================
async function changeBackground(city) {
  const cityKey = city.toLowerCase();
  if (backgroundCache[cityKey]) {
    document.body.style.backgroundImage = `url(${backgroundCache[cityKey]})`;
    return;
  }

  let imageUrl = 'default.jpg';
  try {
    const response = await fetch(
      `https://api.unsplash.com/search/photos?query=${city}+city&orientation=landscape&client_id=${unsplashAccessKey}`
    );
    const data = await response.json(); 
    if (data.results.length > 0) {
      imageUrl = data.results[0].urls.regular;
    }
    backgroundCache[cityKey] = imageUrl;
    document.body.style.backgroundImage = `url(${imageUrl})`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
  } catch (error) {
    console.error('Error fetching background image:', error);
    document.body.style.backgroundImage = `url(${imageUrl})`;
  }
}

// =================== Update Weather Info ===================
async function updateWeatherInfo(city) {
  const weatherData = await getFetchData('weather', city);
  if (!weatherData || weatherData.cod !== 200) {
    showDisplaySection(notFoundSection);
    return;
  }

  const {
    name,
    sys: { country },
    main: { temp, humidity },
    weather: [{ id, main }],
    wind: { speed },
  } = weatherData;

  countryTxt.textContent = `${name}, ${country}`;
  tempTxt.textContent = `${Math.round(temp)} °C`;
  conditionTxt.textContent = main;
  humidityValueTxt.textContent = `${humidity}%`;
  windValueTxt.textContent = `${speed} m/s`;
  currentDateTxt.textContent = getCurrentDate();

  const iconPath = `./image/${getWeatherIcon(id)}`;
  checkImageExists(iconPath, (exists) => {
    weatherSummaryImg.src = exists ? iconPath : './image/clouds.png';
    weatherSummaryImg.alt = main;
  });

  await updateForecastsInfo(city);
  showDisplaySection(weatherInfoSection);
  changeBackground(city);
}

// =================== Update Forecast Info ===================
async function updateForecastsInfo(city) {
  const forecastsData = await getFetchData('forecast', city);
  if (!forecastsData) return;

  const timeTaken = '12:00:00';
  const todayDate = new Date().toISOString().split('T')[0];
  forecastItemsContainer.innerHTML = '';

  forecastsData.list.forEach(forecastWeather => {
    if (
      forecastWeather.dt_txt.includes(timeTaken) &&
      !forecastWeather.dt_txt.includes(todayDate)
    ) {
      updateForecastsItems(forecastWeather);
    }
  });
}

function updateForecastsItems(weatherData) {
  const {
    dt_txt: date,
    weather: [{ id, main }],
    main: { temp },
  } = weatherData;

  const dateTaken = new Date(date);
  const dateOptions = { day: '2-digit', month: 'short' };
  const dateResult = dateTaken.toLocaleDateString('en-US', dateOptions);

  const iconPath = `./image/${getWeatherIcon(id)}`;
  checkImageExists(iconPath, (exists) => {
    const iconSrc = exists ? iconPath : './image/clouds.png';
    const forecastItem = 
      `<div class="forecast-item">
        <h5 class="forecast-item-date regular-txt">${dateResult}</h5>
        <img src="${iconSrc}" class="forecast-item-img" alt="${main}">
        <h5 class="forecast-item-temp">${Math.round(temp)} °C</h5>
      </div>`;
    forecastItemsContainer.insertAdjacentHTML('beforeend', forecastItem);
  });
}

function checkImageExists(url, callback) {
  const img = new Image();
  img.onload = () => callback(true);
  img.onerror = () => callback(false);
  img.src = url;
}

function showDisplaySection(section) {
  [weatherInfoSection, searchCitySection, notFoundSection].forEach(sec => sec.style.display = 'none');
  section.style.display = 'flex';
}
