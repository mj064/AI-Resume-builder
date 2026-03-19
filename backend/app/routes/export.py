from fastapi import APIRouter
from fastapi.responses import Response

from app.models import ExportHTMLRequest, ExportPDFRequest
from app.services.exporters import render_resume_html, render_resume_pdf

router = APIRouter(prefix="/api/export", tags=["export"])


@router.post("/pdf")
def export_pdf(payload: ExportPDFRequest) -> Response:
    pdf_bytes = render_resume_pdf(payload.resume.model_dump(), payload.template)
    filename = (payload.resume.personal_info.full_name or "resume").replace(" ", "_")
    headers = {"Content-Disposition": f'attachment; filename="{filename}.pdf"'}
    return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)


@router.post("/html")
def export_html(payload: ExportHTMLRequest) -> Response:
    html = render_resume_html(payload.resume.model_dump(), payload.template)
    filename = (payload.resume.personal_info.full_name or "resume").replace(" ", "_")
    headers = {"Content-Disposition": f'attachment; filename="{filename}.html"'}
    return Response(content=html, media_type="text/html", headers=headers)
