import { type FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { AuthService } from "../../service/authenticate-service.ts";

export const LoginAdmin: FastifyPluginAsyncZod = async (server) => {
    server.post("/login", {
        schema: {
            tags: ["Admin", "Login"],
            summary: "Login administrativo",
            description: "Validar os dados e criar o token de acesso",
            body: z.object({
                CPF: z.string(),
                Senha: z.string().min(6)
            }),
             response: {
                200: z.object({
                    message: z.string(),
                    token: z.string()
                }),
                401: z.object({
                    message: z.string(),
                }),
                500: z.object({
                    message: z.string(),
                })
            }
        }
    }, async (request, reply) => {
        const {CPF, Senha} = request.body
        try {
            request.log.info({ CPF }, 'Tentativa de login')

            const auth = new AuthService(server.jwt)
            const { acesstoken, refreshtoken } = await auth.login(CPF, Senha)

            reply.setCookie("acessToken", acesstoken, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                path: "/",
                maxAge: 60 * 25,
            })

            reply.setCookie("refreshToken", refreshtoken, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                path: "/",
                maxAge: 60 * 60 * 24,
            })

            request.log.info({ CPF }, 'Login realizado com sucesso')
            return reply.status(200).send({
                message: 'Login feito com sucesso',
                "token": acesstoken
            })

        } catch (error) {
            if(error instanceof Error && error.message.includes("incorreta")){
                request.log.warn({ CPF }, 'Falha de autenticação: credenciais inválidas')
                return reply.status(401).send({ message: "Credenciais inválidas." })
            }

            request.log.error({ 
                CPF,
                error: error instanceof Error ? error.message : 'Unknown error'
            }, 'Erro ao realizar login')
            return reply.status(500).send({ message: "Erro interno do servidor." })
        }
    })
}