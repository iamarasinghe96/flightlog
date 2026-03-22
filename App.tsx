import React, { useState, useRef, useEffect } from 'react';
import { FlightForm } from './components/FlightForm';
import { PilotRegistration } from './components/PilotRegistration';
import { LicenseVerification } from './components/LicenseVerification';
import { ActiveDrones } from './components/ActiveDrones';
import { verifyLicense, logFlight, fetchWeather } from './services/api';
import { Coordinates, FlightLogResponse, WeatherData } from './types';
import { CheckCircle, AlertTriangle, Ban, Download } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'FLIGHT_LOG' | 'PILOT_REGISTRATION' | 'LICENSE_VERIFICATION' | 'AIRSPACE_VIEW'>('FLIGHT_LOG');
  const [viewState, setViewState] = useState<'FORM' | 'SUCCESS' | 'RESTRICTED'>('FORM');
  const [submissionStatus, setSubmissionStatus] = useState<'IDLE' | 'VERIFYING' | 'CHECKING'>('IDLE');
  const [submissionResult, setSubmissionResult] = useState<FlightLogResponse | null>(null);
  const [flightDetails, setFlightDetails] = useState<{
    license: string;
    coords: Coordinates;
    start: string;
    end: string;
    weather: WeatherData | null;
  } | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleHashChange = () => {
        const hash = window.location.hash;
        if (hash === '#log-flight') setCurrentView('FLIGHT_LOG');
        else if (hash === '#pilot-registration') setCurrentView('PILOT_REGISTRATION');
        else if (hash === '#license-verification') setCurrentView('LICENSE_VERIFICATION');
        else if (hash === '#airspace') setCurrentView('AIRSPACE_VIEW');
        else setCurrentView('FLIGHT_LOG');
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleFlightSubmit = async (license: string, startTime: string, endTime: string, coords: Coordinates) => {
    setSubmissionStatus('VERIFYING');
    setVerificationError(null);
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const fromDate = `${dateStr} ${startTime}`;
    const toDate = `${dateStr} ${endTime}`;
    try {
        const verification = await verifyLicense(license);
        if (!verification.isValid) {
            setVerificationError(verification.message || "Invalid License Number.");
            setSubmissionStatus('IDLE');
            return;
        }
        setSubmissionStatus('CHECKING');
        const [logResult, weatherResult] = await Promise.all([
            logFlight({ license, lat: coords.lat, lon: coords.lng, from: fromDate, to: toDate, coordinates: `${coords.lat},${coords.lng}` }),
            fetchWeather(coords.lat, coords.lng)
        ]);
        setSubmissionResult(logResult);
        setFlightDetails({ license, coords, start: fromDate, end: toDate, weather: weatherResult });
        setViewState(logResult.status === "RESTRICTED" ? 'RESTRICTED' : 'SUCCESS');
    } catch (e) {
        setVerificationError("An unexpected error occurred.");
    } finally {
        setSubmissionStatus('IDLE');
    }
  };

  const renderView = () => {
      switch (currentView) {
          case 'AIRSPACE_VIEW': return <ActiveDrones />;
          case 'LICENSE_VERIFICATION': return <LicenseVerification />;
          case 'PILOT_REGISTRATION': return <PilotRegistration />;
          case 'FLIGHT_LOG':
          default:
              if (viewState === 'FORM') return <FlightForm onSubmit={handleFlightSubmit} submissionStatus={submissionStatus} error={verificationError} onErrorClear={() => setVerificationError(null)} />;
              if (viewState === 'SUCCESS' && flightDetails) return (
                  <div ref={resultRef} className="max-w-4xl mx-auto py-8 px-4 animate-fade-in text-center">
                    <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                    <h2 className="text-3xl font-bold mb-4">Flight Approved</h2>
                    <p className="text-lg text-gray-700 mb-8">Your flight has been successfully logged with CAASL.</p>
                    <button onClick={() => setViewState('FORM')} className="bg-[#1388d1] text-white px-8 py-3 rounded-md font-bold">Log Another Flight</button>
                  </div>
              );
              return null;
      }
  };

  return (
    <div className="flex flex-col w-full font-sans bg-gray-50 items-center justify-center py-2">
      <main className="container mx-auto px-4 w-full max-w-6xl">
        {renderView()}
      </main>
    </div>
  );
};

export default App;