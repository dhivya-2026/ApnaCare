import { bridgeHandler } from "./bridge";
import { handlePaymentAction } from "../routes/payment-dispatcher";

export default async function handler(req: any, res: any) {
  return await bridgeHandler(req, res, handlePaymentAction);
}
