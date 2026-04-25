'use client';

import { Circle, GoogleMap, Marker } from '@react-google-maps/api';
import { useEffect, useState } from 'react';

export default function MapPreview({ lat, lng, radius, setValue }: any) {
  const [position, setPosition] = useState({
    lat: Number(lat),
    lng: Number(lng),
  });

  // 🔁 Sync with form values
  useEffect(() => {
    if (lat !== undefined && lng !== undefined) {
      setPosition({
        lat: Number(lat),
        lng: Number(lng),
      });
    }
  }, [lat, lng]);

  const updateLocation = (lat: number, lng: number) => {
    setPosition({ lat, lng });

    setValue('address.latitude', lat, { shouldDirty: true });
    setValue('address.longitude', lng, { shouldDirty: true });
  };

  return (
    <div style={{ width: '100%', height: '300px' }}>
      <GoogleMap
        mapContainerStyle={{ width: '100%', height: '100%' }}
        center={position}
        zoom={15}
        key={`${position.lat}-${position.lng}`} // 🔥 force re-render
        onClick={(e) => {
          const lat = e.latLng?.lat();
          const lng = e.latLng?.lng();

          if (lat !== undefined && lng !== undefined) {
            updateLocation(lat, lng);
          }
        }}
      >
        <Marker
          position={position}
          draggable
          onDragEnd={(e) => {
            const lat = e.latLng?.lat();
            const lng = e.latLng?.lng();

            if (lat !== undefined && lng !== undefined) {
              updateLocation(lat, lng);
            }
          }}
        />

        {radius > 0 && <Circle center={position} radius={Number(radius)} />}
      </GoogleMap>
    </div>
  );
}
