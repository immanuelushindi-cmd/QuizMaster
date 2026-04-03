from django.db import models
from django.contrib.auth import get_user_model
User = get_user_model()

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    emoji = models.CharField(max_length=10, default='🧠')
    description = models.TextField(blank=True)
    color = models.CharField(max_length=7, default='#F59E0B')
    def __str__(self): return self.name

class Question(models.Model):
    DIFFICULTY = [('easy','Easy'),('medium','Medium'),('hard','Hard')]
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='questions')
    text = models.TextField()
    option_a = models.CharField(max_length=255)
    option_b = models.CharField(max_length=255)
    option_c = models.CharField(max_length=255)
    option_d = models.CharField(max_length=255)
    correct_option = models.CharField(max_length=1, choices=[('a','A'),('b','B'),('c','C'),('d','D')])
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY, default='medium')
    points = models.PositiveIntegerField(default=100)
    explanation = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

class QuizAttempt(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='attempts')
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True)
    score = models.PositiveIntegerField(default=0)
    total_questions = models.PositiveIntegerField()
    correct_answers = models.PositiveIntegerField(default=0)
    time_taken_seconds = models.PositiveIntegerField(default=0)
    completed_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ['-completed_at']

class UserStats(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='quiz_stats')
    total_score = models.PositiveIntegerField(default=0)
    total_attempts = models.PositiveIntegerField(default=0)
    current_streak = models.PositiveIntegerField(default=0)
    best_streak = models.PositiveIntegerField(default=0)
    last_played = models.DateField(null=True, blank=True)
    class Meta: db_table = 'quiz_user_stats'
