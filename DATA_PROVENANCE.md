# Data provenance

Every file added under `data/` must have a provenance record before its values are used in the game.

Record:

- **Source:** organisation, dataset, publication, or collection link.
- **Date range:** the period represented by the data, not the download date.
- **Collection method:** measurement, satellite product, survey, digitisation, or transformation steps.
- **Licence:** dataset licence and any attribution requirement.
- **Verification status:** unchecked, checked for source identity, or checked for the specific values used. Include who checked it and when.
- **Placeholder flag:** true for synthetic, illustrative, or test-only values; false only for documented source data.
- **Transformations:** units, spatial aggregation, missing-value handling, and any derived columns.

Do not combine placeholder values with observations without a clear field-level distinction. Do not present synthetic values as measurements.

## Template entry

```yaml
file: "[relative path]"
source: "[URL or publication]"
date_range: "[start - end, or unknown]"
collection_method: "[method and transformations]"
license: "[licence or unknown]"
verification_status: "unchecked"
verified_by: "[name or blank]"
verified_on: "[YYYY-MM-DD or blank]"
placeholder: true
notes: "[limits, units, missing values]"
```
