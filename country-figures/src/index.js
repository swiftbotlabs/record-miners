// Country Figures: unemployment, inflation, GDP and other published figures of any country
import { TERMS } from "./terms.js";
import { makeWorker } from "./kit.js";
import { readFigure } from "./core.js";
import { MINER_YAML } from "./yaml.js";
import { MINER_YAML as V2 } from "./yaml_v2.js";
export { Budget } from "./budget.js"; // the daily limit on model calls
export default makeWorker({
  terms: TERMS,
  version: "2.0.0", title: "Country Figures", color: "#4a2f6b", yaml: MINER_YAML, files: { "/miner-v2.yaml": V2 },
  lead: "What was the figure, in which year, from which office, and how does it compare?",
  routes: {
    "/v1/figure": { label: "Economic figure", read: readFigure, system: "You answer questions about published economic figures. Name the country, the period and the figure. Yearly World Bank unemployment is a modelled ILO estimate and can differ from the national figure. Never estimate a missing figure." },
  },
  examples: [["/v1/figure", "What was the unemployment rate in Germany in 2022?"], ["/v1/figure", "What was the unemployment rate in Germany in 2022?"], ["/v1/figure", "Which had higher unemployment in 2023, Spain or Greece?"]],
});
