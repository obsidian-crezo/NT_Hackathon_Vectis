# Methodology

**Status: planned. No calibration, holdout test, or validation result has been completed.**

## Model outline

The proposed water-volume balance is:

```text
V_next = V + inflow + precipitation - outflow - evaporation
```

All terms must use consistent volume units for the same time step. Define boundaries, runoff, channel exchange, and sign conventions before implementation.

The proposed salinity concentration is:

```text
C = salt mass / water volume
```

Track salt mass separately. Evaporation removes water, not salt. Define how inflow, outflow, and exchanges move salt.

The proposed vegetation model is:

```text
dN/dt = r*N*(1-N/K)
```

This equation is uncalibrated. Define `N`, `r`, and `K`, their units, and how habitat affects carrying capacity before it is used. The current equation is not a validated ecological forecast.

## Uncertainty and seeded scenarios

The restoration lab is planned to use Monte Carlo scenarios for uncertain inputs such as rainfall and inflow. Record every input distribution and its source or mark it as a model assumption. Use a recorded seed so a run can be reproduced. When comparing strategies, use the same scenario draws for each strategy. Show ranges only when the code calculates them.

## Validation plan

If suitable, verified data are available, the proposed plan is to calibrate against observations from 2000–2015 and test on 2016–2023 observations. These periods are a plan, not evidence that validation has occurred or that data are available. Compare the model against a simple baseline and calculate RMSE only after the data, units, missingness, and split are documented. Report the sample, methods, and limitations. Do not fill in a validation number before running the analysis.

## Planned checks

- Water and salt accounting remain consistent with the model’s boundaries.
- State variables stay within documented valid ranges.
- A fixed seed reproduces a scenario.
- Strategy comparisons use shared scenario inputs.
- Costs respect the documented budget.
- Historical observations remain separate from fictional or placeholder data.
