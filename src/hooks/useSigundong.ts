import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getDongList, getGugunList, getLocationByCodes, getSidoList } from "@/services/map";

const STATIC_GEO_STALE_TIME = 1000 * 60 * 60;

export const useMoveMapByLocation = () => {
  const queryClient = useQueryClient();

  const getSidoName = async (sidoCode: number) => {
    const sidoList = await queryClient.fetchQuery({
      queryKey: ["sidoList"],
      queryFn: getSidoList,
      staleTime: STATIC_GEO_STALE_TIME,
    });
    return sidoList.find((s) => s.sidoCode === sidoCode)?.sidoName || "";
  };

  const getGugunName = async (sidoCode: number, gugunCode: number) => {
    const gugunList = await queryClient.fetchQuery({
      queryKey: ["gugunList", sidoCode],
      queryFn: () => getGugunList(sidoCode),
      staleTime: STATIC_GEO_STALE_TIME,
    });
    return gugunList.find((g) => g.gugunCode === gugunCode)?.gugunName || "";
  };

  const getDongName = async (gugunCode: number, dongCode: number) => {
    const dongList = await queryClient.fetchQuery({
      queryKey: ["dongList", gugunCode],
      queryFn: () => getDongList(gugunCode),
      staleTime: STATIC_GEO_STALE_TIME,
    });
    return dongList.find((d) => d.dongCode === dongCode)?.dongName || "";
  };

  const moveMapByAddress = useCallback(
    async (
      sidoCode: number | null,
      gugunCode: number | null,
      dongCode: number | null,
      map: naver.maps.Map | null,
      setLatLng: (lat: number, lng: number) => void,
    ) => {
      if (!sidoCode) return;

      const sidoName = await getSidoName(sidoCode);
      const gugunName = gugunCode ? await getGugunName(sidoCode, gugunCode) : "";
      const dongName = dongCode ? await getDongName(gugunCode!, dongCode) : "";

      const address = [sidoName, gugunName, dongName].filter(Boolean).join(" ");
      const location = await getLocationByCodes(address);

      if (location && map) {
        const latlng = new naver.maps.LatLng(location.latitude, location.longitude);
        map.setCenter(latlng);

        // 줌 설정
        const zoom = dongName ? 15 : gugunName ? 13 : 11;
        map.setZoom(zoom);

        setLatLng(location.latitude, location.longitude);
      }
    },
    [],
  );

  return { moveMapByAddress };
};
