from django.contrib import admin
from django.urls import path
from series import views
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/series/', views.series),
    path('api/series/<uuid:pk>/like/', views.aimer),
    path('api/series/<uuid:pk>/signaler/', views.signaler),
]
