function getAvailabilityForVerySmallInVerySmall(el) {
	let elements = el.children
	let verySmallBlockCount = 0
	for (const count in elements) {

		if (elements[count].tagName === "DIV") {

			if (elements[count].style.display !== "none") {

				if (elements[count].classList.contains("verySmallBlockLone")) {

					verySmallBlockCount += 1
				}
			} else {
				return "full"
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
		if (smallBlockCount === 2) {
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
			} else {
				return "full"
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
		var isSet = false
		mediumBlockDivs.forEach(el => {
			if (isSet !== true) {
				if (type === "small") {
					spaceCheck = getAvailabilityInMedium(el, "small")

				}
				if (type === "medium") {
					spaceCheck = getAvailabilityInMedium(el, "medium")
				}

				if (spaceCheck === "space") {

					isSet = true
					returnVal = el
				}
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

function orderBlockDivs() {
	var verySmallBlockDivsAll = allTasksArea.querySelectorAll('.verySmallBlockDiv')
	var verySmallBlockDivsSprint = allSprintTasksArea.querySelectorAll('.verySmallBlockDiv')
	var mediumBlockDivsAll = allTasksArea.querySelectorAll('.mediumBlockDiv')

	var mediumBlockDivsSprint = allSprintTasksArea.querySelectorAll('.mediumBlockDiv')

	blockReturnListSprint = []
	blockReturnListAll = []
	smallBlockDivListAll = []
	smallBlockDivListSprint = []
	mediumBlockDivListAll = []
	mediumBlockDivListSprint = []

	verySmallBlockDivsAll.forEach(blockDiv => {
		if (blockDiv.style.display !== "none") {
			smallBlockDivListAll.push(blockDiv)
			blockDiv.remove()
		}
	})

	verySmallBlockDivsSprint.forEach(blockDiv => {
		if (blockDiv.style.display !== "none") {
			smallBlockDivListSprint.push(blockDiv)
			blockDiv.remove()
		}
	})

	mediumBlockDivsAll.forEach(blockDiv => {
		if (blockDiv.style.display !== "none") {
			mediumBlockDivListAll.push(blockDiv)
			blockDiv.remove()
		}
	})

	mediumBlockDivsSprint.forEach(blockDiv => {
		if (blockDiv.style.display !== "none") {
			mediumBlockDivListSprint.push(blockDiv)
			blockDiv.remove()
		}
	})

	blockReturnListSprint.concat(mediumBlockDivListSprint, smallBlockDivListSprint).forEach(block => {

		allSprintTasksArea.appendChild(block)
	})

	blockReturnListAll.concat(mediumBlockDivListAll, smallBlockDivListAll).forEach(block => {

		allTasksArea.appendChild(block)
	})


}

function orderMoveableTasks() {
	returnList = []
	verySmallList = []
	smallList = []
	mediumList = []
	bigList = []
	veryBigList = []
	ginormousList = []

	movableTasks.forEach(task => {

		if (task.classList.contains("verySmallBlockLone")) {
			verySmallList.push(task)
		}
		if (task.classList.contains("smallBlockNew")) {
			smallList.push(task)
		}
		if (task.classList.contains("mediumBlockNew")) {
			mediumList.push(task)
		}
		if (task.classList.contains("bigBlockNew")) {
			bigList.push(task)
		}
		if (task.classList.contains("veryBigBlockNew")) {
			veryBigList.push(task)
		}
		if (task.classList.contains("GinormousBlockNew")) {
			ginormousList.push(task)
		}
	})

	return (returnList.concat(ginormousList, veryBigList, bigList, mediumList, smallList, verySmallList))
}


function displayTasksForSprint() {
	// blockClean()
	calculateNonSprintPoints()
	movableTasks.forEach(task => {

		if (allSprintTasksArea.contains(task)) {


			var arrayIndex = checkList.task.indexOf(parseInt(task.id))
			var sprint = checkList.sprint[arrayIndex]

			if (currentSprintID.id === sprint) {

				task.style.display = ""
				// arrangeInitialBlocks(task, true)
				// blockSet(task)

			} else {

				task.style.display = "none"
			}
		}
		// if (allTasksArea.contains(task)) {
		//
		// 	arrangeInitialBlocks(task, false)
		// 	blockSet(task)
		// }
	})
	// orderBlockDivs()
	calculateAndSetSprintPoints()
}
