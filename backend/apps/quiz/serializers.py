from rest_framework import serializers
from .models import Category, Question, QuizAttempt, UserStats

class CategorySerializer(serializers.ModelSerializer):
    question_count = serializers.SerializerMethodField()
    class Meta:
        model = Category
        fields = ['id','name','emoji','description','color','question_count']
    def get_question_count(self, obj): return obj.questions.count()

class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id','category','text','option_a','option_b','option_c','option_d','difficulty','points']
        # Note: correct_option excluded from list — only revealed on submit

class AttemptSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    pct_correct = serializers.SerializerMethodField()
    class Meta:
        model = QuizAttempt
        fields = ['id','category','category_name','score','total_questions','correct_answers','pct_correct','time_taken_seconds','completed_at']
        read_only_fields = ['id','completed_at']
    def get_pct_correct(self, obj):
        if obj.total_questions == 0: return 0
        return round(obj.correct_answers / obj.total_questions * 100, 1)

class UserStatsSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserStats
        fields = ['total_score','total_attempts','current_streak','best_streak','last_played']
