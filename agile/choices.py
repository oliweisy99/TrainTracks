TASKPRIORITY = [
    ('Low', 'Low'),
    ('Medium', 'Medium'),
    ('High', 'High'),
    ('Critical', 'Critical'),
]

STATE = [
    ('To Do', 'To Do'),
    ('In Progress', 'In Progress'),
    # ('To Review', 'To Review'),
    ('Complete', 'Complete'),
]

TIMEOFDAY = [
    ('Morning', 'Morning'),
    ('Afternoon', 'Afternoon'),
    ('Evening', 'Evening'),
]

TIMEESTIMATE = [
    ('Up to 1 hour', 'Up to 1 hour'),  # 1
    ('Up to 3 hours', 'Up to 3 hours'),  # 3
    ('Up to half a day', 'Up to half a day'),  # 5
    ('Up to a day', 'Up to a day'),  # 8
    ('Up to 2 days', 'Up to 2 days'),  # 13
    ('Up to a week', 'Up to a week'),  # 34
]

ESTIMATE = [
    ('Underestimate', 'Underestimate'),
    ('Overestimate', 'Overestimate'),
    ('Realistic', 'Realistic'),
]


BLOCKSIZE = [
    ('Very Small', 'Very Small'),
    ('Small', 'Small'),
    ('Medium', 'Medium'),
    ('Big', 'Big'),
    ('Very Big', 'Very Big'),
    ('Ginormous', 'Ginormous')
]

REPEATABLE = [
    ('Daily', 'Daily'),
    ('Weekly', 'Weekly'),
    ('Bi-weekly', 'Bi-weekly'),
    ('Monthly', 'Monthly'),
    ('Yearly', 'Yearly')
]

STORYTYPE = [
    ('Task', 'Task'),
    ('Feature', 'Feature'),
    ('Bug', 'Bug'),
    ('Chore', 'Chore'),
    ('Activity', 'Activity'),
]
