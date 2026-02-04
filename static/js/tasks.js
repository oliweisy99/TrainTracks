var taskId = 0

function getTaskById(id) {
	spinner = document.getElementById('CommentSpinner')
	spinnerCompleted = document.getElementById('CommentSpinnerCompleted')
	taskId = id
	epicSelect.innerHTML = ''
	addCheckListItem.value = ''
	var story = document.getElementById(`${taskId}`)
	if (!story.classList.contains('isActive')) {
		openCount(id)
		// initialiseAdjustingAreas()
		// initialiseCommonTasks(id)
	}
	var url_task_mask = `/agile/fetchTask/${id}/`

	$.ajax({
		type: 'GET',
		url: url_task_mask,
		beforeSend: function () {
			spinner.style.display = 'block'
			spinnerCompleted.style.display = 'block'
		},
		success: function (response) {


			if (!story.classList.contains('isActive')) {
				if (response.task[0].state === "Complete") {

					$(document).ready(function () {
						$('#View-Task-Completed').modal('show');
					});
				} else {
					$(document).ready(function () {
						$('#View-Task').modal('show');
					});
				}


				taskIdVar = response.task[0].id;

				userId = response.task[0].user_id;
				if (response.epic !== "") {
					newTitle = `<strong><i>` + response.epic + `</i></strong>` + ": " + response.task[0].title
				} else {
					newTitle = response.task[0].title
				}
				let desc = response.task[0].description === '' ? '' : response.task[0].description

				let dueDate = response.task[0].dueDate === null ? '-' : response.task[0].dueDate
				let sprint = response.sprint === 'undefined' || response.sprint === '' ? '-' : response.sprint
				let sprint_id = response.task[0].sprint_id === 'undefined' || response.task[0].sprint_id === '' ? '-' : response.task[0].sprint_id

				let timeOfDay = response.task[0].timeOfDay === null ? '-' : response.task[0].timeOfDay
				let timeEstimate = response.task[0].timeEstimate === null ? '-' : response.task[0].timeEstimate
				let priority = response.task[0].priority === null ? '-' : response.task[0].priority
				let repeatable = response.task[0].repeatable === null ? '-' : response.task[0].repeatable
				let storyType = response.task[0].storyType === null ? '-' : response.task[0].storyType


				// document.getElementById('sprintSelect').value = sprint_id
				document.getElementById('descriptionSelect').value = desc
				document.getElementById('dateSelect').value = dueDate
				document.getElementById('View-Task-Title').innerHTML = newTitle
				// document.getElementById('View-Task-Description').innerText = desc
				// document.getElementById('View-Task-DueDate').innerHTML = dueDate
				// document.getElementById('View-Task-Sprint').innerHTML = sprint

				document.getElementById('View-Task-Title-Completed').innerHTML = newTitle
				document.getElementById('View-Task-Description-Completed').innerText = desc
				document.getElementById('View-Task-DueDate-Completed').innerHTML = dueDate
				document.getElementById('View-Task-Sprint-Completed').innerHTML = sprint

				document.getElementById('View-Task-TimeOfDay').innerHTML = timeOfDay
				document.getElementById('View-Task-TimeEstimate').innerHTML = timeEstimate
				document.getElementById('View-Task-Priority').innerHTML = priority
				document.getElementById('View-Task-StoryType').innerHTML = storyType
				document.getElementById('View-Task-State').innerHTML = response.task[0].state


				stateSelect.value = response.task[0].state

				prioritySelect.value = response.task[0].priority
				storySelect.value = response.task[0].storyType
				todSelect.value = response.task[0].timeOfDay
				timeEstimateSelect.value = response.task[0].timeEstimate
				// repeatableSelect.value = response.task[0].repeatable

				$("#all-comments").empty();
				$("#all-comments-completed").empty();
				getMessages(id)
				getCheckListTasks()
				checkTimeEstimateIsSet(id, timeEstimate)
				epicSelect.insertAdjacentHTML('afterbegin', '<option value="null">---------</option>')
				response.epics.forEach(epic => {
					epicSelect.insertAdjacentHTML('beforeend', `<option value="${epic.title}">${epic.title}</option>`)

				})
				if (response.epic === '') {
					epicSelect.value = 'null'
				} else {
					epicSelect.value = response.epic
				}
			}
			story.classList.remove('isActive')
		},
		error: function (response) {
			return response;
		}
	});
	const task = document.getElementById(id)

	descriptionSelect.onchange = (event) => {

		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changeDesc/',
			data: {
				taskId: id,
				desc: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (res) {

			}
		});
	}

	// sprintSelect.onchange = (event) => {
	//
	// 	var inputText = event.target.value;
	// 	$.ajax({
	// 		type: 'POST',
	// 		url: '/agile/changeSprint/',
	// 		data: {
	// 			taskId: id,
	// 			sprint: inputText,
	// 			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
	// 		},
	// 		success: function (res) {
	// 			loadSprints()
	// 			displayTasksForSprint()
	//
	// 		}
	// 	});
	// }

	dateSelect.onchange = (event) => {

		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changeDate/',
			data: {
				taskId: id,
				date: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (res) {
				changeBlockSizeAsync(task, res.newBlockSize, res.oldBlockSize)
			}
		});
	}

	stateSelect.onchange = (event) => {
		initaliseAdjustingAreas()
		//initialiseCommonTasks(id)
		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changeState/',
			data: {
				taskId: id,
				state: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (res) {


				task.firstChild.firstChild.style.textDecoration = ""
				task.firstChild.firstChild.style.fontStyle = ""
				task.firstChild.firstChild.style.fontWeight = ""
				task.classList.add("shadow", "draggable")
				task.setAttribute("draggable", true)
				task.style.cursor = "move"
				setStoryReset(taskId)

				if (res.state === "To Do") {
					task.firstChild.firstChild.style.fontStyle = ""
					task.firstChild.firstChild.style.fontWeight = ""
					task.firstChild.firstChild.style.textDecoration = "underline"

				}

				if (res.state === "In Progress") {
					task.firstChild.firstChild.style.fontStyle = "italic"
					task.firstChild.firstChild.style.fontWeight = ""
					task.firstChild.firstChild.style.textDecoration = ""


					setStoryStarted(taskId)
				}
				if (res.state === "To Review") {
					task.firstChild.firstChild.style.fontStyle = "italic"
					task.firstChild.firstChild.style.fontWeight = "bold"
					task.firstChild.firstChild.style.textDecoration = ""
				}
				if (res.state === "Complete") {
					task.firstChild.firstChild.style.fontStyle = ""
					task.firstChild.firstChild.style.fontWeight = ""
					task.firstChild.firstChild.style.textDecoration = "line-through"
					task.firstChild.firstChild.style.textDecorationThickness = "3px"

					task.classList.remove("shadow", "draggable")
					task.setAttribute("draggable", false)
					task.style.cursor = "pointer"
					setStoryComplete(taskId)
					location.reload();

				}

			}
		});
	}
	// repeatableSelect.onchange = (event) => {
	// 	initaliseAdjustingAreas()
	// 	initialiseCommonTasks(id)
	// 	var inputText = event.target.value;
	// 	$.ajax({
	// 		type: 'POST',
	// 		url: '/agile/changeRepeatable/',
	// 		data: {
	// 			taskId: id,
	// 			repeatable: inputText,
	// 			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
	// 		},
	// 		success: function (res) {
	//
	// 		}
	// 	});
	// }
	epicSelect.onchange = (event) => {

		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changeEpic/',
			data: {
				taskId: id,
				epic: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (res) {
				location.reload();
			}
		});
	}
	prioritySelect.onchange = (event) => {
		initaliseAdjustingAreas()
		//initialiseCommonTasks(id)
		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changePriority/',
			data: {
				taskId: id,
				priority: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (res) {
				changeBlockSizeAsync(task, res.newBlockSize, res.oldBlockSize)
			}
		});
	}
	storySelect.onchange = (event) => {
		initaliseAdjustingAreas()
		// initialiseCommonTasks(id)
		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changeStory/',
			data: {
				taskId: id,
				story: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (res) {

				const task = document.getElementById(id)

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
	todSelect.onchange = (event) => {
		initaliseAdjustingAreas()
		// initialiseCommonTasks(id)
		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changeTOD/',
			data: {
				taskId: id,
				tod: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (res) {
				changeBlockSizeAsync(task, res.newBlockSize, res.oldBlockSize)


			}
		});
	}
	timeEstimateSelect.onchange = (event) => {
		initaliseAdjustingAreas()
		// initialiseCommonTasks(id)
		alertDiv.style.display = "none"
		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changeTimeEstimate/',
			data: {
				taskId: id,
				timeEstimate: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (res) {
				changeBlockSizeAsync(task, res.newBlockSize, res.oldBlockSize)
			}
		});
	}
}

function changeBlockSizeAsync(task, newBlockSize, oldBlockSize) {

	task.firstChild.classList.remove(oldBlockSize)
	task.firstChild.classList.add(newBlockSize)
	resizeAllGridItems()
	// var sprintBool = true
	// if (allTasksArea.contains(task)) {
	// 	sprintBool = false
	// }
	// var oldTaskBlockSize = task.classList
	// const el = document.createElement('div')
	//
	// if (oldTaskBlockSize.contains("verySmallBlockLone") || oldTaskBlockSize.contains("smallBlockNew") || oldTaskBlockSize.contains("mediumBlockNew")) {
	// 	if (newBlockSize === 'bigBlockNew' || newBlockSize === 'veryBigBlockNew' || newBlockSize === 'GinormousBlockNew') {
	//
	// 		if (sprintBool === true) {
	//
	// 			allSprintTasksArea.appendChild(task)
	// 		} else {
	// 			allTasksArea.appendChild(task)
	// 		}
	// 	}
	// } else {
	//
	// 	if (newBlockSize === 'verySmallBlockLone' || newBlockSize === 'smallBlockNew' || newBlockSize === 'mediumBlockNew') {
	// 		el.classList.add('verySmallBlockDiv', 'text-center')
	//
	// 		if (sprintBool === true) {
	//
	// 			allSprintTasksArea.appendChild(el)
	// 			el.appendChild(task)
	// 		} else {
	// 			allTasksArea.appendChild(el)
	// 			el.appendChild(task)
	// 		}
	// 	}
	// }
	//
	//
	// task.classList.remove("verySmallBlockLone", "smallBlockNew", "mediumBlockNew", "bigBlockNew", "veryBigBlockNew", "GinormousBlockNew")
	// task.classList.add(newBlockSize)
	displayTasksForSprint()

}

function removeAllChildNodes(parent) {
	while (parent.firstChild) {
		parent.removeChild(parent.firstChild);
	}
}

function getCheckListTasks() {
	removeAllChildNodes(checkListItems)
	$.ajax({
		type: 'GET',
		url: `/agile/getCheckListTasks/${taskId}`,
		success: function (res) {

			if (res.checkList.length === 0) {
				checkListTitle.style.display = "None"
				checkListItems.style.display = "None"
			} else {
				checkListItems.children = ""
				checkListTitle.style.display = ""
				checkListItems.style.display = ""
				res.checkList.forEach(item => {
					var input = ""

					if (item.checked === true) {
						input = `<input checked id="checkitem${item.id}" onclick="tickCheckListTask(${item.id})"
						                   style="margin-left: 10px; margin-right: 5px; font-size: 22px;"
						                   type='checkbox'>`
					} else {
						input = `<input id="checkitem${item.id}" onclick="tickCheckListTask(${item.id})"
						                   style="margin-left: 10px; margin-right: 5px; font-size: 22px;"
						                   type='checkbox'>`

					}
					var html = `<li id="checkListItem${item.id}">
									${input}
				<label 
				style="text-overflow:ellipsis; display: inline-block; overflow: hidden;width: 300px;white-space: normal;vertical-align: middle;" 
				class="" 
				for="checkitem${item.id}">${item.item}</label>
				<i  onmouseover="this.style.cursor='pointer';" onclick="deleteCheckListTask(${item.id})" style="color: red; font-size: 22px; margin-left: 10px;" class=" fa fa-trash"></i>
				</li>`
					checkListItems.insertAdjacentHTML('beforeend', html);
				})
			}
			//add items as loop, checking tick boxes if checked.

		}
	});


}

function tickCheckListTask(checkListTaskId) {
	$.ajax({
		type: 'POST',
		url: '/agile/tickCheckListTask/',
		data: {
			checkListTaskId: checkListTaskId,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {
			// console.log(res)
			getCheckListValue()
		}, error: function (e) {
			alert(e)
		}
	});
}

function deleteCheckListTask(checkListTaskId) {
	document.getElementById(`checkListItem${checkListTaskId}`).remove()
	$.ajax({
		type: 'POST',
		url: '/agile/deleteCheckListTask/',
		data: {
			checkListTaskId: checkListTaskId,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {
			getCheckListValue()
		}, error: function (e) {
			alert(e)
		}

	});
	// getCheckListTasks()

}

function addCheckListTask() {

	var text = addCheckListItem.value;
	$.ajax({
		type: 'POST',
		url: '/agile/addCheckListTask/',
		data: {
			taskId: taskId,
			text: text,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {
			if (checkListItems.children.length === 0) {
				checkListTitle.style.display = ""
				checkListItems.style.display = ""
			}


			var html = `<li id="checkListItem${res.checkListItemId}">
												<input id="checkitem${res.checkListItemId}" onclick="tickCheckListTask(${res.checkListItemId})"
						                   style="margin-left: 10px; margin-right: 5px; font-size: 22px;"
						                   type='checkbox'>
							<label 
							style="text-overflow:ellipsis; display: inline-block; overflow: hidden;width: 300px;white-space: normal;vertical-align: middle;" 
							class="" 
							for="checkitem${res.checkListItemId}">${text}</label>
							<i  onmouseover="this.style.cursor='pointer';" onclick="deleteCheckListTask(${res.checkListItemId})" style="color: red; font-size: 22px; margin-left: 10px;" class=" fa fa-trash"></i>
							</li>`
			checkListItems.insertAdjacentHTML('beforeend', html);
			getCheckListValue()
			addCheckListItem.value = ''
		}, error: function (e) {
			alert(e)
		}
	});
	// getCheckListTasks()


	//Ajax get request to get all checkList items for this task
	//if empty, you don't show the title.
	//ajax post request to make a new checl list item for this task on add
	//Ajax post request to delete check list item when deleted
	//checked ajax call.

}

function getCheckListValue() {
	$.ajax({
		type: 'GET',
		url: `/agile/getCheckListValue/${taskId}`,
		success: function (res) {
			var instantChangesDiv = document.getElementById(`instantChangesDiv${taskId}`)
			var checkListTitle = document.getElementById(`checkListTitle${taskId}`)
			if (checkListTitle) {
				checkListTitle.innerText = res.checkListData
			} else {
				var html = `<h6 id="checkListTitle${taskId}" class="text-start" style="margin-bottom: 10px;">${res.checkListData}</h6>`
				instantChangesDiv.insertAdjacentHTML('beforeend', html)
			}



		}
	});
}

function editTask() {
	window.location.href = `/agile/update/task/${taskIdVar}/`;
}

function deleteTask() {
	window.location.href = `/agile/delete/task/${taskIdVar}/`;
}