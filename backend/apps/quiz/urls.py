from django.urls import path
from .views import CategoryList, QuestionList, SubmitAttempt, LeaderboardView, MyStatsView
urlpatterns = [
    path('categories/', CategoryList.as_view()),
    path('questions/', QuestionList.as_view()),
    path('attempts/', SubmitAttempt.as_view()),
    path('leaderboard/', LeaderboardView.as_view()),
    path('stats/', MyStatsView.as_view()),
]
