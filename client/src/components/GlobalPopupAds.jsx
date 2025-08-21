// components/GlobalPopupAds.jsx
import { usePopupAds } from '@/hooks/useGlobalAds';
import PopupAd from '@/components/PopupAd';

export default function GlobalPopupAds() {
  const { popupAd, show, close } = usePopupAds();

  return <PopupAd ad={popupAd} visible={show} onClose={close} />;
}
