import { type FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { AuthService } from "../../service/authenticate-service.ts";

export const refreshToken: FastifyPluginAsyncZod = async (server) => {
    server.post("/refreshToken", {
        schema: {
            tags: ["Admin", "Login"],
            summary: "Revalidar o token de acesso",
            description: "Utilizar o refresh token para revalidar o login",
            body: z.object({
                token: z.string()
            }),
             response: {
                200: z.object({
                    message: z.string(),
                    token: z.string()
                }), 
                500: z.object({
                    message: z.string(),
                })
            }
        }
    }, async (request, reply) => {
        const {token} = request.body

        try {
            const userId = request.user.sub
            request.log.info({ userId }, 'Tentativa de refresh de token')

            const auth = new AuthService(server.jwt)
            const {acesstoken} = await auth.refreshToken(userId ,token)
           
            request.log.info({ userId }, 'Token renovado com sucesso')
            return reply.status(200).send({
                message: 'Login feito com sucesso',
                "token": acesstoken
            })
        } catch (error) {
            request.log.error({ 
                error: error instanceof Error ? error.message : 'Unknown error'
            }, 'Erro ao renovar token')
            return reply.status(500).send({ message: "Erro ao renovar token" })
        }
    })
}