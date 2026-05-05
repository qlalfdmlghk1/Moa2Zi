import { useQuery } from "@tanstack/react-query";
import { getCategories, getSubCategories } from "@/services/category";

const STATIC_DATA_TTL = 1000 * 60 * 60;

export const useCategoriesQuery = (
  categoryId: number | null,
  level: number,
  categoryType: string,
) => {
  return useQuery({
    queryKey: ["categories", "list", categoryId, level, categoryType],
    queryFn: () => getCategories(categoryId, level, categoryType),
    staleTime: STATIC_DATA_TTL,
    gcTime: STATIC_DATA_TTL,
  });
};

export const useSubCategoriesQuery = (
  categoryId: number | null,
  level: number,
  categoryType: string,
  enabled: boolean = true,
) => {
  return useQuery({
    queryKey: ["categories", "subList", categoryId, level, categoryType],
    queryFn: () => getSubCategories(categoryId, level, categoryType),
    staleTime: STATIC_DATA_TTL,
    gcTime: STATIC_DATA_TTL,
    enabled: enabled && categoryId !== null,
  });
};
