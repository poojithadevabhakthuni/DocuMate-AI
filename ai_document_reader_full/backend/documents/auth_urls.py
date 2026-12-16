
from django.urls import path
from .auth_views import (
    login,
    logout,
    me,
    register,
    delete_account,
)

urlpatterns = [
    path("register/", register, name="register"),
    path("login/", login, name="login"),
    path("logout/", logout, name="logout"),
    path("me/", me, name="me"),
    path("delete-account/", delete_account, name="delete-account"),
]
