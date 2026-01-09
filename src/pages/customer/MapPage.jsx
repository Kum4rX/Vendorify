import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Navigation, Users, Store } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { Card, CardContent } from '../../components/common/Card';

const MapPage = () => {
  const navigate = useNavigate();
  const { vendors } = useAppData();
  const [customerLocation, setCustomerLocation] = useState(null);
  const [mapUrl, setMapUrl] = useState('');

  // Get customer's current location on component mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const location = { lat: latitude, lng: longitude };
          setCustomerLocation(location);
          generateMapUrl(location);
        },
        (error) => {
          console.error('Geolocation error:', error);
          // Default to MG Road, Bengaluru if location access denied
          const defaultLocation = { lat: 12.9716, lng: 77.5946 };
          setCustomerLocation(defaultLocation);
          generateMapUrl(defaultLocation);
        }
      );
    } else {
      // Default location if geolocation not supported
      const defaultLocation = { lat: 12.9716, lng: 77.5946 };
      setCustomerLocation(defaultLocation);
      generateMapUrl(defaultLocation);
    }
  }, []);

  // Generate OpenStreetMap URL with customer and vendor markers
  const generateMapUrl = (custLocation) => {
    if (!custLocation || vendors.length === 0) {
      setMapUrl('https://www.openstreetmap.org/export/embed.html?bbox=77.5896,12.9666,77.5996,12.9766&layer=mapnik');
      return;
    }

    // Create markers for all vendors
    const vendorMarkers = vendors.map(vendor => {
      const loc = vendor.location || { lat: 12.9716, lng: 77.5946 };
      return `${loc.lat},${loc.lng}`;
    }).join('&marker=');

    // Add customer location marker
    const customerMarker = `${custLocation.lat},${custLocation.lng}`;
    const allMarkers = `${customerMarker}&marker=${vendorMarkers}`;

    // Calculate bounds to include all markers
    const allLocations = [custLocation, ...vendors.map(v => v.location || { lat: 12.9716, lng: 77.5946 })];
    const minLat = Math.min(...allLocations.map(loc => loc.lat));
    const maxLat = Math.max(...allLocations.map(loc => loc.lat));
    const minLng = Math.min(...allLocations.map(loc => loc.lng));
    const maxLng = Math.max(...allLocations.map(loc => loc.lng));
    
    const bbox = `${minLng},${minLat},${maxLng},${maxLat}`;
    const url = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${allMarkers}`;
    
    setMapUrl(url);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const location = { lat: latitude, lng: longitude };
          setCustomerLocation(location);
          generateMapUrl(location);
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-mobile mx-auto md:max-w-tablet lg:max-w-desktop">
      <div className="bg-white p-4 sticky top-0 z-20 shadow-sm flex items-center justify-between">
        <button onClick={() => navigate('/customer')} className="flex items-center text-sm text-gray-700">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </button>
        <div className="font-bold text-gray-900">Map</div>
        <div className="w-10" />
      </div>

      <div className="p-4 space-y-4">
        {/* Enhanced Map with customer and vendor locations */}
        <div className="relative bg-gray-100 rounded-xl overflow-hidden h-[calc(100vh-12rem)]">
          <iframe
            src={mapUrl}
            className="absolute inset-0 w-full h-full border-0"
            title="Vendor locations map"
            loading="lazy"
          />
          
          {/* Map Controls Overlay */}
          <div className="absolute top-2 left-2 bg-white rounded-lg shadow-md px-2 py-1.5 flex items-center gap-1 text-xs text-gray-700">
            <MapPin size={12} />
            <span className="font-medium">
              {customerLocation ? 'Your Location' : 'MG Road, Bengaluru'}
            </span>
          </div>
          
          <button
            onClick={getCurrentLocation}
            className="absolute bottom-2 right-2 bg-white rounded-lg shadow-md p-1.5 hover:shadow-lg transition-shadow"
            title="Get my current location"
          >
            <Navigation size={16} className="text-indigo-600" />
          </button>
          
          {/* Map Legend */}
          <div className="absolute bottom-2 left-2 bg-white rounded-lg shadow-md p-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                <span className="text-xs text-gray-700">Your Location</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                <span className="text-xs text-gray-700">Nearby Vendors</span>
              </div>
            </div>
          </div>
        </div>

        {/* Vendor List */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-bold text-gray-800 mb-3">Nearby Vendors</h3>
            <div className="space-y-2">
              {vendors.slice(0, 5).map((vendor) => (
                <div
                  key={vendor.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => navigate(`/customer/vendor/${vendor.id}`)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden">
                      <img
                        src={vendor.image}
                        alt={vendor.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{vendor.name}</p>
                      <p className="text-sm text-gray-600">{vendor.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-indigo-600">{vendor.distance}</p>
                    <p className="text-xs text-gray-500">{vendor.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MapPage;
