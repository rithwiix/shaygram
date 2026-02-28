from rest_framework import generics, status, permissions, parsers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from django.db.models import Q

from .models import UserProfile, Post, Comment, Like, Follow
from .serializers import (
    RegisterSerializer,
    UserProfileSerializer,
    UserMiniSerializer,
    PostSerializer,
    PostDetailSerializer,
    CommentSerializer,
)


# ──────────────────────────────────────────────
# Auth
# ──────────────────────────────────────────────

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def me(request):
    """Return the current authenticated user's profile."""
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    serializer = UserProfileSerializer(profile, context={'request': request})
    return Response(serializer.data)


# ──────────────────────────────────────────────
# Profiles
# ──────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticatedOrReadOnly])
def user_profile(request, user_id):
    """Get a user's profile."""
    user = get_object_or_404(User, pk=user_id)
    profile, _ = UserProfile.objects.get_or_create(user=user)
    serializer = UserProfileSerializer(profile, context={'request': request})
    return Response(serializer.data)


@api_view(['PUT'])
@permission_classes([permissions.IsAuthenticated])
def update_profile(request):
    """Update your own profile."""
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    serializer = UserProfileSerializer(profile, data=request.data, partial=True, context={'request': request})
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def toggle_follow(request, user_id):
    """Follow or unfollow a user."""
    target_user = get_object_or_404(User, pk=user_id)
    if target_user == request.user:
        return Response({'detail': 'Cannot follow yourself.'}, status=status.HTTP_400_BAD_REQUEST)

    follow, created = Follow.objects.get_or_create(
        follower=request.user, following=target_user
    )
    if not created:
        follow.delete()
        return Response({'status': 'unfollowed'})
    return Response({'status': 'followed'}, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticatedOrReadOnly])
def user_followers(request, user_id):
    """List a user's followers."""
    user = get_object_or_404(User, pk=user_id)
    follower_ids = Follow.objects.filter(following=user).values_list('follower', flat=True)
    followers = User.objects.filter(id__in=follower_ids)
    serializer = UserMiniSerializer(followers, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticatedOrReadOnly])
def user_following(request, user_id):
    """List users this user is following."""
    user = get_object_or_404(User, pk=user_id)
    following_ids = Follow.objects.filter(follower=user).values_list('following', flat=True)
    following = User.objects.filter(id__in=following_ids)
    serializer = UserMiniSerializer(following, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def search_users(request):
    """Search users by username or name."""
    q = request.query_params.get('q', '').strip()
    if not q:
        return Response([])
    users = User.objects.filter(
        Q(username__icontains=q) | Q(first_name__icontains=q) | Q(last_name__icontains=q)
    )[:20]
    serializer = UserMiniSerializer(users, many=True, context={'request': request})
    return Response(serializer.data)


# ──────────────────────────────────────────────
# Posts
# ──────────────────────────────────────────────

class PostListCreateView(generics.ListCreateAPIView):
    """List feed posts or create a new post."""
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            following_ids = Follow.objects.filter(follower=user).values_list('following', flat=True)
            return Post.objects.filter(
                Q(author__in=following_ids) | Q(author=user)
            ).select_related('author__profile').prefetch_related('likes', 'comments')
        return Post.objects.all().select_related('author__profile')[:50]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PostDetailView(generics.RetrieveDestroyAPIView):
    """Retrieve or delete a post."""
    queryset = Post.objects.all().select_related('author__profile')
    serializer_class = PostDetailSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_destroy(self, instance):
        if instance.author != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only delete your own posts.')
        instance.delete()


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticatedOrReadOnly])
def user_posts(request, user_id):
    """List posts by a specific user."""
    user = get_object_or_404(User, pk=user_id)
    posts = Post.objects.filter(author=user).select_related('author__profile')
    serializer = PostSerializer(posts, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def toggle_like(request, pk):
    """Like or unlike a post."""
    post = get_object_or_404(Post, pk=pk)
    like, created = Like.objects.get_or_create(user=request.user, post=post)
    if not created:
        like.delete()
        return Response({'status': 'unliked', 'likes_count': post.likes_count})
    return Response({'status': 'liked', 'likes_count': post.likes_count}, status=status.HTTP_201_CREATED)


# ──────────────────────────────────────────────
# Comments
# ──────────────────────────────────────────────

class CommentListCreateView(generics.ListCreateAPIView):
    """List or create comments on a post."""
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Comment.objects.filter(
            post_id=self.kwargs['pk']
        ).select_related('author__profile')

    def perform_create(self, serializer):
        post = get_object_or_404(Post, pk=self.kwargs['pk'])
        serializer.save(author=self.request.user, post=post)


# ──────────────────────────────────────────────
# Explore
# ──────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticatedOrReadOnly])
def explore(request):
    """Discover posts — returns latest posts from all users."""
    posts = Post.objects.all().select_related('author__profile').prefetch_related('likes')[:60]
    serializer = PostSerializer(posts, many=True, context={'request': request})
    return Response(serializer.data)


# ──────────────────────────────────────────────
# Suggestions
# ──────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def suggestions(request):
    """Suggest users to follow (users not yet followed)."""
    following_ids = Follow.objects.filter(follower=request.user).values_list('following', flat=True)
    users = User.objects.exclude(
        Q(id__in=following_ids) | Q(id=request.user.id)
    ).select_related('profile')[:10]
    serializer = UserMiniSerializer(users, many=True, context={'request': request})
    return Response(serializer.data)
