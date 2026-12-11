from django.apps import AppConfig


class ConstructionConfig(AppConfig):
    name = 'construction'

    def ready(self):
        import construction.signals  # noqa: F401
