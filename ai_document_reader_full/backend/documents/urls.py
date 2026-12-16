
from django.urls import path

from .views import (
    register_user,
    login_user,
    logout_user,
    document_list,
    document_upload,
    document_detail,
    document_process,
    document_explain,
    document_rewrite,
    document_chat,
)

urlpatterns = [
    # Authentication
    path("auth/register/", register_user, name="register"),
    path("auth/login/", login_user, name="login"),
    path("auth/logout/", logout_user, name="logout"),

    # Documents
    path("documents/", document_list, name="document-list"),
    path("documents/upload/", document_upload, name="document-upload"),
    path("documents/<int:pk>/", document_detail, name="document-detail"),
    path("documents/<int:pk>/process/", document_process, name="document-process"),
    path("documents/<int:pk>/explain/", document_explain, name="document-explain"),
    path("documents/<int:pk>/rewrite/", document_rewrite, name="document-rewrite"),

    # AI Chat
    path("chat/", document_chat, name="document-chat"),
]
