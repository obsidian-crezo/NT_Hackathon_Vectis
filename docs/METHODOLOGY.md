# Model notes

**Status: proposal only. No simulation, calibration, or validation has been completed.**

The handoff proposes three starting equations:

```text
V_next = V + inflow + precipitation - outflow - evaporation
C = salt mass / water volume
dN/dt = r*N*(1-N/K)
```

The water terms need consistent units and a defined boundary and time step. Salt mass must be tracked separately; evaporation removes water, not salt. The vegetation equation is an uncalibrated logistic-growth assumption. The variables, parameters, units and links between water, salinity and habitat remain to be defined.

If suitable verified observations are found, the handoff suggests calibrating on 2000–2015 data and testing on 2016–2023 data. Those dates are a tentative plan, not evidence that suitable data exist. Any evaluation should compare against a simple baseline and report its data, method, error and limitations. No results are available.

If a scenario model is built, use recorded random seeds and the same environmental inputs when comparing strategies. Label its outputs as hypothetical scenarios, not historical reconstructions or forecasts.
