import { type FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";

export const LogoutAdmin: FastifyPluginAsyncZod = async (server) => {
    server.post("/admin/logout", {
        preHandler: [server.authenticate],
        schema: {
            tags: ["Admin", "Login"],
            summary: "Logout administrativo",
            description: "Deslogar e remover o token de acesso",
             response: {
                200: z.object({
                    message: z.string()
                })
            }
        }
    }, async (request, reply) => {

        reply.setCookie("acessToken", "", {
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        })

        request.log.info('Logout realizado com sucesso')
        return reply.status(200).send({message: 'Logout feito com sucesso'})
    })
}