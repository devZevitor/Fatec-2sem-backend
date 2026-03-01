import { type FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { db } from "../db/connection.ts";
import { schema } from "../db/schemas/index.ts";

export const health: FastifyPluginAsyncZod = async (server) => {
    server.get("/health", async (request, reply) => {
        try { 
            const data = await db.select({ nome: schema.produtos.nome_normalizado})
            .from(schema.produtos).limit(1)
            request.log.info({
                dbConnected: true,
                sampleRows: data.length
            }, "Health check executado com sucesso")
            return reply.send({ status: "OK", data });
        } catch (error) { 
            request.log.error({
                error: error instanceof Error ? error.message : "Unknown error"
            }, "Falha no health check")
            return reply.status(500).send("Database connection error");
        }
    })
}