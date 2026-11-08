from django.db.models.signals import post_save
from django.contrib.auth.models import User
from django.dispatch import receiver
from .models import UserProfile, DailyGoal

@receiver(post_save, sender=User)
def create_user_profile_and_goals(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)
        DailyGoal.objects.create(user=instance)

@receiver(post_save, sender=User)
def save_user_profile_and_goals(sender, instance, **kwargs):
    if hasattr(instance, 'profile'):
        instance.profile.save()
    if hasattr(instance, 'daily_goal'):
        instance.daily_goal.save()
