var taskIdVar = 0
var interval;
var spinner
var noComments = false

function getTaskById(id) {
	spinner = document.getElementById('mySpinner')
	var url_task_mask = "/agile/fetchTask/" + id
		//"{% url 'agile:getTaskById' pk=12345 %}".replace(/12345/, id.toString());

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
			if (response.epic !== "") {
				newTitle = `<strong><i>` + response.epic + `</i></strong>` + ": " + response.task[0].title + " #" + response.task[0].id
			} else {
				newTitle = response.task[0].title + " #" + response.task[0].id
			}
			let desc = response.task[0].description === '' ? '-' : response.task[0].description
			let dueDate = response.task[0].dueDate === '' ? '-' : response.task[0].dueDate
			let priority = response.task[0].priority === null ? '-' : response.task[0].priority
			let storyType = response.task[0].storyType === null ? '-' : response.task[0].storyType
			let timeEstimate = response.task[0].timeEstimate === null ? '-' : response.task[0].timeEstimate
			let sprint = response.task[0].sprint === '' ? '-' : response.task[0].sprint

			document.getElementById('View-Task-Title').innerHTML = newTitle
			document.getElementById('View-Task-Description').innerHTML = desc
			document.getElementById('View-Task-DueDate').innerHTML = dueDate
			document.getElementById('View-Task-Priority').innerHTML = priority
			document.getElementById('View-Task-StoryType').innerHTML = storyType
			document.getElementById('View-Task-TimeEstimate').innerHTML = timeEstimate
			document.getElementById('View-Task-Sprint').innerHTML = sprint
			$("#all-comments").empty();
			getMessages(id)
		},
		error: function (response) {
			return response;
		}
	});

}

function getMessages(id) {
	var url_comment_mask = "/agile/fetchComments/" + id
		//"{% url 'agile:getCommentsByTaskId' pk=12345 %}".replace(/12345/, id.toString());
	interval = setInterval(function () {
		$.ajax({
			type: 'GET',
			url: url_comment_mask,
			success: function (response) {
				console.log(response.comments)
				var html = ''
				if (response.comments.length === 0) {
					noComments = true
					html = '<p id="noComments" style="margin-bottom: -5px;">No Comments</p>'
					document.getElementById('all-comments').innerHTML += html
				}
				for (var key in response.comments) {
					html = '<div style="width: 100%;padding: 15px;border-radius: 5px;border: 2px solid rgb(235,235,235); margin-bottom: 10px;">' +
						'<p style="margin-top: 0px;margin-bottom: 0px;text-align: right;font-size: 13px;"><strong>' + response.comments[key].datePosted + '</strong></p>' +
						'<p style="margin-top: 0px;text-align: left;">' + response.comments[key].message + '</p>' +
						'<div><i class="fa fa-edit" style="font-size: 20px;"></i><i class="fa fa-trash float-end" style="font-size: 20px;color: rgb(255,15,0);"></i></div></div>'
					document.getElementById('all-comments').innerHTML += html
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
		url: "/agile/addComment",
			//'{% url 'agile: addTaskComment' %}',
		data: {
			taskId: taskIdVar,
			comment: addComment,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (data) {

			if (noComments) {
				document.getElementById('noComments').style.display = 'None'
			}
			var html = ''
			html = '<div style="width: 100%;padding: 15px;border-radius: 5px;border: 2px solid rgb(235,235,235); margin-bottom: 10px;">' +
				'<p style="margin-top: 0px;margin-bottom: 0px;text-align: right;font-size: 13px;"><strong>' + "Now!" + '</strong></p>' +
				'<p style="margin-top: 0px;text-align: left;">' + addComment + '</p>' +
				'<div><i class="fa fa-edit" style="font-size: 20px;"></i><i class="fa fa-trash float-end" style="font-size: 20px;color: rgb(255,15,0);"></i></div></div>'
			document.getElementById('all-comments').innerHTML += html
			document.getElementById('add-comment').value = ''

		}
	});
});
