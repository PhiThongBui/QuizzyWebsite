import { useState, useEffect } from 'react';
import STATISTICAL_API from '@/apis/statistical/statistical';

export const useUserStatistics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fetchStatistics = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await STATISTICAL_API.getUserStatistics();

      if (response?.result) {
        setData(response.result);
        return response.result;
      } else {
        setData({});
        return {};
      }
    } catch (error) {
      setError(error.message || 'Failed to fetch statistics');
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  const refetch = () => {
    return fetchStatistics();
  };

  return { data, loading, error, refetch };
};
