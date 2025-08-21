import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '@/contexts/AuthContext';
import { fetchPopupAds, selectPopupAds } from '@/redux/slices/adsSlice';
// import { fetchPopupAds, selectPopupAds } from '@/redux/adsSlice';

export function usePopupAds() {
  const dispatch = useDispatch();
  const { isAuthenticated, role } = useAuth();
  const ads = useSelector(selectPopupAds);

  const [popupAd, setPopupAd] = useState(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isAuthenticated && role === 'learner') {
      dispatch(fetchPopupAds());
    }
  }, [dispatch, isAuthenticated, role]);

  useEffect(() => {
    if (ads.length === 0) return;

    showRandomAd(ads);
    const interval = setInterval(() => {
      showRandomAd(ads);
    }, 180000);

    return () => clearInterval(interval);
  }, [ads]);

  const showRandomAd = (list) => {
    const random = Math.floor(Math.random() * list.length);
    setPopupAd(list[random]);
    setShow(true);
  };

  return { popupAd, show, close: () => setShow(false) };
}
