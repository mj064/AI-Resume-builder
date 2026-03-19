import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, rgb } from "pdf-lib";

export async function POST(request: NextRequest) {
  try {
    const { resume, template } = await request.json();

    if (!resume) {
      return NextResponse.json(
        { error: "Resume data is required" },
        { status: 400 }
      );
    }

    // Create a new PDF document
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]); // Letter size
    const { height } = page.getSize();

    let y = height - 50;
    const margin = 50;

    // Choose colors based on template
    const templateColors: Record<string, { primary: ReturnType<typeof rgb>; accent: ReturnType<typeof rgb> }> = {
      modern: { primary: rgb(0.15, 0.4, 0.85), accent: rgb(0.2, 0.6, 1) },
      tech: { primary: rgb(0, 0.2, 0.4), accent: rgb(0.3, 0.3, 0.3) },
      finance: { primary: rgb(0, 0.1, 0.3), accent: rgb(0.6, 0.6, 0.6) },
      creative: { primary: rgb(0.6, 0.2, 0.8), accent: rgb(1, 0.5, 0.2) },
    };

    const colors = templateColors[template] || templateColors.modern;

    // Header - Name
    page.drawText(resume.personalInfo?.fullName || "Your Name", {
      x: margin,
      y,
      size: 24,
      color: colors.primary,
    });
    y -= 30;

    // Contact Info
    const contactInfo = [
      resume.personalInfo?.email,
      resume.personalInfo?.phone,
      resume.personalInfo?.location,
    ]
      .filter(Boolean)
      .join(" • ");

    page.drawText(contactInfo, {
      x: margin,
      y,
      size: 10,
      color: rgb(0.3, 0.3, 0.3),
    });
    y -= 25;

    // Experience Section
    if (resume.experience && resume.experience.length > 0) {
      page.drawText("EXPERIENCE", {
        x: margin,
        y,
        size: 12,
        color: colors.primary,
      });
      y -= 18;

      (resume.experience as Array<{ jobTitle?: string; company?: string; description?: string }>).forEach((exp) => {
        page.drawText(`${exp.jobTitle} • ${exp.company}`, {
          x: margin,
          y,
          size: 11,
          color: rgb(0, 0, 0),
        });
        y -= 14;

        if (exp.description) {
          const descriptionLines = exp.description.match(/.{1,60}/g) || [];
          descriptionLines.slice(0, 2).forEach((line: string) => {
            page.drawText("• " + line.trim(), {
              x: margin + 10,
              y,
              size: 10,
              color: rgb(0.4, 0.4, 0.4),
            });
            y -= 12;
          });
        }

        y -= 6;
      });

      y -= 8;
    }

    // Skills Section
    if (resume.skills && resume.skills.length > 0) {
      page.drawText("SKILLS", {
        x: margin,
        y,
        size: 12,
        color: colors.primary,
      });
      y -= 18;

      const skillsText = resume.skills.join(" • ");
      const skillsLines = skillsText.match(/.{1,70}/g) || [];
      skillsLines.forEach((line: string) => {
        page.drawText(line, {
          x: margin,
          y,
          size: 10,
          color: rgb(0, 0, 0),
        });
        y -= 14;
      });

      y -= 8;
    }

    // Education Section
    if (resume.education) {
      page.drawText("EDUCATION", {
        x: margin,
        y,
        size: 12,
        color: colors.primary,
      });
      y -= 18;

      if (resume.education.degree) {
        page.drawText(`${resume.education.degree} • ${resume.education.school}`, {
          x: margin,
          y,
          size: 11,
          color: rgb(0, 0, 0),
        });
        y -= 14;
      }
    }

    // Generate PDF
    const pdfBytes = await pdfDoc.save();

    // Return PDF as response
    return new NextResponse(pdfBytes as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${resume.personalInfo?.fullName || "resume"}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
