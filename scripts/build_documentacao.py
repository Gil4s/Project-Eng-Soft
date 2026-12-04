"""Gera a documentação de entrega (Word + PDF) a partir de docs/entrega/documentacao-costuraos.md.

Requisitos: pandoc, python-docx, pywin32 e Microsoft Word instalados.
Uso: python scripts/build_documentacao.py
"""
import copy
import pathlib
import subprocess
import tempfile

import win32com.client
from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from docx.text.paragraph import Paragraph

ROOT = pathlib.Path(__file__).resolve().parent.parent
ENTREGA = ROOT / "docs" / "entrega"
SOURCE = ENTREGA / "documentacao-costuraos.md"
DOCX = ENTREGA / "CosturaOS_Documentacao_Engenharia_Software.docx"
PDF = DOCX.with_suffix(".pdf")

LOGO = ENTREGA / "img" / "ufersa-logo.png"

# Paleta da identidade visual da UFERSA: azul #243E6A e verde #99CC33 (verde escurecido para texto legível)
NAVY = RGBColor(0x24, 0x3E, 0x6A)
GREEN_TEXT = RGBColor(0x4D, 0x7A, 0x14)
INK = RGBColor(0x1F, 0x29, 0x37)
GRAY = RGBColor(0x47, 0x55, 0x69)
HEADER_FILL = "E3E9F2"
BORDER = "CBD5E1"
FOOTER_TEXT = "CosturaOS · Documentação de Engenharia de Software · UFERSA 2026.2"


def style_font(style, size, color=INK, bold=None, italic=None):
    style.font.name = "Calibri"
    style.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
    style.font.size = Pt(size)
    style.font.color.rgb = color
    if bold is not None:
        style.font.bold = bold
    if italic is not None:
        style.font.italic = italic


def add_page_field(paragraph):
    run = paragraph.add_run()
    for kind, text in (("begin", None), (None, "PAGE"), ("end", None)):
        if kind:
            el = OxmlElement("w:fldChar")
            el.set(qn("w:fldCharType"), kind)
        else:
            el = OxmlElement("w:instrText")
            el.set(qn("xml:space"), "preserve")
            el.text = text
        run._r.append(el)


def build_reference(path):
    subprocess.run(["pandoc", "-o", str(path), "--print-default-data-file", "reference.docx"], check=True)
    doc = Document(path)
    sec = doc.sections[0]
    sec.orientation = WD_ORIENT.PORTRAIT
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.left_margin = sec.right_margin = Cm(2.5)
    sec.top_margin = sec.bottom_margin = Cm(2.2)

    styles = doc.styles
    style_font(styles["Normal"], 11)
    styles["Normal"].paragraph_format.space_after = Pt(6)
    styles["Normal"].paragraph_format.line_spacing = 1.15
    for name in ("Body Text", "First Paragraph", "Compact"):
        if name in styles:
            style_font(styles[name], 11 if name != "Compact" else 10)
    if "Compact" in styles:
        compact = styles["Compact"].paragraph_format
        compact.space_before = compact.space_after = Pt(0)
        compact.line_spacing = 1.0
    style_font(styles["Title"], 34, NAVY, bold=True)
    styles["Title"].paragraph_format.space_before = Pt(70)
    styles["Title"].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    style_font(styles["Subtitle"], 16, GREEN_TEXT)
    styles["Subtitle"].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    styles["Subtitle"].paragraph_format.space_after = Pt(60)
    for name, size, color in (("Author", 11, INK), ("Date", 10, GRAY)):
        style_font(styles[name], size, color)
        styles[name].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    styles["Date"].paragraph_format.space_before = Pt(40)
    style_font(styles["Heading 1"], 18, NAVY, bold=True)
    styles["Heading 1"].paragraph_format.page_break_before = True
    styles["Heading 1"].paragraph_format.space_after = Pt(12)
    style_font(styles["Heading 2"], 14, GREEN_TEXT, bold=True)
    styles["Heading 2"].paragraph_format.space_before = Pt(14)
    style_font(styles["Heading 3"], 12, NAVY, bold=True)
    styles["Heading 3"].paragraph_format.space_before = Pt(12)
    style_font(styles["Image Caption"], 9, GRAY, italic=True)
    styles["Image Caption"].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    if "TOC Heading" in styles:
        style_font(styles["TOC Heading"], 18, NAVY, bold=True)
    if "Verbatim Char" in styles:
        vc = styles["Verbatim Char"]
        vc.font.name = "Consolas"
        vc.element.rPr.rFonts.set(qn("w:eastAsia"), "Consolas")
        vc.font.size = Pt(8.5)
        vc.font.color.rgb = NAVY

    footer = sec.footer.paragraphs[0] if sec.footer.paragraphs else sec.footer.add_paragraph()
    footer.text = ""
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = footer.add_run(FOOTER_TEXT + " · Página ")
    run.font.size = Pt(8)
    run.font.color.rgb = GRAY
    add_page_field(footer)
    doc.save(path)


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def style_tables(doc):
    for table in doc.tables:
        tbl_pr = table._tbl.tblPr
        borders = OxmlElement("w:tblBorders")
        for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
            el = OxmlElement(f"w:{edge}")
            el.set(qn("w:val"), "single")
            el.set(qn("w:sz"), "4")
            el.set(qn("w:color"), BORDER)
            borders.append(el)
        for old in tbl_pr.findall(qn("w:tblBorders")):
            tbl_pr.remove(old)
        tbl_pr.append(borders)
        header = table.rows[0]
        tr_pr = header._tr.get_or_add_trPr()
        repeat = OxmlElement("w:tblHeader")
        tr_pr.append(repeat)
        for cell in header.cells:
            set_cell_shading(cell, HEADER_FILL)
            for p in cell.paragraphs:
                for r in p.runs:
                    r.font.bold = True
                    r.font.color.rgb = NAVY


TEXT_WIDTH_CM = 16.0
CHAR_CM = 0.2
CELL_PADDING_CM = 0.4
LANDSCAPE_MAX_WIDTH_CM = 24.7
LANDSCAPE_MAX_HEIGHT_CM = 13.0
HEADING_STYLES = ("Heading1", "Heading2", "Heading3")


def fit_table_columns(doc):
    """Dimensiona as colunas pelo conteúdo: nenhuma palavra quebra e o texto longo fica com a sobra."""
    for table in doc.tables:
        rows = [[cell.text for cell in row.cells] for row in table.rows]
        ncols = len(rows[0])
        min_w, pref_w = [], []
        for c in range(ncols):
            texts = [r[c] for r in rows if c < len(r)]
            longest_word = max((len(w) for t in texts for w in t.split()), default=1)
            longest_text = min(max((len(t) for t in texts), default=1), 80)
            min_w.append(longest_word * CHAR_CM + CELL_PADDING_CM)
            pref_w.append(max(longest_text * CHAR_CM + CELL_PADDING_CM, min_w[-1]))
        if sum(pref_w) <= TEXT_WIDTH_CM:
            widths = [w * TEXT_WIDTH_CM / sum(pref_w) for w in pref_w]
        elif sum(min_w) > TEXT_WIDTH_CM:
            widths = [m * TEXT_WIDTH_CM / sum(min_w) for m in min_w]
        else:
            spare = TEXT_WIDTH_CM - sum(min_w)
            extra = [p - m for p, m in zip(pref_w, min_w)]
            total_extra = sum(extra) or 1
            widths = [m + spare * e / total_extra for m, e in zip(min_w, extra)]

        table.autofit = False
        tbl_pr = table._tbl.tblPr
        layout = OxmlElement("w:tblLayout")
        layout.set(qn("w:type"), "fixed")
        tbl_pr.append(layout)
        tbl_w = tbl_pr.find(qn("w:tblW"))
        if tbl_w is not None:
            tbl_w.set(qn("w:type"), "dxa")
            tbl_w.set(qn("w:w"), str(int(sum(widths) * 567)))
        grid = table._tbl.tblGrid
        for col, w in zip(grid.findall(qn("w:gridCol")), widths):
            col.set(qn("w:w"), str(int(w * 567)))
        for row in table.rows:
            for cell, w in zip(row.cells, widths):
                cell.width = Cm(w)


def keep_short_tables_together(doc, max_rows=16):
    """Evita que tabelas curtas sejam partidas entre duas páginas (sobra de poucas linhas)."""
    for table in doc.tables:
        if len(table.rows) > max_rows:
            continue
        for row in table.rows[:-1]:
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    paragraph.paragraph_format.keep_with_next = True
        intro = table._tbl.getprevious()
        if intro is not None and intro.tag == qn("w:p"):
            Paragraph(intro, table._parent).paragraph_format.keep_with_next = True


def section_break_pr(landscape, template):
    sect = copy.deepcopy(template)
    pg_sz = sect.find(qn("w:pgSz"))
    w, h = 11906, 16838  # A4 em twips
    if landscape:
        pg_sz.set(qn("w:w"), str(h))
        pg_sz.set(qn("w:h"), str(w))
        pg_sz.set(qn("w:orient"), "landscape")
    else:
        pg_sz.set(qn("w:w"), str(w))
        pg_sz.set(qn("w:h"), str(h))
        pg_sz.attrib.pop(qn("w:orient"), None)
    return sect


def is_heading(el):
    style = el.find("./" + qn("w:pPr") + "/" + qn("w:pStyle"))
    return el.tag == qn("w:p") and style is not None and style.get(qn("w:val")) in HEADING_STYLES


def landscape_figures(doc):
    """Coloca cada diagrama em uma página paisagem, junto com os títulos que vêm logo antes dele."""
    body = doc.element.body
    template = body.find(qn("w:sectPr"))
    emu_per_cm = 360000
    for p in list(body.iterchildren(qn("w:p"))):
        if p.find(".//" + qn("wp:docPr")) is None:
            continue
        extent = p.find(".//" + qn("wp:extent"))
        cx, cy = int(extent.get("cx")), int(extent.get("cy"))
        scale = min(LANDSCAPE_MAX_WIDTH_CM * emu_per_cm / cx, LANDSCAPE_MAX_HEIGHT_CM * emu_per_cm / cy)
        new_cx, new_cy = int(cx * scale), int(cy * scale)
        extent.set("cx", str(new_cx))
        extent.set("cy", str(new_cy))
        a_ext = p.find(".//" + qn("a:xfrm") + "/" + qn("a:ext"))
        a_ext.set("cx", str(new_cx))
        a_ext.set("cy", str(new_cy))
        # a seção paisagem começa nos títulos imediatamente anteriores e termina na legenda
        start = p
        prev = start.getprevious()
        while prev is not None:
            if is_heading(prev):
                start = prev
            elif prev.tag == qn("w:p") and "".join(prev.itertext()).strip():
                break
            elif prev.tag == qn("w:tbl"):
                break
            prev = prev.getprevious()
        end_portrait = OxmlElement("w:p")
        end_portrait.append(OxmlElement("w:pPr"))
        end_portrait[0].append(section_break_pr(False, template))
        start.addprevious(end_portrait)
        caption = p.getnext()
        while caption.tag != qn("w:p"):
            caption = caption.getnext()
        caption_pr = caption.find(qn("w:pPr"))
        if caption_pr is None:
            caption_pr = OxmlElement("w:pPr")
            caption.insert(0, caption_pr)
        caption_pr.append(section_break_pr(True, template))


def cover_logo(doc):
    """Coloca a logo oficial da UFERSA no topo da capa, acima do título."""
    title = next(p for p in doc.paragraphs if p.style.name == "Title")
    logo = title.insert_paragraph_before()
    logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    logo.paragraph_format.space_before = Pt(40)
    logo.add_run().add_picture(str(LOGO), width=Cm(9))


def cover_page_break(doc):
    body = doc.element.body
    toc = body.find(qn("w:sdt"))
    if toc is None:
        return
    brk = OxmlElement("w:p")
    run = OxmlElement("w:r")
    br = OxmlElement("w:br")
    br.set(qn("w:type"), "page")
    run.append(br)
    brk.append(run)
    toc.addprevious(brk)


ROTEIRO = ENTREGA / "roteiro-falas.md"
ROTEIRO_DOCX = ENTREGA / "Roteiro_de_Falas.docx"
SEPARADOS_DIR = ENTREGA / "separados"
# (arquivo, nome do documento, títulos de nível 1 do documento completo que ele reúne, trocas de texto)
SEPARADOS = [
    ("01_Visao_e_Escopo", "Visão e Escopo", ["Visão e escopo"], []),
    ("02_Levantamento_de_Requisitos", "Levantamento de Requisitos", ["Levantamento de requisitos"], []),
    ("03_Casos_de_Uso", "Casos de Uso", ["Casos de uso"], []),
    ("04_Diagrama_de_Classes", "Diagrama de Classes", ["Diagrama de classes"],
     [("no dicionário de dados (Apêndice A)", "no dicionário de dados do documento 5 (DER)")]),
    ("05_DER", "Diagrama Entidade-Relacionamento", ["Diagrama Entidade-Relacionamento", "Apêndice A — Dicionário de dados"],
     [("estão no Apêndice A", "estão na seção 2"), ("# Apêndice A — Dicionário de dados {-}", "# Dicionário de dados")]),
]


def split_level1(markdown):
    """Separa o corpo do Markdown por título de nível 1: {título sem marcadores: bloco com o título}."""
    body = markdown.split("\n---\n", 1)[1]
    blocks, title, lines = {}, None, []
    for line in body.split("\n"):
        if line.startswith("# "):
            if title:
                blocks[title] = "\n".join(lines)
            title, lines = line[2:].replace("{-}", "").strip(), [line]
        elif title:
            lines.append(line)
    blocks[title] = "\n".join(lines)
    return blocks


def separate_sources():
    """Monta o Markdown de cada documento separado a partir do documento completo."""
    text = SOURCE.read_text(encoding="utf-8")
    front = text.split("\n---\n", 1)[0] + "\n---\n"
    blocks = split_level1(text)
    for n, (name, label, titles, swaps) in enumerate(SEPARADOS, start=1):
        meta = front.replace(
            'subtitle: "Documentação de Engenharia de Software: Visão, Requisitos e Modelagem"',
            f'subtitle: "Documento {n} de 5 — {label}"',
        ).replace('toc-title: "Sumário"\n', "")
        content = "\n".join(blocks[t] for t in titles)
        for old, new in swaps:
            assert old in content, (name, old)
            content = content.replace(old, new)
        yield name, meta + "\n" + content


def build_docx(source, docx, ref, toc):
    args = ["pandoc", str(source), "-o", str(docx), "--reference-doc", str(ref), "--number-sections",
            "--resource-path", str(ENTREGA)]
    if toc:
        args += ["--toc", "--toc-depth=2"]
    subprocess.run(args, check=True)
    doc = Document(docx)
    style_tables(doc)
    fit_table_columns(doc)
    keep_short_tables_together(doc)
    landscape_figures(doc)
    cover_logo(doc)
    cover_page_break(doc)
    doc.save(docx)


def export_pdfs(pairs):
    word = win32com.client.DispatchEx("Word.Application")
    word.Visible = False
    try:
        for docx, pdf in pairs:
            d = word.Documents.Open(str(docx))
            for toc in d.TablesOfContents:
                toc.Update()
            d.Save()
            d.SaveAs2(str(pdf), FileFormat=17)
            d.Close(False)
    finally:
        word.Quit()


def main():
    SEPARADOS_DIR.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        ref = tmp / "reference.docx"
        build_reference(ref)
        build_docx(SOURCE, DOCX, ref, toc=True)
        pairs = [(DOCX, PDF)]
        for name, markdown in separate_sources():
            md = tmp / f"{name}.md"
            md.write_text(markdown, encoding="utf-8")
            build_docx(md, tmp / f"{name}.docx", ref, toc=False)
            pairs.append((tmp / f"{name}.docx", SEPARADOS_DIR / f"{name}.pdf"))
        build_docx(ROTEIRO, ROTEIRO_DOCX, ref, toc=False)
        pairs.append((ROTEIRO_DOCX, ROTEIRO_DOCX.with_suffix(".pdf")))
        export_pdfs(pairs)
    print("OK:", DOCX.name, "e", PDF.name, "+", len(SEPARADOS), "documentos em", SEPARADOS_DIR.relative_to(ROOT),
          "+", ROTEIRO_DOCX.stem)


if __name__ == "__main__":
    main()
