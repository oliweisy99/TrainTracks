var movableTasks = document.querySelectorAll('.draggable')
var taskAreas = document.querySelectorAll('.blockDiv')
var allSprintTasksArea = document.getElementById('allSprintTasksArea')

const allTasksArea = document.getElementById('allTasksArea')
const currentSprintElement = document.getElementById('currentSprint')
const sprintBackwardsButton = document.getElementById('sprintBackwards')
const sprintForwardsButton = document.getElementById('sprintForwards')
const sprintSpinner = document.getElementById('SprintSpinner')
const pointsElement = document.getElementById('pointNum')
const pointsMaxTextElement = document.getElementById('pointMaxText')
const stateSelect = document.getElementById('stateSelect');
const epicSelect = document.getElementById('epicSelect');
// const repeatableSelect = document.getElementById('repeatableSelect');
const prioritySelect = document.getElementById('prioritySelect');
const todSelect = document.getElementById('todSelect');
const timeEstimateSelect = document.getElementById('timeEstimateSelect');

const storySelect = document.getElementById('storySelect');
const dateSelect = document.getElementById('dateSelect');
const sprintSelect = document.getElementById('sprintSelect');
const descriptionSelect = document.getElementById('descriptionSelect');
const allComments = document.getElementById('all-comments')
const allCommentsCompleted = document.getElementById('all-comments-completed')
const mobileEdit = document.getElementById('MobileEdit')
const suggestion = document.getElementById('suggestion')
const suggestionButtonDiv = document.getElementById('suggestionButtonDiv')
const toastContainer = document.getElementById('toastContainer')
const prioritySuggestion = document.getElementById('prioritySuggestion')
const prioritySuggestionButtonDiv = document.getElementById('prioritySuggestionButtonDiv')
const stateAdjustment = document.getElementById('stateAdjustment')
const stateAdjustmentButtonDiv = document.getElementById('stateAdjustmentButtonDiv')
const alertDiv = document.getElementById('alertDiv')
const velocityGraph = document.getElementById('velocityGraph')
const burnDownGraph = document.getElementById('burnDownGraph')
const averageVelocity = document.getElementById('averageVelocity')
const velocityNum = document.getElementById('velocityNum')
const percentComplete = document.getElementById('percentComplete')

const smartSuggestionsToggle = document.getElementById('smartSuggestionsToggle')
const unassignedPoints = document.getElementById('unassignedPoints')
const addCheckListItem = document.getElementById('addCheckListItem')
const addCheckListItemButton = document.getElementById('addCheckListItemButton')
const checkListItems = document.getElementById('checkListItems')
const checkListTitle = document.getElementById('checkListTitle')

var mobileEditingBool = false
var todaySprintID
var checkList
var taskIdVar = 0
var interval;
var spinner
var spinnerCompleted
var noComments = false
var taskId = 0
var userId = 0
var currentSprintID = 0
var allSprintsTempArrayList = []
var allSprints
var pointScore = 0
var makeSuggestions = false