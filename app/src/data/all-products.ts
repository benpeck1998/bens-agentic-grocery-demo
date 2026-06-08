import { PRODUCTS } from './products'
import { DINNER_PRODUCTS } from './products-dinner'

/** Merged catalogue covering both the weekly restock and dinner / hotpot flows. */
export const ALL_PRODUCTS = { ...PRODUCTS, ...DINNER_PRODUCTS }
