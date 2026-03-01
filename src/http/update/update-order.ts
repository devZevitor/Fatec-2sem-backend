import { type FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import z from "zod";
import { selectOrderById } from "../../functions/select-orderById.ts";
import { updateOrderStatus } from "../../functions/update-order.ts";

export const updateOrder:FastifyPluginAsyncZod = async (server) => {
    server.patch("/admin/order/:id/:status", {
        preHandler: [server.authenticate],
        schema: {
            tags: ["Admin", "Pedidos"],
            summary: "Atualiza o status de um pedido",
            description: "Espera receber uma string com o nome do novo status",
            params: z.object({
               id: z.uuid(),
               status: z.string().min(3)
            }),
            response: {
                500: z.object({
                    message: z.string(),
                }),
                200: z.object({
                    message: z.string(),
                    order: z.object({
                        id: z.string(),
                        id_user: z.string(),
                        status: z.string().nullable(),
                        data_pedido: z.date(),
                        valor_total: z.number()
                    }),
                })
            }
        }
    }, async (request, reply)=> {
        const { id, status } = request.params

        request.log.info({ orderId: id, newStatus: status }, 'Tentativa de atualizar status do pedido')

        await updateOrderStatus(status, id)
        const order = await selectOrderById(id)
        if (order.length <= 0) {
            request.log.error({ orderId: id }, 'Erro: pedido não encontrado após atualização')
            return reply.status(500).send({ message: "Erro ao atualizar pedido" })
        }

        request.log.info({ orderId: id, newStatus: status }, 'Status do pedido atualizado com sucesso')
        return reply.status(200).send({
            message: "Status atualizado com sucesso",
            order: order[0]
        })
    })
}