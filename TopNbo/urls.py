from pathlib import Path

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import FileResponse, HttpResponse
from django.urls import include, path, re_path
from django.views.static import serve

FRONTEND_DIST = Path(settings.BASE_DIR) / 'frontend' / 'dist'


def spa_index(request):
    index_file = FRONTEND_DIST / 'index.html'
    if index_file.exists():
        return FileResponse(index_file.open('rb'), content_type='text/html')
    return HttpResponse(
        '<h1>Top.Nbo Django API is running</h1>'
        '<p>Open the React dev server at <a href="http://localhost:5173">http://localhost:5173</a> '
        'or run <code>npm.cmd run build</code> inside <code>frontend/</code>.</p>',
        content_type='text/html',
    )


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('construction.urls')),
    *static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT),
    re_path(
        r'^(?P<path>(?:assets|nairobi_collapses)/.*|favicon\.svg|icons\.svg)$',
        serve,
        {'document_root': FRONTEND_DIST},
    ),
    re_path(r'^(?!api/|admin/|media/|static/).*$', spa_index),
]
