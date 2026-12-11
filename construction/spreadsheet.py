import csv
import io
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape

from django.conf import settings
from django.contrib.auth.models import User
from django.db.models import Sum
from django.utils import timezone

from .models import ContactMessage, MpesaTransaction, Report, Subscription


def _col_letter(idx: int) -> str:
    """Convert 1-based column index to Excel column letters (1 -> A, 27 -> AA)."""
    letters = []
    while idx > 0:
        idx, rem = divmod(idx - 1, 26)
        letters.append(chr(65 + rem))
    return ''.join(reversed(letters))


def _sheet_xml(rows: list[list[object]]) -> bytes:
    """Build minimal valid OpenXML worksheet bytes for Excel/LibreOffice."""
    lines = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">',
        '<sheetData>',
    ]
    for r_idx, row in enumerate(rows, start=1):
        lines.append(f'<row r="{r_idx}">')
        for c_idx, val in enumerate(row, start=1):
            ref = f'{_col_letter(c_idx)}{r_idx}'
            if isinstance(val, (int, float)) and not isinstance(val, bool):
                lines.append(f'<c r="{ref}"><v>{val}</v></c>')
            else:
                text = escape('' if val is None else str(val))
                lines.append(f'<c r="{ref}" t="inlineStr"><is><t>{text}</t></is></c>')
        lines.append('</row>')
    lines.extend(['</sheetData>', '</worksheet>'])
    return ''.join(lines).encode('utf-8')


def _build_xlsx_bytes(sheets: list[tuple[str, list[list[object]]]]) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', compression=zipfile.ZIP_DEFLATED) as zf:
        content_types = [
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
            '<Default Extension="xml" ContentType="application/xml"/>',
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
        ]
        wb_sheets = []
        wb_rels = []

        for idx, (title, rows) in enumerate(sheets, start=1):
            safe_title = escape(title[:31])
            sheet_path = f'xl/worksheets/sheet{idx}.xml'
            zf.writestr(sheet_path, _sheet_xml(rows))
            content_types.append(
                f'<Override PartName="/{sheet_path}" '
                'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            )
            wb_sheets.append(f'<sheet name="{safe_title}" sheetId="{idx}" r:id="rId{idx}"/>')
            wb_rels.append(
                f'<Relationship Id="rId{idx}" '
                'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" '
                f'Target="worksheets/sheet{idx}.xml"/>'
            )

        content_types.append('</Types>')
        zf.writestr('[Content_Types].xml', ''.join(content_types).encode('utf-8'))

        zf.writestr(
            '_rels/.rels',
            (
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                '<Relationship Id="rId1" '
                'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" '
                'Target="xl/workbook.xml"/>'
                '</Relationships>'
            ).encode('utf-8'),
        )

        zf.writestr(
            'xl/workbook.xml',
            (
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
                'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
                f'<sheets>{"".join(wb_sheets)}</sheets>'
                '</workbook>'
            ).encode('utf-8'),
        )

        zf.writestr(
            'xl/_rels/workbook.xml.rels',
            (
                '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                f'{"".join(wb_rels)}'
                '</Relationships>'
            ).encode('utf-8'),
        )

    return buf.getvalue()


def _gather_sheets() -> list[tuple[str, list[list[object]]]]:
    now = timezone.now()
    subs_by_user = {s.user_id: s for s in Subscription.objects.all()}

    consumer_rows: list[list[object]] = [[
        'User ID',
        'Username',
        'Email',
        'Role',
        'Joined At',
        'Subscription Status',
        'Subscription Expires At',
        'Reports Filed',
        'Total Paid (KES)',
    ]]
    for u in User.objects.all().order_by('id'):
        sub = subs_by_user.get(u.id)
        is_active = bool(sub and sub.expires_at > now)
        paid_total = (
            MpesaTransaction.objects.filter(user=u, status='completed').aggregate(total=Sum('amount'))['total']
            or 0
        )
        consumer_rows.append([
            u.id,
            u.username,
            u.email,
            'Admin' if u.is_superuser else 'Citizen',
            u.date_joined.strftime('%Y-%m-%d %H:%M'),
            'Active' if is_active else 'Inactive',
            sub.expires_at.strftime('%Y-%m-%d %H:%M') if sub else '',
            Report.objects.filter(user=u).count(),
            paid_total,
        ])

    report_rows: list[list[object]] = [[
        'Report ID',
        'Username',
        'Authority',
        'Issue Type',
        'Severity Code',
        'Location',
        'Latitude',
        'Longitude',
        'Status',
        'Created At',
        'Description',
    ]]
    for r in Report.objects.select_related('user', 'authority').order_by('-created_at'):
        report_rows.append([
            r.id,
            r.user.username,
            r.authority.name if r.authority else '',
            r.issue_type,
            r.severity_code,
            r.location_text,
            r.latitude if r.latitude is not None else '',
            r.longitude if r.longitude is not None else '',
            r.status,
            r.created_at.strftime('%Y-%m-%d %H:%M'),
            r.description,
        ])

    mpesa_rows: list[list[object]] = [[
        'Transaction ID',
        'Username',
        'Phone Number',
        'Amount (KES)',
        'Status',
        'M-Pesa Receipt',
        'Mode',
        'CheckoutRequestID',
        'Created At',
    ]]
    for tx in MpesaTransaction.objects.select_related('user').order_by('-created_at'):
        mpesa_rows.append([
            tx.id,
            tx.user.username,
            tx.phone_number,
            tx.amount,
            tx.status,
            tx.mpesa_receipt_number,
            tx.mode,
            tx.checkout_request_id,
            tx.created_at.strftime('%Y-%m-%d %H:%M'),
        ])

    contact_rows: list[list[object]] = [[
        'Message ID',
        'Name',
        'Email',
        'Subject',
        'Message',
        'Created At',
    ]]
    for c in ContactMessage.objects.order_by('-created_at'):
        contact_rows.append([
            c.id,
            c.name,
            c.email,
            c.subject,
            c.message,
            c.created_at.strftime('%Y-%m-%d %H:%M'),
        ])

    return [
        ('Consumers', consumer_rows),
        ('Reports', report_rows),
        ('M-Pesa Payments', mpesa_rows),
        ('Contact Messages', contact_rows),
    ]


def export_consumers_spreadsheet(output_dir: Path | None = None) -> tuple[Path, Path]:
    """Write Top.Nbo Consumers.xlsx (multi-sheet) and Top.Nbo Consumers.csv."""
    target_dir = Path(output_dir) if output_dir else Path(settings.BASE_DIR)
    target_dir.mkdir(parents=True, exist_ok=True)

    sheets = _gather_sheets()
    xlsx_path = target_dir / 'Top.Nbo Consumers.xlsx'
    csv_path = target_dir / 'Top.Nbo Consumers.csv'

    xlsx_path.write_bytes(_build_xlsx_bytes(sheets))

    with csv_path.open('w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerows(sheets[0][1])

    return xlsx_path, csv_path
