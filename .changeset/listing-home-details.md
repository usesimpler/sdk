---
"@usesimpler/api-schema": minor
"@usesimpler/sdk-core": minor
---

Site listings include home details: `property_type`, `bedrooms_above_grade`, `bedrooms_below_grade`, `bathrooms_full`, `bathrooms_partial`, `living_area` (square feet), `lot_size_dimensions`, `tax_annual_amount` (integer cents), and `tax_year`.

Earlier clients parse Site listings strictly, so once the API sends these fields, `listings.list()` on 0.1 and 0.2 returns no listings and `listings.get()` throws. Upgrade to 0.3.
