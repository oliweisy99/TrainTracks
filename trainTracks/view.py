from django.shortcuts import get_object_or_404, redirect
from django.views.generic import TemplateView

from user.models import UserPreferences


class HomePageView(TemplateView):
    template_name = 'home.html'

    def get(self, request, *args, **kwargs):
        if self.request.user.is_authenticated:
            if not UserPreferences.objects.filter(user=self.request.user).exists():
                UserPreferences.objects.create(user=self.request.user)
            return redirect('agile:board')
        return super().get(request, *args, **kwargs)


