# Model notes

The game implements a deterministic campaign and a separate illustrative lab. The campaign adds seasonal and action changes to four bounded indices. The lab starts at 60/100 and steps eight times using the equations shown in its Advanced model panel. Those coefficients are invented. No calibration, physical water balance or historical reconstruction has been performed.

New campaigns use ruleset 3. Each deferred repair reduces both water and biodiversity by one point per subsequent season until a works order clears it. The forecast includes existing overdue repairs, seasonal pressure and applicable benefits from earlier choices. Several early decisions carry a disclosed benefit into a later season. The lowest of water, biodiversity and wellbeing determines which ending appears, with thresholds of 70 and 48. Existing saves keep their original rules and thresholds. These rules and indices are fictional.

**Future physical model proposal**

The handoff proposes three starting equations:

```text
V_next = V + inflow + precipitation - outflow - evaporation
C = salt mass / water volume
dN/dt = r*N*(1-N/K)
```

The water terms need consistent units and a defined boundary and time step. Salt mass must be tracked separately; evaporation removes water, not salt. The vegetation equation is an uncalibrated logistic-growth assumption. The variables, parameters, units and links between water, salinity and habitat remain to be defined.

If suitable verified observations are found, the handoff suggests calibrating on 2000–2015 data and testing on 2016–2023 data. Those dates are a tentative plan, not evidence that suitable data exist. Any evaluation should compare against a simple baseline and report its data, method, error and limitations. No results are available.

If a scenario model is built, use recorded random seeds and the same environmental inputs when comparing strategies. Label its outputs as hypothetical scenarios, not historical reconstructions or forecasts.
