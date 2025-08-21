/* eslint-disable */

import { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPageAds, selectPageAds, selectPageAdsLoading, selectPageAdsError } from '@/redux/slices/pageAdsSlice';

export function usePageAds(page) {
  const dispatch = useDispatch();
  const ads = useSelector((state) => selectPageAds(state, page));
  const loading = useSelector((state) => selectPageAdsLoading(state, page));
  const error = useSelector((state) => selectPageAdsError(state, page));

  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!page || fetchedRef.current) return;

    const hasAds = ads && Object.keys(ads).length > 0;
    if (!hasAds) {
      dispatch(fetchPageAds(page));
      fetchedRef.current = true;
    }
  }, [page, ads, dispatch]);

  return { ads, loading, error };
}
