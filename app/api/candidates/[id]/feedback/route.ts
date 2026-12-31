import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/database";
import { feedbackSchema } from "@/schemas";
import z from "zod";

// POST - Guardar el resultado laboral de un candidato
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const data = feedbackSchema.parse(await request.json());

    const candidate = await prisma.candidate.findUnique({
      where: { id },
      select: { employabilityScore: true },
    });
    if (!candidate) {
      return NextResponse.json(
        { message: "Candidato no encontrado." },
        { status: 404 }
      );
    }

    const feedback = await prisma.feedback.create({
      data: {
        ...data,
        candidateId: id,
        // 0 significa "sin evaluar", no una predicción
        employabilityScore: candidate.employabilityScore || null,
      },
    });

    return NextResponse.json(feedback, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Datos de feedback inválidos", errors: error.errors },
        { status: 400 }
      );
    }
    console.error("Error al guardar el feedback:", error);
    return NextResponse.json(
      { message: "Error interno del servidor al guardar el feedback." },
      { status: 500 }
    );
  }
}
