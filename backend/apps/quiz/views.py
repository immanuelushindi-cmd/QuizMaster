from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum
from .models import Category, Question, QuizAttempt, UserStats
from .serializers import CategorySerializer, QuestionSerializer, AttemptSerializer, UserStatsSerializer
import random

class CategoryList(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]

class QuestionList(generics.ListAPIView):
    serializer_class = QuestionSerializer
    permission_classes = [permissions.AllowAny]
    def get_queryset(self):
        qs = Question.objects.all()
        cat = self.request.query_params.get('category')
        diff = self.request.query_params.get('difficulty')
        if cat: qs = qs.filter(category_id=cat)
        if diff: qs = qs.filter(difficulty=diff)
        ids = list(qs.values_list('id', flat=True))
        if len(ids) > 10: ids = random.sample(ids, 10)
        return Question.objects.filter(id__in=ids)

class SubmitAttempt(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def post(self, request):
        s = AttemptSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        attempt = s.save(user=request.user)
        stats, _ = UserStats.objects.get_or_create(user=request.user)
        stats.total_score += attempt.score
        stats.total_attempts += 1
        stats.save()
        return Response(AttemptSerializer(attempt).data, status=201)

class LeaderboardView(APIView):
    permission_classes = [permissions.AllowAny]
    def get(self, request):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        top = UserStats.objects.order_by('-total_score')[:10]
        data = [{'rank':i+1,'name':s.user.full_name,'score':s.total_score,'streak':s.current_streak} for i,s in enumerate(top)]
        return Response(data)

class MyStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request):
        stats, _ = UserStats.objects.get_or_create(user=request.user)
        return Response(UserStatsSerializer(stats).data)
