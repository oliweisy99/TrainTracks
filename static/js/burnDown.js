var burnDownChart
var velocityChart

function setVelocity(id) {

	$.ajax({
		type: 'GET',
		url: `/agile/openBurnDown/${id}/true/`,
		success: function (res) {
			velocityNum.innerText = res.averageVelocity

		}
	});


}


function openBurnDown() {
	$(function () {
				$('[data-toggle="tooltip"]').tooltip()
			})
	if (burnDownChart) {

		burnDownChart.destroy()
		velocityChart.destroy()
	}

	$.ajax({
		type: 'GET',
		url: `/agile/openBurnDown/${currentSprintID.id}/false/`,
		success: function (res) {
			$('#View-Task-BurnDown').modal('show');

			makeVelocityGraph(res.sprintNames, res.sprintCommitted, res.sprintAchieved)
			averageVelocity.innerText = res.averageVelocity

			makeBurnDownGraph(res.burnDownDates, res.burnDownExpected, res.burnDownAchieved)
		},
		error: function (e) {
			alert('Failed to load. Try page refresh. ')
		}
	});
}

function makeBurnDownGraph(burnDownDates, expected, achieved) {

	burnDownChart = new Chart(burnDownGraph, {
		type: 'line',

		data: {
			labels: burnDownDates,

			datasets: [
				{
					label: 'Points Left',
					data: achieved,
					borderWidth: 1.5,
					tension: 0.1,
				},
				{
					label: 'Expected Points Left',
					data: expected,
					borderWidth: 1.5,
					tension: 0.1,
				}]
		},
		options: {
			spanGaps: true,
			scales: {
				x: {
					beginAtZero: true
				},
				y: {
					beginAtZero: true
				}
			}
		}
	});
}

function makeVelocityGraph(sprints, committedData, achievedData) {

	velocityChart = new Chart(velocityGraph, {
		type: 'bar',
		data: {
			labels: sprints,
			datasets: [
				{
					label: 'Achieved',
					data: achievedData,
					borderWidth: 1,
				},
				{
					label: 'Committed',
					data: committedData,
					borderWidth: 1
				}]
		},
		options: {
			scales: {
				x: {
					beginAtZero: true
				},
				y: {
					beginAtZero: true
				}
			}
		}
	});

}


