function updatePointsHtml(totalPoints, pointsAchieved) {
	pointsElement.innerHTML = " " + totalPoints
	pointMaxText.innerHTML = pointsAchieved

}

function calculateAndSetSprintPoints() {

	$.ajax({
		type: 'GET',
		url: `/agile/calculateSprintPoints/${currentSprintID.id}/`,
		success: function (res) {

			updatePointsHtml(res.pointCount, res.achievedPoints)
			let percentageComplete = (100 * ((res.achievedPoints) / (res.pointCount))).toFixed(1)

			percentComplete.innerHTML = percentageComplete + '%'
		},
		error: function (err) {
			console.log(err)
		}
	});


}

function calculateNonSprintPoints() {
	$.ajax({
		type: 'GET',
		url: `/agile/calculateNonSprintPoints/`,
		success: function (res) {

			unassignedPoints.innerText = res.pointCount
		},
		error: function (err) {
			console.log(err)
		}
	});
}
