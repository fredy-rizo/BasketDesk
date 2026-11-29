import cron from "node-cron";
import { User } from "../../models/User.js";

cron.schedule("0 * * * *", async () => {
  {
    try {
      const now = new Date();

      const result = await User.deleteMany({
        pending_deletion: true,
        deletion_scheduled_at: { $lte: now },
      });

      if (result.deletedCount > 0) {
        console.log(
          `[CRON] Se eliminarion permanentemente ${result.deletedCount} cuentas programadas`,
        );
      }
    } catch (err) {
      console.error("[CRON] Error al eliminar cuentas programadas", err);
    }
  }
});

console.log("[CRON] Tarea de limpieza de cuentas iniciada");
