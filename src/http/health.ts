import { type FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { db } from "../db/connection.ts";
import { schema } from "../db/schemas/index.ts";
import { time } from "console";

export const health: FastifyPluginAsyncZod = async (server) => {
    server.get("/health", async (request, reply) => {
        try { 
            const data = await db.select({ nome: schema.produtos.nome_normalizado})
            .from(schema.produtos).limit(1)
            console.log({ 
                message: "O servidor foi pingado com sucesso. Conexão com o banco de dados está funcionando.",
                time: new Date().toISOString()
            });
            return reply.send({ status: "OK", data });
        } catch (error) { 
            return reply.status(500).send("Database connection error");
        }
    })
}