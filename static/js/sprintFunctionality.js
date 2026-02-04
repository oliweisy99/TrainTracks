function backSprint() {
	displayTasksForSprint()
	var index = allSprintsTempArrayList.indexOf(currentSprintID.id)
	if (allSprintsTempArrayList[index - 1] !== undefined) {
		sprintForwardsButton.style.opacity = "100%"
		sprintForwardsButton.style.cursor = "pointer"
		currentSprintID = allSprints[index - 1]
		currentSprintElement.innerHTML = currentSprintID.startDate + " to " + currentSprintID.endDate
		displayTasksForSprint()
	} else {
		sprintBackwardsButton.style.opacity = "0%"
		sprintBackwardsButton.style.cursor = "default"
	}
	getCurrentSprintTitle(currentSprintID.id)
	resizeAllGridItems()
	displayTasksForSprint()

}

function forwardSprint() {
	displayTasksForSprint()
	var index = allSprintsTempArrayList.indexOf(currentSprintID.id)
	if (allSprintsTempArrayList[index + 1] !== undefined) {

		sprintBackwardsButton.style.opacity = "100%"
		sprintBackwardsButton.style.cursor = "pointer"
		currentSprintID = allSprints[index + 1]
		currentSprintElement.innerHTML = currentSprintID.startDate + " to " + currentSprintID.endDate
		displayTasksForSprint()
	} else {

		sprintForwardsButton.style.opacity = "0%"
		sprintForwardsButton.style.cursor = "default"
	}
	getCurrentSprintTitle(currentSprintID.id)

	displayTasksForSprint()
	resizeAllGridItems()
}

function todaySprint() {
	currentSprintID = todaySprintID
	currentSprintElement.innerHTML = currentSprintID.startDate + " to " + currentSprintID.endDate
	displayTasksForSprint()
	sprintBackwardsButton.style.opacity = "100%"
	sprintBackwardsButton.style.cursor = "pointer"
	sprintForwardsButton.style.opacity = "100%"
	sprintForwardsButton.style.cursor = "pointer"
	var index = allSprintsTempArrayList.indexOf(currentSprintID.id)
	if (allSprintsTempArrayList[index - 1] !== undefined) {
		sprintForwardsButton.style.opacity = "100%"
		sprintForwardsButton.style.cursor = "pointer"

	} else {
		sprintBackwardsButton.style.opacity = "0%"
		sprintBackwardsButton.style.cursor = "default"
	}
	if (allSprintsTempArrayList[index + 1] !== undefined) {
		sprintBackwardsButton.style.opacity = "100%"
		sprintBackwardsButton.style.cursor = "pointer"
	} else {
		sprintForwardsButton.style.opacity = "0%"
		sprintForwardsButton.style.cursor = "default"
	}
	getCurrentSprintTitle(currentSprintID.id)
	displayTasksForSprint()
	resizeAllGridItems()

}

function getCurrentSprintTitle(currentSprintID) {
	$.ajax({
		type: 'GET',
		url: `/agile/getTaskSprintTitle/${currentSprintID}/`,
		beforeSend: function () {
			sprintSpinner.style.display = 'block'
		},
		success: function (res) {
			currentSprintElement.innerHTML = res.currentSprintTitle

		},
		complete: function () {
			// moveIncompleteTasks(currentSprintID.id)
			sprintSpinner.style.display = 'None'
		},
		error: function (err) {
			console.log(err)
		}
	});
}

function moveIncompleteTasks(currentSprint) {
	$.ajax({
		type: 'GET',
		url: `/agile/moveIncompleteTasks/${currentSprint}/`,
		success: function (res) {
			// console.log(res)
			// if (res.tasks.length !== 0) {
			// 	var title = ""
			// 	for (var index in res.tasks) {
			// 		if (index === res.tasks.length) {
			// 			title += res.tasks[index].title + '.'
			// 		} else {
			// 			title += res.tasks[index].title + ', '
			// 		}
			//
			// 	}
			//
			// 	var html = `<div data-bs-delay="100000" class="toast  fade show" role="alert" aria-live="assertive" aria-atomic="true" style="background: rgba(255, 255, 255); !important;">
			// 					<div class="toast-header">
			// 						<strong class="me-auto">Message</strong>
			// 						<small class="text-muted">just now</small>
			// 						<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
			// 					</div>
			// 					<div class="toast-body">
			// 					The following incomplete tasks from previous sprints were moved to the "All Tasks" section:
			// 					${title}
			// 					</div>
			//
			// 				</div>`
			//
			// 	toastContainer.insertAdjacentHTML('beforeend', html)
			// 	$('[data-toggle="tooltip"]').tooltip()
			// }


		},
		error: function (err) {
			console.log(err)
		}
	});
}

$(document).ready(loadSprints())


function loadSprints() {
	// adjustTimeOfDay()
	// initialiseSuggestionToggle()
	$(function () {
		$('[data-toggle="tooltip"]').tooltip()
	})
	$.ajax({
		type: 'GET',
		url: '/agile/getSprintData/',
		beforeSend: function () {
			sprintSpinner.style.display = 'block'
		},
		success: function (response) {
			allSprints = response.allSprints
			currentSprintElement.innerHTML = response.currentSprintTitle
			todaySprintID = response.currentSprint
			currentSprintID = response.currentSprint
			for (var sprints in response.allSprints) {
				allSprintsTempArrayList.push(response.allSprints[sprints].id)
			}
			checkList = response.checkList
			displayTasksForSprint()
			setVelocity(currentSprintID.id)
			getTasksToSuggestions(currentSprintID.id)
			calculateNonSprintPoints()

			if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {

				mobileEdit.style.display = ''
			}

		},
		complete: function () {
			moveIncompleteTasks(currentSprintID.id)
			sprintSpinner.style.display = 'None'


		},
		error: function (response) {
			return response;
		}
	})
}


function setTaskSprint(taskId, sprintId) {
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