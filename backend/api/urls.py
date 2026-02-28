from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', views.me, name='me'),

    # Profile
    path('users/profile/', views.update_profile, name='update_profile'),
    path('users/<int:user_id>/', views.user_profile, name='user_profile'),
    path('users/<int:user_id>/posts/', views.user_posts, name='user_posts'),
    path('users/<int:user_id>/follow/', views.toggle_follow, name='toggle_follow'),
    path('users/<int:user_id>/followers/', views.user_followers, name='user_followers'),
    path('users/<int:user_id>/following/', views.user_following, name='user_following'),
    path('users/search/', views.search_users, name='search_users'),
    path('users/suggestions/', views.suggestions, name='suggestions'),

    # Posts
    path('posts/', views.PostListCreateView.as_view(), name='post_list_create'),
    path('posts/<int:pk>/', views.PostDetailView.as_view(), name='post_detail'),
    path('posts/<int:pk>/like/', views.toggle_like, name='toggle_like'),
    path('posts/<int:pk>/comments/', views.CommentListCreateView.as_view(), name='comment_list_create'),

    # Explore
    path('explore/', views.explore, name='explore'),
]
