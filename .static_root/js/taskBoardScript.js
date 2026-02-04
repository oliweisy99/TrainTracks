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
const prioritySelect = document.getElementById('prioritySelect');
const blockSelect = document.getElementById('blockSelect');
const storySelect = document.getElementById('storySelect');
const allComments = document.getElementById('all-comments')
const mobileEdit = document.getElementById('MobileEdit')

var checkList
var taskIdVar = 0
var interval;
var spinner
var noComments = false
var taskId = 0
var userId = 0
var currentSprintID = 0
var allSprintsTempArrayList = []
var allSprints
var pointScore = 0

function resetPoints() {
	pointsElement.innerHTML = " " + 50
}

function getPoints() {
	pointScore = pointsElement.innerText
}

function setPoints(value) {

	pointScore = parseInt(value) + parseInt(pointScore)
	if (pointScore > 50) {
		pointsElement.innerHTML = " " + 50
	} else {
		pointsElement.innerHTML = " " + pointScore
	}
	if (pointScore < 0) {
		pointsMaxTextElement.innerText = "Points Exceeded!"
		pointsElement.style.borderColor = "red";
		pointsElement.style.borderWidth = "2px";
	} else {
		pointsMaxTextElement.innerText = ""
		pointsElement.style.borderColor = "";
		pointsElement.style.borderWidth = "";
	}
}

function assignPoints(taskElement, digit) {

	var pointsToAdd = 0
	if (taskElement.classList.contains("verySmallBlockLone")) {
		pointsToAdd = 1
	}
	if (taskElement.classList.contains("smallBlockNew")) {
		pointsToAdd = 3
	}
	if (taskElement.classList.contains("mediumBlockNew")) {
		pointsToAdd = 5
	}
	if (taskElement.classList.contains("bigBlockNew")) {
		pointsToAdd = 8
	}
	if (taskElement.classList.contains("veryBigBlockNew")) {
		pointsToAdd = 13
	}
	if (taskElement.classList.contains("GinormousBlockNew")) {
		pointsToAdd = 21
	}
	getPoints()
	setPoints(-pointsToAdd * digit)
}

function backSprint() {
	resetPoints()
	var index = allSprintsTempArrayList.indexOf(currentSprintID.id)
	if (allSprintsTempArrayList[index - 1] !== undefined) {
		sprintForwardsButton.style.opacity = "100%"
		sprintForwardsButton.style.cursor = "pointer"
		currentSprintID = allSprints[index - 1]
		currentSprintElement.innerHTML = currentSprintID.startDate + " to " + currentSprintID.endDate
		displayTasksForSprint()
	} else {
		sprintBackwardsButton.style.opacity = "0%"
		sprintBackwardsButton.style.cursor = ""
	}
}

function forwardSprint() {
	resetPoints()
	var index = allSprintsTempArrayList.indexOf(currentSprintID.id)
	if (allSprintsTempArrayList[index + 1] !== undefined) {

		sprintBackwardsButton.style.opacity = "100%"
		sprintBackwardsButton.style.cursor = "pointer"
		currentSprintID = allSprints[index + 1]
		currentSprintElement.innerHTML = currentSprintID.startDate + " to " + currentSprintID.endDate
		displayTasksForSprint()
	} else {

		sprintForwardsButton.style.opacity = "0%"
		sprintForwardsButton.style.cursor = ""
	}
}

function getAvailabilityForVerySmallInVerySmall(el) {
	let elements = el.children
	let verySmallBlockCount = 0
	for (const count in elements) {

		if (elements[count].tagName === "DIV") {

			if (elements[count].style.display !== "none") {

				if (elements[count].classList.contains("verySmallBlockLone")) {

					verySmallBlockCount += 1
				}
			}
		}
	}

	if (verySmallBlockCount >= 3) {

		return "full"
	} else {
		return "space"
	}
}

function fullOrSpaceCheckForMedium(smallBlockCount, mediumBlockCount) {

	if (mediumBlockCount >= 1) {
		return "full"
	}
	if (smallBlockCount === 1) {
		return "space"
	}
	if (smallBlockCount > 1) {
		return "full"
	}
	return "space"

}

function fullOrSpaceCheckForSmall(smallBlockCount, mediumBlockCount) {
	if (mediumBlockCount === 1) {
		if (smallBlockCount === 1) {
			return "full"
		}
		return "space"
	}
	if (smallBlockCount === 3) {
		return "full"
	}
	if (smallBlockCount === 2) {
		return "space"
	}
	return "space"
}

function getAvailabilityInMedium(el, type) {
	let elements = el.children
	let mediumBlockCount = 0
	let smallBlockCount = 0

	for (const count in elements) {
		if (elements[count].tagName === "DIV") {
			if (elements[count].style.display !== "none") {
				if (elements[count].classList.contains("mediumBlockNew")) {
					mediumBlockCount += 1
				}
				if (elements[count].classList.contains("smallBlockNew")) {
					smallBlockCount += 1
				}
			}
		}
	}

	if (type === "small") {

		return fullOrSpaceCheckForSmall(smallBlockCount, mediumBlockCount)
	}
	if (type === "medium") {

		return fullOrSpaceCheckForMedium(smallBlockCount, mediumBlockCount)
	}
}

function checkVerySmallBlockDiv(sprintBool) {

	var verySmallBlockDivs
	if (sprintBool) {
		verySmallBlockDivs = allSprintTasksArea.querySelectorAll('.verySmallBlockDiv')
	} else {
		verySmallBlockDivs = allTasksArea.querySelectorAll('.verySmallBlockDiv')
	}

	if (verySmallBlockDivs.length === 0) {
		return false
	} else {
		var returnVal = false
		verySmallBlockDivs.forEach(el => {
			const spaceCheck = getAvailabilityForVerySmallInVerySmall(el)
			if (spaceCheck === "space") {
				returnVal = el
			}
		})
		return returnVal
	}
}

function checkMediumBlocks(type, sprintBool) {

	var mediumBlockDivs
	if (sprintBool) {
		mediumBlockDivs = allSprintTasksArea.querySelectorAll('.mediumBlockDiv')
	} else {
		mediumBlockDivs = allTasksArea.querySelectorAll('.mediumBlockDiv')
	}


	if (mediumBlockDivs.length === 0) {

		return false
	} else {
		var returnVal = false
		var spaceCheck = false
		mediumBlockDivs.forEach(el => {
			if (type === "small") {
				spaceCheck = getAvailabilityInMedium(el, "small")

			}
			if (type === "medium") {
				spaceCheck = getAvailabilityInMedium(el, "medium")

			}
			if (spaceCheck === "space") {
				returnVal = el
			}
		})
		return returnVal
	}
}

function arrangeInitialBlocks(task, sprintBool) {

	if (task.classList.contains("verySmallBlockLone")) {
		const checkVerySmallBlocks = checkVerySmallBlockDiv(sprintBool)

		if (checkVerySmallBlocks === false) {
			const el = document.createElement('div')
			el.classList.add('verySmallBlockDiv', 'text-center')
			if (sprintBool === true) {
				allSprintTasksArea.appendChild(el)
				el.appendChild(task)
			} else {
				allTasksArea.appendChild(el)
				el.appendChild(task)
			}

		} else {
			checkVerySmallBlocks.appendChild(task)
		}

	}

	if (task.classList.contains("smallBlockNew")) {

		const checkMedium = checkMediumBlocks("small", sprintBool)

		if (checkMedium === false) {
			const el = document.createElement('div')
			el.classList.add('mediumBlockDiv', 'text-center')
			if (sprintBool === true) {
				allSprintTasksArea.appendChild(el)
				el.appendChild(task)
			} else {
				allTasksArea.appendChild(el)
				el.appendChild(task)
			}
		} else {

			checkMedium.appendChild(task)
		}
	}
	if (task.classList.contains("mediumBlockNew")) {
		const checkMedium = checkMediumBlocks("medium", sprintBool)
		if (checkMedium === false) {

			const el = document.createElement('div')
			el.classList.add('mediumBlockDiv', 'text-center')
			if (sprintBool === true) {
				allSprintTasksArea.appendChild(el)
				el.appendChild(task)
			} else {
				allTasksArea.appendChild(el)
				el.appendChild(task)
			}
		} else {
			checkMedium.appendChild(task)
		}
	}
}

function blockSet(task) {
	var mediumBlockDivs = document.querySelectorAll('.mediumBlockDiv')
	var verySmallBlockDivs = document.querySelectorAll('.verySmallBlockDiv')

	mediumBlockDivs.forEach(block => {

		if (block.contains(task)) {

			block.style.display = ""
		}
	})
	verySmallBlockDivs.forEach(block => {
		if (block.contains(task)) {

			block.style.display = ""
		}
	})
}

function blockClean() {

	var mediumBlockDivs = document.querySelectorAll('.mediumBlockDiv')
	var verySmallBlockDivs = document.querySelectorAll('.verySmallBlockDiv')

	mediumBlockDivs.forEach(block => {
		block.style.display = "none"

	})
	verySmallBlockDivs.forEach(block => {
		block.style.display = "none"
	})
}

function displayTasksForSprint() {
	blockClean()
	resetPoints()
	movableTasks.forEach(task => {
		if (allSprintTasksArea.contains(task)) {

			var arrayIndex = checkList.task.indexOf(parseInt(task.id))
			var sprint = checkList.sprint[arrayIndex]

			if (currentSprintID.id === sprint) {
				task.style.display = ""
				assignPoints(task, 1)
				arrangeInitialBlocks(task, true)
				blockSet(task)

			} else {
				task.style.display = "none"
			}
		}
		if (allTasksArea.contains(task)) {

			arrangeInitialBlocks(task, false)
			blockSet(task)
		}
	})
}

$(document).ready(function loadSprints() {
	$.ajax({
		type: 'GET',
		url: '/agile/getSprintData/',
		beforeSend: function () {
			sprintSpinner.style.display = 'block'
		},
		success: function (response) {
			allSprints = response.allSprints
			currentSprintElement.innerHTML = response.currentSprint.startDate + " to " + response.currentSprint.endDate
			currentSprintID = response.currentSprint
			for (var sprints in response.allSprints) {
				allSprintsTempArrayList.push(response.allSprints[sprints].id)
			}

			checkList = response.checkList
			if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {

				mobileEdit.style.display = ''

			}

		},
		complete: function () {

			sprintSpinner.style.display = 'None'
			displayTasksForSprint()


		},
		error: function (response) {
			return response;
		}
	})
})

function setTaskSprint(taskId, sprintId) {
	$.ajax({
		type: 'GET',
		url: `/agile/setTaskSprint/${taskId}/${sprintId}`,
		success: function (res) {
			console.log(`res: `)
			console.log(res)
			checkList = res.checkList
			console.log('checkList:')
			console.log(checkList)
		},
		error: function (err) {
			console.log(err)
		}
	});
}


function moveableDragCheck(task, startBlock) {
	var parentDiv = task.parentElement
	var parentDivChildren = task.parentElement.children
	var element
	var isEmpty = true
	var elementsToMove = []
	for (element in parentDivChildren) {
		var blockElement = parentDivChildren[element]
		if (blockElement.tagName === "DIV") {
			if (blockElement.style.display !== "none") {
				if (blockElement !== task) {

					elementsToMove.push(blockElement)
					isEmpty = false
				}
			}
		}

	}
	if (parentDiv.classList.contains("mediumBlockDiv")) {

		if (isEmpty) {
			parentDiv.classList.add("dragging")

		} else {
			const newEl = document.createElement('div')
			newEl.classList.add('mediumBlockDiv')
			for (element in elementsToMove) {
				newEl.appendChild(elementsToMove[element])
			}
			if (startBlock === "sprint") {
				allSprintTasksArea.appendChild(newEl)
			} else {
				allTasksArea.appendChild(newEl)
			}


			parentDiv.classList.add("dragging")

		}
	}
	if (parentDiv.classList.contains("verySmallBlockDiv")) {
		if (isEmpty) {
			parentDiv.classList.add("dragging")
		} else {

			const newEl = document.createElement('div')
			newEl.classList.add('verySmallBlockDiv')
			for (element in elementsToMove) {
				newEl.appendChild(elementsToMove[element])
			}

			if (startBlock === "sprint") {
				allSprintTasksArea.appendChild(newEl)
			} else {
				allTasksArea.appendChild(newEl)
			}
			parentDiv.classList.add("dragging")

		}
	}


}


movableTasks.forEach(task => {

	task.addEventListener("mouseenter", () => {
		if (task.classList.contains("verySmallBlock") || task.classList.contains("smallBlock")) {
			task.style.height = "200px"
			task.style.width = "200px"
			const el = document.createElement('span')
			el.innerHTML = `<strong> ${task.getAttribute("date")} </strong> `
			task.firstChild.firstChild.textContent = task.title
			task.firstChild.firstChild.appendChild(el)
		}

	})
	task.addEventListener("mouseleave", () => {
		if (task.classList.contains("verySmallBlock") || task.classList.contains("smallBlock")) {
			task.style.height = ""
			task.style.width = ""
			task.firstChild.firstChild.textContent = ""
		}
	})

	let startBlock = ""
	let endBlock = ""
	task.addEventListener('dragstart', () => {
		taskAreas.forEach(taskArea => {
			if (taskArea.contains(task)) {
				if (taskArea.id === "allSprintTasksArea") {
					startBlock = "sprint"
				} else {
					startBlock = "all"
				}
			}
		})
		task.classList.add('dragging')
		moveableDragCheck(task, startBlock)


	})

	task.addEventListener('dragend', () => {
		task.parentElement.classList.remove('dragging')
		task.classList.remove('dragging')
		taskAreas.forEach(taskArea => {
			if (taskArea.contains(task)) {

				if (taskArea.id === "allSprintTasksArea") {
					endBlock = "sprint"
					if (startBlock !== endBlock) {
						assignPoints(task, 1)
					}

					setTaskSprint(task.id, currentSprintID.id)
				} else {
					endBlock = "all"
					if (startBlock !== endBlock) {
						assignPoints(task, -1)
					}

					setTaskSprint(task.id, null)
				}
			}
		})

	})
})

taskAreas.forEach(taskArea => {
	taskArea.addEventListener('dragover', e => {
		e.preventDefault()
		const afterTask = getTaskAfterMove(taskArea, e.clientY)
		const movable = document.querySelector('.dragging')
		if (afterTask == null) {
			taskArea.appendChild(movable)
		} else {
			taskArea.insertBefore(movable, afterTask)
		}
	})
})

function getTaskAfterMove(container, y) {
	const movableTasks = [...container.querySelectorAll('.draggable:not(.dragging)')]

	return movableTasks.reduce((closestTask, hoveredTask) => {
		const taskArea = hoveredTask.getBoundingClientRect()
		const spaceDifference = y - taskArea.top - taskArea.height / 2
		if (spaceDifference < 0 && spaceDifference > closestTask.offset) {
			return {offset: spaceDifference, element: hoveredTask}
		} else {
			return closestTask
		}
	}, {offset: Number.NEGATIVE_INFINITY}).element
}

function getTaskById(id) {

	spinner = document.getElementById('CommentSpinner')
	taskId = id
	var url_task_mask = `/agile/fetchTask/${id}/`

	$.ajax({
		type: 'GET',
		url: url_task_mask,
		beforeSend: function () {
			spinner.style.display = 'block'
		},
		success: function (response) {
			$(document).ready(function () {
				$('#View-Task').modal('show');
			});

			taskIdVar = response.task[0].id;

			if (response.task[0].id === 127) {

			}
			userId = response.task[0].user_id;
			if (response.epic !== "") {
				newTitle = `<strong><i>` + response.epic + `</i></strong>` + ": " + response.task[0].title
			} else {
				newTitle = response.task[0].title
			}
			let desc = response.task[0].description === '' ? '-' : response.task[0].description
			let dueDate = response.task[0].dueDate === '' ? '-' : response.task[0].dueDate
			let sprint = response.sprint === '' ? '-' : response.sprint

			document.getElementById('View-Task-Title').innerHTML = newTitle
			document.getElementById('View-Task-Description').innerHTML = desc
			document.getElementById('View-Task-DueDate').innerHTML = dueDate
			document.getElementById('View-Task-Sprint').innerHTML = sprint

			stateSelect.value = response.task[0].state
			blockSelect.value = response.task[0].blockSize
			prioritySelect.value = response.task[0].priority
			storySelect.value = response.task[0].storyType

			$("#all-comments").empty();
			getMessages(id)
		},
		error: function (response) {
			return response;
		}
	});

	stateSelect.onchange = (event) => {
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
				const task = document.getElementById(id)

				task.firstChild.firstChild.style.textDecoration = ""
				task.firstChild.firstChild.style.fontStyle = ""
				task.firstChild.firstChild.style.fontWeight = ""
				if (res.state === "To Do") {
					task.firstChild.firstChild.style.fontStyle = ""
					task.firstChild.firstChild.style.fontWeight = ""
					task.firstChild.firstChild.style.textDecoration = "underline"
				}
				if (res.state === "In Progress") {
					task.firstChild.firstChild.style.fontStyle = "italic"
					task.firstChild.firstChild.style.fontWeight = ""
					task.firstChild.firstChild.style.textDecoration = ""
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
					task.firstChild.firstChild.style.textDecorationThickness = "2px"

				}

			}
		});
	}
	blockSelect.onchange = (event) => {

		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changeBlock/',
			data: {
				taskId: id,
				block: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (data) {
				location.reload();
			}
		});
	}
	prioritySelect.onchange = (event) => {
		var inputText = event.target.value;
		$.ajax({
			type: 'POST',
			url: '/agile/changePriority/',
			data: {
				taskId: id,
				priority: inputText,
				csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
			},
			success: function (data) {
			}
		});
	}
	storySelect.onchange = (event) => {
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

				if (res.story === "Task") {
					task.style.background = "rgb(212,255,185)"
				}
				if (res.story === "Feature") {
					task.style.background = "rgb(185,255,255)"
				}
				if (res.story === "Issue") {
					task.style.background = "rgb(207,159,156)"
				}
				if (res.story === "Bug") {
					task.style.background = "rgb(255,189,185)"
				}
				if (res.story === "Chore") {
					task.style.background = "rgb(216,185,255)"
				}
				if (res.story === "Activity") {
					task.style.background = "rgb(185,205,255)"
				}
			}
		});
	}
}

function getMessages(id) {
	var url_comment_mask = `/agile/fetchComments/${id}/`
	interval = setInterval(function () {
		$.ajax({
			type: 'GET',
			url: url_comment_mask,
			success: function (response) {
				var html = ''
				if (response.comments.length === 0) {
					noComments = true
					html = '<p id="noComments" style="margin-bottom: -5px;">No Comments</p>'
					allComments.innerHTML += html
				}
				for (var key in response.comments) {
					commentId = 'comment' + response.comments[key].id;
					html = '<div style="width: 100%;padding: 15px;border-radius: 5px;border: 2px solid rgb(235,235,235); margin-bottom: 10px;" id=' + commentId + '>' +
						'<p style="margin-top: 0px;margin-bottom: 0px;text-align: left;font-size: 13px;"><strong>' + response.comments[key].datePosted + '</strong></p>' +
						'<p style="margin-top: 0px;text-align: left;" id="commentMessage">' + response.comments[key].message + '</p>' +
						'<div style="height: 15px;">' +
						'<i onclick="deleteComment(' + response.comments[key].id + ')" class="fa fa-trash float-end" style="font-size: 20px;color: rgb(255,15,0); cursor: pointer;"></i></div></div>'
					allComments.innerHTML += html
				}
			},
			complete: function () {
				spinner.style.display = 'None'
				clearInterval(interval)
			},
			error: function (response) {

				return response;
			}
		})
	}, 1000);
}


$(document).on('submit', '#add-comment-form', function (e) {
	var addComment = $('#add-comment').val();
	e.preventDefault();
	$.ajax({
		type: 'POST',
		url: '/agile/addComment/',
		data: {
			taskId: taskIdVar,
			comment: addComment,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {

			if (noComments) {
				document.getElementById('noComments').style.display = 'None'
			}
			commentId = 'comment' + res.commentId;
			var html = ''
			html = '<div style="width: 100%;padding: 15px;border-radius: 5px;border: 2px solid rgb(235,235,235); margin-bottom: 10px;" id="' + commentId + '">' +
				'<p style="margin-top: 0px;margin-bottom: 0px;text-align: left;font-size: 13px;"><strong>' + "Now!" + '</strong></p>' +
				'<p style="margin-top: 0px;text-align: left;">' + addComment + '</p>' +
				'<div style="height: 15px;">' +
				'<i onclick="deleteComment(' + res.commentId + ')" class="fa fa-trash float-end" style="font-size: 20px;color: rgb(255,15,0); cursor: pointer;"></i></div></div>'
			allComments.innerHTML += html
			document.getElementById('add-comment').value = ''

		}
	});
});

function deleteComment(cid) {

	$.ajax({
		type: 'POST',
		url: '/agile/deletecomment/',
		data: {
			cid: cid,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function () {
			commentId = 'comment' + cid
			commentDiv = document.getElementById(commentId)
			commentDiv.remove()
		}
	});
}

function editTask() {
	window.location.href = `/agile/update/task/${taskIdVar}/`;
}

function deleteTask() {
	window.location.href = `/agile/delete/task/${taskIdVar}/`;
}

var mobileEditingBool = false

function setTaskSprintForMobile(taskId, sprintId) {
	$.ajax({
		type: 'GET',
		url: `/agile/setTaskSprint/${taskId}/${sprintId}`,
		success: function (res) {
			checkList = res.checkList
			displayTasksForSprint()
		},
		error: function (err) {
			console.log(err)
		}
	});
}

function moveTaskForMobile(taskId) {

	var taskToMove = document.getElementById(taskId)
	if (allSprintTasksArea.contains(taskToMove)) {
		setTaskSprintForMobile(taskId, null)
		allTasksArea.appendChild(taskToMove)
	} else {
		setTaskSprintForMobile(taskId, currentSprintID.id)
		allSprintTasksArea.appendChild(taskToMove)
	}

}

function editTasksForMobile() {
	if (!mobileEditingBool) {
		mobileEdit.innerHTML = `<strong><em>Stop Moving</em></strong>`
		mobileEditingBool = true
		movableTasks.forEach(task => {
			task.firstChild.setAttribute('onclick', `moveTaskForMobile(${task.id})`)
		})

	} else {
		mobileEdit.innerHTML = `<strong><em>Move Tasks</em></strong>`
		location.reload();
	}

}
