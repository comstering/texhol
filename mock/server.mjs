/**
 * 서버 없이 화면을 띄우기 위한 개발용 GraphQL 서버. 앱 코드에는 mock이 없다.
 * 실행: yarn mock (다른 터미널에서 yarn dev:mock)
 */
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { buildSchema, graphql } from "graphql";
import { stores } from "./data.mjs";

const port = Number(process.env.MOCK_PORT ?? 4000);
/** 느린 서버를 흉내 낸다(로딩 표시 확인용). */
const delay = Number(process.env.MOCK_DELAY_MS ?? 0);
const origin = `http://127.0.0.1:${port}`;
const schema = buildSchema(readFileSync(new URL("./schema.graphqls", import.meta.url), "utf8"));

const rootValue = {
  publicStores: () => stores(origin),
  publicStore: ({ id }) => stores(origin).find((store) => store.id === id) ?? null,
};

const image = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
<rect width="640" height="360" fill="#2b3a55"/><text x="320" y="192" fill="#fff" font-size="40" text-anchor="middle" font-family="sans-serif">예시 사진</text></svg>`;

createServer((request, response) => {
  if (request.method === "GET" && request.url === "/images/store.svg") {
    response.writeHead(200, { "content-type": "image/svg+xml; charset=utf-8" }).end(image);
    return;
  }
  if (request.method !== "POST" || request.url !== "/graphql") {
    response.writeHead(404).end();
    return;
  }

  let body = "";
  request.on("data", (chunk) => (body += chunk));
  request.on("end", async () => {
    await new Promise((resolve) => setTimeout(resolve, delay));
    try {
      const { query, variables } = JSON.parse(body);
      const result = await graphql({ schema, source: query, rootValue, variableValues: variables });
      response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(result));
    } catch {
      response.writeHead(400).end();
    }
  });
}).listen(port, "127.0.0.1", () => console.log(`mock GraphQL: ${origin}/graphql`));
