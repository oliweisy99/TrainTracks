import random

from django.db.models import Q
from django.http import JsonResponse
from django.shortcuts import render, redirect, get_object_or_404
from django.urls import reverse, reverse_lazy
from django.views.generic import ListView, TemplateView, UpdateView, DeleteView
from datetime import timedelta
import datetime
from agile.forms import TaskCreationForm, EpicCreationForm
from agile.models import Task, Comments, Epic, Sprint, CheckList
from suggestions.models import Suggestion
from user.models import User, UserPreferences
import json


def setTaskSprint(request, taskId, sprintId):
    task = get_object_or_404(Task, id=taskId)
    if sprintId != 'null':
        sprint = get_object_or_404(Sprint, id=sprintId)
        task.sprint = sprint
        if (task.dueDate == None):
            task.dueDate = task.sprint.endDate
        task.save()
    else:
        task.sprint = None
        task.save()
    return JsonResponse({"checkList": getSprintTasks(request.user)})


def sprintGeneration(user, startDate):
    day = startDate
    count = 0
    while count < 100:
        currentSprintStart = day - timedelta(days=day.weekday())
        currentSprintEnd = day + timedelta(days=-day.weekday() - 1, weeks=1)
        currentSprint = Sprint.objects.filter(user=user, startDate=currentSprintStart, endDate=currentSprintEnd)

        if not currentSprint.exists():
            Sprint.objects.create(user=user, startDate=currentSprintStart, endDate=currentSprintEnd)
        day = currentSprintEnd
        day += timedelta(days=1)
        count += 1


def getSprintTasks(user):
    user = User.objects.get(id=user.id)
    myList = {"task": [], "sprint": []}
    tasks = Task.objects.filter(user=user)

    for task in tasks:
        if task.sprint != None:
            myList['task'].append(task.id)
            myList['sprint'].append(task.sprint.id)
    return myList


def calculateBlockSize(task):
    blockSizeCss = ""
    if (task.state == "Complete"):
        if (task.blockSize == "Very Small"):
            blockSizeCss = "verySmall"
        if (task.blockSize == "Small"):
            blockSizeCss = "smallB"
        if (task.blockSize == "Medium"):
            blockSizeCss = "medium"
        if (task.blockSize == "Big"):
            blockSizeCss = "big"
        if (task.blockSize == "Very Big"):
            blockSizeCss = "veryBig"
        if (task.blockSize == "Ginormous"):
            blockSizeCss = "ginormous"
    else:

        pointWeighting = 0
        timeEstimate = 0
        if task.timeEstimate in ['Up to 1 hour', 'Up to 3 hours', 'Up to half a day', 'Up to a day']:
            timeEstimate = 1
        if task.timeEstimate == "Up to 2 days":
            timeEstimate = 2
        if task.timeEstimate == "Up to a week":
            timeEstimate = 7

        dueDate = task.dueDate

        if (dueDate == None):
            if (task.sprint != None):
                dueDate = task.sprint.endDate

        if (dueDate != None):
            if (task.sprint != None):
                if dueDate < task.sprint.startDate:
                    dueDate = task.sprint.endDate
                timeLeft = dueDate - datetime.datetime.today().date()
                if timeLeft.days > timeEstimate:
                    pointWeighting += 0
                if timeLeft.days == timeEstimate:
                    pointWeighting += 2
                if timeLeft.days < timeEstimate:
                    pointWeighting += 4

        priority = task.priority

        timeOfDay = task.timeOfDay

        currentTime = datetime.datetime.now().time()
        morning = datetime.time(11, 59, 0)
        afternoon = datetime.time(16, 59, 0)
        evening = datetime.time(20, 59, 0)

        if task.timeEstimate == "Up to 1 hour":
            pointWeighting += 2
        if task.timeEstimate == "Up to 3 hours":
            pointWeighting += 1

        if (priority == "Low"):
            pointWeighting += 0
        if (priority == "Medium"):
            pointWeighting += 1
        if (priority == "High"):
            pointWeighting += 2
        if (priority == "Critical"):
            pointWeighting += 3

        if (timeOfDay == "Morning"):
            if currentTime < morning:
                pointWeighting += 2
        if (timeOfDay == "Afternoon"):
            if currentTime < afternoon and currentTime > morning:
                pointWeighting += 2
        if (timeOfDay == "Evening"):
            if currentTime < evening and currentTime > afternoon:
                pointWeighting += 2

        if pointWeighting == 0:
            blockSizeCss = "verySmall"
            task.blockSize = 'Very Small'
        if pointWeighting == 1:
            blockSizeCss = "smallB"
            task.blockSize = 'Small'
        if pointWeighting == 2:
            blockSizeCss = "medium"
            task.blockSize = 'Medium'
        if pointWeighting == 3:
            blockSizeCss = "big"
            task.blockSize = 'Big'
        if pointWeighting > 3 and pointWeighting < 8:
            blockSizeCss = "veryBig"
            task.blockSize = 'Very Big'
        if pointWeighting >= 8:
            blockSizeCss = "ginormous"
            task.blockSize = 'Ginormous'

        task.save()
    return blockSizeCss


def getTasks(user, sprintCheck):
    user = User.objects.get(id=user.id)

    verySmallList = []
    smallList = []
    mediumList = []
    bigList = []
    veryBigList = []
    ginormousList = []
    tasks = Task.objects.filter(user=user)
    htmlList = []

    for task in tasks:
        shadow = "shadow-sm"
        draggable = "draggable"
        draggableBool = "true"
        blockSizeCss = ""
        point = ""
        stateStyle = ""
        colorOne = ""
        colorTwo = ""

        title = "<h3 style='font-weight:300;' class='text-start'>"
        if task.epic:
            title += f"<strong style='font-size:1.1em;font-weight:600;'>{task.epic.title}</strong><br>"
        if task.dueDate:
            title += task.title + '</h3>'
            # + f'<h6 class="text-start" style="margin-bottom: 10px;">{task.dueDate}</h6>'

        else:
            title += task.title + '</h3>'

        blockSizeCss = calculateBlockSize(task)

        storyTypeStyle = ""
        if task.storyType == None or task.storyType == "null":
            storyTypeStyle = "background:rgb(255,236,185);"
            colorOne = "rgb(255,236,185)"
            colorTwo = "rgb(255,236,185, 0.5)"
        if task.storyType == "Task":
            storyTypeStyle = "background:rgb(255,255,185);"
            colorOne = "rgb(212,255,185)"
            colorTwo = "rgb(212,255,185, 0.5)"
        if task.storyType == "Feature":
            storyTypeStyle = "background:rgb(185,255,255);"
            colorOne = "rgb(185,255,255)"
            colorTwo = "rgb(185,255,255, 0.5)"
        if task.storyType == "Bug":
            storyTypeStyle = "background:rgb(255,185,185);"
            colorOne = "rgb(255,189,185)"
            colorTwo = "rgb(255,189,185, 0.5)"
        if task.storyType == "Chore":
            storyTypeStyle = "background:rgb(255,185,255);"
            colorOne = "rgb(216,185,255)"
            colorTwo = "rgb(216,185,255, 0.5)"
        if task.storyType == "Activity":
            storyTypeStyle = "background:rgb(185,185,255);"
            colorOne = "rgb(185,205,255)"
            colorTwo = "rgb(185,205,255, 0.5)"

        if task.state == "To Do":
            stateStyle = "text-decoration:underline;"
        if task.state == "In Progress":
            stateStyle = "font-style:italic;"
        if task.state == "To Review":
            stateStyle = "font-style:italic;font-weight:bold;"
        if task.state == "Complete":
            stateStyle = "text-decoration:line-through;text-decoration-thickness:3px;"
            shadow = "NoShadow"
            point = "cursor:pointer;"
            draggableBool = "false"
            # storyTypeStyle = f"background: repeating-linear-gradient(45deg, {colorOne}, {colorOne} 10px, {colorTwo} 10px, {colorTwo} 20px);"

        # taskRepeatability(user, task)

        stateButton = ""
        priorityButton = ""
        storyButton = ""
        timeButton = ""
        taskStarted = ""

        if task.state != None:
            if task.state == 'null' or task.state == "null":
                pass
            else:
                stateButton = f'<input onclick="changeTaskState({task.id})" id="{task.id}state" type="button" name="state" value="{task.state}" class="btn btn-sm btn-outline-dark" style="margin-right: 5px;margin-bottom:5px">'
        if task.priority != None:
            if task.priority == 'null' or task.priority == "null":
                pass
            else:
                priorityButton = f'<input onclick="changeTaskPriority({task.id})" id="{task.id}priority" type="button" name="priority" value="{task.priority}" class="btn btn-sm btn-outline-dark" style="margin-right: 5px; margin-bottom:5px">'
        if task.storyType != None:
            if task.storyType == 'null' or task.storyType == "null":
                pass
            else:
                storyButton = f'<input onclick="changeTaskType({task.id})" id="{task.id}type" type="button" name="type" value="{task.storyType}" class="btn btn-sm btn-outline-dark"style="margin-right: 5px;margin-bottom:5px">'
        if task.timeEstimate != None:
            if task.timeEstimate == "null" or task.timeEstimate == 'null':
                pass
            else:
                timeButton = f'<input onclick="changeTaskTimeEstimate({task.id})" id="{task.id}time" type="button" name="time" value="{task.timeEstimate}" class="btn btn-sm btn-outline-dark" style="margin-bottom:5px">'

        checkListData = ''
        if CheckList.objects.filter(task=task).exists():
            checkListTasks = CheckList.objects.filter(task=task)
            howManyCheckListTasks = checkListTasks.count()
            count = 0
            for checkListTask in checkListTasks:
                if checkListTask.checked:
                    count += 1
            checkListData += f'<h6 id="checkListTitle{task.id}" class="text-start" style="margin-bottom: 10px;">Check List: {count}/{howManyCheckListTasks}</h6>'

        if task.started != None and task.completed == None and task.state == "In Progress":
            timeElapsed = datetime.datetime.now().replace(tzinfo=None) - task.started.replace(tzinfo=None)
            taskStarted = f'<h6  class="text-start" style="margin-bottom: 10px;">' \
                          f'<button style="padding:5px;" class="btn"><i onclick="getTimerValue({task.id})" class="fa fa-refresh"></i></button> ' \
                          f'<span id="timeElapsed{task.id}">Time Elapsed: '
            timeElapsedDays = (timeElapsed.days)
            timeElapsedHours = (timeElapsed.seconds // 3600)
            timeElapsedMinutes = ((timeElapsed.seconds // 60) % 60)

            if timeElapsedDays != 0:
                if timeElapsedDays == 1:
                    taskStarted += f"{timeElapsedDays} day"
                else:
                    taskStarted += f"{timeElapsedDays} days"
            if timeElapsedHours != 0:
                if timeElapsedHours == 1:
                    taskStarted += f" {timeElapsedHours} hour"
                else:
                    taskStarted += f" {timeElapsedHours} hours"

            if timeElapsedMinutes == 1:
                taskStarted += f" {timeElapsedMinutes} min"
            else:
                taskStarted += f" {timeElapsedMinutes} mins"
            taskStarted += "</span></h6>"

            # taskStarted = f'<h6 class="text-start" style="margin-bottom: 10px;">{timeElapsed}</h6>'
        print(taskStarted)
        if sprintCheck:
            if task.sprint != None:
                html = f'<div id={task.id} onclick=getTaskById({task.id}) class="item {draggable} {shadow}" draggable="{draggableBool}" title="{task.title}"' \
                       + f'date={task.dueDate} style="border-radius: 0px;{storyTypeStyle}{point}">' \
                       + f'<div class="content title flex-column d-flex justify-content-center align-items-center {blockSizeCss}">' \
                       + f'<div style=" width: 100%; text-overflow: ellipsis;{stateStyle} " id="instantChangesDiv{task.id}">' \
                       + f'{title}' \
                       + f'{stateButton}' \
                       + f'{priorityButton}' \
                       + f'{storyButton}' \
                       + f'{timeButton}' \
                       + f'{taskStarted}' \
                       + f'{checkListData}' \
                       + '</div>' \
                       + '</div>' \
                       + '</div>'

                htmlList.append(html)
                # html = f'<div id="{task.id}" class="{shadow} {blockSizeCss} blockStyle {draggable}" draggable="{draggableBool}"' \
                #        + f' title="{task.title}" date={task.dueDate} style="vertical-align:top;{storyTypeStyle}{epicStyle}{point}">' \
                #        + f'<div class="taskText d-flex justify-content-center" onclick=getTaskById({task.id}) style="height: 100%; padding: 15px;">' \
                #        + '<h6 class="taskText d-flex text-center flex-column justify-content-center align-items-center align-content-center justify-content-lg-center" ' \
                #          f'style={stateStyle}>{title}</h6></div></div>'

        else:
            if task.sprint == None:
                html = f'<div id={task.id} onclick=getTaskById({task.id}) class="item {draggable} {shadow}" draggable="{draggableBool}" title="{task.title}"' \
                       f'date={task.dueDate} style="border-radius: 0px;background-color: #B9CDFF;{storyTypeStyle}{point}">' \
                       f'<div class="content title flex-column d-flex justify-content-center align-items-center {blockSizeCss}">' \
                       f'<div style=" width: 100%; text-overflow: ellipsis;{stateStyle} " id="instantChangesDiv{task.id}">' \
                       f'{title}' \
                       + f'{stateButton}' \
                       + f'{priorityButton}' \
                       + f'{storyButton}' \
                       + f'{timeButton}' \
                       + f'{taskStarted}' \
                       + f'{checkListData}' \
                         '</div>' \
                         '</div>' \
                         '</div>'
                htmlList.append(html)
    return htmlList


def moveIncompleteTasks(request, sprintId):
    sprint = get_object_or_404(Sprint, id=sprintId)
    tasks = Task.objects.filter(~Q(state="Complete"), user=request.user, sprint__endDate__lt=sprint.startDate)

    for task in tasks:
        task.sprint = None
        task.save()
    print(tasks)
    return JsonResponse({"tasks": list(tasks.values())})


def getCheckListValue(request, pk):
    checkListData = ''
    if CheckList.objects.filter(task_id=pk).exists():
        checkListTasks = CheckList.objects.filter(task_id=pk)
        howManyCheckListTasks = checkListTasks.count()
        count = 0
        for checkListTask in checkListTasks:
            if checkListTask.checked:
                count += 1
        checkListData += f'Check List: {count}/{howManyCheckListTasks}'
    return JsonResponse({"checkListData": checkListData})


def getTimerValue(request, pk):
    task = get_object_or_404(Task, id=pk)
    if task.started == None:
        task.started = datetime.datetime.now().replace(tzinfo=None)
        task.save()
    timeElapsed = datetime.datetime.now().replace(tzinfo=None) - task.started.replace(tzinfo=None)
    taskStarted = 'Time Elapsed: '
    timeElapsedDays = (timeElapsed.days)
    timeElapsedHours = (timeElapsed.seconds // 3600)
    timeElapsedMinutes = ((timeElapsed.seconds // 60) % 60)

    if timeElapsedDays != 0:
        if timeElapsedDays == 1:
            taskStarted += f"{timeElapsedDays} day"
        else:
            taskStarted += f"{timeElapsedDays} days"
    if timeElapsedHours != 0:
        if timeElapsedHours == 1:
            taskStarted += f" {timeElapsedHours} hour"
        else:
            taskStarted += f" {timeElapsedHours} hours"

    if timeElapsedMinutes == 1:
        taskStarted += f" {timeElapsedMinutes} min"
    else:
        taskStarted += f" {timeElapsedMinutes} mins"

    return JsonResponse({"newTimerValue": taskStarted})


def addCheckListTask(request):
    taskId = request.POST['taskId']
    text = request.POST['text']
    checkListItem = CheckList.objects.create(user=request.user, task_id=taskId, item=text)
    return JsonResponse({"checkListItemId": checkListItem.id})


def deleteCheckListTask(request):
    checkListTaskId = request.POST['checkListTaskId']
    CheckList.objects.get(id=checkListTaskId).delete()
    return JsonResponse({})


def tickCheckListTask(request):
    checkListTaskId = request.POST['checkListTaskId']
    item = get_object_or_404(CheckList, id=checkListTaskId)
    if item.checked:
        item.checked = False
    else:
        item.checked = True
    item.save()

    return JsonResponse({})


def getCheckListTasks(request, pk):
    checkedTasks = CheckList.objects.filter(task_id=pk)
    return JsonResponse({"checkList": list(checkedTasks.values())})


def taskRepeatability(user, task):
    count = 0
    # while count < 100:
    #     currentSprintStart = day - timedelta(days=day.weekday())
    #     currentSprintEnd = day + timedelta(days=-day.weekday() - 1, weeks=1)
    #     currentSprint = Sprint.objects.filter(user=user, startDate=currentSprintStart, endDate=currentSprintEnd)
    #
    #     if not currentSprint.exists():
    #         Sprint.objects.create(user=user, startDate=currentSprintStart, endDate=currentSprintEnd)
    #     day = currentSprintEnd
    #     day += timedelta(days=1)
    #     count += 1

    if task.repeatable == "Daily":
        # do we create one for each sprint?
        # create one for each sprint.
        # have checks as to whether it's been completed on a daily basis though
        # if it's been completed, check whether or not the completed date is yesterday
        # if it was yesterday, and not today, then uncomplete it, so that you know to focus on it today!
        # add the points of it being completed though to the story, as if it were completed each day.
        # as if it was there 5 times!
        print('d')
    if task.repeatable == "Weekly":
        # for duplication: https://stackoverflow.com/questions/4733609/how-do-i-clone-a-django-model-instance-object-and-save-it-to-the-database
        # move into each sprint
        # create a task for each sprint.
        print('w')
    if task.repeatable == "Bi-weekly":
        # move into each sprint
        # create a task in each sprint for each month, with the same attributes

        print('bw')
    if task.repeatable == "Monthly":
        # move into each sprint
        print('m')
    if task.repeatable == "Yearly":
        # move into each sprint
        print('y')


def getSprintData(request):
    allSprints = Sprint.objects.filter(user=request.user)
    currentSprint = Sprint.objects.filter(user=request.user,
                                          startDate__gte=datetime.datetime.today() - timedelta(
                                              days=datetime.datetime.today().weekday()))

    currentSprintTitle = str(currentSprint[0])

    return JsonResponse({"allSprints": list(allSprints.values()), "currentSprint": list(currentSprint.values())[0],
                         "checkList": getSprintTasks(request.user), "currentSprintTitle": currentSprintTitle})


def getCurrentSprintTitle(request, sprintId):
    currentSprint = Sprint.objects.get(id=sprintId)

    currentSprintTitle = str(currentSprint)
    return JsonResponse({"currentSprintTitle": currentSprintTitle})


def BackLogPageView(request):
    addTaskForm = TaskCreationForm(user=request.user)
    addEpicForm = EpicCreationForm()

    if not Sprint.objects.filter(user=request.user).exists():
        sprintGeneration(request.user, datetime.datetime.now())

    if not request.user.is_authenticated:
        return redirect('home')

    thisUser = User.objects.get(id=request.user.id)
    allTasks = Task.objects.filter(user=thisUser)
    allSprints = Sprint.objects.filter(user=thisUser)
    allEpics = Epic.objects.filter(user=thisUser)
    allNonEpicTasks = Task.objects.filter(~Q(state="Complete"), user=thisUser, epic=None, )
    openModalHtml = None
    if not Task.objects.filter(user=request.user).exists():
        openModalHtml = "<script>$(document).ready(function(){$('#help').modal('show');});</script>"

    if "AddTask" in request.POST:
        addTaskForm = TaskCreationForm(request.POST, user=request.user)
        if addTaskForm.is_valid():

            form = addTaskForm.save(commit=False)
            print(form.sprint)
            form.user = thisUser
            if (form.dueDate == None):
                if (form.sprint != None):
                    form.dueDate = form.sprint.endDate
            if (form.dueDate != None):
                taskDueDate = form.dueDate
                startDate = datetime.datetime.today()
                if not Sprint.objects.filter(user=thisUser, startDate__lte=taskDueDate,
                                             endDate__gte=taskDueDate).exists():
                    sprintGeneration(thisUser, startDate)
            print(form.sprint)
            form.created = datetime.datetime.now()
            priority = request.POST.get('priorityOption', False)
            timeEstimate = request.POST.get('timeEstimateOptions', False)
            storyType = request.POST.get('storyTypeOptions', False)
            timeOfDay = request.POST.get('timeOfDayOption', False)

            if priority:
                form.priority = priority

            if timeEstimate:
                form.timeEstimate = timeEstimate

            if storyType:
                form.storyType = storyType

            if timeOfDay:
                form.timeOfDay = timeOfDay
            # create a storyAdjustment
            print(form)
            print(form.sprint)
            form.save()
            return redirect('agile:board')
        else:
            print('error?')
            print(addTaskForm.errors)
            openModalHtml = "<script>$(document).ready(function(){$('#Add-Task').modal('show');});</script>"
            return render(request, 'agile/board.html', {'addTaskForm': addTaskForm, 'addEpicForm': addEpicForm,
                                                        'openModalHtml': openModalHtml, 'allTasks': allTasks,
                                                        'allSprints': allSprints})

    if "AddEpic" in request.POST:
        addEpicForm = EpicCreationForm(request.POST)
        if addEpicForm.is_valid():

            form = addEpicForm.save(commit=False)
            form.user = thisUser
            # color = request.POST['colour']
            # form.colour = color

            form.save()

            for task in allNonEpicTasks:
                try:
                    epicTask = request.POST[f'epicTasksToAdd{task.id}']
                    if epicTask:
                        task = get_object_or_404(Task, id=epicTask)
                        epic = get_object_or_404(Epic, id=form.id)

                        task.epic = epic
                        task.save()

                except:
                    pass

            # adjust sprints - sprint check and necessary generation
            return redirect('agile:board')
        else:
            # openModalHtml = "<script>$(document).ready(function(){$('#Add-Epic').modal('show');});</script>"
            htmlTasks = getTasks(thisUser, False)
            sprintHTMLTasks = getTasks(thisUser, True)
            return render(request, 'agile/board.html',
                          {'addTaskForm': addTaskForm, 'addEpicForm': addEpicForm, 'allTasks': allTasks,
                           'htmlTasks': htmlTasks, 'sprintHTMLTasks': sprintHTMLTasks,
                           "allNonEpicTasks": allNonEpicTasks,
                           "allEpics": allEpics, "ErrorMessage": "Error. Couldn't Create epic.",
                           'allSprints': allSprints, 'openModalHtml': openModalHtml})

    htmlTasks = getTasks(thisUser, False)
    sprintHTMLTasks = getTasks(thisUser, True)

    return render(request, 'agile/board.html',
                  {'addTaskForm': addTaskForm, 'addEpicForm': addEpicForm, 'allTasks': allTasks,
                   'htmlTasks': htmlTasks, 'sprintHTMLTasks': sprintHTMLTasks, "allNonEpicTasks": allNonEpicTasks,
                   "allEpics": allEpics, 'allSprints': allSprints, 'openModalHtml': openModalHtml})


def getTaskById(request, pk):
    task = Task.objects.filter(id=pk)
    task.get().title = "new title"
    sprintMsg = "undefined"
    isCompleted = False
    epics = Epic.objects.filter(user=request.user)

    if task.get().sprint:
        sprintMsg = task.get().sprint.startDate.strftime(
            "%a %b %d, %Y") + " to<br>" + task.get().sprint.endDate.strftime("%a %b %d, %Y")
    if task.get().epic:
        return JsonResponse({"task": list(task.values()), "epic": task.get().epic.title, "sprint": sprintMsg,
                             "epics": list(epics.values())})
    else:
        return JsonResponse(
            {"task": list(task.values()), "epic": "", "sprint": sprintMsg, "epics": list(epics.values())})


def addTaskComment(request):
    taskId = request.POST['taskId']
    comment = request.POST['comment']
    obj = Comments.objects.create(user=request.user, task_id=taskId, message=comment)
    return JsonResponse({'commentId': obj.id})


def getTaskComments(request, pk):
    task = get_object_or_404(Task, id=pk)
    comments = Comments.objects.filter(task=task)
    return JsonResponse({"comments": list(comments.values())})


class UpdateTaskView(UpdateView):
    model = Task
    form_class = TaskCreationForm
    template_name = 'agile/updateTask.html'

    def get_form_kwargs(self):
        kwargs = super().get_form_kwargs()
        kwargs['user'] = self.request.user
        return kwargs

    def get_success_url(self):
        return reverse("agile:board")

    def form_valid(self, form):
        form = form.save(commit=False)
        form.user = self.request.user
        form.save()
        return super().form_valid(form)

    def post(self, request, *args, **kwargs):
        thisUser = User.objects.get(email=request.user)
        # task = get_object_or_404(Task, id=self.kwargs.get('pk'))
        taskForm = TaskCreationForm(request.POST, user=request.user)

        if taskForm.is_valid():
            form = taskForm.save(commit=False)
            form.user = thisUser
            if (form.dueDate == None):
                form.dueDate = form.sprint.endDate
            task = get_object_or_404(Task, id=self.kwargs.get('pk'))
            if (task.state != form.state):
                checkUpdateValue(form.state, task.id)
            taskDueDate = form.dueDate
            startDate = datetime.datetime.today()
            if not Sprint.objects.filter(user=thisUser, startDate__lte=taskDueDate, endDate__gte=taskDueDate).exists():
                sprintGeneration(thisUser, startDate)

        return super(UpdateTaskView, self).post(request, *args, **kwargs)


class DeleteTaskView(DeleteView):
    model = Task
    success_url = reverse_lazy('agile:board')


class UpdateEpicView(UpdateView):
    model = Epic
    form_class = EpicCreationForm
    template_name = 'agile/updateEpic.html'

    def post(self, request, *args, **kwargs):
        thisUser = User.objects.get(email=request.user)
        epicForm = EpicCreationForm()
        if epicForm.is_valid():
            form = epicForm.save(commit=False)
            form.user = thisUser
            color = request.POST['colour']
            form.colour = color

            form.save()

        return super(UpdateEpicView, self).post(request, *args, **kwargs)


class DeleteEpicView(DeleteView):
    model = Epic
    success_url = reverse_lazy('agile:board')

    def get_context_data(self, **kwargs):
        epic = get_object_or_404(Epic, pk=self.kwargs.get('pk'))
        context = super(DeleteEpicView, self).get_context_data(**kwargs)
        context['allTasks'] = Task.objects.filter(user=self.request.user, epic=epic)
        return context


def deleteComment(request):
    commentID = request.POST['cid']
    Comments.objects.get(id=commentID).delete()
    return JsonResponse({})


def updateComment(request):
    commentID = request.POST['cid']
    comment = request.POST['comment']
    updateComment = Comments.objects.get(id=commentID)
    updateComment.message = comment
    updateComment.save()

    return JsonResponse({"updatedCommentMessage": updateComment.message})


def setTaskTOD(request):
    taskId = request.POST['taskId']
    newTod = request.POST['tod']
    task = Task.objects.get(id=taskId)
    oldBlockSize = calculateBlockSize(task)
    task.timeOfDay = newTod
    task.save()
    newBlockSize = calculateBlockSize(task)
    return JsonResponse({"tod": newTod, "newBlockSize": newBlockSize, "oldBlockSize": oldBlockSize})


def setTaskState(request):
    taskId = request.POST['taskId']
    newState = request.POST['state']
    task = Task.objects.get(id=taskId)
    task.state = newState
    task.save()
    return JsonResponse({"state": newState})


def setTaskStory(request):
    taskId = request.POST['taskId']
    newStory = request.POST['story']
    task = Task.objects.get(id=taskId)
    task.storyType = newStory
    task.save()
    return JsonResponse({"story": newStory})


def setTaskPriority(request):
    taskId = request.POST['taskId']
    newPriority = request.POST['priority']
    task = Task.objects.get(id=taskId)
    oldBlockSize = calculateBlockSize(task)
    task.priority = newPriority
    task.save()
    newBlockSize = calculateBlockSize(task)

    return JsonResponse({"newBlockSize": newBlockSize, "oldBlockSize": oldBlockSize})


def setTaskDueDate(request):
    taskId = request.POST['taskId']
    date = request.POST['date']
    task = Task.objects.get(id=taskId)
    oldBlockSize = calculateBlockSize(task)
    task.dueDate = date
    task.save()
    newBlockSize = calculateBlockSize(task)

    return JsonResponse({"newBlockSize": newBlockSize, "oldBlockSize": oldBlockSize})


def setTaskSprintAsync(request):
    taskId = request.POST['taskId']
    sprint = request.POST['sprint']
    task = Task.objects.get(id=taskId)
    sprintId = Sprint.objects.get(id=sprint)
    task.sprint = sprintId
    task.save()
    return JsonResponse({})


def setTaskDesc(request):
    taskId = request.POST['taskId']
    desc = request.POST['desc']
    task = Task.objects.get(id=taskId)
    task.description = desc
    task.save()
    return JsonResponse({})


def setTaskTimeEstimate(request):
    taskId = request.POST['taskId']
    timeEstimate = request.POST['timeEstimate']
    task = Task.objects.get(id=taskId)
    oldBlockSize = calculateBlockSize(task)
    task.timeEstimate = timeEstimate
    task.save()
    newBlockSize = calculateBlockSize(task)
    return JsonResponse({"newBlockSize": newBlockSize, "oldBlockSize": oldBlockSize})


def setTaskRepeatable(request):
    taskId = request.POST['taskId']
    repeatableParam = request.POST['repeatable']
    task = Task.objects.get(id=taskId)
    task.repeatable = repeatableParam
    task.save()
    return JsonResponse({})


def setTaskEpic(request):
    taskId = request.POST['taskId']
    task = Task.objects.get(id=taskId)

    epic = request.POST['epic']
    getEpic = "null"
    if epic == "null":
        task.epic = None
    else:
        getEpic = get_object_or_404(Epic, user=request.user, title=epic)

        task.epic = getEpic
    task.save()
    if getEpic == "null":
        return JsonResponse({"epicTitle": ''})
    else:
        return JsonResponse({"epicTitle": getEpic.title})


def TaskBoardPage(request):
    return render(request, "agile/taskboard.html")


def calculateNonSprintPoints(request):
    stories = Task.objects.filter(user=request.user, sprint__isnull=True)
    pointCount = 0

    for task in stories:

        if task.timeEstimate == "Up to 1 hour":
            pointCount += 1
        if task.timeEstimate == "Up to 3 hours":
            pointCount += 3
        if task.timeEstimate == 'Up to half a day':
            pointCount += 5
        if task.timeEstimate == 'Up to a day':
            pointCount += 8
        if task.timeEstimate == "Up to 2 days":
            pointCount += 21
        if task.timeEstimate == "Up to a week":
            pointCount += 89

    return JsonResponse({"pointCount": pointCount, })


def calculateSprintPoints(request, sprintId):
    sprintObj = get_object_or_404(Sprint, id=sprintId)
    stories = Task.objects.filter(user=request.user, sprint=sprintObj)
    pointCount = 0
    achievedPoints = 0
    for task in stories:

        if task.timeEstimate == "Up to 1 hour":
            pointCount += 1
        if task.timeEstimate == "Up to 3 hours":
            pointCount += 3
        if task.timeEstimate == 'Up to half a day':
            pointCount += 5
        if task.timeEstimate == 'Up to a day':
            pointCount += 8
        if task.timeEstimate == "Up to 2 days":
            pointCount += 21
        if task.timeEstimate == "Up to a week":
            pointCount += 89

        if task.state == "Complete":
            if task.timeEstimate == "Up to 1 hour":
                achievedPoints += 1
            if task.timeEstimate == "Up to 3 hours":
                achievedPoints += 3
            if task.timeEstimate == 'Up to half a day':
                achievedPoints += 5
            if task.timeEstimate == 'Up to a day':
                achievedPoints += 8
            if task.timeEstimate == "Up to 2 days":
                achievedPoints += 21
            if task.timeEstimate == "Up to a week":
                achievedPoints += 89

    sprintObj.totalPoints = pointCount
    sprintObj.achievedPoints = achievedPoints
    sprintObj.save()
    return JsonResponse({"pointCount": pointCount, "achievedPoints": achievedPoints})


def checkUpdateValue(value, id):
    if (value == "To Do"):
        json = setStoryReset("request", id)
    if (value == "In Progress"):
        json = setStoryStarted("request", id)
    if (value == "In Review"):
        setStoryReview(id)
    if (value == "Complete"):
        json = setStoryComplete("request", id)


def setStoryReview(pk):
    task = get_object_or_404(Task, id=pk)
    task.completed = None
    task.estimate = None
    task.save()


def setStoryReset(request, pk):
    task = get_object_or_404(Task, id=pk)
    task.started = None
    task.completed = None
    task.estimate = None
    task.timeOfDayStarted = None
    task.save()
    return JsonResponse({})


def setStoryStarted(request, pk):
    task = get_object_or_404(Task, id=pk)
    task.started = datetime.datetime.now()

    task.completed = None
    task.estimate = None

    currentTime = datetime.datetime.now().time()
    morning = datetime.time(11, 59, 0)
    afternoon = datetime.time(16, 59, 0)
    evening = datetime.time(20, 59, 0)

    if currentTime < morning:
        task.timeOfDayStarted = "Morning"

    if currentTime < afternoon and currentTime > morning:
        task.timeOfDayStarted = "Afternoon"

    if currentTime < evening and currentTime > afternoon:
        task.timeOfDayStarted = "Evening"

    task.save()
    return JsonResponse({})


def setStoryComplete(request, pk):
    print("coming through!")
    task = get_object_or_404(Task, id=pk)
    task.completed = datetime.datetime.now()
    task.save()
    timeEstimate = task.timeEstimate

    if task.timeOfDayStarted == None:

        currentTime = datetime.datetime.now().time()
        morning = datetime.time(11, 59, 0)
        afternoon = datetime.time(16, 59, 0)
        evening = datetime.time(20, 59, 0)

        if currentTime < morning:
            task.timeOfDayStarted = "Morning"

        if currentTime < afternoon and currentTime > morning:
            task.timeOfDayStarted = "Afternoon"

        if currentTime < evening and currentTime > afternoon:
            task.timeOfDayStarted = "Evening"
            task.save()
    if task.started == None:
        task.started = task.created
        task.save()

    started = task.started
    completed = task.completed
    timeDifference = completed - started.replace(tzinfo=None)
    timeToCompleteInMinutes = (timeDifference.seconds / 60)

    upToAnHourInMinutes = 60  # 1 point = 60 minutes
    upToThreeHoursInMinutes = 180 # 3 points = 180 minutes
    halfADayInMinutes = 300 # 5 points = 300 minutes
    aDayInMinutes = 480 # 8 points = 480 minutes
    twoDaysInMinutes = 2040  # 34 points = 2040 minutes
    aWeekInMinutes = 3300  # 55 points = 5340 minutes

    if timeEstimate == "Up to 1 hour":

        # if I completed it in less than or equal to an hour

        if (upToAnHourInMinutes >= timeToCompleteInMinutes and timeDifference.days < 1):

            task.estimate = "Realistic"
        else:

            # if I completed it in over an hour
            task.estimate = "Underestimate"

    if timeEstimate == "Up to 3 hours":
        # if I completed it in less than 3 hours
        if (upToThreeHoursInMinutes >= timeToCompleteInMinutes and timeDifference.days < 1):
            # if I completed it in less than 1 hour
            if (upToAnHourInMinutes >= timeToCompleteInMinutes and timeDifference.days < 1):
                task.estimate = "Overestimate"
            else:
                # if I completed it in less than 3 hours and more than 1 hour
                task.estimate = "Realistic"
        else:
            # if I completed it in over 3 hours
            task.estimate = "Underestimate"

    if timeEstimate == "Up to half a day":
        # if I completed it in less than half a day
        if (halfADayInMinutes >= timeToCompleteInMinutes and timeDifference.days < 1):
            # if I completed it in less than 3 hours
            if (upToThreeHoursInMinutes >= timeToCompleteInMinutes and timeDifference.days < 1):
                task.estimate = "Overestimate"
            else:
                # if I completed it in less than half a day and more than 3 hours
                task.estimate = "Realistic"
        else:
            # if I completed it in over half a day
            task.estimate = "Underestimate"

    if timeEstimate == "Up to a day":
        if (aDayInMinutes >= timeToCompleteInMinutes and timeDifference.days < 1):
            if (halfADayInMinutes >= timeToCompleteInMinutes and timeDifference.days < 1):
                task.estimate = "Overestimate"
            else:
                task.estimate = "Realistic"
        else:
            task.estimate = "Underestimate"

    if timeEstimate == "Up to 2 days":

        if (twoDaysInMinutes >= timeToCompleteInMinutes and timeDifference.days < 2):
            if (aDayInMinutes >= timeToCompleteInMinutes and timeDifference.days < 2):
                task.estimate = "Overestimate"
            else:
                task.estimate = "Realistic"
        else:
            task.estimate = "Underestimate"

    if timeEstimate == "Up to a week":
        if (aWeekInMinutes >= timeToCompleteInMinutes and timeDifference.days < 5):
            if (twoDaysInMinutes >= timeToCompleteInMinutes and timeDifference.days < 5):
                task.estimate = "Overestimate"
            else:
                task.estimate = "Realistic"
        else:
            task.estimate = "Underestimate"

    task.save()
    print(task)
    print(task.completed)
    return JsonResponse({"estimate": task.estimate, "completed": task.completed})


def returnPriorityAdjustmentForTimeOfDay(task, estimate, timeOfDayCheck):
    check = ""
    currentTime = datetime.datetime.now().time()
    morning = datetime.time(11, 59, 0)
    afternoon = datetime.time(16, 59, 0)
    evening = datetime.time(20, 59, 0)

    # we are checking whether or not the current time matches the time of day when the user
    # tends to overestimate the tasks.
    # If the tasks's completion rate is Afternoon and is overestimated.
    # and the task is not set to Afternoon
    # and it is the afternoon
    # increase the priority instead of potentially decreasing
    # as then they work better then!

    if currentTime < morning:
        check = "Morning"

    if currentTime < afternoon and currentTime > morning:
        check = "Afternoon"

    if currentTime < evening and currentTime > afternoon:
        check = "Evening"

    if check == timeOfDayCheck:

        if estimate == "Underestimate":
            # we decrease the priority if the time of day is the time of day we don't work well in.
            return increaseOrDecreasePriority(False, task.priority)

            # print("Decrease priority")  # I don't work well at this point in the day.
        if estimate in ["Overestimate", "Realistic"]:
            return increaseOrDecreasePriority(True, task.priority)
            # print("increase priority")  # I work well at this point in the day
    #     as i work better at this point in the day, we increase the priority as we're more likely to get it done now!

    else:
        if estimate == "Underestimate":
            # if the time of day is not == to the tasks time of day,
            # we increase it as we're more likekly to work better at this point in the day.

            return increaseOrDecreasePriority(True, task.priority)
            # print("Increase priority")  # I may work better at this point in the day.
    return False


def increaseOrDecreasePriority(increase, taskPriority):
    if increase:
        if taskPriority == "Low":
            return "Medium"
        if taskPriority == "Medium":
            return "High"
        if taskPriority == "High":
            return "Critical"
        if taskPriority == None:
            return "Medium"
    else:
        # decrease
        if taskPriority == None:
            return "Low"
        if taskPriority == "Low":
            return False
        if taskPriority == "Medium":
            return "Low"
        if taskPriority == "High":
            return "Medium"
        if taskPriority == "Critical":
            return "High"


def returnPriorityAdjustment(estimate, task, timeOfDayToParse):
    # taskPriorityReturn = "False"
    changingBecauseOfTime = False
    # if task.dueDate != None:
    #     taskDueDate = task.dueDate
    #     timeLeft = taskDueDate - datetime.datetime.today().date()
    # timeEstimate = 0
    taskPriority = task.priority
    taskPriorityReturn = False
    # changingBecauseOfTime = False

    # if task.timeEstimate in ['Up to 1 hour', 'Up to 3 hours', 'Up to half a day', 'Up to a day']:
    #     timeEstimate = 1
    # if task.timeEstimate == "Up to 2 days":
    #     timeEstimate = 2
    # if task.timeEstimate == "Up to a week":
    #     timeEstimate = 7

    # if timeLeft.days > timeEstimate:  # time left

    if estimate == "Overestimate" or estimate == "Realistic":

        taskPriorityReturn = increaseOrDecreasePriority(False, taskPriority)
        # we can decrease the priority as we have time left!

        priorityTimeOfDayCheck = returnPriorityAdjustmentForTimeOfDay(task, estimate, timeOfDayToParse)

        if priorityTimeOfDayCheck:
            taskPriorityReturn = priorityTimeOfDayCheck
            changingBecauseOfTime = True

    #     if estimate == "Underestimate":
    #         taskPriorityReturn = returnPriorityAdjustmentForTimeOfDay(task, estimate, timeOfDayToParse)
    #         changingBecauseOfTime = True
    # #         we underestimate
    # if the time of day is not when the user works well, we don't increase the priority
    # as they are known to work badly at that point in time, so we're better off just increasing
    # the time estimate instead.

    # if timeLeft.days < timeEstimate:  # We don't have time left.

    if estimate == "Underestimate":
        taskPriorityReturn = increaseOrDecreasePriority(True, taskPriority)

    return [taskPriorityReturn, changingBecauseOfTime]


def getTasksToSuggestions(request, sprintId):
    tasks = Task.objects.filter(user=request.user, sprint_id=sprintId)
    return JsonResponse({"allTasks": list(tasks.values())})


def checkSimilarStory(request, pk):
    task = get_object_or_404(Task, id=pk)

    similarTasks = Task.objects.filter(state="Complete", storyType=task.storyType, priority=task.priority,
                                       timeEstimate=task.timeEstimate)

    realistic = 0
    overEstimate = 0
    underEstimate = 0
    morning = 0
    afternoon = 0
    evening = 0

    timeOfDayToParse = False

    newEstimate = False
    estimatedValue = "n/a"
    priorityAdjustment = False

    timeOfDayChange = False

    for story in similarTasks:
        if story != task:
            if story.estimate != None:
                if story.estimate == "Realistic":
                    realistic += 1
                if story.estimate == "Overestimate":
                    overEstimate += 1
                if story.estimate == "Underestimate":
                    underEstimate += 1
            if story.timeOfDayStarted != None:
                if story.timeOfDayStarted == "Morning":
                    morning += 1
                if story.timeOfDayStarted == "Afternoon":
                    afternoon += 1
                if story.timeOfDayStarted == "Evening":
                    evening += 1

    if morning > afternoon and morning > evening:
        timeOfDayToParse = "Morning"
    else:
        if morning == afternoon and morning == evening or evening == afternoon:
            pass
        else:
            if afternoon > evening:
                timeOfDayToParse = "Afternoon"
            else:
                timeOfDayToParse = "Evening"

    if realistic > overEstimate and realistic > underEstimate:
        # do nothing, as it is realistic.

        priorityAdjustment = returnPriorityAdjustment("Realistic", task, timeOfDayToParse)

        if priorityAdjustment[1]:
            timeOfDayChange = timeOfDayToParse

        estimatedValue = "realistic"
        pass

    else:
        if realistic == overEstimate and realistic == underEstimate or overEstimate == underEstimate:
            # can't make a prediction

            pass
        else:
            if overEstimate > underEstimate:

                # decrease time estimate
                priorityAdjustment = returnPriorityAdjustment("Overestimate", task, timeOfDayToParse)
                print(priorityAdjustment)

                if priorityAdjustment[1]:
                    timeOfDayChange = timeOfDayToParse

                estimatedValue = "over estimated"
                if task.timeEstimate == "Up to 3 hours":
                    newEstimate = "Up to 1 hour"
                if task.timeEstimate == "Up to half a day":
                    newEstimate = "Up to 3 hours"
                if task.timeEstimate == "Up to a day":
                    newEstimate = "Up to half a day"
                if task.timeEstimate == "Up to 2 days":
                    newEstimate = "Up to a day"
                if task.timeEstimate == "Up to a week":
                    newEstimate = "Up to 2 days"

            else:
                # increase time Estimate

                priorityAdjustment = returnPriorityAdjustment("Underestimate", task, timeOfDayToParse)
                #
                # if priorityAdjustment[1]:
                #     timeOfDayChange = timeOfDayToParse

                estimatedValue = "under estimated"
                if task.timeEstimate == "Up to 1 hour":
                    newEstimate = "Up to 3 hours"
                if task.timeEstimate == "Up to 3 hours":
                    newEstimate = "Up to half a day"
                if task.timeEstimate == "Up to half a day":
                    newEstimate = "Up to a day"
                if task.timeEstimate == "Up to a day":
                    newEstimate = "Up to 2 days"
                if task.timeEstimate == "Up to 2 days":
                    newEstimate = "Up to a week"

    # if newEstimate or estimatedValue or priorityAdjustment[0] or priorityAdjustment[1] or timeOfDayChange:

    if priorityAdjustment:

        suggestions = Suggestion.objects.filter(user=request.user, task=task, newTimeEstimate=newEstimate,
                                                oldPriority=task.priority,
                                                estimate=estimatedValue, newPriority=str(priorityAdjustment[0]),
                                                changingBecauseOfTime=priorityAdjustment[1],
                                                newtimeOfDayChange=timeOfDayChange,
                                                )
        if not suggestions.exists():
            suggestion = Suggestion.objects.create(user=request.user, task=task, newTimeEstimate=newEstimate,
                                                   estimate=estimatedValue, newPriority=str(priorityAdjustment[0]),
                                                   oldTimeEstimate=task.timeEstimate,
                                                   oldPriority=task.priority,
                                                   changingBecauseOfTime=priorityAdjustment[1],
                                                   newtimeOfDayChange=timeOfDayChange)
            suggestions = Suggestion.objects.filter(task=suggestion.task, user=request.user,
                                                    newTimeEstimate=suggestion.newTimeEstimate,
                                                    estimate=suggestion.estimate, newPriority=suggestion.newPriority,
                                                    changingBecauseOfTime=suggestion.changingBecauseOfTime,
                                                    newtimeOfDayChange=suggestion.newtimeOfDayChange)

        if task.completed:
            suggestionsToParse = False
        else:
            suggestionsToParse = list(suggestions.values())

        return JsonResponse(
            {"newTimeEstimate": newEstimate, "estimated": estimatedValue, "priorityAdjustment": priorityAdjustment,
             "priorityAdjustmentTimeOfDay": timeOfDayChange, "suggestion": suggestionsToParse})
    return JsonResponse(
        {"newTimeEstimate": newEstimate, "estimated": estimatedValue, "priorityAdjustment": priorityAdjustment,
         "priorityAdjustmentTimeOfDay": timeOfDayChange, })


def adjustTimeEstimate(request):
    taskId = request.POST['taskId']
    newTimeEstimate = request.POST['newTimeEstimate']
    answer = request.POST['answer']
    suggestionId = request.POST['suggestionId']
    task = get_object_or_404(Task, id=taskId)
    suggestion = get_object_or_404(Suggestion, id=suggestionId)
    if answer == 'Yes':
        suggestion.hasAcceptedTimeEstimateChange = "Yes"
        if newTimeEstimate != "false":
            task.timeEstimate = newTimeEstimate
            task.save()
    else:
        suggestion.hasAcceptedTimeEstimateChange = "No"
    suggestion.save()

    return JsonResponse({})


def adjustTimeOfDay(request):
    # Get all tasks that have been complete, with overestimate or realistic completion times.
    tasks = Task.objects.filter(user=request.user, state="Complete", estimate__in=["Realistic", "Overestimate"])

    timeOfDay = []
    stories = []
    adjustableTaskCheckList = []

    for story in tasks:

        adjustableTasks = Task.objects.filter(~Q(state="Complete"), user=request.user, timeEstimate=story.timeEstimate,
                                              storyType=story.storyType, )

        # get all the tasks that have not been completed, that are similar to the task that has been
        # overestimate or realistically predicted.

        if adjustableTasks.count() >= 1:

            taskTimeOfDayStarted = story.timeOfDayStarted

            # if we've already iterated through this task, we don't want to loop into suggesting
            # another time of day.
            # We check whether or not we've already made a suggestion to this task.
            # if so, we don't need to add it again!
            if not list(adjustableTasks.values()) in adjustableTaskCheckList:
                adjustableTaskCheckList.append(list(adjustableTasks.values()))

                # ~Q(timeOfDay=story.timeOfDayStarted)
                # we filter where the time of day for the task to adjust is not equal to the stories which are complete
                # which we are basing it off, otherwise they don't need to change

                if not list(adjustableTasks.filter(~Q(timeOfDay=story.timeOfDayStarted)).values()) in stories:
                    # if the values we are adding of the task are already in stories where that task is filtered by
                    # it not including the stories timeOfDayStartedValue equalling it's timeOfDay preference
                    # accounting for duplicates

                    if len(list(adjustableTasks.filter(~Q(timeOfDay=story.timeOfDayStarted)).values())) >= 1:
                        # if the length of the filtered object actually exists
                        # accounting for null instances being incorrectly added

                        # we now need to account for the object not being morning and afternoon.
                        # how do we check that?

                        stories.append(list(adjustableTasks.filter(~Q(timeOfDay=story.timeOfDayStarted)).values()))
                        timeOfDay.append(taskTimeOfDayStarted)

    return JsonResponse({"timeOfDay": timeOfDay, "stories": list(stories)})


def adjustTimeOfDayYes(request):
    taskId = request.POST['taskIds']
    newTimeOfDay = request.POST['newTimeOfDay']

    splitIds = taskId.replace("'", "").split(',')

    for id in splitIds:
        task = get_object_or_404(Task, id=id)
        task.timeOfDay = newTimeOfDay
        task.save()

    return JsonResponse({})


def timeOfDayAdjust(request):
    taskId = request.POST['taskId']
    newTimeOfDay = request.POST['newTimeOfDay']
    answer = request.POST['answer']
    suggestionId = request.POST['suggestionId']

    task = get_object_or_404(Task, id=taskId)
    suggestion = get_object_or_404(Suggestion, id=suggestionId, )
    if answer == 'Yes':
        suggestion.hasAcceptedTimeOfDayChange = "Yes"
        task.timeOfDay = newTimeOfDay
        task.save()
    else:
        suggestion.hasAcceptedTimeOfDayChange = "No"
    suggestion.save()

    return JsonResponse({})


def adjustPriority(request):
    taskId = request.POST['taskId']
    newPriority = request.POST['newPriority']
    answer = request.POST['answer']
    suggestionID = request.POST['suggestionID']
    task = get_object_or_404(Task, id=taskId)
    suggestion = get_object_or_404(Suggestion, id=suggestionID, )
    if answer == 'Yes':
        suggestion.hasAcceptedPriorityChange = "Yes"
        task.priority = newPriority
        task.save()
    else:
        suggestion.hasAcceptedPriorityChange = "No"
    suggestion.save()
    return JsonResponse({})


def openCount(request, pk):
    task = get_object_or_404(Task, id=pk)
    task.openedCount += 1

    # openCountStart = todays day.
    # if todays day == openCountStart.
    # continue
    # if not
    # reset to 0
    # then increment.
    if task.openCountStart == None:
        task.openCountStart = datetime.datetime.today().date()
    else:

        if task.openCountStart.today().date() == datetime.datetime.today().date():

            if task.state == "To Do" or task.state == None or task.state == "null":
                if task.openedCount >= 3 and task.state:
                    task.openedCount = 0
                    task.save()
                    return JsonResponse({"startedPrompt": True})
        else:
            task.openCountStart = datetime.datetime.today().date()
            task.openedCount = 1
    task.save()
    return JsonResponse({"startedPrompt": False})


def adjustStateYes(request):
    taskId = request.POST['taskId']
    task = get_object_or_404(Task, id=taskId)
    task.state = "In Progress"
    task.save()
    return JsonResponse({})


def burnDownCharts(request, sprintId, collect):
    # Velocity Graph
    sprintNames = []
    sprintCommitted = []
    sprintAchieved = []
    sprints = Sprint.objects.filter(user=request.user, startDate__lte=datetime.datetime.today())
    for sprint in sprints:

        if Task.objects.filter(user=request.user, sprint=sprint).exists():
            if sprint.totalPoints != 0:
                sprintNames.append(
                    str(sprint.startDate.strftime("%b %d")) + "-" + str(sprint.endDate.strftime("%b %d")))
                sprintCommitted.append(sprint.totalPoints)
                sprintAchieved.append(sprint.achievedPoints)

    if len(sprintAchieved) == 0:
        averageVelocity = 0
    else:
        averageVelocity = round((sum(sprintAchieved) / len(sprintAchieved)))
    if collect == 'true':
        return JsonResponse({
            "averageVelocity": averageVelocity,
        })

    # Burn Down Graph
    currentSprint = get_object_or_404(Sprint, id=sprintId)
    currentSprintCommitted = currentSprint.totalPoints
    currentSprintAchieved = currentSprint.achievedPoints

    averagePoints = round(currentSprintCommitted / 7)

    expectedList = []
    tempCurrentPoints = currentSprintCommitted

    for x in range(1, 8):
        if x == 7:

            expectedList.append(0)
        else:
            if averagePoints == 0:
                if sum(expectedList) == currentSprintCommitted:
                    expectedList.append(0)
                else:
                    expectedList.append(tempCurrentPoints)
            else:

                if (tempCurrentPoints == 0):
                    expectedList.append(tempCurrentPoints)
                else:
                    expectedList.append(tempCurrentPoints)
                    tempCurrentPoints -= averagePoints

    burnDownDates = []
    startDate = currentSprint.startDate
    endDate = currentSprint.endDate
    dateToModify = startDate
    pointCount = 0
    while dateToModify <= endDate:
        burnDownDates.append(dateToModify.strftime("%b %d"))
        dateToModify += timedelta(days=1)

    tempPointCountAchieved = currentSprintCommitted

    achievedList = [None, None, None, None, None, None]

    sprintTasks = Task.objects.filter(user=request.user, sprint=currentSprint).order_by('completed')
    for task in sprintTasks:
        if task.state == "Complete":
            print(task)
            print(task.completed)
            if task.completed == None:
                task.completed = datetime.datetime.now().replace(tzinfo=None)
                task.save()
            date = (task.completed.strftime("%b %d"))

            if (date in burnDownDates):

                if task.timeEstimate == None:
                    pass
                if task.timeEstimate == "Up to 1 hour":
                    pointCount = 1
                if task.timeEstimate == "Up to 3 hours":
                    pointCount = 3
                if task.timeEstimate == 'Up to half a day':
                    pointCount = 5
                if task.timeEstimate == 'Up to a day':
                    pointCount = 8
                if task.timeEstimate == "Up to 2 days":
                    pointCount = 21
                if task.timeEstimate == "Up to a week":
                    pointCount = 89

                tempPointCountAchieved -= pointCount
                if tempPointCountAchieved <= 0:
                    tempPointCountAchieved = 0

                try:
                    # if a number has already been inserted in the date area
                    if (achievedList[burnDownDates.index(date)]):

                        achievedList[burnDownDates.index(date)] = tempPointCountAchieved
                    else:
                        achievedList[burnDownDates.index(date)] = tempPointCountAchieved


                except:
                    achievedList.insert(burnDownDates.index(date), tempPointCountAchieved)

    achievedList.insert(0, currentSprintCommitted)

    if len(achievedList) > 7:
        while len(achievedList) > 7:
            achievedList.remove(None)
    print(sprintAchieved)
    return JsonResponse({"sprintNames": sprintNames,
                         "sprintCommitted": sprintCommitted,
                         "sprintAchieved": sprintAchieved,
                         "averageVelocity": averageVelocity,
                         "burnDownDates": burnDownDates,
                         "burnDownExpected": expectedList,
                         "burnDownAchieved": achievedList})
