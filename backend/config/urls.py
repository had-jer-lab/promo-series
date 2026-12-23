from django.contrib import admin
from django.urls import path
from series import views, extras
urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/series/', views.series),
    path('api/series/publier/', extras.publier),
    path('api/games/', extras.game_submissions),
    path('api/series/<uuid:pk>/extras/', extras.extras),
    path('api/series/<uuid:pk>/like/', views.aimer),
    path('api/series/<uuid:pk>/signaler/', views.signaler),
]
