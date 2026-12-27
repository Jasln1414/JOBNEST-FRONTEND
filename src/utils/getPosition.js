// Asks the browser where the device is. Rounded to about 1 km, so no exact address is sent or saved.
const round = (value) => Math.round(value * 100) / 100;

const PROBLEMS = {
  1: 'Location is blocked. Allow it for this site in your browser, then try again.',
  2: 'Your device could not find its location. Please try again.',
  3: 'Finding your location took too long. Please try again.',
};

const getPosition = () => new Promise((resolve, reject) => {
  if (!navigator.geolocation) {
    reject(new Error('This browser cannot share its location.'));
    return;
  }
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({ lat: round(coords.latitude), lng: round(coords.longitude) }),
    ({ code }) => reject(new Error(PROBLEMS[code] || PROBLEMS[2])),
    { timeout: 15000, maximumAge: 10 * 60 * 1000 },
  );
});

export default getPosition;
