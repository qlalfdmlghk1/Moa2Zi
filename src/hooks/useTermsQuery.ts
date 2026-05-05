import { useQuery } from "@tanstack/react-query";
import { getTerms, getTermDetails } from "@/services/auth";
import { Terms, TermInfo } from "@/types/terms";

const STATIC_DATA_TTL = 1000 * 60 * 60;

export const useTermsQuery = () => {
  return useQuery<Terms[]>({
    queryKey: ["terms"],
    queryFn: async () => {
      const response = await getTerms();
      return response.data;
    },
    staleTime: STATIC_DATA_TTL,
    gcTime: STATIC_DATA_TTL,
  });
};

export const useTermDetailsQuery = (termId: string | undefined) => {
  return useQuery<TermInfo>({
    queryKey: ["terms", "detail", termId],
    queryFn: async () => {
      const response = await getTermDetails(termId);
      return response.data;
    },
    staleTime: STATIC_DATA_TTL,
    gcTime: STATIC_DATA_TTL,
    enabled: !!termId,
  });
};
