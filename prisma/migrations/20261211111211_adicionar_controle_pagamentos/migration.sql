-- AlterTable
ALTER TABLE "Agendamento" ADD COLUMN     "dataPagamento" TIMESTAMP(3),
ADD COLUMN     "formaPagamento" TEXT,
ADD COLUMN     "statusPagamento" TEXT NOT NULL DEFAULT 'PENDENTE';
