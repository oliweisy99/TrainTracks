function adjustPriority(task, newPriority, answer, suggestionID) {
	$.ajax({
		type: 'POST',
		url: '/agile/adjustPriority/',
		data: {
			taskId: task,
			newPriority: newPriority,
			answer: answer,
			suggestionID: suggestionID,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {

			location.reload()
		}
	});
}


function adjustTimeEstimate(task, newTimeEstimate, answer, suggestionId) {
	$.ajax({
		type: 'POST',
		url: '/agile/adjustTimeEstimate/',
		data: {
			taskId: task,
			newTimeEstimate: newTimeEstimate,
			answer: answer,
			suggestionId: suggestionId,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {

			location.reload()
		}
	});
}

function adjustTimeOfDayYesOrNo(task, newTimeOfDay, answer, suggestionId) {
	$.ajax({
		type: 'POST',
		url: '/agile/timeOfDayAdjust/',
		data: {
			taskId: task,
			newTimeOfDay: newTimeOfDay,
			answer: answer,
			suggestionId: suggestionId,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {

			location.reload()
		}
	});
}


function adjustPriorityNo() {
	prioritySuggestion.style.display = "none"
}

function adjustTimeEstimateNo() {
	suggestion.style.display = "none"
}

function initaliseAdjustingAreas() {
	alertDiv.style.display = "none"
	stateAdjustment.style.display = "none"
	prioritySuggestion.style.display = "none"
	suggestion.style.display = "none"

}

function getTasksToSuggestions(currentSprintID) {

	// $.ajax({
	// 	type: 'GET',
	// 	url: `/agile/adjustTimeOfDay/`,
	// 	success: function (res) {
	// 		console.log(res)
	// 		if (res.stories.length !== 0) {
	//
	// 			showTasksToAdjustTimeOfDay(res.stories, res.timeOfDay)
	// 		}
	//
	// 	}
	// });


	$.ajax({
		type: 'GET',
		url: `/agile/getTasksToSuggestions/${currentSprintID}/`,
		success: function (res) {
			//Common tasks

			res.allTasks.forEach(task => {
				$.ajax({
					type: 'GET',
					url: `/agile/commonTasks/${task.id}/`,
					success: function (res) {
						// console.log(res)
						if (res.suggestion) {
							// if suggestion is on.
							//get task and adjust the data on the front end.

							var priorityAdjust = ``
							var timeEstimateAdjust = ``
							var timeOfDayAdjust = ``

							if ((res.suggestion[0].newPriority !== "None" && res.suggestion[0].newPriority !== "False") && res.suggestion[0].hasAcceptedPriorityChange !== "No" && res.suggestion[0].hasAcceptedPriorityChange !== "Yes") {
								var oldPriority = ''
								if (res.suggestion[0].oldPriority === null) {
									oldPriority = 'Not Set'
								} else {
									oldPriority = res.suggestion[0].oldPriority
								}
								priorityAdjust = `<div class="toast-body">
									Change the priority of this task from <strong>${oldPriority}</strong> to <strong>${res.suggestion[0].newPriority}</strong>?
									<br><br>
									<input type="button" name="Yes" value="Yes" class="btn btn-success"
                                      onclick="adjustPriority(${task.id}, '${res.suggestion[0].newPriority}', 'Yes',${res.suggestion[0].id})"
                                     >
                                    <input type="button" name="No" value="No" class="btn btn-danger" 
									style="margin-left: 10px;" onclick="adjustPriority(${task.id}, '${res.suggestion[0].newPriority}', 'No', ${res.suggestion[0].id})">
			
								</div>`
							}
							if (res.suggestion[0].changingBecauseOfTime === "True" && res.suggestion[0].hasAcceptedTimeOfDayChange !== "No" && res.suggestion[0].hasAcceptedTimeOfDayChange !== "Yes"  && res.suggestion[0].newtimeOfDayChange !== "False") {
								var oldTimeOfday = ''
								if (res.suggestion[0].oldTimeOfDayChange === null) {
									oldTimeOfday = 'Not Set'
								} else {
									oldTimeOfday = res.suggestion[0].oldTimeOfDayChange
								}
								timeOfDayAdjust = `<div class="toast-body">
									Change the time of day to focus on from <strong>${oldTimeOfday}</strong> to <strong>${res.suggestion[0].newtimeOfDayChange}</strong>?
									<br><br>
									<input type="button" name="Yes" value="Yes" class="btn btn-success"
                                     onclick="adjustTimeOfDayYesOrNo(${task.id}, '${res.suggestion[0].newtimeOfDayChange}', 'Yes', ${res.suggestion[0].id})">
                                    <input type="button" name="No" value="No" class="btn btn-danger" 
									style="margin-left: 10px;" onclick="adjustTimeOfDayYesOrNo(${task.id}, '${res.suggestion[0].newtimeOfDayChange}', 'No', ${res.suggestion[0].id})">
				
								</div>`
							}
							if ((res.suggestion[0].newTimeEstimate !== null || res.suggestion[0].newTimeEstimate !== "None") && res.suggestion[0].hasAcceptedTimeEstimateChange !== "No" && res.suggestion[0].hasAcceptedTimeEstimateChange !== "Yes" && res.suggestion[0].newTimeEstimate !== "False") {
								timeEstimateAdjust = `<div class="toast-body">
									Change the time estimate from <strong>${res.suggestion[0].oldTimeEstimate}</strong> to <strong>${res.suggestion[0].newTimeEstimate}</strong>?
									<br><br>
									<input type="button" name="Yes" value="Yes" class="btn btn-success"
                                     onclick="adjustTimeEstimate(${task.id},'${res.suggestion[0].newTimeEstimate}', 'Yes',${res.suggestion[0].id} )">
                                    <input type="button" name="No" value="No" class="btn btn-danger" 
									style="margin-left: 10px;" onclick="adjustTimeEstimate(${task.id},'${res.suggestion[0].newTimeEstimate}', 'No', ${res.suggestion[0].id})">
				
								</div>`
							}
							if (!(timeEstimateAdjust === '' && priorityAdjust === '' && timeOfDayAdjust === '')) {

								var html = `<div id="Toast${task.id}" data-bs-delay="100000" class="toast  fade show" role="alert" aria-live="assertive" aria-atomic="true" style="background: rgba(255, 255, 255); !important;">
								<div class="toast-header">
									<i class="fa fa-exclamation-circle float-start"
            style="font-size: 22px; margin-right: 10px; color: #FDC108; z-index: 100" data-toggle="tooltip" data-placement="left" 
			title="This suggestion is based on statistical analysis of similar tasks."></i> <strong class="me-auto">Suggestion</strong>
									<small class="text-muted">just now</small>
									<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
								</div>
								<div class="toast-body">
								Tasks similar to <strong>${task.title}</strong> tend to be <strong>${res.suggestion[0].estimate}</strong>.
								We suggest making the following adjustments to the task:
								</div>
								${timeEstimateAdjust}
								${timeOfDayAdjust}
								${priorityAdjust}
							</div>`

								toastContainer.insertAdjacentHTML('beforeend', html)
								$('[data-toggle="tooltip"]').tooltip()
							}
						}
					}


					// 			if (res.newTimeEstimate) {
					//
					// 				html = `<div id="Toast${task.id}" data-bs-delay="100000" class="toast  fade show" role="alert" aria-live="assertive" aria-atomic="true" style="background: rgba(255, 255, 255); !important;">
					// 					<div class="toast-header">
					// 						<i class="fa fa-exclamation-circle float-start"
					// style="font-size: 22px; margin-right: 10px; color: #FDC108; z-index: 100" data-toggle="tooltip" data-placement="left"
					// title="Analysis suggests that tasks with similar attributes to this one tends to be ${res.estimated}."></i> <strong class="me-auto">Suggestion</strong>
					// 						<small class="text-muted">just now</small>
					// 						<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
					// 					</div>
					// 					<div class="toast-body">
					// 						Would you like <strong>${task.title}</strong> to be adjusted setting the time estimate value to: <strong>${res.newTimeEstimate}</strong>?
					// 			<br><br>
					// 						<input type="button" name="Yes" value="Yes" class="btn btn-success"
					//                          onclick="adjustTimeEstimateYes(${task.id}, '${res.newTimeEstimate}')">
					//                         <input type="button" name="No" value="No" class="btn btn-danger"
					// 						style="margin-left: 10px;" onclick="removeToast('${task.id}')">
					//
					// 					</div>
					// 				</div>`
					// 				toastContainer.insertAdjacentHTML('beforeend', html)
					// 				$('[data-toggle="tooltip"]').tooltip()
					// 			}
					// 			if (res.priorityAdjustmentTimeOfDay !== false && res.priorityAdjustment[0] !== false) {
					// 				html = `<div id="Toast${task.id}" data-bs-delay="100000" class="toast  fade show" role="alert" aria-live="assertive" aria-atomic="true" style="background: rgba(255, 255, 255); !important;">
					// 					<div class="toast-header">
					// 						<i class="fa fa-exclamation-circle float-start"
					// style="font-size: 22px; margin-right: 10px; color: #FDC108; z-index: 100" data-toggle="tooltip" data-placement="left"
					// title="Analysis suggests that tasks with similar attributes to this one tends to be ${res.estimated},
					// 	especially when the time of day preference to work is the ${res.priorityAdjustmentTimeOfDay}."></i> <strong class="me-auto">Suggestion</strong>
					// 						<small class="text-muted">just now</small>
					// 						<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
					// 					</div>
					// 					<div class="toast-body">
					// 						Would you like <strong>${task.title}</strong> to be adjusted setting the priority value to: <strong>${res.priorityAdjustment[0]}</strong>?
					// 				<br><br>
					// 						<input type="button" name="Yes" value="Yes" class="btn btn-success"
					//                          onclick="adjustPriorityYes(${task.id}, '${res.priorityAdjustment[0]}')">
					//                         <input type="button" name="No" value="No" class="btn btn-danger"
					// 						style="margin-left: 10px;" onclick="removeToast('${task.id}')">
					//
					// 					</div>
					// 				</div>`
					// 				toastContainer.insertAdjacentHTML('beforeend', html)
					// 				$('[data-toggle="tooltip"]').tooltip()
					// 			} else {
					// 				if (res.priorityAdjustment[0] !== false && res.priorityAdjustment !== false) {
					//
					// 					html = `<div id="Toast${task.id}" data-bs-delay="100000" class="toast fade show" role="alert" aria-live="assertive" aria-atomic="true" style="background: rgba(255, 255, 255); !important;">
					// 					<div class="toast-header">
					// 						<i class="fa fa-exclamation-circle float-start"
					// style="font-size: 22px; margin-right: 10px; color: #FDC108; z-index: 100" data-toggle="tooltip" data-placement="left"
					// title="Analysis suggests that tasks with similar attributes to this one tends to be ${res.estimated}."></i> <strong class="me-auto">Suggestion</strong>
					// 						<small class="text-muted">just now</small>
					// 						<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
					// 					</div>
					// 					<div class="toast-body">
					// 						Would you like <strong>${task.title}</strong> to be adjusted setting the priority value to: <strong>${res.priorityAdjustment[0]}</strong>?<br><br>
					// 						<input type="button" name="Yes" value="Yes" class="btn btn-success"
					//                          onclick="adjustPriorityYes(${task.id}, '${res.priorityAdjustment[0]}')">
					//                         <input type="button" name="No" value="No" class="btn btn-danger"
					// 						style="margin-left: 10px;" onclick="removeToast('${task.id}')">
					//
					// 					</div>
					// 				</div>`
					//
					// 					toastContainer.insertAdjacentHTML('beforeend', html)
					// 					$('[data-toggle="tooltip"]').tooltip()
					//
					// 				}
					// 			}


				});


			})
		},
		error: function (response) {

			alert(response)
		}
		//	repeat for adjustTimeOfDay

	});
	$(".toast").toast('show');

}

function initialiseCommonTasks(task) {
	$.ajax({
		type: 'GET',
		url: `/agile/commonTasks/${task}`,
		success: function (res) {

			$(function () {
				$('[data-toggle="tooltip"]').tooltip()
			})
			if (res.newTimeEstimate) {

				suggestion.style.display = ""
				suggestionButtonDiv.innerHTML = `<strong>Suggestion: </strong> 
			<i class="fa fa-exclamation-circle float-start"
            style="font-size: 22px; margin-right: 10px; color: #FDC108" data-toggle="tooltip" data-placement="left" 
			title="Analysis suggests that tasks with similar attributes to this one tends to be ${res.estimated}."></i><br> 
				<h6 style="margin-right:15px; margin-top: 5px;">
					Would you like this story to be adjusted setting the time estimate value to: "${res.newTimeEstimate}"?</h6>
					<input type="button" name="Yes" value="Yes" class="btn btn-success"
				                                     onclick="adjustTimeEstimateYes(${task}, '${res.newTimeEstimate}')">
                    <input type="button" name="No" value="No" class="btn btn-danger" 
													style="margin-left: 10px;" onclick="adjustTimeEstimateNo()">`
			}
			if (res.priorityAdjustmentTimeOfDay !== false && res.priorityAdjustment[0] !== false) {

				prioritySuggestion.style.display = ""
				prioritySuggestionButtonDiv.innerHTML = `<strong>Suggestion: </strong><i class="fa fa-exclamation-circle float-start"
            style="font-size: 22px; margin-right: 10px; color: #FDC108" data-toggle="tooltip" data-placement="left" 
			title="Analysis suggests that tasks with similar attributes to this one tends to be ${res.estimated}, 
				especially when the time of day preference to work is the ${res.priorityAdjustmentTimeOfDay}."></i> 
		 
				<h6 style="margin-right:15px; margin-top: 5px;">
					Would you like this story to be adjusted setting the priority value to: "${res.priorityAdjustment[0]}"?</h6>
					<input type="button" name="Yes" value="Yes" class="btn btn-success"
				                                     onclick="adjustPriorityYes(${task}, '${res.priorityAdjustment[0]}')">
                    <input type="button" name="No" value="No" class="btn btn-danger" 
													style="margin-left: 10px;" onclick="adjustPriorityNo()">`
			} else {
				if (res.priorityAdjustment[0] !== false && res.priorityAdjustment !== false) {

					prioritySuggestion.style.display = ""
					prioritySuggestionButtonDiv.innerHTML = `<strong>Suggestion: </strong><i class="fa fa-exclamation-circle float-start"
            style="font-size: 22px; margin-right: 10px; color: #FDC108" data-toggle="tooltip" data-placement="left" 
			title="Analysis suggests that tasks with similar attributes to this one tends to be ${res.estimated}."></i> 
				<h6 style="margin-right:15px; margin-top: 5px;">
					Would you like this story to be adjusted setting the priority value to: "${res.priorityAdjustment[0]}"?</h6>
					<input type="button" name="Yes" value="Yes" class="btn btn-success"
				                                     onclick="adjustPriorityYes(${task}, '${res.priorityAdjustment[0]}')">
                    <input type="button" name="No" value="No" class="btn btn-danger" 
													style="margin-left: 10px;" onclick="adjustPriorityNo()">`


				}
			}


		}, error (e) {
			alert('Error. Refresh page. ')
		},
	});
}

function setStoryComplete(task) {
	$.ajax({
		type: 'GET',
		url: `/agile/storyComplete/${task}`,
	});
}


function setStoryReset(task) {
	$.ajax({
		type: 'GET',
		url: `/agile/storyReset/${task}`,
		success: function (res) {

		}
	});
}

function setStoryStarted(task) {
	$.ajax({
		type: 'GET',
		url: `/agile/storyStarted/${task}`,
		success: function (res) {
			getTimerValue(taskId)
		}
	});
}

function adjustTimeOfDayYes(ids, timeOfDay) {

	$.ajax({
		type: 'POST',
		url: '/agile/adjustTimeOfDayYes/',
		data: {
			taskIds: `'${ids}'`,
			newTimeOfDay: timeOfDay,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {

			location.reload()
		}
	});

}

function removeToast(ids) {
	var toastToRemove = document.getElementById("Toast" + ids)
	toastToRemove.remove()
}

function adjustTimeOfDayNo(ids) {
	var toastToRemove = document.getElementById("Toast" + ids)
	toastToRemove.remove()
}

function showTasksToAdjustTimeOfDay(stories, timeOfDay) {


	for (var timeOfDayIndex in timeOfDay) {
		var timeOfDayElement = timeOfDay[timeOfDayIndex]

		var titles = ""
		var ids = []
		var story = ""

		for (var storiesListIndex in stories[timeOfDayIndex]) {
			story = stories[timeOfDayIndex][storiesListIndex].storyType
			ids.push(stories[timeOfDayIndex][storiesListIndex].id)

			if (parseInt(storiesListIndex) + 1 === stories[timeOfDayIndex].length) {
				titles += (stories[timeOfDayIndex][storiesListIndex].title) + "?"
			} else {
				titles += (stories[timeOfDayIndex][storiesListIndex].title) + ", "
			}
			//append html element with title for this thing
		}
		var storyOrStories = ""
		if (stories[timeOfDayIndex].length === 1) {
			storyOrStories = "story"
		} else {
			storyOrStories = "stories"
		}

		if (story === null || story === "") {
			story = "Unidentified"

		} else {
			story += "s"
		}
		$(function () {
			$('[data-toggle="tooltip"]').tooltip()
		})

		if (titles) {


			var html = `<div id="Toast${ids}" data-bs-delay="100000" class="toast" role="alert" aria-live="assertive" aria-atomic="true" style="background: rgba(255, 255, 255); !important;">
								<div class="toast-header">
									<i class="fa fa-exclamation-circle float-start"
            style="font-size: 22px; margin-right: 10px; color: #FDC108; z-index: 100" data-toggle="tooltip" data-placement="left" 
			title="Analysis shows you are more productive when story with types '${story}' are worked on in the ${timeOfDayElement}."></i> <strong class="me-auto">Suggestion</strong>
									<small class="text-muted">just now</small>
									<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
								</div>
								<div class="toast-body">
									Adjust the time of day preference for the following ${storyOrStories}:
									<strong>${titles}</strong>
									<br><br>
									<input type="button" name="Yes" value="Yes" class="btn btn-success"
                                     onclick="adjustTimeOfDayYes([${ids}],'${timeOfDayElement}')">
                                    <input type="button" name="No" value="No" class="btn btn-danger" 
									style="margin-left: 10px;" onclick="adjustTimeOfDayNo('${ids}')">
				
								</div>
							</div>`

			toastContainer.insertAdjacentHTML('beforeend', html)

		}
	}
	$(".toast").toast('show');
}

function adjustTimeOfDay() {
	$.ajax({
		type: 'GET',
		url: `/agile/adjustTimeOfDay/`,
		success: function (res) {
			console.log(res)
			if (res.stories.length !== 0) {

				showTasksToAdjustTimeOfDay(res.stories, res.timeOfDay)
			}

		}
	});
}


function adjustStateYes(task) {
	$.ajax({
		type: 'POST',
		url: '/agile/adjustStateYes/',
		data: {
			taskId: task,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {
			console.log(res)

			stateSelect.value = "In Progress"
			stateAdjustmentButtonDiv.innerHTML = `<strong style="color: green">Awesome!</strong><br> 
				<h6 style="margin-right:15px; margin-top: 5px;">We can better monitor your progress to help increase your productivity if you adjust the <em>State</em> to "In Progress" for future stories!</h6>`
		}
	});
}

function adjustStateNo() {
	stateAdjustment.style.display = "none"
}

function openCount(taskId) {
	$.ajax({
		type: 'GET',
		url: `/agile/openCount/${taskId}/`,
		success: function (res) {

			if (res.startedPrompt === true) {
				stateAdjustment.style.display = ""
				stateAdjustmentButtonDiv.innerHTML = `<strong>Question: </strong><br> 
				<h6 style="margin-right:15px; margin-top: 5px;">You seem to be viewing this task reguarly. 
				Are you working on this task?</h6>
					<input type="button" name="Yes" value="Yes" class="btn btn-success"
				                                     onclick="adjustStateYes(${taskId})">
                    <input type="button" name="No" value="No" class="btn btn-danger" 
													style="margin-left: 10px;" onclick="adjustStateNo()">`

			} else {
				stateAdjustment.style.display = "none"
			}
		}
	});
}

function checkTimeEstimateIsSet(taskId, timeEstimate) {

	if (timeEstimate === "null") {
		alertDiv.style.display = ""
		alertDiv.innerHTML = `<button type="button" class="btn-close float-end"
                    onclick="document.getElementById('alertDiv').style.display = 'none'"></button>
				<strong style="color: red">Alert!</strong><br> 
				<h6 style="margin-right:15px; margin-top: 5px;">
				<em>Time Estimate</em> is not set! 
				You're progress and productivity can be better monitored if you set a time estimate for this story!
				</h6>`
	} else {
		alertDiv.remove()
	}
}

function smartSuggestionsToggleFun() {
	console.log(smartSuggestionsToggle)
	let off = false
	if (smartSuggestionsToggle.parentElement.classList.contains("off")) {
		off = true
		makeSuggestions = false
		setToggleValue()
	}
	if (!off) {
		makeSuggestions = true
		setToggleValue()
	}
	console.log(off)
	console.log(makeSuggestions)
}

function setToggleValue() {
	$.ajax({
		type: 'GET',
		url: `/accounts/setSuggestionToggleValue/`,
		success: function (res) {
			console.log('succ')
		},
		error: function (err) {
			console.log(err)
		}
	});
}

function initialiseSuggestionToggle() {
	$.ajax({
		type: 'GET',
		url: `/accounts/getSuggestionToggleValue/`,
		success: function (res) {

			if (res.toggle) {
				smartSuggestionsToggle.parentElement.classList.remove('off')
			} else {
				smartSuggestionsToggle.parentElement.classList.add('off')
			}
		},
		error: function (err) {
			console.log(err)
		}
	});
}