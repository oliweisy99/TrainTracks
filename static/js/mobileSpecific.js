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