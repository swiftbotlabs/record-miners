import test from "node:test"; import assert from "node:assert/strict"; import { flightIn } from "../src/core.js";
test("cloud and visibility groups of a weather report are not flight numbers", () => { assert.equal(flightIn("KPHX 10SM FEW120 31/04 A2998"), null); assert.equal(flightIn("KSEA 1/4SM FG VV002 06/06"), null); assert.equal(flightIn("Is UA934 late?"), "UA934"); });
