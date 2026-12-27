import type { Point } from './types';

// Asks the browser for the user's position.
export function getMyLocation(): Promise<Point> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => reject(new Error('We could not get your location. Type a place or stop instead.')),
      { timeout: 10000 }
    );
  });
}
