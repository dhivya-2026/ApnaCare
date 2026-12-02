import { bridgeHandler } from "./bridge";
import { handlePartnerAction } from "../routes/partner-dispatcher";

export default async function handler(req: any, res: any) {
  return await bridgeHandler(req, res, handlePartnerAction);
}
