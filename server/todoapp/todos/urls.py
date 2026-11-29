from django.urls import path
from .views import (
    ProjectDeleteView,
    ProjectListCreateView,
    TodoCreateView,
    TodoDeletePutView,
)

urlpatterns = [
    path("projects/<int:project_id>/", ProjectDeleteView.as_view(), name="project-delete"),
    path("todos/", TodoCreateView.as_view(), name="todo-create"),
    path("todos/<int:todo_id>/", TodoDeletePutView.as_view(), name="todo-delete"),
    path("projects/", ProjectListCreateView.as_view()),
]