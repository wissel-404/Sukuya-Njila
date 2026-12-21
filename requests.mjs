import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";

const STORE_NAME = "sukuya-service-requests";

async function openStore() {
  const { getStore } = await import("@netlify/blobs");
  return getStore(STORE_NAME);
}
const MAX_BODY_BYTES = 12_000;
const ALLOWED_VEHICLES = new Set(["motorizada", "carrinha-ligeira", "furgao", "camiao"]);
const ALLOWED_STATUSES = new Set(["received", "in_review", "quoted", "confirmed", "completed", "cancelled"]);

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function text(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export function validateNewRequest(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "O pedido enviado não é válido." };
  }
  if (text(input.website, 200)) {
    return { error: "Não foi possível validar o pedido." };
  }

  const type = input.type === "transporte" || input.type === "aluguer" ? input.type : "";
  const name = text(input.name, 120);
  const phone = text(input.phone, 32);
  const email = text(input.email, 160);
  const origin = text(input.origin, 160);
  const destination = text(input.destination, 160);
  const cargo = text(input.cargo, 300);
  const vehicle = text(input.vehicle, 40);
  const serviceDate = text(input.serviceDate, 10);
  const rentalDuration = text(input.rentalDuration, 20);
  const notes = text(input.notes, 1000);

  if (!type || name.length < 2 || !/^[+()\d\s.-]{6,32}$/.test(phone)) {
    return { error: "Indique o tipo de serviço, o nome e um telefone válido." };
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "O endereço de e-mail não é válido." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(serviceDate) ||
      Number.isNaN(Date.parse(serviceDate)) ||
      new Date(serviceDate + "T00:00:00.000Z").toISOString().slice(0, 10) !== serviceDate) {
    return { error: "Indique uma data válida para o serviço." };
  }
  if (vehicle && !ALLOWED_VEHICLES.has(vehicle)) {
    return { error: "Seleccione uma categoria de viatura válida." };
  }
  if (type === "transporte" && (!origin || !destination || !cargo)) {
    return { error: "Para transporte, indique a origem, o destino e a carga." };
  }
  if (type === "aluguer" && (!ALLOWED_VEHICLES.has(vehicle) || !["hora", "turno", "diaria", "rota"].includes(rentalDuration))) {
    return { error: "Para aluguer, indique a viatura e a duração pretendida." };
  }

  return {
    value: {
      type,
      name,
      phone,
      email,
      origin,
      destination,
      cargo,
      vehicle,
      serviceDate,
      rentalDuration: type === "aluguer" ? rentalDuration : "",
      notes
    }
  };
}

export function validateRequestUpdate(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "A actualização enviada não é válida." };
  }

  const update = {};
  if (Object.prototype.hasOwnProperty.call(input, "status")) {
    if (!ALLOWED_STATUSES.has(input.status)) {
      return { error: "Seleccione um estado válido." };
    }
    update.status = input.status;
  }
  if (Object.prototype.hasOwnProperty.call(input, "cost")) {
    if (input.cost === null || input.cost === "") {
      update.cost = null;
    } else {
      const cost = Number(input.cost);
      if (!Number.isSafeInteger(cost) || cost < 0 || cost > 1_000_000_000) {
        return { error: "O custo deve ser um valor inteiro entre 0 e 1.000.000.000 Kz." };
      }
      update.cost = cost;
    }
  }
  if (Object.prototype.hasOwnProperty.call(input, "costNote")) {
    if (typeof input.costNote !== "string" || input.costNote.length > 500) {
      return { error: "A observação de custos não pode exceder 500 caracteres." };
    }
    update.costNote = input.costNote.trim();
  }
  if (Object.keys(update).length === 0) {
    return { error: "Indique um estado ou um custo para actualizar." };
  }

  return { value: update };
}

function adminAuthError(request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 16) {
    return jsonResponse({ error: "O painel ainda não está configurado. Defina ADMIN_PASSWORD (mínimo 16 caracteres) nas variáveis de ambiente da Netlify." }, 503);
  }

  const authorization = request.headers.get("authorization") || "";
  const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!supplied || supplied.length > 256) {
    return jsonResponse({ error: "Autenticação necessária." }, 401);
  }

  const expectedBytes = Buffer.from(password);
  const suppliedBytes = Buffer.from(supplied);
  if (expectedBytes.length !== suppliedBytes.length || !timingSafeEqual(expectedBytes, suppliedBytes)) {
    return jsonResponse({ error: "A palavra-passe não foi aceite." }, 401);
  }
  return null;
}

async function readJson(request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) return { error: "O pedido excede o tamanho permitido." };

  const body = await request.text();
  if (Buffer.byteLength(body, "utf8") > MAX_BODY_BYTES) {
    return { error: "O pedido excede o tamanho permitido." };
  }
  try {
    return { value: JSON.parse(body) };
  } catch {
    return { error: "O conteúdo enviado não é JSON válido." };
  }
}

async function listRequests(store) {
  const keys = [];
  for await (const page of store.list({ paginate: true })) {
    keys.push(...page.blobs.map((blob) => blob.key));
  }
  const requests = await Promise.all(keys.map((key) => store.get(key, { type: "json" })));
  return requests
    .filter(Boolean)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 200);
}

export default async function requestsHandler(request) {
  try {
    if (request.method === "POST") {
      const parsed = await readJson(request);
      if (parsed.error) return jsonResponse({ error: parsed.error }, 400);
      const validated = validateNewRequest(parsed.value);
      if (validated.error) return jsonResponse({ error: validated.error }, 400);

      const now = new Date();
      const id = randomUUID();
      const record = {
        id,
        reference: "SN-" + now.toISOString().slice(0, 10).replace(/-/g, "") + "-" + randomBytes(3).toString("hex").toUpperCase(),
        ...validated.value,
        status: "received",
        cost: null,
        costNote: "",
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      };
      await (await openStore()).setJSON(id, record, {
        metadata: { reference: record.reference, type: record.type, status: record.status }
      });
      return jsonResponse({ reference: record.reference }, 201);
    }

    if (request.method === "GET" || request.method === "PATCH") {
      const authError = adminAuthError(request);
      if (authError) return authError;
      const store = await openStore();

      if (request.method === "GET") {
        return jsonResponse({ requests: await listRequests(store) });
      }

      const parsed = await readJson(request);
      if (parsed.error) return jsonResponse({ error: parsed.error }, 400);
      const id = text(parsed.value && parsed.value.id, 80);
      if (!/^[\da-f-]{36}$/i.test(id)) return jsonResponse({ error: "O identificador do pedido não é válido." }, 400);
      const validated = validateRequestUpdate(parsed.value);
      if (validated.error) return jsonResponse({ error: validated.error }, 400);

      const record = await store.get(id, { type: "json" });
      if (!record) return jsonResponse({ error: "O pedido não foi encontrado." }, 404);
      const updated = { ...record, ...validated.value, updatedAt: new Date().toISOString() };
      await store.setJSON(id, updated, {
        metadata: { reference: updated.reference, type: updated.type, status: updated.status }
      });
      return jsonResponse({ request: updated });
    }

    return jsonResponse({ error: "Método não permitido." }, 405);
  } catch (error) {
    console.error("[requests] persistence operation failed", error);
    return jsonResponse({ error: "Não foi possível concluir a operação. Tente novamente mais tarde." }, 500);
  }
}
