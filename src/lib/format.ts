const withCommas = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const currency = (n: number) => '$' + withCommas(n);
export const number = withCommas;
export const miles = (n: number) => `${n} miles`;
export const milesShort = (n: number) => `${n} mi`;
export const co2 = (n: number) => `${withCommas(n)} lbs CO2`;
