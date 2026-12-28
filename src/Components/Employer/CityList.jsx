import { useEffect, useState } from 'react';
import { useFormikContext } from 'formik';
import axios from '../../Api/apiClient';
import { API_URL } from '../../Api/config';

// City names for the location field, such as "Tampa, Florida". The field uses it with list="<id>".
function CityList({ id }) {
  const { location } = useFormikContext().values;
  const [cities, setCities] = useState([]);

  useEffect(() => {
    const text = (location || '').trim();
    if (text.length < 2) {
      setCities([]);
      return undefined;
    }
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/empjob/autocomplete/`, { params: { q: text, cities: 1 } });
        if (current) setCities(data.filter(({ type }) => type === 'location').map(({ value }) => value));
      } catch {
        if (current) setCities([]); // the city can still be typed
      }
    }, 200);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [location]);

  return <datalist id={id}>{cities.map((city) => <option key={city} value={city} />)}</datalist>;
}

export default CityList;
