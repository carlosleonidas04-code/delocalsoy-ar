-- El mapa de un departamento lee los más nuevos: sin esto los ordena a todos cada vez.
CREATE INDEX "reportes_nodo_id_created_at_idx" ON "reportes"("nodo_id", "created_at");
