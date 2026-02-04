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
					allCommentsCompleted.innerHTML += html
				}
				for (var key in response.comments) {
					commentId = 'comment' + response.comments[key].id;
					html = '<div style="width: 100%;padding: 15px;border-radius: 5px;border: 2px solid rgb(235,235,235); margin-bottom: 10px;" id=' + commentId + '>' +
						'<p style="margin-top: 0px;margin-bottom: 0px;text-align: left;font-size: 13px;"><strong>' + response.comments[key].datePosted + '</strong></p>' +
						'<p style="margin-top: 0px;text-align: left;" id="commentMessage' + response.comments[key].id + '">' + response.comments[key].message + '</p>' +
						'<div style="height: 15px;">' +
						'<i onclick="deleteComment(' + response.comments[key].id + ')" class="fa fa-trash float-end" style="font-size: 20px;color: rgb(255,15,0); cursor: pointer;"></i>' +
						'<i onclick="editComment(' + response.comments[key].id + ')" class="fa fa-pencil-square-o" style="font-size: 20px;color: rgb(0,0,0); cursor: pointer;"></i>' +
						'</div></div>'
					allComments.innerHTML += html
					allCommentsCompleted.innerHTML += html
				}
			},
			complete: function () {
				spinner.style.display = 'None'
				spinnerCompleted.style.display = 'None'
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
			noComments = true
			if (noComments && document.getElementById('noComments') !== null) {
				document.getElementById('noComments').style.display = 'none'
			}
			commentId = 'comment' + res.commentId;
			var html = ''
			html = '<div style="width: 100%;padding: 15px;border-radius: 5px;border: 2px solid rgb(235,235,235); margin-bottom: 10px;" id="' + commentId + '">' +
				'<p style="margin-top: 0px;margin-bottom: 0px;text-align: left;font-size: 13px;"><strong>' + "Now!" + '</strong></p>' +
				'<p style="margin-top: 0px;text-align: left;" id="commentMessage' + res.commentId + '">' + addComment + '</p>' +
				'<div style="height: 15px;">' +
				'<i onclick="editComment(' + res.commentId + ')" class="fa fa-pencil-square-o" style="font-size: 20px;color: rgb(0,0,0); cursor: pointer;"></i>' +
				'<i onclick="deleteComment(' + res.commentId + ')" class="fa fa-trash float-end" style="font-size: 20px;color: rgb(255,15,0); cursor: pointer;"></i>' +
				'</div></div>'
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
			console.log(allComments.childElementCount)
			if (allComments.childElementCount === 0) {
				var html = '<p id="noComments" style="margin-bottom: -5px;">No Comments</p>'
				allComments.innerHTML += html
			}
		}
	});
}

function updateComment(cid) {

	var getMessage = document.getElementById('newInput'+cid)

	$.ajax({
		type: 'POST',
		url: '/agile/updateComment/',
		data: {
			cid: cid,
			comment: getMessage.value,
			csrfmiddlewaretoken: $('input[name=csrfmiddlewaretoken]').val(),
		},
		success: function (res) {

			var html = '<div style="width: 100%;padding: 15px;border-radius: 5px;border: 2px solid rgb(235,235,235); margin-bottom: 10px;" id="comment' + cid + '">' +
				'<p style="margin-top: 0px;margin-bottom: 0px;text-align: left;font-size: 13px;"><strong>' + "Now!" + '</strong></p>' +
				'<p style="margin-top: 0px;text-align: left;" id="commentMessage' + cid + '">' + res.updatedCommentMessage + '</p>' +
				'<div style="height: 15px;">' +
				'<i onclick="editComment(' + cid + ')" class="fa fa-pencil-square-o" style="font-size: 20px;color: rgb(0,0,0); cursor: pointer;"></i>' +
				'<i onclick="deleteComment(' + cid + ')" class="fa fa-trash float-end" style="font-size: 20px;color: rgb(255,15,0); cursor: pointer;"></i>' +
				'</div></div>'
			allComments.insertAdjacentHTML('afterbegin',html)
			getMessage.parentElement.remove()

		}
	});



}

function editComment(cid) {
	var getMessage = document.getElementById('commentMessage' + cid)
	var messageArea = document.getElementById('comment' + cid)

	var message = getMessage.innerText
	getMessage.style.display = 'none'

	var addInput = document.createElement('input')
	addInput.type = 'submit'
	addInput.classList.add('btn')
	addInput.classList.add('btn-light')
	addInput.style.background = 'rgb(238,238,238)'
	addInput.style.marginTop = '15px'
	addInput.value = 'Update'
	addInput.style.marginTop = '10px'
	addInput.style.marginBottom = '10px'
	addInput.setAttribute("onclick", `updateComment(${cid})`);


	var newInput = document.createElement('input')
	newInput.type = 'text'
	newInput.id = 'newInput' + cid
	newInput.classList.add('form-control')
	newInput.placeholder = 'Update comment'
	newInput.value = message
	newInput.style.marginTop = '10px'
	newInput.style.marginBottom = '10px'
	messageArea.insertBefore(newInput, messageArea.children[1])
	messageArea.children[3].style.display = 'none'
	messageArea.insertBefore(addInput, messageArea.children[3])


	//take text from comment.
	//have an input field
	//put text into input field
	//have "add" comment functionality.
}