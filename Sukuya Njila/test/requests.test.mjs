import test from "node:test";
import assert from "node:assert/strict";
import { validateNewRequest, validateRequestUpdate } from "../netlify/functions/requests.mjs";

const transportRequest = {
  type: "transporte",
  name: "Ana Silva",
  phone: "+244 927 381 818",
  serviceDate: "2027-01-15",
  origin: "Luanda",
  destination: "Benguela",
  cargo: "Documentos"
};

test("accepts a complete transport request", () => {
  const result = validateNewRequest(transportRequest);
  assert.equal(result.error, undefined);
  assert.equal(result.value.type, "transporte");
  assert.equal(result.value.origin, "Luanda");
});

test("rejects transport requests without cargo details", () => {
  const result = validateNewRequest({ ...transportRequest, cargo: "" });
  assert.match(result.error, /origem, o destino e a carga/);
});

test("rejects impossible calendar dates", () => {
  const result = validateNewRequest({ ...transportRequest, serviceDate: "2027-02-31" });
  assert.match(result.error, /data válida/);
});

test("requires a supported vehicle and duration for rental requests", () => {
  const request = { ...transportRequest, type: "aluguer", vehicle: "carrinha-ligeira", rentalDuration: "diaria" };
  assert.equal(validateNewRequest(request).error, undefined);
  assert.ok(validateNewRequest({ ...request, rentalDuration: "semana" }).error);
});

test("accepts only whole non-negative costs and known statuses", () => {
  assert.deepEqual(validateRequestUpdate({ status: "quoted", cost: 45000, costNote: "Referência" }).value, {
    status: "quoted",
    cost: 45000,
    costNote: "Referência"
  });
  assert.ok(validateRequestUpdate({ cost: -1 }).error);
  assert.ok(validateRequestUpdate({ cost: 10.5 }).error);
  assert.ok(validateRequestUpdate({ status: "unknown" }).error);
  assert.equal(validateRequestUpdate({ cost: null }).value.cost, null);
});
