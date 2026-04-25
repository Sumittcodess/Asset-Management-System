'use client';

import { Input } from '@/components/ui/input';
import { Autocomplete } from '@react-google-maps/api';
import { useRef } from 'react';
import { UseFormSetValue } from 'react-hook-form';

type Props = {
  setValue: UseFormSetValue<any>;
  error?: boolean;
};

export default function GoogleAddressAutocomplete({ setValue, error }: Props) {
  const autoCompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const handlePlaceSelect = () => {
    const place = autoCompleteRef.current?.getPlace();
    console.log('PLACE:', place);
    if (!place || !place.geometry || !place.geometry.location) {
      console.log('No geometry found');
      return;
    }
    if (!place || !place.geometry) return;

    const location = place.geometry.location;

    const lat = location?.lat();
    const lng = location?.lng();

    console.log('EXTRACTED:', lat, lng);

    const components = place.address_components || [];

    const getComponent = (type: string) =>
      components.find((c) => c.types.includes(type))?.long_name || '';

    setValue('address.address_line_1', place.formatted_address || '', { shouldDirty: true });
    setValue('address.city', getComponent('locality'), { shouldDirty: true });
    setValue('address.state', getComponent('administrative_area_level_1'), { shouldDirty: true });
    setValue('address.country', getComponent('country'), { shouldDirty: true });
    setValue('address.pincode', getComponent('postal_code'), { shouldDirty: true });

    if (typeof lat === 'number' && typeof lng === 'number') {
      setValue('address.latitude', lat, {
        shouldDirty: true,
        shouldValidate: true,
      });

      setValue('address.longitude', lng, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  return (
    <Autocomplete
      onLoad={(ref) => (autoCompleteRef.current = ref)}
      onPlaceChanged={handlePlaceSelect}
    >
      <Input placeholder="Search location..." className={error ? 'border-red-400' : ''} />
    </Autocomplete>
  );
}
