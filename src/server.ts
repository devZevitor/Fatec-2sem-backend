import fastifyCors from "@fastify/cors"
import fastifySwagger from "@fastify/swagger"
import fastifySwaggerUi from "@fastify/swagger-ui"
import Fastify from "fastify"
import {
    jsonSchemaTransform,
    serializerCompiler,
    validatorCompiler,
    type ZodTypeProvider
} from "fastify-type-provider-zod"
import { env } from "./lib/env.ts"
import { getUsers } from "./http/get/get-users.ts"
import { getOrder } from "./http/get/get-order.ts"
import { getProduct } from "./http/get/get-product.ts"
import { getItems } from "./http/get/get-itemPedido.ts"
import { getUserById } from "./http/get/get-userById.ts"
import { postOrder } from "./http/post/post-orderCliente.ts"
import { updateOrder } from "./http/update/update-order.ts"
import { postProduct } from "./http/post/post-product.ts"
import { getProdcutByName } from "./http/get/get-productByName.ts"
import { LoginAdmin } from "./http/login/login.ts"
import authPlugin from "./plugins/authenticate-plugin.ts"
import { refreshToken } from "./http/login/refresh-token.ts"
import { getOrderCPF } from "./http/get/get-orderByCookie.ts"
import { getUserId } from "./http/get/get-userId.ts"
import { getAuth } from "./http/get/get-authentication.ts"
import { getOrderId } from "./http/get/get-orderById.ts"
import { LogoutUser } from "./http/login/deleteCookie.ts"
import { ErrorHandler } from "./lib/ErrorHandler.ts"
import { LogoutAdmin } from "./http/login/logout.ts"
import { desactivateProduct } from "./http/update/desactivate-product.ts"
import { reactivateProduct } from "./http/update/reactivate-product.ts"
import { getOrderDesactivated } from "./http/get/get-productsDesactivated.ts"
import cookie from "@fastify/cookie";
import { getUserByCPF } from "./http/get/get-userByCPF.ts"
import { getUserByName } from "./http/get/get-userByName.ts"
import { getUserByEmail } from "./http/get/get-userByEmail.ts"
import { health } from "./http/health.ts"

const server = Fastify({
    disableRequestLogging: true,
    logger: {
        level: process.env.NODE_ENV === "production" ? "info" : "debug",
        transport: process.env.NODE_ENV != "production" ? {
            target: "pino-pretty",
            options: {
                colorize: true,
                translateTime: "SYS:standard",
                ignore: "pid,hostname"
            } 
        } : undefined
    }
}).withTypeProvider<ZodTypeProvider>()

server.setSerializerCompiler(serializerCompiler)
server.setValidatorCompiler(validatorCompiler)

server.register(cookie)
server.register(fastifyCors, {
    origin: (origin, cb) => {
        const allowedOrigins = [
            "http://localhost:5173",
            "https://eletroconsertos.vercel.app",
            "https://dashboardfatec.vercel.app"
        ]

        if(!origin) return cb(null, true)
        const normalizedOrigin = origin.replace(/\/$/, "").toLowerCase()

        if(allowedOrigins.includes(normalizedOrigin)) return cb(null, true)
        else {
            console.warn("CORS bloqueado para origem:", origin);
            return cb(new Error("Not allowed bu CORS"), false)
        }
    },
    credentials: true,
    methods: ["GET", "PUT", "POST", "PATCH", "OPTIONS", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
})
server.register(authPlugin)

server.addHook("onRequest", async (request) => {
    const logContext: Record<string, string> = {
        method: request.method,
        url: request.url,
        route: request.routeOptions?.url ?? request.url
    }

    request.log.info(logContext, "========== Request Start ==========")
})

server.addHook("onResponse", async (request, reply) => {
    request.log.info({
        userId: request.user?.sub,
        statusCode: reply.statusCode,
        responseTime: reply.elapsedTime
    }, "========== Request End ==========")
})

server.register(fastifySwagger, {
    openapi: {
        info: {
            title: "Documentação",
            version: "0.0.1",
            description: "Documentação da API"
        },
    },
    transform: jsonSchemaTransform
})

server.register(fastifySwaggerUi, {
    routePrefix: "/docs",
})

server.register(health)
server.register(getUsers)
server.register(getUserById)
server.register(getOrder)
server.register(getProduct)
server.register(getItems)
server.register(getProdcutByName)
server.register(getOrderCPF)
server.register(postOrder)
server.register(postProduct)
server.register(updateOrder)
server.register(LoginAdmin)
server.register(refreshToken)
server.register(getUserId)
server.register(getAuth)
server.register(getOrderId)
server.register(LogoutUser)
server.register(LogoutAdmin)
server.register(desactivateProduct)
server.register(reactivateProduct)
server.register(getOrderDesactivated)
server.register(getUserByCPF)
server.register(getUserByName)
server.register(getUserByEmail)

server.setErrorHandler(ErrorHandler)

// console.log("NODE_ENV:", process.env.NODE_ENV);
// console.log("DB_URL:", env.DATABASE_URL);

server.listen({ port: Number(env.PORT) || 8000, host: '0.0.0.0' }).then(() => {
    console.log(`HTTP Server is running! port:${env.PORT}`)
})