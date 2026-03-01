import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { selectUserByCPF } from "../../functions/select-userByCPF.ts";
import { env } from "../../lib/env.ts";

export const getUserId: FastifyPluginAsyncZod = async (server) => {
    server.get("/user/:CPF", {
        schema: {
            tags: ["User", "Cliente"],
            summary: "Buscar um usuario no banco",
            description: "retornar o id dele",
            params: z.object({
                CPF: z.string()
            }),
            response: {
                201: z.object({
                    userId: z.string()
                }),
                200: z.object({
                    adminCPF: z.boolean()
                }),
                404: z.object({
                    message: z.string()
                }),
            }
        }
    }, async (request, reply) => {
        const { CPF } = request.params;

        if (CPF === env.CPF_ADMIN) {
            request.log.info({ CPF }, 'Tentativa de acesso com CPF admin')
            return reply.status(200).send({
                adminCPF: true
            })
        }

        const user = await selectUserByCPF(CPF)
        if (user.length <= 0) {
            request.log.warn({ CPF }, 'Usuário não encontrado')
            return reply.status(404).send({ message: "Usuario não encontrado" })
        }

        reply.setCookie("userId", user[0].id, {
            httpOnly: true,
            sameSite: "none",
            secure: true,
            path: "/",
            maxAge: 60 * 60 * 3
        })

        request.log.info({ CPF, userId: user[0].id }, 'Usuário encontrado e cookie definido')
        return reply.status(201).send({ userId: user[0].id })
    })
}