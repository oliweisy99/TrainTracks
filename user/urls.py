from django.urls import path
from . import views
from django.conf import settings
from django.conf.urls.static import static
from django.contrib.auth import views as auth_views

from . import views

app_name = 'user'

urlpatterns = [
    path('signup/', views.MyUserSignUpView.as_view(), name='signup'),
    path('login/', views.MyUserSignInView.as_view(), name='signin'),
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path('getSuggestionToggleValue/', views.getSuggestionToggleValue, name='getSuggestions'),
    path('setSuggestionToggleValue/', views.setSuggestionToggleValue, name='setSuggestions'),
    path('update/<int:pk>/', views.UserUpdateView.as_view(), name='update'),
    path('delete/<int:pk>/', views.DeleteUserView.as_view(), name='delete'),
    path('uploadData/', views.uploadData, name='uploadData'),
]