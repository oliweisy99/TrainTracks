function changeTaskState(taskId) {
	var arrayOfStates = ['To Do', 'In Progress', 'Complete']
	var story = document.getElementById(`${taskId}`)
	var button = document.getElementById(`${taskId}state`)
	let index = arrayOfStates.indexOf(button.value)

	story.classList.add('isActive')

	if (index === 2) {
		index = 0
	} else {
		index = index + 1
	}

	button.value = arrayOfStates[index]

	changeTaskStateAjax(story, taskId, button.value)
}

function changeTaskPriority(taskId) {
	var arrayOfStates = ['Low', 'Medium', 'High', 'Critical']
	var story = document.getElementById(`${taskId}`)
	var button = document.getElementById(`${taskId}priority`)
	let index = arrayOfStates.indexOf(button.value)

	story.classList.add('isActive')

	if (index === 3) {
		index = 0
	} else {
		index = index + 1
	}

	button.value = arrayOfStates[index]
	changeTaskPriorityAjax(taskId, button.value, story)
}

function changeTaskTimeEstimate(taskId) {
	var arrayOfStates = ['Up to 1 hour', 'Up to 3 hours', 'Up to half a day', 'Up to a day', 'Up to 2 days']
	var story = document.getElementById(`${taskId}`)
	var button = document.getElementById(`${taskId}time`)
	let index = arrayOfStates.indexOf(button.value)

	story.classList.add('isActive')

	if (index === 4) {
		index = 0
	} else {
		index = index + 1
	}

	button.value = arrayOfStates[index]
	changeTaskTimeEstimateAjax(taskId, button.value, story)
}

function changeTaskType(taskId) {
	var arrayOfStates = ['Task', 'Feature', 'Bug', 'Chore', 'Activity']
	var story = document.getElementById(`${taskId}`)
	var button = document.getElementById(`${taskId}type`)
	let index = arrayOfStates.indexOf(button.value)

	story.classList.add('isActive')

	if (index === 4) {
		index = 0
	} else {
		index = index + 1
	}

	button.value = arrayOfStates[index]
	changeTaskTypeAjax(taskId, story, button.value)
}

function changeTaskTypeAjax(taskId, task, type) {
	$.ajax({
		type: 'POST',
		url: '/agile/changeStory/',
		data: {
			taskId: taskId,
			story: type,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {

			if (res.story === 'null' || res.story === null) {
				task.style.background = "rgb(255,236,185)"
			}
			if (res.story === "Task") {
				task.style.background = "rgb(255,255,185)"
			}
			if (res.story === "Feature") {
				task.style.background = "rgb(185,255,255)"
			}
			if (res.story === "Bug") {
				task.style.background = "rgb(255,185,185)"
			}
			if (res.story === "Chore") {
				task.style.background = "rgb(255,185,255)"
			}
			if (res.story === "Activity") {
				task.style.background = "rgb(185,185,255)"
			}
		}
	});
}

function changeTaskTimeEstimateAjax(taskId, timeEstimate, task) {
	$.ajax({
		type: 'POST',
		url: '/agile/changeTimeEstimate/',
		data: {
			taskId: taskId,
			timeEstimate: timeEstimate,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {
			changeBlockSizeAsync(task, res.newBlockSize, res.oldBlockSize)
		}
	});
}

function changeTaskPriorityAjax(taskId, priority, task) {
	$.ajax({
		type: 'POST',
		url: '/agile/changePriority/',
		data: {
			taskId: taskId,
			priority: priority,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {
			changeBlockSizeAsync(task, res.newBlockSize, res.oldBlockSize)
		}
	});
}


function changeTaskStateAjax(task, taskId, newState) {
	$.ajax({
		type: 'POST',
		url: '/agile/changeState/',
		data: {
			taskId: taskId,
			state: newState,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {

			var timeElapsed = document.getElementById(`timeElapsed${taskId}`)
			task.firstChild.firstChild.style.textDecoration = ""
			task.firstChild.firstChild.style.fontStyle = ""
			task.firstChild.firstChild.style.fontWeight = ""
			task.classList.add("shadow-sm", "draggable")
			task.setAttribute("draggable", true)
			task.style.cursor = "move"
			setStoryReset(taskId)

			if (res.state === "To Do") {
				task.firstChild.firstChild.style.fontStyle = ""
				task.firstChild.firstChild.style.fontWeight = ""
				task.firstChild.firstChild.style.textDecoration = "underline"
				if (timeElapsed) {
					timeElapsed.style.display = "None"
					timeElapsed.parentElement.style.display = "None"
				}

			}
			if (res.state === "In Progress") {
				task.firstChild.firstChild.style.fontStyle = "italic"
				task.firstChild.firstChild.style.fontWeight = ""
				task.firstChild.firstChild.style.textDecoration = ""
				setStoryStarted(taskId)
				if (timeElapsed) {
					timeElapsed.style.display = ""
					timeElapsed.parentElement.style.display = ""
				}
				// getTimerValue(taskId)
				// timeElapsed.style.display = ""
				// timeElapsed.parentElement.style.display = ""
			}

			if (res.state === "Complete") {

				task.firstChild.firstChild.style.fontStyle = ""
				task.firstChild.firstChild.style.fontWeight = ""
				task.firstChild.firstChild.style.textDecoration = "line-through"
				task.firstChild.firstChild.style.textDecorationThickness = "3px"
				if (timeElapsed) {
					timeElapsed.style.display = "None"
					timeElapsed.parentElement.style.display = "None"
				}

				task.classList.remove("shadow-sm", "draggable")
				task.setAttribute("draggable", false)
				task.style.cursor = "pointer"
				setStoryComplete(taskId)
				// location.reload();

			}

		}
	})
}

function getTimerValue(taskId) {
	var story = document.getElementById(`${taskId}`)
	$.ajax({
		type: 'GET',
		url: `/agile/getTimerValue/${taskId}/`,
		success: function (res) {
			console.log('here?')
			console.log(res)
			var timerValue = res.newTimerValue
			var instantChangesDiv = document.getElementById(`instantChangesDiv${taskId}`)
			var timeElapsedEl = document.getElementById(`timeElapsed${taskId}`)

			if (timeElapsedEl) {
				timeElapsedEl.innerText = timerValue


			} else {
				var html = `<h6  class="text-start" style="margin-bottom: 10px;">
                          <button style="padding:5px;" class="btn"><i onclick="getTimerValue(${taskId})" class="fa fa-refresh"></i></button> 
                          <span id="timeElapsed${taskId}">${timerValue}</span></h6>`
				instantChangesDiv.insertAdjacentHTML('beforeend', html)

			}

		}
	});
	story.classList.add('isActive')


}
