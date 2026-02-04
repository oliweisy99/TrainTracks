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
			const el = document.createElement('div')
			el.classList.add('mediumBlockNew')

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

function checkChildren(parentElement, task, firstChild) {


	if (parentElement.classList.contains("mediumBlockDiv")) {
		if (firstChild.classList.contains("mediumBlockNew")) {
			console.log('inserting')
			const el = document.createElement('div')
			el.classList.add('mediumBlockNew')
			el.style.opacity = '0'
			el.id = 'tempMove'
			task.parentElement.insertBefore(el, task)
		} else {
			const el = document.createElement('div')
			el.classList.add('smallBlockNew')
			el.style.opacity = '0'
			el.id = 'tempMove'
			task.parentElement.insertBefore(el, task)
			task.parentElement.insertBefore(el, task)
		}

	}
	if (parentElement.classList.contains("verySmallBlockDiv")) {

		if (firstChild.classList.contains("verySmallBlockLone")) {
			const el = document.createElement('div')
			el.classList.add('verySmallBlockLone')
			el.style.opacity = '0'
			el.id = 'tempMove'
			task.parentElement.insertBefore(el, task)
			task.parentElement.insertBefore(el, task)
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
		var taskParent = task.parentElement
		var firstChild = taskParent.firstChild
		var lastChild = taskParent.lastElementChild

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
		if (lastChild === task && firstChild !== task) {
			checkChildren(taskParent, task, firstChild)
		}

	})

	task.addEventListener('dragend', () => {

		task.parentElement.classList.remove('dragging')
		task.classList.remove('dragging')
		taskAreas.forEach(taskArea => {
			if (taskArea.contains(task)) {

				if (taskArea.id === "allSprintTasksArea") {
					setTaskSprint(task.id, currentSprintID.id)
				} else {
					setTaskSprint(task.id, null)

				}
			}
		})
	})
})

taskAreas.forEach(taskArea => {

	taskArea.addEventListener('dragover', e => {

		if (document.getElementById('tempMove') !== null) {

			document.getElementById('tempMove').remove()
		}
		e.preventDefault()
		const afterTask = getTaskAfterMove(taskArea, e.clientY)
		const movable = document.querySelector('.dragging')
		try {
			if (afterTask == null) {
			taskArea.appendChild(movable)
		} else {
			if (afterTask.parentElement.classList.contains("blockDiv")) {
				taskArea.insertBefore(movable, afterTask)
			} else {
				taskArea.insertBefore(movable, afterTask.parentElement)
			}

		}
		} catch (e) {
			alert('An error occurred. Please refresh the page!')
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