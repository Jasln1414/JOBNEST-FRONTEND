// People see miles; the backend counts in kilometers.
const KM_PER_MILE = 1.609344;

export const milesToKm = (miles) => Math.round(miles * KM_PER_MILE * 10) / 10;

// How far a job is: "about 11 miles"
export const milesText = (km) => {
  const miles = Math.round(km / KM_PER_MILE);
  return miles < 1 ? 'less than 1 mile' : `about ${miles} ${miles === 1 ? 'mile' : 'miles'}`;
};
