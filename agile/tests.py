import datetime

from django.contrib.auth import authenticate, get_user_model
from django.test import TestCase, Client
import json
# Create your tests here.
from agile.models import Sprint, Task
from agile.views import burnDownCharts, sprintGeneration
from user.models import User


class BurnDownGraph(TestCase):
    client = None
    today = datetime.datetime.today()
    oneDaysTime = datetime.datetime.today() + datetime.timedelta(days=1)
    twoDaysTime = datetime.datetime.today() + datetime.timedelta(days=2)
    threeDaysTime = datetime.datetime.today() + datetime.timedelta(days=3)
    fourDaysTime = datetime.datetime.today() + datetime.timedelta(days=4)
    sevenDaysTime = datetime.datetime.today() + datetime.timedelta(days=7)
    task1 = None
    task2 = None
    task3 = None
    task4 = None
    task5 = None
    task6 = None
    task7 = None
    sprint1 = None
    sprint2 = None
    openBurnDown = None
    calculateSprintPoints = None
    user = None

    def setup(self):
        # User Set Up
        user = User.objects.create(username='testuser', email='test@test.com')
        user.set_password('12345')
        user.save()
        self.client = Client()

        self.client.force_login(user)
        user.save()
        self.client.post('/account/login/', {'username': 'testuser', 'password': '12345'})
        self.user = user
        # Sprint Generation
        sprintGeneration(user, self.today)
        self.sprint1 = Sprint.objects.all()[0]
        self.sprint2 = Sprint.objects.all()[1]

        # URL Set Up
        self.openBurnDown = f'/agile/openBurnDown/{str(self.sprint1.id)}/false/'
        self.calculateSprintPoints = f'/agile/calculateSprintPoints/{str(self.sprint1.id)}/'

    def setUpOneTask(self):
        # Task Set Up
        self.task1 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 1 hour',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )

    def setUpMultipleSameTasks(self):
        self.task1 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 1 hour',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )
        self.task2 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 1 hour',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )
        self.task3 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 1 hour',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )
        self.task4 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 1 hour',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )

    def setupMultipleDifferentTasks(self):
        self.task1 = Task.objects.create(user=self.user, title='test', dueDate=self.sevenDaysTime, priority='Low',
                                         timeEstimate='Up to 1 hour',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )
        self.task2 = Task.objects.create(user=self.user, title='test', dueDate=self.sevenDaysTime, priority='Low',
                                         timeEstimate='Up to 3 hours',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.fourDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )

        self.task3 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to half a day',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.threeDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )

        self.task4 = Task.objects.create(user=self.user, title='test', dueDate=self.sevenDaysTime, priority='Low',
                                         timeEstimate='Up to a day',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )

        self.task5 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.twoDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )

        self.task6 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Overestimate',
                                         sprint=self.sprint1, )

    def setupMultipleDifferentTasksDifferentSprint(self, sprint):
        self.task1 = Task.objects.create(user=self.user, title='test', dueDate=self.sevenDaysTime, priority='Low',
                                         timeEstimate='Up to 1 hour',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Underestimate',
                                         sprint=sprint, )
        self.task2 = Task.objects.create(user=self.user, title='test', dueDate=self.sevenDaysTime, priority='Low',
                                         timeEstimate='Up to 3 hours',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.fourDaysTime,
                                         estimate='Underestimate',
                                         sprint=sprint, )

        self.task3 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to half a day',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.threeDaysTime,
                                         estimate='Underestimate',
                                         sprint=sprint, )

        self.task4 = Task.objects.create(user=self.user, title='test', dueDate=self.sevenDaysTime, priority='Low',
                                         timeEstimate='Up to a day',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Underestimate',
                                         sprint=sprint, )

        self.task5 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.twoDaysTime,
                                         estimate='Underestimate',
                                         sprint=sprint, )

        self.task6 = Task.objects.create(user=self.user, title='test', dueDate=self.twoDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon', created=self.today,
                                         started=self.today,
                                         timeOfDayStarted='Afternoon', completed=self.oneDaysTime,
                                         estimate='Underestimate',
                                         sprint=sprint, )

    def test_init(self):
        self.setup()
        self.setUpOneTask()
        openBurnDownRes = self.client.get(str(self.openBurnDown), follow=True)

        json = (openBurnDownRes.json())

        self.assertEqual(json['sprintCommitted'][0], 40)
        self.assertEqual(json['sprintAchieved'][0], 40)
        self.assertEqual(json['averageVelocity'], 40)
        self.assertEqual(len(json['burnDownDates']), 7)
        self.assertEqual(len(json['burnDownExpected']), 7)
        self.assertEqual(json['burnDownExpected'][6], 0)

    def test_calculate_sprint_points_init(self):
        self.setup()
        self.setUpOneTask()
        calculateSprintPoints = self.client.get(str(self.calculateSprintPoints), follow=True)
        json = calculateSprintPoints.json()

        self.assertEqual(json['pointCount'], 1)
        self.assertEqual(json['achievedPoints'], 1)

    def test_calculated_sprint_points_one_task(self):
        self.setup()
        self.setUpOneTask()
        self.client.get(str(self.calculateSprintPoints), follow=True)
        openBurnDownRes = self.client.get(str(self.openBurnDown), follow=True)

        json = (openBurnDownRes.json())

        self.assertEqual(json['sprintCommitted'][0], 1)
        self.assertEqual(json['sprintAchieved'][0], 1)
        self.assertEqual(json['averageVelocity'], 1)
        self.assertEqual(len(json['burnDownDates']), 7)
        self.assertEqual(len(json['burnDownExpected']), 7)
        self.assertEqual(json['burnDownExpected'][6], 0)

    def test_calculated_sprint_points_multiple_same_tasks(self):
        self.setup()
        self.setUpMultipleSameTasks()
        self.client.get(str(self.calculateSprintPoints), follow=True)
        openBurnDownRes = self.client.get(str(self.openBurnDown), follow=True)

        json = (openBurnDownRes.json())

        self.assertEqual(json['sprintCommitted'][0], json['sprintAchieved'][0])
        self.assertEqual(len(json['burnDownDates']), len(json['burnDownExpected']))
        self.assertEqual(json['burnDownExpected'][6], 0)
        self.assertEqual(json['burnDownAchieved'][0], json['sprintAchieved'][0])

    def test_calculated_sprint_points_multiple_different_tasks(self):
        self.setup()
        self.setupMultipleDifferentTasks()
        self.client.get(str(self.calculateSprintPoints), follow=True)
        openBurnDownRes = self.client.get(str(self.openBurnDown), follow=True)

        json = (openBurnDownRes.json())

        self.assertEqual(json['sprintCommitted'][0], json['sprintAchieved'][0])
        self.assertEqual(len(json['burnDownDates']), len(json['burnDownExpected']))
        self.assertEqual(json['burnDownExpected'][6], 0)
        self.assertEqual(json['burnDownAchieved'][0], json['sprintAchieved'][0])

    def test_average_velocity_over_2_sprints(self):
        self.setup()
        startDate = self.sprint1.startDate - datetime.timedelta(days=7)
        endDate = self.sprint1.endDate - datetime.timedelta(days=7)

        newSprint = Sprint.objects.create(startDate=startDate, endDate=endDate, user=self.user)

        self.setUpMultipleSameTasks()
        self.setupMultipleDifferentTasksDifferentSprint(newSprint)
        self.client.get(str(f'/agile/calculateSprintPoints/{str(newSprint.id)}/'), follow=True)
        self.client.get(str(f'/agile/calculateSprintPoints/{str(self.sprint1.id)}/'), follow=True)
        openBurnDownRes = self.client.get(str(f'/agile/openBurnDown/{str(self.sprint1.id)}/false/'), follow=True)

        json = (openBurnDownRes.json())

        self.assertEqual(json['sprintCommitted'][0], json['sprintAchieved'][0])
        self.assertEqual(len(json['burnDownDates']), len(json['burnDownExpected']))
        self.assertEqual(json['burnDownExpected'][6], 0)

        average = round(sum(json['sprintAchieved']) / len(json['sprintAchieved']))

        self.assertEqual(json['averageVelocity'], average)


class AdjustingFunctionality(TestCase):
    client = None
    today = datetime.datetime.today()
    oneDayAgo = datetime.datetime.today() - datetime.timedelta(days=1)
    twoDaysAgo = datetime.datetime.today() - datetime.timedelta(days=2)
    threeDaysAgo = datetime.datetime.today() - datetime.timedelta(days=3)
    oneDaysTime = datetime.datetime.today() + datetime.timedelta(days=1)
    twoDaysTime = datetime.datetime.today() + datetime.timedelta(days=2)
    threeDaysTime = datetime.datetime.today() + datetime.timedelta(days=3)
    fourDaysTime = datetime.datetime.today() + datetime.timedelta(days=4)
    sevenDaysTime = datetime.datetime.today() + datetime.timedelta(days=7)
    task1 = None
    task2 = None
    task3 = None
    task4 = None
    task5 = None
    task6 = None
    task7 = None
    sprint1 = None
    sprint2 = None
    openBurnDown = None
    calculateSprintPoints = None
    user = None

    def setup(self):
        # User Set Up
        user = User.objects.create(username='testuser', email='test@test.com')
        user.set_password('12345')
        user.save()
        self.client = Client()

        self.client.force_login(user)
        user.save()
        self.client.post('/account/login/', {'username': 'testuser', 'password': '12345'})
        self.user = user
        # Sprint Generation
        sprintGeneration(user, self.today)
        self.sprint1 = Sprint.objects.all()[0]
        self.sprint2 = Sprint.objects.all()[1]

        # URL Set Up
        self.openBurnDown = f'/agile/openBurnDown/{str(self.sprint1.id)}/false/'
        self.calculateSprintPoints = f'/agile/calculateSprintPoints/{str(self.sprint1.id)}/'

    def setUpTwoComparableIncompleteTasks(self):
        # Task Set Up
        self.task1 = Task.objects.create(user=self.user, title='test', dueDate=self.today, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )

        self.task2 = Task.objects.create(user=self.user, title='test', dueDate=self.oneDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )

    def setUpMultipleCompleteAndIncompleteTasks(self):
        # overestimated
        # timeLeft = No
        # priority Adjustment: = "not needed"
        # newTime Estimate = "up to a day".

        self.task1 = Task.objects.create(user=self.user, title='test 1', dueDate=self.oneDaysTime, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )
        # underestimated
        # timeLeft = Yes
        # priority Adjustment: = "Medium"
        # newTime Estimate = "up to a week".
        self.task2 = Task.objects.create(user=self.user, title='test 2', dueDate=self.threeDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )
        # overestimated completed
        self.task3 = Task.objects.create(user=self.user, title='test 3', dueDate=self.today, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         completed=self.today,
                                         estimate="Overestimate",
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )
        # underestimated completed
        self.task4 = Task.objects.create(user=self.user, title='test 4', dueDate=self.oneDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         completed=self.twoDaysTime,
                                         estimate='Underestimate',
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )

    def setUpMultipleCompleteAndIncompleteTasksSwitch(self):
        # overestimated
        # timeLeft = Yes
        # priority Adjustment: = "not needed"
        # newTime Estimate = "up to a day".

        self.task1 = Task.objects.create(user=self.user, title='test 1', dueDate=self.threeDaysTime, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )
        # underestimated
        # timeLeft = No
        # priority Adjustment: = "Medium"
        # newTime Estimate = "up to a week".
        self.task2 = Task.objects.create(user=self.user, title='test 2', dueDate=self.today, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )
        # overestimated completed
        self.task3 = Task.objects.create(user=self.user, title='test 3', dueDate=self.today, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         completed=self.today,
                                         estimate="Overestimate",
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )
        # underestimated completed
        self.task4 = Task.objects.create(user=self.user, title='test 4', dueDate=self.oneDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         completed=self.twoDaysTime,
                                         estimate='Underestimate',
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )

    def setUpMultipleCompleteAndIncompleteRealisitcTasks(self):
        # overestimated
        # timeLeft = Yes
        # priority Adjustment: = "not needed"
        # newTime Estimate = "up to a day".

        self.task1 = Task.objects.create(user=self.user, title='test 1', dueDate=self.today, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.twoDaysAgo,
                                         started=self.oneDayAgo + datetime.timedelta(days=.5),
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )

        self.task2 = Task.objects.create(user=self.user, title='test 3', dueDate=self.today, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Afternoon',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         completed=self.today,
                                         estimate="Realistic",
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )


    def setUpMultipleCompleteAndIncompleteTasksForTimeOfDayChecks(self):
        # overestimated
        # timeLeft = Yes
        # priority Adjustment: = "not needed"
        # newTime Estimate = "up to a day".

        self.task1 = Task.objects.create(user=self.user, title='test 1', dueDate=self.threeDaysTime, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Morning',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         timeOfDayStarted='Morning',
                                         sprint=self.sprint1, )

        self.task5 = Task.objects.create(user=self.user, title='test 1', dueDate=self.threeDaysTime, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Evening',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )
        self.task6 = Task.objects.create(user=self.user, title='test 1', dueDate=self.threeDaysTime, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         timeOfDayStarted='Morning',
                                         sprint=self.sprint1, )
        # underestimated
        # timeLeft = No
        # priority Adjustment: = "Medium"
        # newTime Estimate = "up to a week".
        self.task2 = Task.objects.create(user=self.user, title='test 2', dueDate=self.today, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Evening',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         timeOfDayStarted='Evening',
                                         sprint=self.sprint1, )

        self.task7 = Task.objects.create(user=self.user, title='test 2', dueDate=self.today, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Morning',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         timeOfDayStarted='Morning',
                                         sprint=self.sprint1, )

        self.task8 = Task.objects.create(user=self.user, title='test 2', dueDate=self.today, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='In Progress', timeOfDay='Afternoon',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         timeOfDayStarted='Evening',
                                         sprint=self.sprint1, )
        # overestimated completed
        self.task3 = Task.objects.create(user=self.user, title='test 3', dueDate=self.today, priority='High',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Morning',
                                         created=self.oneDayAgo,
                                         started=self.oneDayAgo,
                                         completed=self.today,
                                         estimate="Overestimate",
                                         timeOfDayStarted='Morning',
                                         sprint=self.sprint1, )
        # underestimated completed
        self.task4 = Task.objects.create(user=self.user, title='test 4', dueDate=self.oneDaysTime, priority='Low',
                                         timeEstimate='Up to 2 days',
                                         storyType='Task', state='Complete', timeOfDay='Morning',
                                         created=self.twoDaysAgo,
                                         started=self.twoDaysAgo,
                                         completed=self.twoDaysTime,
                                         estimate='Underestimate',
                                         timeOfDayStarted='Afternoon',
                                         sprint=self.sprint1, )

    def test_overestimate_and_underestimate_and_realisitic(self):
        self.setup()
        self.setUpTwoComparableIncompleteTasks()
        responseTask1 = self.client.get(str(f'/agile/storyComplete/{self.task1.id}/'), follow=True)
        responseTask2 = self.client.get(str(f'/agile/storyComplete/{self.task2.id}/'), follow=True)

        jsonTask1 = responseTask1.json()
        jsonTask2 = responseTask2.json()

        self.assertEqual(jsonTask1['estimate'], "Overestimate")
        self.assertEqual(jsonTask2['estimate'], "Underestimate")

        self.setUpMultipleCompleteAndIncompleteRealisitcTasks()
        responseTask1 = self.client.get(str(f'/agile/storyComplete/{self.task1.id}/'), follow=True)

        self.assertEqual(responseTask1.json()['estimate'], "Realistic")
        # print(responseTask2.json())

    def test_overestimated_with_no_time_left_underestimated_time_left(self):
        # case: similar task is overestimated and no time left
        # checking time estimate and priority
        # priority shouldn't change
        # time estimate should decrease

        # case: similar task is underestimated and time left
        # checking time estimate and priority
        # Time estimate should increase
        # priority should not increase - You have time left but are expected to take longer.
        # increase the time estimate instead.

        self.setup()
        self.setUpMultipleCompleteAndIncompleteTasks()

        # setup tasks to base the new tasks off
        # setup new tasks to test from old task


        # If there is time left for a task that is underestimated
        # it's priority should increase
        # it's time estimate should increase too

        responseTask1 = self.client.get(str(f'/agile/commonTasks/{self.task1.id}/'), follow=True)
        responseTask2 = self.client.get(str(f'/agile/commonTasks/{self.task2.id}/'), follow=True)

        print(responseTask1.json())
        print(responseTask2.json())

        self.assertEqual(responseTask1.json()['newTimeEstimate'], 'Up to a day')
        self.assertEqual(responseTask1.json()['estimated'], 'over estimated')

        self.assertEqual(responseTask2.json()['estimated'], 'under estimated')
        self.assertEqual(responseTask2.json()['newTimeEstimate'], 'Up to a week')

        # self.assertFalse(responseTask1.json()['priorityAdjustment'][0])


# Adjusting class.

    def test_overestimated_time_left_underestimated_no_time_left(self):

        # case: similar task is overestimated and time left
        # checking time estimate and priority
        # time estimated should be decreased
        # priority should be decreased
        # why is it increased?

        # case: similar task is underestimated and no time left
        # checking time estimate and priority
        # priority should be increased
        # time estimate should be increased

        self.setup()
        # adjust this setup function for criteria
        self.setUpMultipleCompleteAndIncompleteTasksSwitch()

        responseTask1 = self.client.get(str(f'/agile/commonTasks/{self.task1.id}/'), follow=True)
        responseTask2 = self.client.get(str(f'/agile/commonTasks/{self.task2.id}/'), follow=True)

        # if we are in the morning rather than the afternoon!
        # we work better in the afternoon than the morning for these tasks
        # as it's an overestimate, we can decrease it when it's not the prime time and increase it when it is.
        if (responseTask1.json()['priorityAdjustment'][1]):
            # we work better at this point in the day, so increase it so we get it done!
            self.assertEqual(responseTask1.json()['priorityAdjustment'][0], "Critical")
        else:
            self.assertEqual(responseTask1.json()['priorityAdjustment'][0], "Medium")

        self.assertEqual(responseTask1.json()['newTimeEstimate'], 'Up to a day')
        self.assertEqual(responseTask2.json()['newTimeEstimate'], 'Up to a week')

        # print(responseTask1.json())
        # print(responseTask2.json())

    def test_realistic_tasks(self):
        self.setup()
        self.setUpMultipleCompleteAndIncompleteRealisitcTasks()
        responseTask1 = self.client.get(str(f'/agile/commonTasks/{self.task1.id}/'), follow=True)
        print(responseTask1.json())
#         if a task is realisitic, everything should be false as there is no need to make adjustments.
        self.assertFalse(responseTask1.json()['newTimeEstimate'])
        # self.assertFalse(responseTask1.json()['priorityAdjustment'][0])

# To do:
# when it's the afternoon, re-run the checks and add in necessary unit tests for
# when the priority is adjusted for the time of day.
# You'll need to adjust it depending on what the time of day is.

# check how tests to when the time of day changes.
# for realistic as well!

    def test_similar_tasks_check_for_time_of_day(self):

        self.setup()
        self.setUpMultipleCompleteAndIncompleteTasksForTimeOfDayChecks()
        responseTask1 = self.client.get(str(f'/agile/commonTasks/{self.task1.id}/'), follow=True)
        responseTask2 = self.client.get(str(f'/agile/commonTasks/{self.task2.id}/'), follow=True)
        responseTask3 = self.client.get(str(f'/agile/commonTasks/{self.task5.id}/'), follow=True)
        responseTask4 = self.client.get(str(f'/agile/commonTasks/{self.task6.id}/'), follow=True)
        responseTask5 = self.client.get(str(f'/agile/commonTasks/{self.task7.id}/'), follow=True)
        responseTask6 = self.client.get(str(f'/agile/commonTasks/{self.task8.id}/'), follow=True)

        print(responseTask1.json())
        print(responseTask2.json())
        print(responseTask3.json())
        print(responseTask4.json())
        print(responseTask5.json())
        print(responseTask6.json())

        currentTime = datetime.datetime.now().time()
        morning = datetime.time(11, 59, 0)
        afternoon = datetime.time(16, 59, 0)
        evening = datetime.time(20, 59, 0)

        if currentTime < morning:
            self.assertTrue(responseTask1.json()['priorityAdjustment'][1])
            self.assertEqual(responseTask1.json()['priorityAdjustment'][0], "Critical")
            self.assertEqual(responseTask1.json()['priorityAdjustmentTimeOfDay'], "Morning")

            self.assertFalse(responseTask2.json()['priorityAdjustment'][1])
            self.assertEqual(responseTask2.json()['priorityAdjustment'][0], "Medium")
            self.assertFalse(responseTask2.json()['priorityAdjustmentTimeOfDay'])
        else:
            self.assertFalse(responseTask1.json()['priorityAdjustment'][1])
            self.assertFalse(responseTask2.json()['priorityAdjustment'][1])
            # self.assertEqual(responseTask1.json()['priorityAdjustment'][0], "Critical")
            self.assertFalse(responseTask1.json()['priorityAdjustmentTimeOfDay'])
            self.assertFalse(responseTask2.json()['priorityAdjustmentTimeOfDay'])

