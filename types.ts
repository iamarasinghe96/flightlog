export interface Coordinates {
  lat: number;
  lng: number;
}

export interface ActiveDrone {
  id: string;
  pilotName: string;
  license: string;
  lat: number;
  lng: number;
  altitude: number;
  heading: number;
  district: string;
  province: string;
  lastUpdate: string;
}

export interface FlightSubmissionData {
  license: string;
  lat: number;
  lon: number;
  from: string; // YYYY-MM-DD HH:MM
  to: string;   // YYYY-MM-DD HH:MM
  coordinates: string;
}

export interface LicenseVerificationResponse {
  result: 'success' | 'error' | 'not_found';
  [key: string]: any;
}

export interface FlightLogResponse {
  status: 'APPROVED' | 'RESTRICTED';
  reason?: string;
  warningNote?: string;
}

export interface RestrictedZone {
  lat: number;
  lng: number;
  radius: number;
  name: string;
  type?: string;
}

export interface LicenseCheckResult {
  isValid: boolean;
  message?: string;
}

export interface WeatherData {
  temp: number; // Celsius
  windSpeed: number; // m/s (from API default metric)
  description: string;
}