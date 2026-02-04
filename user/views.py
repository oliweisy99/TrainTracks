from datetime import datetime
from io import BytesIO

import openpyxl
from allauth.account.views import SignupView
from django.contrib.auth.views import LoginView
from django.core.mail import send_mail, EmailMessage
from django.http import JsonResponse, HttpResponse
from django.shortcuts import render, redirect, get_object_or_404
from django.urls import reverse_lazy
from django.views.generic import UpdateView, DeleteView
from django.views.generic.edit import FormMixin
from agile.models import Sprint, Task
from suggestions.models import Suggestion
from user.forms import MyUserCreationForm, MyUserLoginForm, SprintChoiceForm
from user.models import User, UserPreferences


class MyUserSignUpView(SignupView):
    form_class = MyUserCreationForm
    template_name = 'user/signUp.html'
    success_url = reverse_lazy('home')

    def post(self, request, *args, **kwargs):
        form = MyUserCreationForm(request.POST)
        if form.is_valid():
            return super().post(request, *args, **kwargs)
        else:
            return render(request, 'user/signUp.html', {'form': form, 'errors': form.errors})

class MyUserSignInView(LoginView):
    template_name = 'user/signIn.html'



class UserUpdateView(UpdateView):
    model = User
    fields = ['first_name', 'last_name',]
    template_name = 'user/user_update.html'
    success_url = reverse_lazy('home')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        userPref = get_object_or_404(UserPreferences, user=self.request.user)
        sprintForm = SprintChoiceForm(initial={'sprint':userPref.sprintTimeFrame})
        context['sprintForm'] = sprintForm
        return context

    def post(self, request, *args, **kwargs):

        form = SprintChoiceForm(request.POST)

        if form.is_valid():
            sprint = form.cleaned_data['sprint']
            userPref = get_object_or_404(UserPreferences, user=self.request.user)
            userPref.sprintTimeFrame = sprint
            userPref.save()
            updateSprintsAvailable(self.request.user, sprint)

        return super().post(request, *args, **kwargs)

def updateSprintsAvailable(user, sprintTimeFrame):
    # reset all Task Sprint assignments
    # delete all sprints
    # go through every task
    Sprint.objects.all().delete()# remove this delete statement
    # Make sure this doesn't delete Tasks.
    #

    for task in Task.objects.filter(user=user):
        if task.sprint != None:
            # sprintTimeFrame.
            sprint = task.sprint
            # get start date
            # get end date
            # change end date depending on calculation and sprintTime Frame
            # if Sprint.object.filter(startDate_lte=taskDueDate, endDate_gte=taskDueDate, timeFrame=2Weeks).exists()
            # Set this tasks sprint to that ^
            # if it doesn't, you change this task's sprint to be the new TimeFrame one.


            print('do code')
        else:
            print('no')



class DeleteUserView(DeleteView):
    model = User
    success_url = reverse_lazy('home')

def getSuggestionToggleValue(request):
    userobj = get_object_or_404(UserPreferences, user=request.user)
    return JsonResponse({"toggle":userobj.toggleSuggestion})

def setSuggestionToggleValue(request):
    userobj = get_object_or_404(UserPreferences, user=request.user)
    if userobj.toggleSuggestion:
        userobj.toggleSuggestion = False
    else:
        userobj.toggleSuggestion = True
    userobj.save()
    return JsonResponse({})

def uploadData(request):
    # get 5 sprints.

    dateRanges = [
        ('2023-02-06', '2023-02-12'),
        ('2023-02-13', '2023-02-19'),
        ('2023-02-20', '2023-02-26'),
        ('2023-02-27', '2023-03-05'),
        ('2023-03-06', '2023-03-12'),
    ]

    users = User.objects.all()


    workbook = openpyxl.Workbook()
    worksheet = workbook.active

    columnHeaders = ['User', 'Sprint', 'Task Created', 'Tasks Completed', 'Total Points', 'Points Achieved']

    for colNum, header in enumerate(columnHeaders, 1):
        worksheet.cell(row=1, column=colNum).value = header

    row_num = 2

    for user in users:

        for startDate, endDate in dateRanges:

            sprints = Sprint.objects.filter(user=user, startDate=startDate, endDate=endDate)\
                .order_by('startDate')

            if not sprints.exists():
                continue

            for sprint in sprints:
                completedTasks = Task.objects.filter(user=user, sprint=sprint, state__in=['Completed'])
                allTasks = Task.objects.filter(user=user, sprint=sprint,)
                worksheet.cell(row=row_num, column=1).value = user.id  # or any other user identification attribute
                worksheet.cell(row=row_num, column=2).value = startDate + "-" + endDate  # or any other user identification attribute
                worksheet.cell(row=row_num, column=3).value = allTasks.count()
                worksheet.cell(row=row_num, column=4).value = completedTasks.count()
                worksheet.cell(row=row_num, column=5).value = sprint.totalPoints
                worksheet.cell(row=row_num, column=6).value = sprint.achievedPoints
                row_num += 1

            row_num += 1

    suggestionWorkSheet = workbook.create_sheet(title='Suggestions')

    suggestionHeaders = ['Suggestion Estimate', 'estimate After Completed', '', 'Suggestion Estimate', 'estimate After Completed']  # Add more headers as needed

    for col_num, header in enumerate(suggestionHeaders, 1):
        suggestionWorkSheet.cell(row=1, column=col_num).value = header
    dateRanges = [
        '2023-02-06', '2023-02-12',
        '2023-02-13', '2023-02-19',
        '2023-02-20', '2023-02-26',
        '2023-02-27', '2023-03-05',
        '2023-03-06',
    ]
    suggestions = Suggestion.objects.filter(task__sprint__startDate__in=dateRanges)

    suggestionRowNum = 2

    for suggestion in suggestions:
        if suggestion.hasAcceptedPriorityChange == "Yes" or suggestion.hasAcceptedTimeEstimateChange == "Yes" or suggestion.hasAcceptedTimeOfDayChange == "Yes":


            suggestionWorkSheet.cell(row=suggestionRowNum, column=4).value = suggestion.estimate
            suggestionWorkSheet.cell(row=suggestionRowNum,
                               column=5).value = suggestion.task.estimate
        else:
            suggestionWorkSheet.cell(row=suggestionRowNum, column=1).value = suggestion.estimate
            suggestionWorkSheet.cell(row=suggestionRowNum,
                                   column=2).value = suggestion.task.estimate
        suggestionRowNum += 1

    buffer = BytesIO()
    workbook.save(buffer)
    buffer.seek(0)

    email = EmailMessage(
        subject='Sprint Data Report',
        body='Please find the attached Sprint Data Report.',
        from_email='traintrackstech@gmail.com',
        to=['traintrackstech@gmail.com'],
    )

    email.attach('sprintData.xlsx', buffer.getvalue(),
                 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

    email.send()

    buffer.close()

    return HttpResponse('sent!')