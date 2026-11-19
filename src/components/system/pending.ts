import { toast } from "sonner";

/**
 * Honest feedback for actions whose server side is not built yet.
 * Never replace this with a fake success message.
 */
export function notifyNotAvailableYet(action = "Esta ação") {
  toast.info(`${action} ainda não está disponível`, {
    description: "Este recurso será ativado nas próximas etapas de implantação do sistema.",
  });
}
